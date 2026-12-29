// The pacing bot: plays with the real keys and the real store, much faster than life, and reports how long each step takes.
// It never makes a mistake and never gets lost, so a person is slower. Compare one version with the next, not with a clock.
//   node tests/pace.mjs [seconds of real time to spend, default 45]
import fs from 'node:fs';import path from 'node:path';import {open,OUT} from './game.mjs';
const LIMIT=(+process.argv[2]||45)*1000,{page,errors,close}=await open({width:320,height:180});
await page.evaluate(()=>{const h=__hl;h.start();window.requestAnimationFrame=()=>0;
 const B=window.bot={t:0,rows:[],fire:0,nights:[],stuck:0};const press=(c,on)=>dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code:c}));let turn=1,stuck=0,side=0,lx=0,lz=0;
 const go=(x,z)=>{const P=h.P;let a=Math.atan2(-(x-P.x),-(z-P.z));if(side>0){side-=.1;a+=turn}P.yaw=a;press('KeyW',1);const S=h.fireLv()>0&&P.stam>.25&&!P.winded;press('ShiftLeft',S);if(Math.hypot(P.x-lx,P.z-lz)<.05){if(++stuck>4){side=.6+Math.random()*2;turn=(Math.random()<.5?-1:1)*(.8+Math.random()*1.4);stuck=0;B.stuck++}}else stuck=0;lx=P.x;lz=P.z};
 const buy=()=>{const S=h.S();h.openShop();for(let n=0;n<30;n++){let best=null,bc=1e99;for(const u of h.UPG){const lv=S.upg[u.k]||0,c=Math.ceil(u.base*u.gr**lv);if(lv<u.max&&c<bc&&c<=S.bank){best=['u',u.k];bc=c}}
   const c=Math.ceil(25*1.17**S.helpers.straw);if(h.fireLv()>=2&&S.helpers.straw<25&&c<bc&&c<=S.bank){best=['h','straw'];bc=c}
   if(!best)break;document.querySelector('#shopTabs [data-tab="'+(best[0]==='h'||['basket','hunger','feet'].includes(best[1])?'help':'tools')+'"]').click();const b=document.querySelector(`#shopGrid .item[data-${best[0]}="${best[1]}"]:not(:disabled)`);if(!b)break;b.click()}
  document.querySelector('[data-close=shop]').click()};
 B.run=ms=>{const end=performance.now()+ms;while(performance.now()<end&&B.t<4*3600&&h.S().life<5e6){const P=h.P,N=h.N;
  if(N.phase!=='work'){B.nights.push({night:h.S().night,min:+(B.t/60).toFixed(1),fed:Math.round(N.haul),fire:Math.round(h.S().life)});P.x=0;P.z=-12.5;h.endNight('The bot slept.');document.getElementById('tGo').click();buy();P.x=0;P.z=6;continue}
  const full=P.sack.length>=h.sackCap();if(full||P.home){P.home=P.sack.length>0;if(P.home)go(0,1)}
  if(!P.home){let b=null,bd=1e9;for(const i of h.items)if(i.zi===0&&i.st===0&&i.kind==='glint'){const d=Math.hypot(i.x-P.x,i.z-P.z)*(i.gold?.3:1);if(d<bd){bd=d;b=i}}if(b)go(b.x,b.z);if(N.t>165&&P.sack.length)P.home=true}
  h.tick(3,1/30);B.t+=.1;const f=h.fireLv();while(B.fire<f){B.rows.push({step:h.FIRE[B.fire][1],at:h.FIRE[B.fire][0],min:+(B.t/60).toFixed(1),night:h.S().night});B.fire++}}
  return h.S().life>=5e6||B.t>=4*3600}});
const t0=Date.now();let done=false;while(!done&&Date.now()-t0<LIMIT)done=await page.evaluate(()=>bot.run(2000));
const r=await page.evaluate(()=>({build:__hl.BUILD,min:+(bot.t/60).toFixed(1),life:Math.round(__hl.S().life),rows:bot.rows,nights:bot.nights,stuck:bot.stuck,upg:__hl.S().upg,helpers:__hl.S().helpers}));
const md=[`## Pacing bot, version ${r.build}`,'',`The bot stays on the moor and never opens a field. It played ${r.min} minutes and fed the fire ${r.life.toLocaleString('en')}.`,'','| Fire step | Needs | Minute | Night |','| --- | --- | --- | --- |',...r.rows.map(q=>`| ${q.step} | ${q.at.toLocaleString('en')} | ${q.min} | ${q.night} |`),''].join('\n');
console.log(md);fs.writeFileSync(path.join(OUT,'pace.md'),md);fs.writeFileSync(path.join(OUT,'pace.json'),JSON.stringify(r,null,1));
if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,md);
await close();if(errors.length){console.log('Errors:',errors);process.exit(1)}if(r.rows.length<2){console.log('The bot got nowhere: something basic is broken.');process.exit(1)}process.exit(0);
