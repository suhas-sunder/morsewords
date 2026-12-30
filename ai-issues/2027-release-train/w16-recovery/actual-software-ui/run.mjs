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
 for(const row of [{name:'default-off',native:false,path:'/'},{name:'native-first',native:true,path:'/diagnostic'},{name:'missing-vendor',native:false,path:'/diagnostic'},{name:'software',native:false,path:'/diagnostic'}]){
   mode=row.name;network=[];
   const page=await browser.newPage({acceptDownloads:true,viewport:{width:390,height:844}});
   page.on('pageerror',e=>console.error('PAGE_ERROR',e.message));
   await page.addInitScript(({native})=>{for(const k of native?['MediaRecorder']:['VideoEncoder','AudioEncoder','MediaRecorder'])Object.defineProperty(window,k,{value:undefined,configurable:true});Object.defineProperty(HTMLCanvasElement.prototype,'captureStream',{value:undefined,configurable:true});},row);
   await page.goto('http://127.0.0.1:43453'+row.path);
   const input=page.getByLabel('Message to turn into a Morse code video');
   await input.fill('SOS');
   const audio=page.getByRole('button',{name:'Include audio track'});
   await page.getByRole('radio',{name:/720p/}).click();
   await page.waitForFunction(sel=>!document.querySelector(sel).disabled,selector,{timeout:45000});
   const format=page.getByLabel('Video format');
   const selected=await format.inputValue();
   const opts=await format.locator('option').evaluateAll(el=>el.map(x=>({value:x.value,disabled:x.disabled,text:x.textContent})));
   const enabled=await page.getByRole('button',{name:/^Download (WebM|MP4)$/}).isEnabled();
   console.log(JSON.stringify({name:row.name,selected,opts,enabled,audio:await audio.getAttribute('aria-pressed'),vendorRequests:network.filter(x=>x.startsWith('/vendor/')).length}));
   assert.equal(await audio.getAttribute('aria-pressed'),'true');
   if(row.name==='default-off'){assert.equal(enabled,false);assert(!network.some(x=>x.startsWith('/vendor/')));}
   if(row.name==='native-first'){assert.equal(enabled,true);assert(!network.some(x=>x.startsWith('/vendor/')));}
   if(row.name==='missing-vendor')assert.equal(enabled,false);
   if(row.name==='software'){
     assert.equal(selected,'webm');assert.equal(enabled,true);assert(opts.find(x=>x.value==='mp4').disabled);
     const before=network.filter(x=>x.startsWith('/vendor/')).length;
     // New unsupported settings cannot retain software capability.
     await page.getByRole('radio',{name:/4K/i}).click();
     await page.waitForFunction(sel=>!document.querySelector(sel).disabled,selector);
     assert.equal(await page.getByRole('button',{name:'Download WebM'}).isDisabled(),true);
     await page.getByRole('radio',{name:/720p/}).click();
     await page.waitForFunction(sel=>!document.querySelector(sel).disabled,selector);
     assert.equal(await page.getByRole('button',{name:'Download WebM'}).isEnabled(),true);
     assert.equal(network.filter(x=>x.startsWith('/vendor/')).length,before,'positive probe cache missed');
     const btn=page.getByRole('button',{name:'Download WebM'});
     const [download]=await Promise.all([page.waitForEvent('download',{timeout:45000}),btn.click()]);
     await download.saveAs(root+'short.webm');
     console.log(JSON.stringify({name:'short',filename:download.suggestedFilename(),bytes:(await fs.stat(root+'short.webm')).size}));
     await page.waitForFunction(()=>!Array.from(document.querySelectorAll('button')).find(x=>x.textContent.trim()==='Download WebM').disabled);
     const source=Array(15).fill('SOS').join(' ');
     await input.fill(source);
     const dls=[];const pending=[];
     page.on('download',d=>{const index=dls.push(d);pending.push(d.saveAs(root+'part'+index+'.webm'));});
     await btn.click();
     await page.getByText(/Start new export/).waitFor({timeout:150000});
     await Promise.all(pending);
     assert(dls.length>=2);
     console.log(JSON.stringify({name:'multipart',source,files:dls.map(d=>d.suggestedFilename()),parts:dls.length,status:await page.locator('body').innerText().then(t=>t.split('\n').filter(x=>/ordered files|downloaded|parts of at most|part limit/.test(x)).slice(-10))}));
   }
   await page.close();
 }
}finally{await browser?.close();server.closeAllConnections();server.close();}
