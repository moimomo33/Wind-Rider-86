const {open}=require('./lib');const bot=require('./bot');
(async()=>{const {b,p,errs}=await open();await p.evaluate(()=>{SAVE.intro=1;window.NOBRIEF=1;SAVE.vids={crash:1,lecon1:1,lecon2:1,lecon3:1};SAVE.career=CAREER.length;});
 await p.mouse.click(400,200);await p.waitForTimeout(800);await p.evaluate(()=>{if(CINE.on&&CINE.skip)CINE.skip();});await p.evaluate(bot);
 await p.evaluate(()=>{window._r=render;window._h=drawHUD;render=()=>{};drawHUD=()=>{};CFG.mus=0;});
 const from=+(process.argv[2]||1),to=+(process.argv[3]||22);
 for(let i=from;i<=to;i++){const e0=errs.length;const r=await p.evaluate(i=>{try{toMenu();BOT.tk=1;BOT.tkT=0;const c=CAREER[i];S.camp={i};S.lv=c.lv;S.wl=c.wl;S.game=c.g;start();return 'ok';}catch(e){return 'ERR '+e.stack.slice(0,300);}},i);await p.waitForTimeout(400);
  let q;try{q=await p.evaluate(()=>{try{return botRun(420,{jump:true});}catch(e){return 'ERR '+e.stack.slice(0,400);}});}catch(e){q='X '+e.message.slice(0,200);}
  console.log(i,await p.evaluate(i=>CAREER[i].n,i),r,JSON.stringify(q),errs.slice(e0).join(' || ').slice(0,500));}
 await b.close();})();
