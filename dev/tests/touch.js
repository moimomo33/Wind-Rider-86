const {open}=require('./lib');(async()=>{const {b,p,errs}=await open();await p.evaluate(()=>{SAVE.intro=1;SAVE.career=0;SAVE.news=9;SAVE.tutoP=0;});await p.mouse.click(400,200);await p.waitForTimeout(800);
await p.evaluate(()=>{if(CINE.on&&CINE.skip)CINE.skip();toMenu();S.camp={i:0};S.firstRun=true;S.game='tuto';S.lv=0;S.wl=1;start();});await p.waitForTimeout(1200);await p.evaluate(()=>document.getElementById('mcGo').click());
const c=await p.context().newCDPSession(p);const T=(t,l,r)=>c.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'?[]:[{x:211,y:l,id:1},{x:633,y:r,id:2}]});
await T('touchStart',190,200);const st=async n=>console.log(n,await p.evaluate(()=>['i'+TUT.i,'live '+TUT.live,'demo '+!!T2.demo,(t2Fwd()*1.94).toFixed(1)+' nds','push '+(S.push||0).toFixed(2),'L '+H.L.tr.toFixed(2)+' R '+H.R.tr.toFixed(2),S.rig.st,t2Say()].join(' | ')));
await p.waitForTimeout(3500);await st('pouces posés');for(let k=0;k<4;k++){await T('touchMove',190+k,200);await p.waitForTimeout(1500);}await st('demo');
await p.click('#skipBtn').catch(()=>{});await T('touchEnd');await p.evaluate(()=>{TUT.pr=0;T2.enjoy=0;T2.demo=null;MAN.on=false;TUT.i=3;TSTEPS[3]._done=1;tutStart();});await T('touchStart',190,200);await p.waitForTimeout(600);
for(let k=1;k<=8;k++){await T('touchMove',190-k*17,200+k*14);await p.waitForTimeout(120);}for(let k=0;k<7;k++){await p.waitForTimeout(700);await st('pousse '+k);}
await p.screenshot({path:'touch.png'});console.log(errs.join('\n')||'ok');await b.close();})();
