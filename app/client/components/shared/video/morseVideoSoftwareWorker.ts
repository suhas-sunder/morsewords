import {
  getMorseVideoFrameSize, renderMorseVideoFrame,
} from "./morseVideoRenderer";
import {
  SOFTWARE_WEBM_ASSET_PATH, SOFTWARE_WEBM_MAX_BYTES, softwareVideoFrameTimes,
  validateSoftwareVideoRequest, type SoftwareVideoRequest, type SoftwareVideoResponse,
} from "./morseVideoSoftwareContract";
import monoUrl from "@fontsource/space-mono/files/space-mono-latin-700-normal.woff2?url";
import sansUrl from "@fontsource/dm-sans/files/dm-sans-latin-700-normal.woff2?url";
import groteskUrl from "@fontsource/space-grotesk/files/space-grotesk-latin-700-normal.woff2?url";

type Packet = { stream_index: number };
type Encoder = [number, number, number, number, number];
type Libav = {
  AV_PIX_FMT_YUV420P: number; AV_SAMPLE_FMT_FLT: number;
  ff_init_encoder(name: string, options: unknown): Promise<Encoder>;
  ff_init_muxer(options: unknown, streams: number[][]): Promise<[number, number, number]>;
  avformat_write_header(ctx: number, opts: number): Promise<number>;
  ff_encode_multi(ctx: number, frame: number, packet: number, frames: unknown[], flush?: boolean): Promise<Packet[]>;
  ff_write_multi(ctx: number, packet: number, packets: Packet[]): Promise<unknown>;
  av_write_trailer(ctx: number): Promise<number>;
  ff_free_muxer(ctx: number, io: number): Promise<unknown>;
  readFile(name: string): Promise<Uint8Array>;
  terminate(): void;
};
const worker = globalThis as unknown as {
  location: Location;
  fonts: FontFaceSet;
  onmessage: ((event: MessageEvent<SoftwareVideoRequest>) => void) | null;
  postMessage(message: SoftwareVideoResponse, transfer?: Transferable[]): void;
};
async function loadFonts() {
  // Match the site's actual 700-weight assets (DM Sans 800 is CSS synthesis
  // from 700 in the document); the worker must not fall back to system fonts.
  for (const [family, url] of [["Space Mono",monoUrl],["DM Sans",sansUrl],["Space Grotesk",groteskUrl]]) {
    const response = await fetch(new URL(url, worker.location.href));
    if (!response.ok) throw new Error("Software video fonts could not load.");
    const font = new FontFace(family, await response.arrayBuffer(), {weight:"700"});
    worker.fonts.add(await font.load());
  }
}

function rgbaToYuv(input: Uint8ClampedArray, out: Uint8Array, w: number, h: number) {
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

async function encode({settings,timeline,background,pcm}: SoftwareVideoRequest) {
  validateSoftwareVideoRequest(settings,timeline);
  if (settings.includeAudioTrack !== Boolean(pcm) ||
      (pcm && pcm.length !== Math.ceil(timeline.durationMs * 48))) {
    throw new Error("Requested audio data is unavailable or invalid.");
  }
  const frame=getMorseVideoFrameSize(settings.resolution),{width:w,height:h}=frame;
  const canvas=new OffscreenCanvas(w,h),ctx=canvas.getContext("2d",{willReadFrequently:true});
  if(!ctx)throw new Error("Software video canvas is unavailable.");
  await loadFonts();
  const url=new URL(SOFTWARE_WEBM_ASSET_PATH,worker.location.origin).href;
  // Independently replaceable same-origin unmodified upstream library; do
  // not bundle or load it via CDN. This source has no automatic delivery yet.
  const libav=(await import(/* @vite-ignore */ url)).default as {LibAV(opts:unknown):Promise<Libav>};
  const av=await libav.LibAV({noworker:true,nothreads:true});
  try {
    const [,vc,vf,vp]=await av.ff_init_encoder("libvpx",{ctx:{width:w,height:h,pix_fmt:av.AV_PIX_FMT_YUV420P,bit_rate:3500000,gop_size:120},time_base:[1,1000],options:{deadline:"realtime","cpu-used":"8","lag-in-frames":"0"}});
    const audio=pcm?await av.ff_init_encoder("libopus",{ctx:{sample_fmt:av.AV_SAMPLE_FMT_FLT,sample_rate:48000,channel_layout:4,channels:1,bit_rate:128000},time_base:[1,48000]}):null;
    const [oc,,pb]=await av.ff_init_muxer({filename:"render.webm",format_name:"webm",open:true},[[vc,1,1000],...(audio?[[audio[1],1,48000]]:[])]);
    if(await av.avformat_write_header(oc,0)<0)throw new Error("Software video muxer failed.");
    let pos=0;
    const add=async(ps:Packet[],stream:number,pkt:number)=>{
      for(const p of ps)p.stream_index=stream;
      if(ps.length)await av.ff_write_multi(oc,pkt,ps);
    };
    const audioThrough=async(limit:number)=>{
      if(!audio||!pcm)return;
      const [,ac,af,ap,as]=audio;
      while(pos<pcm.length&&pos<=limit){
        const d=new Float32Array(as);
        d.set(pcm.subarray(pos,pos+as));
        await add(await av.ff_encode_multi(ac,af,ap,[{data:d,format:av.AV_SAMPLE_FMT_FLT,channel_layout:4,sample_rate:48000,nb_samples:as,pts:pos,time_base_num:1,time_base_den:48000}]),1,ap);
        pos+=as;
      }
    };
    const data=new Uint8Array(w*h*3/2),times=softwareVideoFrameTimes(timeline);
    let lastProgress=0;
    for(const [t,sourceTime] of times){
      // Renderer only uses canvas 2D methods shared by OffscreenCanvas.
      renderMorseVideoFrame({ctx:ctx as unknown as CanvasRenderingContext2D,elapsedMs:sourceTime+.001,frame,settings,timeline,resolvedBackgroundStyle:background});
      rgbaToYuv(ctx.getImageData(0,0,w,h).data,data,w,h);
      await audioThrough(Math.round(t*48));
      await add(await av.ff_encode_multi(vc,vf,vp,[{data,layout:[{offset:0,stride:w},{offset:w*h,stride:w/2},{offset:w*h*5/4,stride:w/2}],format:av.AV_PIX_FMT_YUV420P,width:w,height:h,pts:t,time_base_num:1,time_base_den:1000}]),0,vp);
      if(t-lastProgress>=200){worker.postMessage({kind:"progress",elapsedMs:Math.min(t,timeline.durationMs)});lastProgress=t;}
    }
    await add(await av.ff_encode_multi(vc,vf,vp,[],true),0,vp);
    await audioThrough(Infinity);
    if(audio){const [,ac,af,ap]=audio;await add(await av.ff_encode_multi(ac,af,ap,[],true),1,ap);}
    if(await av.av_write_trailer(oc)<0)throw new Error("Software WebM trailer failed.");
    await av.ff_free_muxer(oc,pb);
    const bytes=await av.readFile("render.webm");
    if(!bytes.byteLength||bytes.byteLength>SOFTWARE_WEBM_MAX_BYTES)throw new Error("Software WebM output size is outside bounds.");
    // Explicit owned transferable buffer, not a view of the WASM heap.
    const owned=new Uint8Array(bytes);
    worker.postMessage({kind:"complete",bytes:owned},[owned.buffer]);
  } finally {av.terminate();}
}
worker.onmessage=event=>{ void encode(event.data).catch(error=>worker.postMessage({kind:"error",message:error instanceof Error?error.message:"Software WebM failed."})); };
