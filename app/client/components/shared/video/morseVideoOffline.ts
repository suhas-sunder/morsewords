// Browser-local deterministic encoding. The exact same renderer and tone
// envelope as the live export are used on a shared media timeline, independent
// of recorder startup latency, animation scheduling and wall-clock speed.
import {
  AudioBufferSource,
  BufferTarget,
  CanvasSource,
  Mp4OutputFormat,
  Output,
  WebMOutputFormat,
  canEncodeAudio,
  canEncodeVideo,
  type AudioCodec,
  type VideoCodec,
} from "mediabunny";
import {
  getMorseVideoExportProfile,
  getMorseVideoFrameRate,
  getMorseVideoRecordingOptions,
  renderMorseVideoFrame,
  scheduleMorseVideoAudio,
  throwIfAborted,
  type recordMorseVideoCanvas,
} from "./morseVideoRenderer";

type Options = Parameters<typeof recordMorseVideoCanvas>[0];

/** Each event boundary gets a frame, including sub-frame dots and gaps.
 * Integer microseconds avoid nearly identical floating-point timestamps. */
export function buildMorseVideoFrameBoundaries(options: Pick<Options, "timeline">) {
  const { timeline } = options;
  const duration = Math.round(timeline.durationMs * 1000);
  const times = new Set<number>([0, duration]);
  const frameRate = getMorseVideoFrameRate();
  for (let i = 1; i * 1e6 / frameRate < duration; i++) {
    times.add(Math.round(i * 1e6 / frameRate));
  }
  for (const event of timeline.events) {
    for (const ms of [event.startMs, event.endMs]) {
      const us = Math.round(ms * 1000);
      if (us > 0 && us < duration) times.add(us);
    }
  }
  return [...times].sort((a, b) => a - b);
}

/**
 * Shared exact codec probe for UI preflight and actual encoding. This is a
 * capability check, not a guarantee that allocation or a subsequent encode
 * cannot fail. The export still rechecks the exact requested configuration.
 */
export async function selectOfflineMorseVideoCodecs({
  frame, mimeType, includeAudioTrack, sampleRate,
}: {
  frame: { width: number; height: number };
  mimeType: string;
  includeAudioTrack: boolean;
  sampleRate: number;
}) {
  if (typeof VideoEncoder === "undefined" ||
      (includeAudioTrack &&
       (typeof AudioEncoder === "undefined" || typeof OfflineAudioContext === "undefined"))) {
    return null;
  }
  const mp4 = mimeType.toLowerCase().startsWith("video/mp4");
  if (!mp4 && !mimeType.toLowerCase().startsWith("video/webm")) return null;
  const recordingOptions = getMorseVideoRecordingOptions({ frame, mimeType, includeAudioTrack });
  const videoOptions = {
    width: frame.width, height: frame.height,
    bitrate: recordingOptions.videoBitsPerSecond,
    frameRate: getMorseVideoFrameRate(),
  };
  const audioOptions = { sampleRate, numberOfChannels: 1, bitrate: 128_000 };
  const pairs: Array<[VideoCodec, AudioCodec]> = mp4
    ? [["avc", "aac"], ["vp9", "opus"]]
    : [["vp8", "opus"], ["vp9", "opus"]];
  for (const pair of pairs) {
    if (await canEncodeVideo(pair[0], videoOptions) &&
        (!includeAudioTrack || await canEncodeAudio(pair[1], audioOptions))) {
      return { mp4, pair, videoOptions, audioOptions };
    }
  }
  return null;
}

export async function createOfflineMorseVideo(options: Options): Promise<Blob | null> {
  const { canvas, audioSettings, settings, timeline, signal, mimeType,
    resolvedBackgroundStyle, onProgress } = options;
  throwIfAborted(signal);
  const frame = { width: canvas.width, height: canvas.height };
  const profile = getMorseVideoExportProfile(settings.resolution);
  if (!Number.isFinite(timeline.durationMs) || timeline.durationMs <= 0 ||
      timeline.durationMs > profile.threshold.maxDurationMs) {
    throw new Error("This video part exceeds the safe browser encoding duration. Split it into shorter parts.");
  }
  const capability = await selectOfflineMorseVideoCodecs({
    frame, mimeType, includeAudioTrack: settings.includeAudioTrack,
    sampleRate: audioSettings.sampleRate,
  });
  throwIfAborted(signal);
  if (!capability) return null;
  const { mp4, pair, videoOptions, audioOptions } = capability;

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas rendering is unavailable in this browser.");
  const target = new BufferTarget();
  const output = new Output({ format: mp4 ? new Mp4OutputFormat() : new WebMOutputFormat(), target });
  const video = new CanvasSource(canvas, { codec: pair[0], bitrate: videoOptions.bitrate });
  output.addVideoTrack(video);
  const audio = settings.includeAudioTrack ? new AudioBufferSource({codec: pair[1], bitrate: audioOptions.bitrate}) : null;
  if (audio) output.addAudioTrack(audio);
  let complete = false;
  const abort = () => { void output.cancel().catch(() => undefined); };
  signal.addEventListener("abort", abort, {once: true});
  try {
    let audioBuffer: AudioBuffer | undefined;
    if (audio) {
      const sampleCount = Math.ceil(timeline.durationMs * audioSettings.sampleRate / 1000);
      const offline = new OfflineAudioContext(1, sampleCount, audioSettings.sampleRate);
      scheduleMorseVideoAudio({audioSettings, context: offline, destination: offline.destination, startAtSeconds: 0, timeline});
      audioBuffer = await offline.startRendering();
      throwIfAborted(signal);
    }
    await output.start();
    const audioWrite = audio && audioBuffer ? audio.add(audioBuffer) : Promise.resolve();
    void audioWrite.catch(() => undefined);
    const times = buildMorseVideoFrameBoundaries({timeline});
    for (let i = 0; i < times.length - 1; i++) {
      throwIfAborted(signal);
      const from = times[i], to = times[i + 1];
      // Evaluate just inside this interval; no float rounding across a tone edge.
      renderMorseVideoFrame({ctx, frame, settings, timeline, resolvedBackgroundStyle,
        elapsedMs: (from + Math.min(1, (to - from) / 2)) / 1000});
      await video.add(from / 1e6, (to - from) / 1e6);
      if (i % 12 === 0 || i === times.length - 2) onProgress?.(to / 1000, timeline.durationMs);
    }
    await audioWrite;
    throwIfAborted(signal);
    await output.finalize();
    throwIfAborted(signal);
    const buffer = target.buffer;
    if (!buffer?.byteLength) throw new Error("Video encoding produced an empty file.");
    complete = true;
    return new Blob([buffer], {type: mp4 ? "video/mp4" : "video/webm"});
  } finally {
    signal.removeEventListener("abort", abort);
    if (!complete) await output.cancel().catch(() => undefined);
  }
}
