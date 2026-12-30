import {buildMorseExportPlan} from "/tmp/morse-w16-recovery-20261229/app/client/components/shared/export/morseExportPlan";
import {buildMorseVideoTimelineFromMorse} from "/tmp/morse-w16-recovery-20261229/app/client/components/shared/video/morseVideoRenderer";
const source=Array(15).fill("SOS").join(" ");
const settings={charWpm:18,farnsworthWpm:12,tailPaddingMs:160};
const plan=buildMorseExportPlan({baseFilename:"morse-code-video",...settings,format:"webm",kind:"video",sampleRate:44100,source,sourceMode:"text",threshold:{targetDurationMs:25000,maxDurationMs:30000,maxEstimatedBytes:24*1024*1024},videoBitsPerSecond:3628000});
console.log(JSON.stringify(plan.parts.map(p=>({filename:p.filename,text:p.text,durationMs:p.durationMs,estimatedBytes:p.estimatedBytes,expected:buildMorseVideoTimelineFromMorse(p.morse,settings,p.text).events.filter(e=>e.type==="mark").map(e=>[e.startMs,e.endMs])}))));
