import {createMorseVideoBlob} from "/tmp/morse-w16-recovery-20261229/app/client/components/shared/video/morseVideoExport";
import {DEFAULT_MORSE_VIDEO_SETTINGS} from "/tmp/morse-w16-recovery-20261229/app/client/components/shared/video/morseVideoTypes";
import {textToMorse} from "/tmp/morse-w16-recovery-20261229/app/client/components/shared/morseUtils";
import {buildMorseVideoTimelineFromMorse} from "/tmp/morse-w16-recovery-20261229/app/client/components/shared/video/morseVideoRenderer";
Object.assign(window,{run:async({text="SOS",wpm=25,audio=true,resolution="720p",cancel=false}:any)=>{
const settings={...DEFAULT_MORSE_VIDEO_SETTINGS,resolution,visualStyle:"lightbulb" as const,includeAudioTrack:audio};
const audioSettings={charWpm:wpm,farnsworthWpm:wpm,sampleRate:44100,tonePreset:"sine" as const,pitch:650,volume:.75,tailPaddingMs:600};
const morse=textToMorse(text,{wordSeparator:"spaces"}),timeline=buildMorseVideoTimelineFromMorse(morse,audioSettings,text);
const c=new AbortController(),t0=performance.now(),progress:any[]=[];
if(cancel)setTimeout(()=>c.abort(),800);
let last=performance.now(),maxGap=0;
const tick=setInterval(()=>{let now=performance.now();maxGap=Math.max(maxGap,now-last);last=now;},20);
try{
const result=await createMorseVideoBlob({settings,audioSettings,morse,text,resolvedBackgroundStyle:"warm-morsewords",signal:c.signal,support:{format:"webm",extension:"webm",label:"WebM",supported:true,mimeType:"video/webm",encoder:"software",reason:"Isolated diagnostic explicit software route"},onProgress:(a,b)=>progress.push([a,b])});
return {bytes:Array.from(new Uint8Array(await result.blob.arrayBuffer())),duration:result.durationMs,expected:timeline.events.filter(e=>e.type==="mark").map(e=>[e.startMs,e.endMs]),progress,maxGap,elapsed:performance.now()-t0};
}catch(e){return {error:String(e),name:(e as Error).name,maxGap,elapsed:performance.now()-t0};}finally{clearInterval(tick);}
}});
