import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const root='/tmp/w16-software-ui-diagnostic/';
const {chromium}=createRequire('/tmp/morse-w16-recovery-20261229/package.json')('playwright');
let mode='',network=[];
const server=createServer(async(req,res)=>{
 try{
 const p=new URL(req.url,'http://localhost').pathname;network.push(p);
 if(p==='/'||p==='/diagnostic'){
   res.setHeader('Content-Type','text/html');
   res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; connect-src 'self'; worker-src 'self'; media-src blob:; img-src 'self' data: blob:");
   res.end('<style>@font-face{font-family:"Space Mono";font-weight:700;src:url(/fonts/space-mono-latin-700-normal-MN7DYQGK.woff2)}@font-face{font-family:"DM Sans";font-weight:700;src:url(/fonts/dm-sans-latin-700-normal-3NSIJ7YI.woff2)}</style><div id="root"></div><script type="module" src="/entry.js"></script>');
 }else{
   if(mode==='missing-vendor' && p.startsWith('/vendor/')){res.statusCode=404;res.end();return;}
   res.setHeader('Content-Type',p.endsWith('.wasm')?'application/wasm':p.endsWith('.woff2')?'font/woff2':'text/javascript');
   res.setHeader('Content-Security-Policy',p==='/morseVideoSoftwareWorker.ts'?"default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'; font-src 'self'; worker-src 'none'":"default-src 'none'; script-src 'self'; connect-src 'self'; worker-src 'none'");
   res.end(await fs.readFile(root+p));
 }
 }catch(e){res.statusCode=404;res.end();}
});
await new Promise(r=>server.listen(43453,'127.0.0.1',r));let browser;
const selector='select[aria-label="Video format"]';
try{
 browser=await chromium.launch({executablePath:'/workspace/scratch/42d925a9844e/morse-webkit-browsers/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox','--disable-dev-shm-usage']});
 const page=await browser.newPage({acceptDownloads:true,viewport:{width:1440,height:900}});
 await page.addInitScript(()=>{
   Object.defineProperty(window,'AudioEncoder',{value:undefined,configurable:true});
   Object.defineProperty(window,'MediaRecorder',{value:undefined,configurable:true});
   Object.defineProperty(HTMLCanvasElement.prototype,'captureStream',{value:undefined,configurable:true});
 });
 await page.goto('http://127.0.0.1:43453/diagnostic');
 const input=page.getByLabel('Message to turn into a Morse code video');
 await input.fill('SOS');
 await page.getByRole('radio',{name:/720p/}).click();
 await page.waitForFunction(sel=>!document.querySelector(sel).disabled,selector,{timeout:45000});
 const format=page.getByLabel('Video format'),audio=page.getByRole('button',{name:'Include audio track'});
 const opts=()=>format.locator('option').evaluateAll(el=>el.map(x=>({value:x.value,disabled:x.disabled})));
 assert.equal(await format.inputValue(),'webm');
 assert.equal(await audio.getAttribute('aria-pressed'),'true');
 assert.equal(await page.getByRole('button',{name:'Download WebM'}).isEnabled(),true);
 assert.equal((await opts()).find(x=>x.value==='mp4').disabled,true);
 // Native silent capabilities must be preserved rather than unnecessarily using WASM.
 await audio.click();
 assert.equal(await audio.getAttribute('aria-pressed'),'false');
 assert.equal((await opts()).find(x=>x.value==='mp4').disabled,false);
 const before=network.filter(x=>x.startsWith('/vendor/')).length;
 await format.selectOption('mp4');
 const [d]=await Promise.all([page.waitForEvent('download',{timeout:30000}),page.getByRole('button',{name:'Download MP4'}).click()]);
 await d.saveAs(root+'native-silent.mp4');
 assert.equal(network.filter(x=>x.startsWith('/vendor/')).length,before);
 await page.getByText(/Start new export/).waitFor();
 // A new format cannot retain the previous part completion or success.
 await format.selectOption('webm');
 await page.getByText(/Start new export/).waitFor({state:'hidden'});
 const [w]=await Promise.all([page.waitForEvent('download',{timeout:30000}),page.getByRole('button',{name:'Download WebM'}).click()]);
 await w.saveAs(root+'native-silent.webm');
 assert.equal(network.filter(x=>x.startsWith('/vendor/')).length,before);
 console.log(JSON.stringify({name:"missing-native-audio",initialAudioSoftware:true,nativeSilentMP4:true,nativeSilentWebM:true,resetOnFormatChange:true,noExtraVendorRequests:true,files:[d.suggestedFilename(),w.suggestedFilename()]}));
 await page.close();
}finally{await browser?.close();server.closeAllConnections();server.close();}
