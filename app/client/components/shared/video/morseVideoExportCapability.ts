// Export capability and live-preview capability are separate. Recorder claims
// are diagnostic only, pending the verified legacy encoder integration.
import {
  getMorseVideoFrameSize,
} from "./morseVideoRenderer";
import type { MorseVideoFormat, MorseVideoSupport } from "./morseVideoSupport";
import type { MorseVideoResolution } from "./morseVideoTypes";

export type MorseVideoExportCapability = {
  format: MorseVideoFormat;
  mimeType: string;
  deterministic: { silent: boolean; audio: boolean };
  software?: { silent: boolean; audio: boolean };
  recorder: { mimeType: string; silent: boolean; audio: boolean };
};

const MIME = {
  webm: ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"],
  mp4: ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4;codecs=h264,aac", "video/mp4"],
} as const;

// Positive-only page-lifetime cache. A failed or cancelled probe is not a
// durable capability result. The diagnostic is never on in the public route.
const verifiedSoftware = new Set<string>();

export async function probeMorseVideoExportCapability({
  resolution,
  sampleRate,
  softwareDiagnostic = false,
  signal,
}: {resolution: MorseVideoResolution; sampleRate: number; softwareDiagnostic?: boolean; signal?: AbortSignal}): Promise<MorseVideoExportCapability[]> {
  const formats: MorseVideoFormat[] = ["webm", "mp4"];
  const unsupported = (format: MorseVideoFormat): MorseVideoExportCapability => ({
    format, mimeType: `video/${format}`,
    deterministic: {silent: false, audio: false},
    recorder: {mimeType: "", silent: false, audio: false},
  });
  if (typeof window === "undefined" || typeof document === "undefined") {
    return formats.map(unsupported);
  }
  const frame = getMorseVideoFrameSize(resolution);
  const canvas = document.createElement("canvas");
  const recorder = typeof MediaRecorder !== "undefined" &&
    typeof MediaRecorder.isTypeSupported === "function" &&
    typeof canvas.captureStream === "function";
  const AudioContextCtor = window.AudioContext ||
    (window as typeof window & {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
  const recorderAudio = Boolean(AudioContextCtor &&
    typeof AudioContextCtor.prototype.createMediaStreamDestination === "function");
  // Only the video page that explicitly asks for this probe needs the library.
  const offline = typeof VideoEncoder === "undefined" ? null :
    await import("./morseVideoOffline").catch(() => null);
  const results = await Promise.all(formats.map(async format => {
    const result = unsupported(format);
    if (recorder) {
      const mimeType = MIME[format].find(mime => {
        try { return MediaRecorder.isTypeSupported(mime); }
        catch { return false; }
      }) || "";
      result.recorder = {mimeType, silent: Boolean(mimeType), audio: Boolean(mimeType) && recorderAudio};
    }
    if (offline) {
      const test = (includeAudioTrack: boolean) =>
        offline.selectOfflineMorseVideoCodecs({
          frame, mimeType: result.mimeType, includeAudioTrack, sampleRate,
        }).then(Boolean).catch(() => false);
      result.deterministic.silent = await test(false);
      result.deterministic.audio = await test(true);
    }
    return result;
  }));
  const webm = results.find(result=>result.format==="webm")!;
  if (softwareDiagnostic && !signal?.aborted &&
      (resolution==="720p" || resolution==="1080p") &&
      (!webm.deterministic.silent || !webm.deterministic.audio)) {
    const {probeSoftwareMorseVideo} = await import("./morseVideoSoftwareCapability");
    webm.software = {silent:false,audio:false};
    for (const mode of ["silent","audio"] as const) {
      if (signal?.aborted || webm.deterministic[mode]) continue;
      const key = `${resolution}:${mode}`;
      if (verifiedSoftware.has(key)) { webm.software[mode]=true; continue; }
      const probe = await probeSoftwareMorseVideo({resolution,includeAudioTrack:mode==="audio",signal});
      if (probe.supported && !signal?.aborted) {
        webm.software[mode]=true;
        verifiedSoftware.add(key);
      }
    }
  }
  return results;
}

// Do not advertise recorder-only support until actual legacy output has passed
// independent timing and container checks. A missing audio encoder must never
// silently change an audio-requested export into a silent one.
export function resolveDeterministicMorseVideoSupport(
  capabilities: MorseVideoExportCapability[],
  includeAudioTrack: boolean,
): MorseVideoSupport {
  const audioTrackSupported = capabilities.some(c => c.deterministic.audio || c.software?.audio);
  const formats: MorseVideoSupport["formats"] = (["webm", "mp4"] as const).map(format => {
    const capability = capabilities.find(c => c.format === format);
    const mode=includeAudioTrack ? "audio" : "silent";
    const native=Boolean(capability?.deterministic[mode]);
    const software=format==="webm" && !native && Boolean(capability?.software?.[mode]);
    const supported=native || software;
    const label = format === "mp4" ? "MP4" : "WebM";
    return {
      format, label, supported, extension: format,
      mimeType: supported ? capability!.mimeType : "",
      encoder: software ? "software" : native ? "deterministic" : undefined,
      reason: supported
        ? software ? "Software WebM is available in parts of up to 30 seconds." : `${label} export is available.`
        : `${label} export with ${includeAudioTrack ? "audio" : "no audio"} is unavailable at these settings.`,
    };
  });
  const preferred = formats.find(f => f.format === "mp4" && f.supported)
    ?? formats.find(f => f.supported);
  return {
    supported: Boolean(preferred),
    mimeType: preferred?.mimeType ?? "",
    extension: preferred?.extension ?? "webm",
    reason: preferred?.reason ?? (includeAudioTrack && capabilities.some(c => c.deterministic.silent || c.software?.silent)
      ? "Audio export is unavailable at these settings. Turn off Include audio track to export silently, or change settings."
      : "No verified video export is available at these settings. Try a different resolution or browser."),
    audioTrackSupported,
    audioTrackReason: audioTrackSupported ? "Audio export is available."
      : "Audio export is unavailable at these settings. Turn it off explicitly to request a silent export.",
    formats,
  };
}
