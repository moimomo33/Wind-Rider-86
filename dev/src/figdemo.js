/* ===== CARNET : toucher une figure la montre en vrai, dans le jeu, avec le geste synchronisé ===== */
/* pw : impulsion · f : balayages [instant, sens] (±1 même côté, ±2 pouces opposés) · tab/one/no : de … à … · g : [instant du schéma, instant en vol, vitesse] */
const FGD={on:false,k:'',t:0,ph:0,n:0,save:null,cfg:null,gu:0,gk:'SAUT'};
const FDS={'SAUT':{pw:7},'FRONTLOOP':{pw:7.4,f:[[.16,1]],g:[.6,.16,1.3]},'BACKLOOP':{pw:7.4,f:[[.16,-1]],g:[.6,.16,1.3]},'DOUBLE LOOP':{pw:9,f:[[.14,1],[.5,1]],g:[.4,.14,1.94]},'TRIPLE LOOP':{pw:10.4,f:[[.14,1],[.46,1],[.78,1]],g:[.2,.14,1.87]},
 'FLAKA':{pw:7,f:[[.16,2]],g:[.6,.16,1.3]},'SPOCK':{pw:7,f:[[.16,-2]],g:[.6,.16,1.3]},'720':{pw:8.6,f:[[.14,2],[.5,2]],g:[.4,.14,1.94]},'CORKSCREW':{pw:9,f:[[.14,1],[.48,2]],g:[.35,.14,2.05]},
 'TABLE TOP':{pw:8,tab:[.16,1],g:[.4,.16,1.55]},'UNE MAIN':{pw:7.6,one:[.2,1],g:[.5,.2,1.38]},'SANS LES MAINS':{pw:8,no:[.25,.95],g:[.6,.25,1.1]},'AIR JIBE':{pw:7.6,aj:.2,g:[.5,.15,1.6]},
 'JIBE AU PLANING':{w:'jibe'},'CUTBACK':{w:'cut',lv:'wissant',wl:2},'360 CARVÉ':{w:'360',lv:'leman'}};
/* la partie du joueur est mise de côté : rien de la démonstration n'y est écrit */
{const _s=saveGame;saveGame=function(){if(FGD.on)return;return _s.apply(this,arguments);};
 const _e=earn;earn=function(){if(FGD.on)return;return _e.apply(this,arguments);};
 const _k=trkSeen;trkSeen=function(){if(FGD.on)return false;return _k.apply(this,arguments);};}
function fgdSeed(){const A=FDS[FGD.k];if(!FGD.home)FGD.home=S.pos.slice();S.air=false;S.loop={type:0,ang:0,done:0};S.aj=null;S.md=0;S.pos=FGD.home.slice();S.yaw=t2Up()+1.72;S.vel=[Math.sin(S.yaw)*9.5,0,Math.cos(S.yaw)*9.5];S.omega=0;S.u=9.5;S.p=1;Object.assign(S.rig,{st:'up',t:0,psi:.05,phi:0,th:.5,psiV:0,grace:1.2});S.side=S.sS=1;S.count=0;S.wake=[];S.crashes=0;S.spinAcc=0;S.wsRaw=1;S.asT=0;S.hmap=0;ST.jibeT=0;T2.sg=null;FGX.card=null;FGX.hist=[];FGX.spA=FGX.spT=FGX.lay=0;trkReset();FGD.ph=0;FGD.t=0;S.cam.eye=V.add(S.pos,[-Math.sin(S.yaw)*8,3,-Math.cos(S.yaw)*8]);S.cam.tgt=S.pos.slice();void A;}
function fgdHands(u){MAN.on=true;MAN.steer=0;for(const h of[H.L,H.R]){h.raw=h.touch=h.held=true;h.relT=0;h.tl=0;h.vl=0;h.tr=u;}}
function fgdTick(dt){const D=FGD,A=FDS[D.k];D.t+=dt;if(TEACH.on)teachEnd(false);ACT.cd=9;ACT.msg=null;if(D.ph!==1)S.jumpCD=.5;S.count=0;
 if(S.rig.st!=='up'&&!S.air){D.bad=(D.bad||0)+dt;if(D.bad>1.1){D.bad=0;fgdSeed();}return;}D.bad=0;
 if(D.ph===3){/* on repart un peu, puis on recommence */t2Ctrl(1.72,1,1,1);if(D.t>2.1){D.n++;D.ph=0;D.t=0;FGX.card=null;if(D.n%3===0||A.w||landD(S.pos[0],S.pos[2])<60)fgdSeed();}return;}
 if(A.w){fgdWater(dt,A);return;}
 if(D.ph===0){t2Ctrl(1.72,1,1,1);D.gk='SAUT';D.gu=clamp(D.t-1.5+.52,0,.52);if(D.t>1.5&&S.u>5){D.ph=1;D.t=0;S.jumpCD=0;launch(A.pw/gb().jump,'pop');}return;}
 if(S.air){const t=S.airT,left=airLeft(.7),off=q=>A.no&&t>A.no[0]&&t<A.no[1]&&left>.28||A.one&&q==='R'&&t>A.one[0]&&t<A.one[1]&&left>.22;fgdHands(.15);for(const q of'LR'){const h=H[q];if(off(q)){h.raw=false;h.relT=FGD['r'+q]=(FGD['r'+q]||0)+dt;h.touch=h.held=h.relT<.35;}else FGD['r'+q]=0;if(A.tab&&t>A.tab[0]&&t<A.tab[1]&&left>.3)h.tr=q==='L'?1:.05;}
  (A.f||[]).forEach(([a,d],i)=>{if(t>=a&&!(D.done>>i&1)){D.done|=1<<i;FGX.arm=true;FGX.cd=0;H.L.flkT=H.R.flkT=.22;if(Math.abs(d)===1)H.L.flk=H.R.flk=d*(thumbOf(frontKey())==='R'?1:-1);else{H.R.flk=Math.sign(d);H.L.flk=-Math.sign(d);}}});
  if(A.aj&&t>=A.aj&&!D.done){D.done=1;try{manualFlip();}catch(e){}}
  if(A.g){if(t>A.g[1]-.1||t>.25){D.gk=D.k;D.gu=clamp(A.g[0]+(t-A.g[1])*A.g[2],0,2.19);}}else D.gu=Math.min(1.2,.52+t);return;}
 D.done=0;D.ph=3;D.t=0;fgdHands(.3);}
