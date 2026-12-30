import { buildMorseVideoTimelineFromMorse, type MorseVideoAudioSettings } from "./morseVideoRenderer";
import { createSoftwareMorseVideo } from "./morseVideoSoftware";
import { DEFAULT_MORSE_VIDEO_SETTINGS, type MorseVideoResolution } from "./morseVideoTypes";

// A real bounded smoke encode, not an API-existence prediction. No user
// document is consumed; no vendor assets are loaded until explicitly called.
// Keep this diagnostic out of production capability selection until the
// corresponding-source, asset packaging and hosted acceptance gates pass.
export async function probeSoftwareMorseVideo({
  resolution, includeAudioTrack, signal,
}: {
  resolution: MorseVideoResolution;
  includeAudioTrack: boolean;
  signal?: AbortSignal;
}): Promise<{ supported: boolean; reason: string }> {
  if (resolution !== "720p" && resolution !== "1080p") {
    return {supported:false,reason:"Software WebM requires 720p or 1080p."};
  }
  if (signal?.aborted) return {supported:false,reason:"Software capability check cancelled."};
  const controller = new AbortController();
  const cancel = () => controller.abort();
  signal?.addEventListener("abort",cancel,{once:true});
  const timeout = setTimeout(cancel,12_000);
  try {
    const settings = {...DEFAULT_MORSE_VIDEO_SETTINGS,resolution,includeAudioTrack};
    const audioSettings:MorseVideoAudioSettings = {
      charWpm:25,farnsworthWpm:25,sampleRate:48000,tonePreset:"sine",pitch:650,volume:.5,tailPaddingMs:600,
    };
    const timeline=buildMorseVideoTimelineFromMorse(".",audioSettings,"E");
    const blob=await createSoftwareMorseVideo({
      settings,audioSettings,timeline,resolvedBackgroundStyle:"warm-morsewords",
      signal:controller.signal,mimeType:"video/webm",
    });
    const head=new Uint8Array(await blob.slice(0,4).arrayBuffer());
    if(blob.type!=="video/webm" || head.join(",")!=="26,69,223,163")
      return {supported:false,reason:"Software encoder did not produce a WebM container."};
    if(controller.signal.aborted) return {supported:false,reason:"Software capability check cancelled or timed out."};
    return {supported:true,reason:"Software WebM smoke encode passed at the requested resolution and audio setting."};
  } catch(error) {
    return {supported:false,reason:controller.signal.aborted
      ? (signal?.aborted?"Software capability check cancelled.":"Software capability check timed out.")
      : error instanceof Error?error.message:"Software capability check failed."};
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener("abort",cancel);
    controller.abort();
  }
}
