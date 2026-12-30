import type { MorseVideoSettings } from "./morseVideoTypes";
import type { MorseVideoTimeline, ResolvedMorseVideoBackgroundStyle } from "./morseVideoRenderer";

// This path is diagnostic until its matching source/redistribution and full
// hosted browser acceptance are complete. Never claim an untested resolution.
export const SOFTWARE_WEBM_MAX_DURATION_MS = 30_000;
export const SOFTWARE_WEBM_MAX_BYTES = 24 * 1024 * 1024;
export const SOFTWARE_WEBM_ASSET_PATH = "/vendor/libav-webm-6.7.7.1.1/libav-webm.mjs";
export type SoftwareVideoRequest = {
  settings: MorseVideoSettings;
  timeline: MorseVideoTimeline;
  background: ResolvedMorseVideoBackgroundStyle;
  pcm: Float32Array | null;
};
export type SoftwareVideoResponse =
  | { kind: "progress"; elapsedMs: number }
  | { kind: "complete"; bytes: Uint8Array }
  | { kind: "error"; message: string };

export function validateSoftwareVideoRequest(settings: MorseVideoSettings, timeline: MorseVideoTimeline) {
  if (settings.resolution !== "720p" && settings.resolution !== "1080p") {
    throw new Error("Software WebM currently requires 720p or 1080p.");
  }
  if (!Number.isFinite(timeline.durationMs) || timeline.durationMs <= 0 ||
      timeline.durationMs > SOFTWARE_WEBM_MAX_DURATION_MS) {
    throw new Error("Software WebM requires parts no longer than 30 seconds.");
  }
}

// Video is constant between the renderer's event/token/tail transitions.
export function softwareVideoFrameTimes(timeline: MorseVideoTimeline): Array<[number, number]> {
  const duration = timeline.durationMs;
  const source = [...new Set([0, ...timeline.events.flatMap(e => [e.startMs, e.endMs]),
    ...timeline.tokens.flatMap(t => [t.startMs, t.markEndMs, t.endMs]),
    duration - timeline.tailPaddingMs, Math.max(0, duration - 1)])]
    .filter(t => Number.isFinite(t) && t >= 0 && t < duration).sort((a,b) => a-b);
  return [...new Map(source.map(t => [Math.round(t), t])).entries()].sort((a,b) => a[0]-b[0]);
}
