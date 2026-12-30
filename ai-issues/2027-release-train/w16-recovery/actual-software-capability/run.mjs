import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const root='/tmp/w16-software-capability/';
const {chromium}=createRequire('/tmp/morse-w16-recovery-20261229/package.json')('playwright');
let mode='',network=[];
const server=createServer(async(req,res)=>{
  try{
    const p=new URL(req.url,'http://localhost').pathname;
    network.push(p);
    if(p==='/'){
      res.setHeader('Content-Type','text/html');
      res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; connect-src 'self'; worker-src 'self'; media-src blob:");
      res.end('<script type="module" src="/entry.js"></script>');
    }else{
      if(mode==='missing-wasm'&&p.endsWith('.wasm')||mode==='missing-font'&&p.endsWith('.woff2')||mode==='missing-module'&&p.endsWith('/libav-webm.mjs')){res.statusCode=404;res.end();return;}
      if(mode==='stalled-module'&&p.endsWith('/libav-webm.mjs')){setTimeout(()=>{res.statusCode=404;res.end();},14000).unref();return;}
      res.setHeader('Content-Type',p.endsWith('.wasm')?'application/wasm':p.endsWith('.woff2')?'font/woff2':'text/javascript');
      res.setHeader('Content-Security-Policy',p==='/morseVideoSoftwareWorker.ts'?"default-src 'none'; script-src 'self'"+(mode==='no-worker-wasm-csp'?"":" 'wasm-unsafe-eval'")+"; connect-src 'self'; font-src 'self'; worker-src 'none'":"default-src 'none'; script-src 'self'; connect-src 'self'; worker-src 'none'");
      res.end(await fs.readFile(root+p));
    }
  }catch(e){res.statusCode=404;res.end();}
});
await new Promise(r=>server.listen(43452,'127.0.0.1',r));let browser;
try{
 browser=await chromium.launch({executablePath:'/workspace/scratch/42d925a9844e/morse-webkit-browsers/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox','--disable-dev-shm-usage']});
 const cases=[['720-audio',{},true],['1080-audio',{resolution:'1080p'},true],['720-silent',{audio:false},true],['missing-font',{},false],['missing-module',{},false],['missing-wasm',{},false],['no-worker-wasm-csp',{},false],['missing-offline-audio',{},false],['missing-offline-audio',{audio:false},true],['cancel',{cancel:true},false],['stalled-module',{},false],['unsupported',{resolution:'4k'},false]];
 for(const [name,options,expected] of cases){
   mode=name;network=[];
   const page=await browser.newPage();
   await page.addInitScript(({name})=>{for(const k of ['VideoEncoder','AudioEncoder','MediaRecorder'])Object.defineProperty(window,k,{value:undefined,configurable:true});Object.defineProperty(HTMLCanvasElement.prototype,'captureStream',{value:undefined,configurable:true});if(name==='missing-offline-audio')Object.defineProperty(window,'OfflineAudioContext',{value:undefined,configurable:true});},{name});
   const workers=[];page.on('worker',worker=>workers.push(worker));await page.goto('http://127.0.0.1:43452/');await page.waitForFunction(()=>typeof window.probe==='function');
   const result=await page.evaluate(o=>window.probe(o),options);
   for(let i=0;i<20&&page.workers().length;i++)await page.waitForTimeout(50);
   console.log(JSON.stringify({name,options,...result,workers:workers.length,activeWorkers:page.workers().length,network}));
   assert.equal(result.supported,expected,name);
   assert.equal(page.workers().length,0,name+' orphan worker');
   if(name==='unsupported')assert(!network.some(x=>x.startsWith('/vendor/')));
   if(name==='cancel')assert(result.elapsed<1000);
   if(name==='stalled-module')assert(result.elapsed<13000);
   await page.close();
 }
}finally{await browser?.close();server.closeAllConnections();server.close();}