function fgdWater(dt,A){const D=FGD;D.gk=D.k;if(D.ph===0){t2Ctrl(A.w==="cut"?2.05:1.72,1,1,A.w==="cut"?0:1);D.gu=0;const sl=S.wv?Math.hypot(S.wv[1],S.wv[2]):0;if(D.t>1.4&&(A.w!=='cut'||sl>.2||D.t>12)){D.ph=1;D.t=0;D.y0=S.yaw;T2.sg={d:t2Twa()>=0?1:-1,s:S.side};}return;}
 if(A.w==='jibe'){const t=D.t;t2Ctrl(t<2?2.6:t<4?3.9:4.5,t<2||t>4?1:.9,1,1);D.gu=clamp(.3+t*.42,0,2.1);if(t>5.4){T2.sg=null;D.ph=3;D.t=0;}}
 else if(A.w==='cut'){const d=T2.sg.d;t2Ctrl(1.1,1,1,1);MAN.steer=d;if(D.t<1.15)S.omega=-d*1.5*sm01(0,.2,D.t);D.gu=clamp(.3+D.t*.9,0,2.1);if(D.t>1.35){T2.sg=null;D.ph=3;D.t=0;}}
 else{const d=T2.sg.d;t2Ctrl(1.72+Math.min(6.9,D.t*FGD_W),1,1,1);D.gu=clamp(.2+D.t*.4,0,1.85);if(D.t>7.2/FGD_W+.6){T2.sg=null;D.ph=3;D.t=0;}void d;}}
