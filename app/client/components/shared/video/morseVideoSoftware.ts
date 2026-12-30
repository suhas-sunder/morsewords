import {scheduleMorseVideoAudio, throwIfAborted, type recordMorseVideoCanvas} from "./morseVideoRenderer";
import {
  SOFTWARE_WEBM_MAX_BYTES, validateSoftwareVideoRequest,
  type SoftwareVideoRequest, type SoftwareVideoResponse,
} from "./morseVideoSoftwareContract";

type Options = Omit<Parameters<typeof recordMorseVideoCanvas>[0], "canvas">;
export async function createSoftwareMorseVideo(options: Options): Promise<Blob> {
  const {settings,timeline,audioSettings,resolvedBackgroundStyle,signal,onProgress}=options;
  validateSoftwareVideoRequest(settings,timeline);
  throwIfAborted(signal);
  if(typeof Worker==="undefined"||typeof OffscreenCanvas==="undefined"||typeof WebAssembly==="undefined"){
    throw new Error("Software WebM is unavailable in this browser.");
  }
  if(!options.mimeType.toLowerCase().startsWith("video/webm"))throw new Error("Software encoding only supports WebM.");
  let pcm:Float32Array|null=null;
  if(settings.includeAudioTrack){
    if(typeof OfflineAudioContext==="undefined")throw new Error("Requested audio cannot be rendered.");
    // Opus is normalized to 48 kHz; preserve the requested timing, preset,
    // pitch and volume rather than silently dropping the audio track.
    const offline=new OfflineAudioContext(1,Math.ceil(timeline.durationMs*48),48000);
    scheduleMorseVideoAudio({audioSettings,context:offline,destination:offline.destination,startAtSeconds:0,timeline});
    // Cancellation is also bounded during the offline PCM stage; a late
    // result must never start a worker after the capability check expires.
    let cancelAudio: (()=>void)|undefined;
    try {
      const cancelled = new Promise<never>((_,reject)=>{
        cancelAudio=()=>reject(new DOMException("Video download cancelled.","AbortError"));
        signal.addEventListener("abort",cancelAudio,{once:true});
        if(signal.aborted)cancelAudio();
      });
      pcm=(await Promise.race([cancelled,offline.startRendering()])).getChannelData(0);
    } finally {
      if(cancelAudio)signal.removeEventListener("abort",cancelAudio);
    }
  }
  throwIfAborted(signal);
  const worker=new Worker(new URL("./morseVideoSoftwareWorker.ts",import.meta.url),{type:"module"});
  try {
    return await new Promise<Blob>((resolve,reject)=>{
      let settled=false;
      const finish=(error?:unknown,blob?:Blob)=>{
        if(settled)return;
        settled=true;
        clearTimeout(timeout);
        signal.removeEventListener("abort",abort);
        if(blob)resolve(blob);else reject(error);
      };
      const abort=()=>finish(new DOMException("Video download cancelled.","AbortError"));
      const timeout=setTimeout(()=>finish(new Error("Software video encoding timed out. Try a shorter part.")),150_000);
      signal.addEventListener("abort",abort,{once:true});
      worker.onerror=()=>finish(new Error("Software video worker could not start or failed."));
      worker.onmessageerror=()=>finish(new Error("Software video worker returned an invalid result."));
      worker.onmessage=(event:MessageEvent<SoftwareVideoResponse>)=>{
        const result=event.data;
        if(result.kind==="progress"){
          if(!settled)onProgress?.(result.elapsedMs,timeline.durationMs);
        }else if(result.kind==="complete"){
          if(!result.bytes.byteLength||result.bytes.byteLength>SOFTWARE_WEBM_MAX_BYTES)finish(new Error("Invalid software video output size."));
          else {
            onProgress?.(timeline.durationMs,timeline.durationMs);
            finish(undefined,new Blob([new Uint8Array(result.bytes)],{type:"video/webm"}));
          }
        }else{finish(new Error(result.message));}
      };
      if(signal.aborted){abort();return;}
      const request:SoftwareVideoRequest={settings,timeline,background:resolvedBackgroundStyle,pcm};
      try{worker.postMessage(request,pcm?[pcm.buffer]:[]);}catch(error){finish(error);}
    });
  } finally {worker.terminate();}
}
