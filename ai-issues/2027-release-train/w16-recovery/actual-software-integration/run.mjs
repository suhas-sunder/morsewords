import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import path from 'node:path';
const root='/tmp/w16-software-integrated/';
const {chromium}=createRequire('/tmp/morse-w16-recovery-20261229/package.json')('playwright');
const server=createServer(async(req,res)=>{
  try{
    const p=new URL(req.url,'http://localhost').pathname;
    if(p==='/'){
      res.setHeader('Content-Type','text/html');
      res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; connect-src 'self'; worker-src 'self'; media-src blob:");
      res.end('<link rel="stylesheet" href="/fonts.css"><script type="module" src="/entry.js"></script>');
    }else if(p==='/fonts.css'){
      res.setHeader('Content-Type','text/css');res.end('@font-face{font-family:"Space Mono";font-weight:700;src:url(/fonts/space-mono-latin-700-normal-MN7DYQGK.woff2)}@font-face{font-family:"DM Sans";font-weight:700;src:url(/fonts/dm-sans-latin-700-normal-3NSIJ7YI.woff2)}');
    }else{
      res.setHeader('Content-Type',p.endsWith('.wasm')?'application/wasm':p.endsWith('.woff2')?'font/woff2':'text/javascript');
      res.setHeader('Content-Security-Policy',p==='/morseVideoSoftwareWorker.ts'?"default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'; font-src 'self'; worker-src 'none'":"default-src 'none'; script-src 'self'; connect-src 'self'; worker-src 'none'");
      res.end(await fs.readFile(root+p));
    }
  }catch(e){res.statusCode=404;res.end();}
});
await new Promise(r=>server.listen(43451,'127.0.0.1',r));let browser;
try{
 browser=await chromium.launch({executablePath:'/workspace/scratch/42d925a9844e/morse-webkit-browsers/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox','--disable-dev-shm-usage']});
 const cases=[
 ['sos720',{text:'SOS',wpm:25}],
 ['sos1080',{text:'SOS HELP',wpm:25,resolution:'1080p'}],
 ['silent',{text:'SOS',audio:false}],
 ['long',{text:Array(14).fill('SOS').join(' '),wpm:30,resolution:'1080p'}],
 ['cancel',{text:Array(14).fill('SOS').join(' '),wpm:30,resolution:'1080p',cancel:true}],
 ['unsupported-resolution',{resolution:'4k'}],
 ['too-long',{text:Array(100).fill('SOS').join(' ')}],
 ];
 for(const [name,options] of cases){
  const page=await browser.newPage();
  page.on('pageerror',e=>console.error('PAGE_ERROR',e.message));
  page.on('console',m=>{if(m.type()==='error')console.error('CONSOLE',m.text());});
  await page.addInitScript(()=>{for(const k of ['VideoEncoder','AudioEncoder','MediaRecorder'])Object.defineProperty(window,k,{value:undefined,configurable:true});Object.defineProperty(HTMLCanvasElement.prototype,'captureStream',{value:undefined,configurable:true});});
  await page.goto('http://127.0.0.1:43451/');await page.waitForFunction(()=>typeof window.run==='function');
  const result=await page.evaluate(o=>window.run(o),options);
  const {bytes,...receipt}=result;
  if(bytes){await fs.writeFile(root+name+'.webm',Buffer.from(bytes));assert(bytes.length>0);assert(receipt.progress.length>0);}
  await fs.writeFile(root+name+'.json',JSON.stringify({...receipt,bytes:bytes?.length??0},null,2));
  console.log(JSON.stringify({name,...receipt,bytes:bytes?.length??0}));
  if(['sos720','sos1080','silent','long'].includes(name))assert(bytes,'Missing real output '+name);
  if(name==='cancel')assert.equal(receipt.name,'AbortError');
  if(name==='unsupported-resolution'||name==='too-long')assert(receipt.error&&!bytes);
  await page.close();
 }
}finally{await browser?.close();server.close();}
