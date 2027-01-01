const {open}=require('./lib');const bot=require('./bot');
(async()=>{const {b,p,errs}=await open();await p.evaluate(()=>{SAVE.intro=1;window.NOBRIEF=1;SAVE.career=CAREER.length;});
 await p.mouse.click(400,200);await p.waitForTimeout(800);await p.evaluate(()=>{if(CINE.on&&CINE.skip)CINE.skip();});await p.evaluate(bot);
 await p.evaluate(()=>{window._r=render;render=()=>{};drawHUD=()=>{};CFG.mus=0;CFG.all=1;});
 console.log(await p.evaluate(()=>MODES.map(m=>m[0]).join()+' | '+LEVELS.map((l,i)=>i+l.id+(l.only?'('+l.only+')':'')).join()));
 const L=await p.evaluate(()=>LEVELS.map(l=>l.only||''));
 for(let lv=0;lv<L.length;lv++){for(const g of ['free','chrono','race','style','surv','parc','koth']){
  if(L[lv]&&L[lv]!==g)continue;if((g==='surv'||g==='parc'||g==='koth')&&!L[lv]&&lv>0)continue;
  const e0=errs.length;const q=await p.evaluate(([lv,g])=>{try{toMenu();S.camp=null;S.lv=lv;S.wl=2;S.game=g;start();const lv2=S.lv;const r=botRun(g==='race'?300:240,{jump:true});return lv2+' '+JSON.stringify(r);}catch(e){return 'ERR '+e.stack.slice(0,500);}},[lv,g]);
  console.log('M',lv,g,q,errs.slice(e0).join('|').slice(0,300));}}
 await b.close();})();
