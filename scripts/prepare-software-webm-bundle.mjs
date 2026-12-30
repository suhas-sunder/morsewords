#!/usr/bin/env node
// Explicit, private staging only. Never pulled by a normal site build.
import fs from "node:fs/promises";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {createHash} from "node:crypto";

const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const docs=path.join(repo,"docs/third-party/libav-webm-6.7.7.1.1");
const [sourceDir,runtimeDir,outputArg]=process.argv.slice(2);
if(!sourceDir||!runtimeDir||!outputArg||process.argv.length!==5)throw Error("Usage: node scripts/prepare-software-webm-bundle.mjs <exact source directory> <exact runtime directory> <new private staging directory outside repository>");
const parent=await fs.realpath(path.dirname(path.resolve(outputArg)));
const out=path.join(parent,path.basename(path.resolve(outputArg)));
const realRepo=await fs.realpath(repo);
if(out===realRepo||out.startsWith(realRepo+path.sep))throw Error("Staging output must remain outside the repository/public build.");
try{await fs.lstat(out);throw Error("Output already exists; refusing to overwrite.");}catch(e){if(e.code!=="ENOENT")throw e;}
const manifest=JSON.parse(await fs.readFile(path.join(docs,"manifest.json"),"utf8"));
async function verify(file,record){
 const bytes=await fs.readFile(file);
 const hash=createHash("sha256").update(bytes).digest("hex");
 if(bytes.length!==record.size||hash!==record.sha256)throw Error("Hash/size mismatch: "+record.name);
}
const files=[];
for(const [kind,dir] of [["source",sourceDir],["runtime",runtimeDir]]){
 for(const record of manifest[kind]){
   if(path.basename(record.name)!==record.name)throw Error("Invalid manifest member name");
   const file=path.join(dir,record.name);
   await verify(file,record);
   files.push({kind,file,record});
 }
}
// Confirm the exact upstream notice is still inside the actual packaged glue.
const glue=await fs.readFile(path.join(runtimeDir,"libav-6.7.7.1.1-webm.wasm.mjs"));
const notice=await fs.readFile(path.join(docs,"UPSTREAM-NOTICES.txt"),"utf8");
if(!glue.toString("utf8").startsWith(notice.trimEnd()))throw Error("Upstream license notice mismatch");
const tmp=await fs.mkdtemp(path.join(parent,".webm-staging-"));
try{
 await fs.mkdir(path.join(tmp,"source"));await fs.mkdir(path.join(tmp,"runtime"));
 for(const {kind,file,record} of files){
   const dest=path.join(tmp,kind,record.name);await fs.copyFile(file,dest);await verify(dest,record);
 }
 for(const name of ["manifest.json","UPSTREAM-NOTICES.txt","REBUILD.md"])await fs.copyFile(path.join(docs,name),path.join(tmp,name));
 await fs.writeFile(path.join(tmp,"HOLD.txt"),"Private staging only. Public distribution and fallback activation are not approved. See REBUILD.md.\n");
 await fs.rename(tmp,out);
 console.log(JSON.stringify({status:"HOLD",files:files.length,sourceBytes:manifest.source.reduce((a,x)=>a+x.size,0),runtimeBytes:manifest.runtime.reduce((a,x)=>a+x.size,0),manifest:true,notice:true}));
}catch(e){await fs.rm(tmp,{recursive:true,force:true});throw e;}
