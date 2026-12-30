from pathlib import Path
p=Path('actual-render-probe-boundaries.mjs').read_text()
p=p.replace("import libav", "import './render-entry-worker.js';\nimport libav").replace('=window.w16;', '=self.w16;').replace('window.encodeActual=async({text,wpm,silent,resolution=', 'const encodeActual=async({text,wpm,silent,pcm,resolution=')
p=p.replace("const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;", "const canvas=new OffscreenCanvas(w,h);")
p=p.replace("const data=new Uint8Array(w*h*3/2),packets=[];let refActive,refIdle;\n const add=(ps,stream)=>{for(const p of ps){p.stream_index=stream;packets.push(p);}};", """const data=new Uint8Array(w*h*3/2);let refActive,refIdle,peakPacketBatch=0,packetCount=0;
 const add=async(ps,stream,pkt)=>{for(const p of ps)p.stream_index=stream;peakPacketBatch=Math.max(peakPacketBatch,ps.length);packetCount+=ps.length;if(ps.length)await av.ff_write_multi(oc,pkt,ps);};
 let pos=0;
 const encodeAudioThrough=async(limit)=>{if(!audio)return;const [,ac,af,ap,as]=audio;
 while(pos<pcm.length&&pos<=limit){const d=new Float32Array(as);d.set(pcm.subarray(pos,pos+as));await add(await av.ff_encode_multi(ac,af,ap,[{data:d,format:av.AV_SAMPLE_FMT_FLT,channel_layout:4,sample_rate:48000,nb_samples:as,pts:pos,time_base_num:1,time_base_den:48000}]),1,ap);pos+=as;}
 };
 const png=async()=>{const b=await canvas.convertToBlob({type:'image/png'});return await b.arrayBuffer()};""")
p=p.replace("png:canvas.toDataURL('image/png')","png:await png()")
p=p.replace("  a=performance.now();\n  add(await", "  a=performance.now();\n  await encodeAudioThrough(Math.round(t*48));\n  await add(await")
p=p.replace("time_base_den:1000}]),0);","time_base_den:1000}]),0,vp);")
k=p.index(" add(await av.ff_encode_multi(vc,vf,vp,[],true),0);")
end=p.index("const trailer=",k)
p=p[:k]+""" await add(await av.ff_encode_multi(vc,vf,vp,[],true),0,vp);
 await encodeAudioThrough(Infinity);
 if(audio){const [,ac,af,ap]=audio;await add(await av.ff_encode_multi(ac,af,ap,[],true),1,ap);}
 """+p[end:]
k=p.index(" const blob=new Blob")
p=p[:k]+""" return {bytes,refActive,refIdle,expected:{text,wpm,silent,duration,marks:timeline.events.filter(e=>e.type==='mark').map(e=>[e.startMs/1000,e.endMs/1000])},frames:times.length,rgbaMs,encodeMs,totalMs:performance.now()-start,peakPacketBatch,packetCount,codecGlobals:[typeof VideoEncoder,typeof AudioEncoder,typeof MediaRecorder]};
};
self.onmessage=async e=>{try{const r=await encodeActual(e.data);self.postMessage(r,[r.bytes.buffer,r.refActive.png,r.refIdle.png]);}catch(e){self.postMessage({error:String(e?.stack||e)})}};
"""
p=p.replace("const start=performance.now();","for(const k of ['VideoEncoder','AudioEncoder','MediaRecorder'])Object.defineProperty(self,k,{value:undefined,configurable:true});\n const start=performance.now();")
Path('actual-worker-probe.mjs').write_text(p)
Path('render-entry-worker.js').write_text(Path('render-entry.js').read_text().replace('Object.assign(window,','Object.assign(self,'))