var FGD_W=1.1;
{const _u=update;update=function(dt){if(FGD.on&&S.mode==='play'){const k=S.air&&FGD.ph===1?.62:1;dt*=k;try{fgdTick(dt);}catch(e){console.log('démo '+e.message);}}return _u(dt);};}
/* ---------- habillage ---------- */
{const d=document.createElement('div');d.id='fgd';d.style.display='none';d.innerHTML='<div class="ft"><button class="small alt" id="fdB">◂ CARNET</button><b id="fdN"></b><span><button class="small alt" id="fdP" aria-label="Figure précédente">◂</button><button class="small alt" id="fdX" aria-label="Figure suivante">▸</button></span></div><canvas id="fdC" width="420" height="270"></canvas><button id="fdG">ESSAYER ▸</button>';document.body.appendChild(d);
 const st=document.createElement('style');st.textContent=`#fgd{position:fixed;inset:0;z-index:60;touch-action:none}#fgd .ft{position:absolute;left:max(14px,env(safe-area-inset-left));right:max(14px,env(safe-area-inset-right));top:10px;display:flex;align-items:center;justify-content:space-between;gap:10px}#fgd .ft b{font:900 20px/1.1 Orbitron,sans-serif;color:#ffd23a;text-shadow:0 2px 8px #12041f,0 0 2px #12041f;text-align:center}#fgd .ft span{display:flex;gap:8px}#fgd button{margin:0}#fgd .small{min-height:40px;min-width:44px}#fdC{position:absolute;left:max(14px,env(safe-area-inset-left));bottom:14px;width:168px;height:108px;background:rgba(18,4,31,.66);border-radius:10px}#fdG{position:absolute;right:max(14px,env(safe-area-inset-right));bottom:16px}#trkP .tc{cursor:pointer;font:inherit;width:100%;margin:0;box-shadow:none;clip-path:none;letter-spacing:0}#trkP .tc em{margin-left:auto;font:900 15px sans-serif;color:#18e0ff}body.fgdon #pauseBtn,body.fgdon #calBtn,body.fgdon #flipBtn,body.fgdon #skipBtn,body.fgdon #flowBtn{visibility:hidden}`;document.head.appendChild(st);
 for(const e of['pointerdown','touchstart','mousedown'])d.addEventListener(e,x=>{x.stopPropagation();if(x.target.tagName!=='BUTTON'&&x.cancelable)x.preventDefault();},{passive:false});
 const stp=q=>{const i=TRKL.findIndex(t=>t[0]===FGD.k);figDemo(TRKL[(i+q+TRKL.length)%TRKL.length][0]);};
 $('#fdB').onclick=()=>{const k=FGD.k;figEnd();go('#trkP');trkUI();const c=$('#trkP').querySelector('.tc[data-f="'+k+'"]');c&&c.scrollIntoView({block:'center'});};$('#fdP').onclick=()=>stp(-1);$('#fdX').onclick=()=>stp(1);
 $('#fdG').onclick=()=>{const k=FGD.k,A=FDS[k];figEnd();S.camp=null;S.daily=null;S.lv=LVI(A.lv||'miami');S.wl=A.wl||1;S.game='free';S.from='#menu';start();FGX.tip={k,t:16};};}
function figDemo(k){const A=FDS[k];if(!A)return;const nb=window.NOBRIEF;if(!FGD.on){FGD.save=JSON.stringify(SAVE);FGD.cfg=[CFG.trk,CFG.airh];}FGD.on=true;CFG.trk=CFG.airh=1;SAVE.jumpsN=99;window.NOBRIEF=1;Object.assign(FGD,{k,n:0,done:0,home:null,bad:0,gk:A.w?k:'SAUT',gu:0});S.camp=null;S.daily=null;S.weekly=null;S.lv=LVI(A.lv||'miami');S.wl=A.wl||2;S.game='free';for(const p of PANELS)show(p,0);start();window.NOBRIEF=nb;fgdSeed();$('#fdN').textContent=k;$('#fgd').style.display='block';document.body.classList.add('fgdon');fgdDraw();}
function figEnd(){if(!FGD.on)return;FGD.on=false;t2CtrlOff();T2.sg=null;S.air=false;toMenu();const o=JSON.parse(FGD.save);for(const k of Object.keys(SAVE))delete SAVE[k];Object.assign(SAVE,o);[CFG.trk,CFG.airh]=FGD.cfg;FGX.card=null;S.pops=[];S.msgT=0;JU.call=null;if(JU.rec)JU.rec.vd=0;$('#fgd').style.display='none';document.body.classList.remove('fgdon');}
function fgdDraw(){if(fgdDraw.r)return;fgdDraw.r=1;const c=$('#fdC').getContext('2d');(function f(){if(!FGD.on){fgdDraw.r=0;return;}if(S.mode==='pause'&&!document.hidden){show('#pause',0);S.mode='play';}c.setTransform(2.5,0,0,2.5,0,0);c.clearRect(0,0,168,108);taGest(c,84,56,FGD.gk,FGD.gu,1.45);requestAnimationFrame(f);})();}
/* les cartes du carnet deviennent des boutons */
{const _u=trkUI;trkUI=function(){const r=_u.apply(this,arguments);$('#trkP').querySelectorAll('.tc').forEach(e=>{const k=e.querySelector('canvas').dataset.k;e.dataset.f=k;e.setAttribute('role','button');e.tabIndex=0;const i=document.createElement('em');i.textContent='▶';e.appendChild(i);e.onclick=()=>{sfxUI('ok');figDemo(k);};});return r;};}
{const _g=goBack;goBack=function(){if(FGD.on){$('#fdB').click();return true;}return _g.apply(this,arguments);};}
/* pendant la démonstration : ni compteurs ni messages, seulement le rider et le geste */
{const _d=drawHUD;drawHUD=function(){if(FGD.on){ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);return;}return _d.apply(this,arguments);};}
