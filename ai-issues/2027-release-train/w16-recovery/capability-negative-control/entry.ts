import {detectMorseVideoSupport} from "/tmp/morse-w16-recovery-20261229/app/client/components/shared/video/morseVideoSupport";
import {createOfflineMorseVideo} from "/tmp/morse-w16-recovery-20261229/app/client/components/shared/video/morseVideoOffline";
import {buildMorseVideoTimelineFromMorse,getMorseVideoFrameSize} from "/tmp/morse-w16-recovery-20261229/app/client/components/shared/video/morseVideoRenderer";
import {DEFAULT_MORSE_VIDEO_SETTINGS} from "/tmp/morse-w16-recovery-20261229/app/client/components/shared/video/morseVideoTypes";
import {textToMorse} from "/tmp/morse-w16-recovery-20261229/app/client/components/shared/morseUtils";
Object.assign(window,{run: async (format:string) => {
const support=detectMorseVideoSupport();
const settings={...DEFAULT_MORSE_VIDEO_SETTINGS,resolution:"720p" as const,visualStyle:"lightbulb" as const,includeAudioTrack:true};
const audioSettings={charWpm:25,farnsworthWpm:25,sampleRate:48000,tonePreset:"sine" as const,pitch:650,volume:.75,tailPaddingMs:600};
const timeline=buildMorseVideoTimelineFromMorse(textToMorse("SOS",{wordSeparator:"spaces"}),audioSettings,"SOS");
const canvas=document.createElement("canvas");const frame=getMorseVideoFrameSize(settings.resolution);canvas.width=frame.width;canvas.height=frame.height;
const blob=await createOfflineMorseVideo({canvas,settings,audioSettings,timeline,mimeType:"video/"+format,signal:new AbortController().signal,resolvedBackgroundStyle:"warm-morsewords"});
return {support,format,native:{VideoEncoder:typeof VideoEncoder,AudioEncoder:typeof AudioEncoder,MediaRecorder:typeof MediaRecorder,captureStream:typeof canvas.captureStream},bytes:blob?Array.from(new Uint8Array(await blob.arrayBuffer())):null,mime:blob?.type,duration:timeline.durationMs,expected:timeline.events.filter(e=>e.type==="mark").map(e=>[e.startMs,e.endMs])};
}});
