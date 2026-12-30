import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const root='/tmp/w16-ui-capability/';
const repo='/tmp/morse-w16-recovery-20261229/';
const require=createRequire(repo+'package.json');
const {chromium}=require('playwright');
const server=createServer(async(req,res)=>{
  if(req.url==='/'){res.setHeader('Content-Type','text/html');res.end('<style>@font-face{font-family:"Space Mono";font-weight:700;src:url(/mono.woff2)}@font-face{font-family:"DM Sans";font-weight:800;src:url(/sans.woff2)}</style><div id="root"></div><script type="module" src="/entry.js"></script>');}
  else if(req.url==='/entry.js'){res.setHeader('Content-Type','text/javascript');res.end(await fs.readFile(root+'entry.js'));}
  else if(req.url==='/mono.woff2'||req.url==='/sans.woff2'){res.setHeader('Content-Type','font/woff2');res.end(await fs.readFile(repo+'build/client/assets/'+(req.url.includes('mono')?'space-mono-latin-700-normal-mWgeinG7.woff2':'dm-sans-latin-700-normal-DvUfVpUG.woff2')));}
  else{res.statusCode=404;res.end();}
});
await new Promise(r=>server.listen(43449,'127.0.0.1',r));let browser;
try {
browser=await chromium.launch({executablePath:'/workspace/scratch/42d925a9844e/morse-webkit-browsers/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox','--disable-dev-shm-usage']});
for(const mode of ['no-both','no-audio','no-video']){
 const page=await browser.newPage({acceptDownloads:true,viewport:{width:390,height:844}});
 page.on('pageerror',e=>console.error('PAGE_ERROR',e));
 await page.addInitScript(mode=>{
   Object.defineProperty(window,'MediaRecorder',{value:undefined,configurable:true});
   Object.defineProperty(HTMLCanvasElement.prototype,'captureStream',{value:undefined,configurable:true});
   if(mode==='no-audio')Object.defineProperty(window,'AudioEncoder',{value:undefined,configurable:true});
   if(mode==='no-video')Object.defineProperty(window,'VideoEncoder',{value:undefined,configurable:true});
 },mode);
 await page.goto('http://127.0.0.1:43449/');
 await page.getByLabel('Message to turn into a Morse code video').fill('SOS');
 const format=page.getByLabel('Video format');
 const audio=page.getByRole('button',{name:'Include audio track'});
 assert.equal(await audio.getAttribute('aria-pressed'),'true');
 assert.equal((await page.evaluate(()=>window.bookSupport())).audioTrackSupported,true);
 await page.getByRole('radio',{name:/720p/}).click();
 await page.waitForFunction(()=>!document.querySelector('select[aria-label="Video format"]').disabled);
 if(mode!=='no-both'){
   assert.equal(await page.getByRole('button',{name:/^Download (WebM|MP4)$/}).isDisabled(),true);
   assert.equal(await audio.getAttribute('aria-pressed'),'true');
   await audio.click();
   assert.equal(await audio.getAttribute('aria-pressed'),'false');
 }
 if(mode==='no-video'){
   assert.equal(await page.getByRole('button',{name:/^Download (WebM|MP4)$/}).isDisabled(),true);
   console.log(JSON.stringify({mode,noDownload:true,liveBookAudio:true}));await page.close();continue;
 }
 for(const f of ['webm','mp4']){
   await format.selectOption(f);
   const dlButton=page.getByRole('button',{name:'Download '+(f==='webm'?'WebM':'MP4')});
   assert.equal(await dlButton.isEnabled(),true);
   const [d]=await Promise.all([page.waitForEvent('download',{timeout:30000}),dlButton.click()]);
   await d.saveAs(root+mode+'.'+f);
   console.log(JSON.stringify({mode,format:f,filename:d.suggestedFilename(),bytes:(await fs.stat(root+mode+'.'+f)).size,requestedAudio:await audio.getAttribute('aria-pressed'),liveBookAudio:true}));
 }
 await page.close();
}

// Planted delayed 1080p rejection: the new 720p success must stay active
// after older responses resolve, without changing the requested audio setting.
const stale=await browser.newPage({viewport:{width:1440,height:960}});
await stale.addInitScript(()=>{
  const actual=VideoEncoder.isConfigSupported.bind(VideoEncoder);
  let delayed=0,resolved=0;
  Object.defineProperty(window,'raceCounters',{get:()=>({delayed,resolved})});
  VideoEncoder.isConfigSupported=async config=>{
    if(config.width===1920){
      delayed++;
      await new Promise(r=>setTimeout(r,650));
      resolved++;
      return {supported:false,config};
    }
    return actual(config);
  };
});
await stale.goto('http://127.0.0.1:43449/');
await stale.getByLabel('Message to turn into a Morse code video').fill('SOS');
await stale.waitForFunction(()=>window.raceCounters.delayed>0);
await stale.getByRole('radio',{name:/720p/}).click();
await stale.waitForFunction(()=>!document.querySelector('select[aria-label="Video format"]').disabled);
await stale.getByLabel('Video format').selectOption('webm');
assert.equal(await stale.getByRole('button',{name:'Download WebM'}).isEnabled(),true);
await stale.waitForTimeout(3500);
assert.equal(await stale.getByRole('button',{name:'Download WebM'}).isEnabled(),true);
assert.equal(await stale.getByRole('button',{name:'Include audio track'}).getAttribute('aria-pressed'),'true');
console.log(JSON.stringify({mode:'stale-1080p-rejection',...await stale.evaluate(()=>window.raceCounters),selected:'webm',enabledAfterOldResult:true}));
await stale.close();
} finally {await browser?.close();server.close();}
