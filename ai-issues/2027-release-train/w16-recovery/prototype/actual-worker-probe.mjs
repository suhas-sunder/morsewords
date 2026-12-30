import './render-entry-worker.js';
import libav from './package/dist/libav-webm.mjs';
const {buildMorseVideoTimelineFromMorse:timelineOf,renderMorseVideoFrame:render,getMorseVideoFrameSize:frameOf,scheduleMorseVideoAudio:scheduleAudio,DEFAULT_MORSE_VIDEO_SETTINGS:defaults,textToMorse}=self.w16;
function rgbaToYuv(input,out,w,h){
 const n=w*h;
 for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){
  let rs=0,gs=0,bs=0;
  for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++){
    const i=(y+dy)*w+x+dx,p=i*4,r=input[p],g=input[p+1],b=input[p+2];
    out[i]=((66*r+129*g+25*b+128)>>8)+16;rs+=r;gs+=g;bs+=b;
  }
  const q=(y/2)*(w/2)+x/2;
  out[n+q]=((-38*rs-74*gs+112*bs+512)>>10)+128;
  out[n+n/4+q]=((112*rs-94*gs-18*bs+512)>>10)+128;
 }
}
const encodeActual=async({text,wpm,silent,pcm,resolution='1080p',visualStyle='lightbulb'})=>{
 for(const k of ['VideoEncoder','AudioEncoder','MediaRecorder'])Object.defineProperty(self,k,{value:undefined,configurable:true});
 const start=performance.now();
 const settings={...defaults,resolution,visualStyle,includeAudioTrack:!silent};const frame=frameOf(resolution),{width:w,height:h}=frame;
 const audioSettings={charWpm:wpm,farnsworthWpm:wpm,tailPaddingMs:600,sampleRate:48000,tonePreset:'sine',pitch:650,volume:.75};
 const timeline=timelineOf(textToMorse(text,{wordSeparator:'spaces'}),audioSettings,text);
 const duration=timeline.durationMs;
 const canvas=new OffscreenCanvas(w,h);
 const ctx=canvas.getContext('2d',{willReadFrequently:true});
 const sourceTimes=[...new Set([0,...timeline.events.flatMap(e=>[e.startMs,e.endMs]),...timeline.tokens.flatMap(e=>[e.startMs,e.markEndMs,e.endMs]),duration-timeline.tailPaddingMs,duration-1])].filter(t=>t>=0&&t<duration).sort((a,b)=>a-b);
 const times=[...new Map(sourceTimes.map(t=>[Math.round(t),t])).entries()].sort((a,b)=>a[0]-b[0]);
 const av=await libav.LibAV({noworker:true,nothreads:true});
 const [,vc,vf,vp]=await av.ff_init_encoder("libvpx",{ctx:{width:w,height:h,pix_fmt:av.AV_PIX_FMT_YUV420P,bit_rate:3500000,gop_size:120},time_base:[1,1000],options:{"deadline":"realtime","cpu-used":"8","lag-in-frames":"0"}});
 const audio=silent?null:await av.ff_init_encoder("libopus",{ctx:{sample_fmt:av.AV_SAMPLE_FMT_FLT,sample_rate:48000,channel_layout:4,sample_rate:48000,channels:1,bit_rate:128000},time_base:[1,48000]});
 const [oc,,pb]=await av.ff_init_muxer({filename:"render.webm",format_name:"webm",open:true},[[vc,1,1000],...(audio?[[audio[1],1,48000]]:[])]);
 const header=await av.avformat_write_header(oc,0);if(header<0)throw Error('mux header '+header);
 const data=new Uint8Array(w*h*3/2);let refActive,refIdle,peakPacketBatch=0,packetCount=0;
 const add=async(ps,stream,pkt)=>{for(const p of ps)p.stream_index=stream;peakPacketBatch=Math.max(peakPacketBatch,ps.length);packetCount+=ps.length;if(ps.length)await av.ff_write_multi(oc,pkt,ps);};
 let pos=0;
 const encodeAudioThrough=async(limit)=>{if(!audio)return;const [,ac,af,ap,as]=audio;
 while(pos<pcm.length&&pos<=limit){const d=new Float32Array(as);d.set(pcm.subarray(pos,pos+as));await add(await av.ff_encode_multi(ac,af,ap,[{data:d,format:av.AV_SAMPLE_FMT_FLT,channel_layout:4,sample_rate:48000,nb_samples:as,pts:pos,time_base_num:1,time_base_den:48000}]),1,ap);pos+=as;}
 };
 const png=async()=>{const b=await canvas.convertToBlob({type:'image/png'});return await b.arrayBuffer()};
 let rgbaMs=0,encodeMs=0;
 for(const [t,sourceTime] of times){
  render({ctx,elapsedMs:sourceTime+.001,frame,settings,timeline,resolvedBackgroundStyle:'warm-morsewords'});
  if(timeline.events.some(e=>e.type==='mark'&&sourceTime+.001>=e.startMs&&sourceTime+.001<e.endMs)&&!refActive)refActive={ms:t,png:await png()};
  if(!timeline.events.some(e=>e.type==='mark'&&sourceTime+.001>=e.startMs&&sourceTime+.001<e.endMs)&&!refIdle)refIdle={ms:t,png:await png()};
  let a=performance.now();rgbaToYuv(ctx.getImageData(0,0,w,h).data,data,w,h);rgbaMs+=performance.now()-a;
  a=performance.now();
  await encodeAudioThrough(Math.round(t*48));
  await add(await av.ff_encode_multi(vc,vf,vp,[{data,layout:[{offset:0,stride:w},{offset:w*h,stride:w/2},{offset:w*h*5/4,stride:w/2}],format:av.AV_PIX_FMT_YUV420P,width:w,height:h,pts:t,time_base_num:1,time_base_den:1000}]),0,vp);encodeMs+=performance.now()-a;
 }
 await add(await av.ff_encode_multi(vc,vf,vp,[],true),0,vp);
 await encodeAudioThrough(Infinity);
 if(audio){const [,ac,af,ap]=audio;await add(await av.ff_encode_multi(ac,af,ap,[],true),1,ap);}
 const trailer=await av.av_write_trailer(oc);if(trailer<0)throw Error('trailer '+trailer);
 await av.ff_free_muxer(oc,pb);
 const bytes=await av.readFile("render.webm");av.terminate();
 return {bytes,refActive,refIdle,expected:{text,wpm,silent,duration,marks:timeline.events.filter(e=>e.type==='mark').map(e=>[e.startMs/1000,e.endMs/1000])},frames:times.length,rgbaMs,encodeMs,totalMs:performance.now()-start,peakPacketBatch,packetCount,codecGlobals:[typeof VideoEncoder,typeof AudioEncoder,typeof MediaRecorder]};
};
self.onmessage=async e=>{try{const r=await encodeActual(e.data);self.postMessage(r,[r.bytes.buffer,r.refActive.png,r.refIdle.png]);}catch(e){self.postMessage({error:String(e?.stack||e)})}};
