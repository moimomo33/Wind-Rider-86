const {open}=require('./lib');const bot=require('./bot');
(async()=>{const {b,p,errs}=await open();await p.evaluate(()=>{SAVE.intro=1;});await p.mouse.click(400,200);await p.waitForTimeout(800);await p.evaluate(()=>{if(CINE.on&&CINE.skip)CINE.skip();});await p.evaluate(bot);
 // pilote : cap vers +x en évitant
 await p.evaluate(()=>{window.botTarget=()=>{let z=S.pos[2],best=1e9,bz=z;for(let o=-22;o<=22;o+=2){let c=Math.abs(o)*.25;const zz=S.pos[2]+o;for(const i of TSU.it){const dx=i.x-S.pos[0];if(dx<-2||dx>45)continue;const d=Math.abs(i.z-zz);if(['rock','box','buoy','boat'].includes(i.k)){if(d<i.r+3)c+=40*(1-dx/60);}else if(d<2.5)c-=6;}if(c<best){best=c;bz=zz;}}return [S.pos[0]+24,bz];};tsuStart();});
 await p.waitForTimeout(700);await p.screenshot({path:'ts0.png'});
 const run=(t)=>p.evaluate(t=>{const r=render,h=drawHUD;render=()=>{};drawHUD=()=>{};botRun(t,{jump:false});render=r;drawHUD=h;return JSON.stringify({d:Math.round(TSU.d),gap:Math.round(TSU.gap),v:+TSU.v.toFixed(1),u:+S.u.toFixed(1),k7:TSU.k7,rings:TSU.rings,it:TSU.it.length,mode:S.mode,rig:S.rig.st});},t);
 await p.evaluate(()=>{setInterval(()=>{if(S.mode==='play')botStep(.03)},30);});
 console.log(await run(8));await p.waitForTimeout(500);await p.screenshot({path:'ts1.png'});
 for(let i=0;i<8;i++)console.log(await run(20));
 await p.evaluate(()=>{if(TSU.on)TSU.wx=S.pos[0]-22;});await p.waitForTimeout(350);await p.screenshot({path:'ts2.png'});
 await p.evaluate(()=>{if(TSU.on)TSU.wx=S.pos[0]-7;});await p.waitForTimeout(1000);await p.screenshot({path:'ts3.png'});await p.waitForTimeout(6000);await p.screenshot({path:'ts4.png'});
 console.log(errs.join('\n')||'ok');await b.close();})();
