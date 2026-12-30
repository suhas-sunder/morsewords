import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import fs from 'node:fs/promises';
const require=createRequire('/tmp/morse-w16-recovery-20261229/package.json');
const {chromium}=require('playwright');
const root='/tmp/w16-capability-probe/';
const server=createServer(async(req,res)=>{if(req.url==='/'){res.setHeader('Content-Type','text/html');res.end('<script type="module" src="/entry.js"></script>');}else if(req.url==='/entry.js'){res.setHeader('Content-Type','text/javascript');res.end(await fs.readFile(root+'entry.js'));}else{res.statusCode=404;res.end();}});
await new Promise(r=>server.listen(43447,'127.0.0.1',r));let browser;
try{
browser=await chromium.launch({executablePath:'/workspace/scratch/42d925a9844e/morse-webkit-browsers/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox','--disable-dev-shm-usage']});
for(const mode of ['normal','no-recorder','no-capture','no-both']){
 for(const format of ['webm','mp4']){
 const page=await browser.newPage();
 await page.addInitScript(mode=>{if(mode==='no-recorder'||mode==='no-both')Object.defineProperty(window,'MediaRecorder',{value:undefined,configurable:true});if(mode==='no-capture'||mode==='no-both')Object.defineProperty(HTMLCanvasElement.prototype,'captureStream',{value:undefined,configurable:true});},mode);
 await page.goto('http://127.0.0.1:43447/');await page.waitForFunction(()=>typeof window.run==='function');
 const x=await page.evaluate(f=>window.run(f),format);const {bytes,...receipt}=x;
 if(bytes)await fs.writeFile(root+mode+'.'+format,Buffer.from(bytes));
 console.log(JSON.stringify({...receipt,mode,byteCount:bytes?.length??0}));
 await page.close();
 }
}
}finally{await browser?.close();server.close();}
