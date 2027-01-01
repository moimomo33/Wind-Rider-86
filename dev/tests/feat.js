const {open}=require('./lib');const bot=require('./bot');
(async()=>{const {b,p,errs}=await open();const ok=(n,c,x='')=>console.log((c?'✅':'❌')+' '+n+' '+x);
 await p.evaluate(()=>{SAVE.intro=1;window.NOBRIEF=1;SAVE.vids={crash:1,visite:1,lecon1:1,lecon2:1,lecon3:1,vex:1,retour:1};});await p.mouse.click(400,200);await p.waitForTimeout(700);await p.evaluate(()=>{if(CINE.on&&CINE.skip)CINE.skip();});await p.evaluate(bot);
 await p.evaluate(()=>{window._r=render;render=()=>{};CFG.mus=0;});
 const ev=f=>p.evaluate(f);
 // cassettes : présentes, atteignables, ramassables sur chaque spot
 for(const id of ['miami','wissant','concarneau','leman','hawaii','storm']){const r=await p.evaluate(id=>{toMenu();SAVE.k7={};S.camp=null;S.game='free';S.lv=LVI(id);S.wl=1;start();const n=K7.l.length,min=Math.min(...K7.l.map(k=>landD(k.x,k.z))),far=Math.max(...K7.l.map(k=>Math.hypot(k.x,k.z)));const c0=SAVE.cash;let g=0;while(K7.l.length&&g++<9){const k=K7.l[0];S.pos=[k.x,0,k.z];S.vel=[0,0,0];update(1/60);}return [n,+min.toFixed(1),Math.round(far),LVL.zone,K7.l.length,SAVE.k7[id],SAVE.cash-c0];},id);ok('cassettes '+id,r[0]===5&&r[1]>3&&r[2]<r[3]-5&&r[4]===0&&r[5]===31,JSON.stringify(r));}
 // événements
 for(const k of ['sprint','photo','shark','ufo']){const r=await p.evaluate(k=>{toMenu();S.camp=null;S.game='free';S.lv=0;S.wl=1;CFG.amb=k==='ufo'?3:0;start();botRun(10);const mr=Math.random;const pool=AMBLOOK&&AMBLOOK.night?['sprint','photo','shark','ufo','ufo']:['sprint','photo','shark'];EV.last=-1;Math.random=()=>(pool.indexOf(k)+.5)/pool.length;let t=0;while(!evStart()&&t++<20){botRun(1);}Math.random=mr;const c0=SAVE.cash,e=EV.c;if(!e)return 'non démarré';const kk=e.k;let n=0;while(EV.c&&n++<60){if(kk==='sprint'&&n>4){S.pos=[e.x,0,e.z];}if(kk==='photo'&&n===3)trick('FRONTLOOP',1500);if(kk==='ufo'){for(let i=0;i<60&&EV.c;i++){S.pos=[e.x,0,e.z];update(1/60);}}else botRun(1);}CFG.amb=0;return [kk,n,Math.round(SAVE.cash-c0),S.mode];},k);ok('événement '+k,Array.isArray(r)&&r[0]===k&&r[2]>60,JSON.stringify(r));}
 // flow
 ok('flow',...(await ev(()=>{toMenu();S.game='free';S.lv=0;start();botRun(12);FLOW.v=100;const v0=Math.hypot(S.vel[0],S.vel[2]);flowGo();const on=FLOW.on;botRun(5);const v1=Math.hypot(S.vel[0],S.vel[2]);botRun(5);return [on===8&&v1>v0&&FLOW.on===0,v0.toFixed(1)+'→'+v1.toFixed(1)];})));
 ok('flow absent du tuto',await ev(()=>{toMenu();S.game='tuto';S.lv=0;start();FLOW.v=100;flowGo();return FLOW.on===0;}));
 // recommencer depuis pause et fin : ciel, vague, parcours, course
 for(const [g,lv,wl] of [['sky','sky',1],['tsu','tsunami',1],['parc','fjord',1],['race','miami',1],['tuto','miami',1]]){const r=await p.evaluate(([g,lv,wl])=>{toMenu();if(g==='tsu')tsuStart();else if(g==='sky')skyStart('sky');else{S.camp=null;S.lv=LVI(lv);S.wl=wl;S.game=g;start();}botRun(25);pause();const m=S.mode;$('#bRestart').click();const a=[S.mode,g==='sky'?SKY.prog:g==='tsu'?Math.round(TSU.d)+(TSU.on?'':'!'):g==='race'?S.count:g==='parc'?PARC.gate:TUT.i];botRun(5);return [m,...a,S.mode];},[g,lv,wl]);ok('recommencer '+g,r[0]==='pause'&&r[1]==='play'&&r[3]==='play',JSON.stringify(r));}
 // touche retour
 const esc=()=>p.keyboard.press('Escape');await ev(()=>{toMenu();S.from='#menu';S.game='free';S.lv=0;start();});await esc();ok('retour → pause',await ev(()=>S.mode==='pause'));await esc();ok('retour → reprendre',await ev(()=>S.mode==='play'));
 await ev(()=>{toMenu();go('#opt');});await esc();ok('retour ferme les options',await ev(()=>getComputedStyle($('#opt')).display==='none'));await ev(()=>{go('#jour');jourUI();});await p.waitForTimeout(60);ok('journal',await ev(()=>document.querySelectorAll('#jour .jt').length===31));await esc();await p.waitForTimeout(60);ok('retour quitte le journal',await ev(()=>getComputedStyle($('#menu')).display!=='none'));
 // difficulté
 ok('difficulté',...(await ev(()=>{const r=[];for(const d of[0,1,2]){CFG.diff=d;toMenu();S.camp={i:2};S.lv=0;S.wl=1;S.game='race';start();r.push(+AI[3].p.sk.toFixed(3));}CFG.diff=1;S.camp=null;return [r[0]<r[1]&&r[1]<r[2],r.join(' ')];})));
 // ambiances carrière puis retour menu
 ok('ambiance remise à zéro au menu',await ev(()=>{S.camp={i:16};S.lv=0;S.wl=1;S.game='race';start();const a=!!AMBLOOK&&AMBLOOK.night;toMenu();return a&&!AMBLOOK;}));
 // vieille sauvegarde
 await p.evaluate(()=>{const o=JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>/save/i.test(k))||'x')||'{}');for(const k of['k7','tsu','vids','evn'])delete o[k];window._k=Object.keys(localStorage);});ok('clés',true,await ev(()=>window._k.join()));
 console.log(errs.join('\n')||'aucune erreur JS');await b.close();})();
