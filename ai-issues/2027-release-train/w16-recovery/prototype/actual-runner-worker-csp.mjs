import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import fs from 'node:fs/promises';
const {chromium}=createRequire('/tmp/morse-w16-recovery-20261229/package.json')('playwright');
const server=createServer(async(req,res)=>{try{const p='.'+(req.url==='/'?'/actual-index-worker.html':req.url);const b=await fs.readFile(p);res.setHeader('Content-Security-Policy',p.endsWith('/actual-worker-probe.mjs')?"default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'; worker-src 'none'":"default-src 'none'; script-src 'self'; connect-src 'self'; worker-src 'self'; media-src data: blob:; img-src data: blob:");res.setHeader('Content-Type',p.endsWith('.wasm')?'application/wasm':p.endsWith('.mjs')||p.endsWith('.js')?'text/javascript':'text/html');res.end(b);}catch{res.statusCode=404;res.end();}});
await new Promise(r=>server.listen(43436,'127.0.0.1',r));let browser;
try{
 browser=await chromium.launch({executablePath:'/workspace/scratch/42d925a9844e/morse-webkit-browsers/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox','--disable-dev-shm-usage']});
 const cases=[['csp-sos18',{text:'SOS',wpm:18,silent:false}]];
 for(const [originalName,options] of cases){
  const name='worker-'+originalName;const page=await browser.newPage();await page.addInitScript(()=>{for(const k of ['VideoEncoder','AudioEncoder','MediaRecorder'])Object.defineProperty(window,k,{value:undefined,configurable:true});});page.on('pageerror',e=>console.error('pageerror',e));page.on('console',m=>{if(m.type()==='error')console.error('console',m.text());});
  await page.goto('http://127.0.0.1:43436/');await page.waitForFunction(()=>typeof window.encodeActual==='function');
  const r=await page.evaluate(o=>window.encodeActual(o),options);const {b64,refActive,refIdle,...receipt}=r;
  const write=async(p,d)=>fs.writeFile(p,Buffer.from(d.split(',')[1],'base64'));
  await write(name+'.webm',b64);await write(name+'-active.png',refActive.png);await write(name+'-idle.png',refIdle.png);
  receipt.referenceFrames={active:refActive.ms,idle:refIdle.ms};
  const playback=await page.evaluate(async d=>{const v=document.createElement('video');v.src=d;v.muted=true;v.playbackRate=4;await v.play();return await new Promise((res,rej)=>{v.onended=()=>res({duration:v.duration,width:v.videoWidth,height:v.videoHeight,ended:v.ended});v.onerror=()=>rej(v.error);setTimeout(()=>rej('timeout'),20000);});},b64);
  receipt.playback=playback;await fs.writeFile(name+'.json',JSON.stringify(receipt,null,2));console.log(name,JSON.stringify(receipt));await page.close();
 }
}finally{await browser?.close();server.close();}
