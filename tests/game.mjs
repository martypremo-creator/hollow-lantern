// Opens the game in headless Chromium. `errors` fills with anything that goes wrong on the page.
import {chromium} from 'playwright';import fs from 'node:fs';import path from 'node:path';import {serve,ROOT} from './serve.mjs';
export const OUT=path.join(ROOT,'tests','out');fs.mkdirSync(OUT,{recursive:true});
export async function open({width=1280,height=720}={}){
 const server=await serve(),url=`http://127.0.0.1:${server.address().port}/`;
 const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const ctx=await browser.newContext({viewport:{width,height}}),errors=[];
 await ctx.route('https://cdn.jsdelivr.net/npm/three@0.178.0/**',r=>r.fulfill({path:path.join(ROOT,'node_modules/three',new URL(r.request().url()).pathname.replace('/npm/three@0.178.0/','')),contentType:'text/javascript',headers:{'access-control-allow-origin':'*'}}));
 await ctx.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.fulfill({body:'',contentType:'text/css'}));
 await ctx.route('https://github.com/**',r=>r.fulfill({body:'ok',contentType:'text/html'}));
 const page=await ctx.newPage();page.on('pageerror',e=>errors.push(String(e.stack||e).slice(0,400)));page.on('console',m=>{if(m.type()==='error'&&!/pointer ?lock/i.test(m.text()))errors.push(m.text())});
 await page.goto(url);try{await page.waitForFunction(()=>window.__hl,null,{timeout:20000,polling:200})}catch(e){console.log('The game did not start.',errors);await browser.close();process.exit(1)}
 return{page,ctx,errors,url,close:async()=>{await browser.close();server.close()}}}
