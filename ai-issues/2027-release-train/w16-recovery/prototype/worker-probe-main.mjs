const {buildMorseVideoTimelineFromMorse:timelineOf,scheduleMorseVideoAudio:scheduleAudio,textToMorse}=window.w16;
const encode=async(options,signal)=>{
 const t0=performance.now();let ticks=0,maxGap=0,last=performance.now();
 const tick=setInterval(()=>{const now=performance.now();maxGap=Math.max(maxGap,now-last);last=now;ticks++},20);
 const opts={...options};const audioSettings={charWpm:opts.wpm,farnsworthWpm:opts.wpm,tailPaddingMs:600,sampleRate:48000,tonePreset:'sine',pitch:650,volume:.75};const timeline=timelineOf(textToMorse(opts.text,{wordSeparator:'spaces'}),audioSettings,opts.text);
 if(timeline.durationMs>30000){clearInterval(tick);throw Error('diagnostic cap 30s');}
 let worker;
 try{
 let pcm=null;
 if(!opts.silent){const offline=new OfflineAudioContext(1,Math.ceil(timeline.durationMs*48),48000);scheduleAudio({audioSettings,context:offline,destination:offline.destination,startAtSeconds:0,timeline});pcm=(await offline.startRendering()).getChannelData(0);}
 if(signal?.aborted)throw new DOMException('Cancelled','AbortError');
 worker=new Worker('./actual-worker-probe.mjs',{type:'module'});
 const result=await new Promise((resolve,reject)=>{
  signal?.addEventListener('abort',()=>{worker.terminate();reject(new DOMException('Cancelled','AbortError'));},{once:true});
  worker.onmessage=e=>e.data.error?reject(Error(e.data.error)):resolve(e.data);worker.onerror=e=>reject(Error(e.message));worker.postMessage({...opts,pcm},pcm?[pcm.buffer]:[]);
 });
 const b64=async(bytes,type)=>await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(new Blob([bytes],{type}));});
 return {...result,b64:await b64(result.bytes,'video/webm'),refActive:{ms:result.refActive.ms,png:await b64(result.refActive.png,'image/png')},refIdle:{ms:result.refIdle.ms,png:await b64(result.refIdle.png,'image/png')},bytes:result.bytes.length,totalMs:performance.now()-t0,mainHeartbeat:{ticks,maxGap}};
 }finally{clearInterval(tick);worker?.terminate();}
};
window.encodeActual=options=>encode(options);
window.checkCancel=async()=>{const c=new AbortController();const t=performance.now();const p=encode({text:Array(14).fill('SOS').join(' '),wpm:30,silent:false},c.signal);setTimeout(()=>c.abort(),900);try{await p;return {cancelled:false};}catch(e){return {cancelled:e.name==='AbortError',name:e.name,timeMs:performance.now()-t};}};
