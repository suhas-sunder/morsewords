// Export capability and live-preview capability are separate. This module is
// deliberately opt-in until the UI and legacy software worker are integrated.
import {
  getMorseVideoFrameSize,
} from "./morseVideoRenderer";
import type { MorseVideoFormat } from "./morseVideoSupport";
import type { MorseVideoResolution } from "./morseVideoTypes";

export type MorseVideoExportCapability = {
  format: MorseVideoFormat;
  mimeType: string;
  deterministic: { silent: boolean; audio: boolean };
  recorder: { mimeType: string; silent: boolean; audio: boolean };
};

const MIME = {
  webm: ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"],
  mp4: ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4;codecs=h264,aac", "video/mp4"],
} as const;

export async function probeMorseVideoExportCapability({
  resolution,
  sampleRate,
}: {resolution: MorseVideoResolution; sampleRate: number}): Promise<MorseVideoExportCapability[]> {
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
  return Promise.all(formats.map(async format => {
    const result = unsupported(format);
    if (recorder) {
      const mimeType = MIME[format].find(mime => MediaRecorder.isTypeSupported(mime)) || "";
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
}
