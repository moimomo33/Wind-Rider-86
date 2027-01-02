const {open}=require('./lib');(async()=>{const {b,p,errs}=await open();await p.evaluate(()=>{window.NOBRIEF=1;SAVE.intro=1;window.NOBRIEF=1;SAVE.news=101;});await p.mouse.click(400,200);await p.waitForTimeout(800);
console.log(await p.evaluate(()=>{if(CINE.on&&CINE.skip)CINE.skip();toMenu();S.camp=null;S.game='free';S.lv=0;S.wl=1;start();update(.016);
const L=LVL,o=[];o.push('zone '+L.zone+' start '+S.pos.map(x=>x|0)+' wind '+S.wind.map(x=>x.toFixed(1))+' beach '+(L.beach?JSON.stringify({n:L.beach.n,off:L.beach.off}):'-'));
for(const k of Object.keys(L)){const v=L[k];if(Array.isArray(v)&&v.length&&v.length<60&&typeof v[0]!=='number')o.push(k+' '+v.length+' '+JSON.stringify(v[0]).slice(0,120));}
o.push('cargos '+CARGOS.length+' mobs '+JSON.stringify((L.mobs||[]).map(m=>mobPos(m,0).map(x=>x|0))));
const up=Math.atan2(-S.wind[0],-S.wind[2]);const mob=[];for(const m of L.mobs)for(let t=0;t<200;t+=10){const q=mobPos(m,t);mob.push(q);}
const clr=(x,z)=>{let c=landD(x,z);for(const q of mob)c=Math.min(c,Math.hypot(q[0]-x,q[1]-z)-6);c=Math.min(c,L.zone-20-Math.hypot(x,z));if(L.buoys)for(const q of L.buoys)c=Math.min(c,Math.hypot((q.x??q[0])-x,(q.z??q[1])-z));return c;};
const R=[];for(let x=-L.zone;x<=L.zone;x+=15)for(let z=-L.zone;z<=L.zone;z+=15){if(clr(x,z)<25)continue;for(const sd of[1,-1]){let m=1e9;const pts=[];const F=up+sd*1.571;const f=[Math.sin(F),Math.cos(F)],u=[Math.sin(up),Math.cos(up)];
 const at=(a,b)=>clr(x+f[0]*a+u[0]*b,z+f[1]*a+u[1]*b);let score=1e9;
 for(let a=-20;a<=190;a+=15)score=Math.min(score,at(a,0));for(let a=10;a<=130;a+=15){score=Math.min(score,at(a,a*.8));score=Math.min(score,at(a*.9,-a));}for(let a=-90;a<=90;a+=20)score=Math.min(score,at(a,-80)+6);
 const isl=Math.min(at(-110,-70),at(-60,-50));R.push([Math.min(score,isl-6),score,isl,x,z,sd]);}}
R.sort((a,b)=>b[0]-a[0]);for(const r of R.slice(0,8))o.push(r.map(v=>Math.round(v)).join(' '));return o.join('\n');}));console.log(errs.join('\n'));await b.close();})();
