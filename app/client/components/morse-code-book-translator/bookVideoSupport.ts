// The book player plays live Web Audio; it does not record or export video.
export type BookVideoSupport = {
  audioTrackSupported: boolean;
  audioTrackReason: string;
};

export function detectBookVideoSupport(): BookVideoSupport {
  const Ctor = typeof window === "undefined" ? undefined : window.AudioContext ||
    (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  const audioTrackSupported = Boolean(Ctor);
  return {
    audioTrackSupported,
    audioTrackReason: audioTrackSupported
      ? "Live audio playback is available."
      : "Live audio playback requires Web Audio support in this browser.",
  };
}
