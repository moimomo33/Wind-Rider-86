/* ================= TUTO EN 3 MISSIONS AUTOUR DE L'ÎLE DE ROXY =================
   1 PARTIR (border la voile, la poussée grandit) · 2 SE DIRIGER (couple voile / centre de gravité) · 3 DEMI-TOUR (revenir vers l'île)
   puis bonus : 30 s pour revenir sur l'île. Démo « vidéo » (filtre + pouces qui suivent le rider) → À TOI ! → objectif → 10 s pour profiter. */
const T2={sg:null,demo:null,toi:0,top:0,parts:[],hits:[],tipI:Math.floor(Math.random()*99),isl:null,enjoy:0,bonus:null,flash:0};
if(CFG.windfx==null)CFG.windfx=1;
OPTS.splice(5,0,['windfx','VENT VISIBLE (particules)',['NON','LÉGER','FORT']]);
const t2Up=()=>Math.atan2(-S.wind[0],-S.wind[2]);
const t2Twa=()=>wrapA(S.yaw-t2Up());
const t2Isl=()=>T2.isl?Math.hypot(S.pos[0]-T2.isl.x,S.pos[2]-T2.isl.z):999;
function t2ToIsl(){if(!T2.isl)return 9;const a=Math.atan2(T2.isl.x-S.pos[0],T2.isl.z-S.pos[2]);return Math.abs(wrapA(a-S.yaw));}
/* ---------- pilote de démonstration ----------
   rake R>0 = mât en avant (abattre), R<0 = mât en arrière (lofer). Pouces : tl = R × (côté écran de la main avant). */
function t2Ctrl(tw,sheetK,rake,gyro){const fk=frontKey(),F=HA(fk),B=HA(fk==='R'?'L':'R');MAN.on=true;for(const h of[H.L,H.R]){h.raw=h.touch=h.held=true;}
 const ta=Math.abs(t2Twa()),err=Math.abs(tw)-ta,sd=t2Twa()>=0?1:-1,l=thumbOf(fk)==='R'?1:-1;
 const R=typeof rake==='number'&&rake!==1&&rake!==0?rake:clamp(err*2.2,-1,1)*(rake===0?0:1);
 const Fh=[Math.sin(S.yaw),0,Math.cos(S.yaw)],Rh=[-Math.cos(S.yaw),0,Math.sin(S.yaw)],vx=S.va[0]*Rh[0]+S.va[2]*Rh[2],vz=S.va[0]*Fh[0]+S.va[2]*Fh[2],awa=Math.atan2(Math.abs(vx),-vz);
 const th=clamp((awa-.33)*(sheetK==null?1:sheetK),.03,1.5);F.tr=.45-.35*clamp(((sheetK==null?1:sheetK)-1)/1.5,0,1);B.tr=clamp((th+.05)/1.25,0,1);F.tl=B.tl=R*l;MAN.steer=gyro?clamp(-err*2.5,-1,1)*sd:0;
 const K=sheetK==null?1:sheetK,ls=TSTEPS[TUT.i];if(S.game==='tuto'&&K<=1){/* 0 = la voile flotte, 1 = bien réglée ; jamais assez ouverte pour passer à contre */if(ls&&ls.lock){F.tr=.5;B.tr=lerp(.96,t2Ideal(),K);}else B.tr=Math.min(B.tr,.8);}
 if(T2.sg){/* demi-tour : cap visé compté depuis le bord de départ, sans hésiter au vent arrière */const e=wrapA(T2.sg.d*tw-t2Twa()),q=S.side===T2.sg.s?T2.sg.d:-T2.sg.d;F.tl=B.tl=clamp(e*q*2.2,-1,1)*l;MAN.steer=clamp(-e*2.5,-1,1);}}
function t2Bw(k){/* pousser la voile à contre : pouce voile en haut, pouce mât en bas */MAN.on=true;MAN.steer=0;for(const h of[H.L,H.R]){h.raw=h.touch=h.held=true;h.tl=0;}const fk=frontKey(),F=HA(fk),B=HA(fk==='R'?'L':'R');F.tr=lerp(.5,.04,k);B.tr=lerp(.9,1,k);}
function t2CtrlOff(){MAN.on=false;MAN.steer=null;for(const h of[H.L,H.R]){h.raw=h.touch=h.held=false;h.tl=0;}}
const t2Kn=()=>Math.max(0,S.u)*1.94;
const t2Fwd=()=>S.vel[0]*Math.sin(S.yaw)+S.vel[2]*Math.cos(S.yaw);
/* ---------- guidage : où poser chaque pouce, maintenant ---------- */
function t2Ideal(){/* hauteur idéale du pouce « voile » pour la vitesse, selon le pouce « mât » */const a=optTh(0);let i=.5,r=9;for(let E=0;E<=1.001;E+=.05){const x=Math.abs(sheetTh(0,E)-a);if(x<r){r=x;i=E;}}const f=HA(frontKey()),b=f.raw?f.tr:.5;return clamp((i*1.48+.12-.25+.75*b)/1.25,.12,.8);}
function t2At(a){let i=.5,r=9;for(let E=0;E<=1.001;E+=.04){const x=Math.abs(sheetTh(0,E)-a);if(x<r){r=x;i=E;}}const f=HA(frontKey()),b=f.raw?f.tr:.5;return clamp((i*1.48+.12-.25+.75*b)/1.25,.12,.97);}
const t2L=()=>thumbOf(frontKey())==='R'?1:-1;
const t2Phs=()=>T2.fast?['go','stop','back']:['go','max','stop','back'],t2Ph=()=>t2Phs()[TUT.ph||0]||'go';
function t2Goal(){const st=TSTEPS[TUT.i];return !st?null:st.rox?(T2.rox&&T2.rox.o):st.goal;}
function t2Tgt(){const g=t2Goal();if(!g)return null;const id=t2Ideal();if(g==='go')return{B:id,F:.5,L:0};if(g==='stop')return{B:.96,F:.5,L:0};if(g==='back')return{B:.97,F:.06,L:0};if(g==='lofe')return{B:id,F:.5,L:-.8*t2L()};if(g==='abats')return{B:id,F:.5,L:.8*t2L()};return{B:id,F:.5,L:0};}
/* la phrase qui aide, calculée d'après ce que le joueur fait VRAIMENT */
function t2Say(){const g=t2Goal(),fk=frontKey(),F=HA(fk),B=HA(fk==='R'?'L':'R'),nB=thumbOf(fk)==='R'?'GAUCHE':'DROIT',nF=thumbOf(fk)==='R'?'DROIT':'GAUCHE',t=t2Tgt();if(!F.raw||!B.raw)return'pose tes deux pouces sur les mains';if(!t)return'';
 if(g==='go'||g==='fast'){if(B.tr>t.B+.13)return'descends ton pouce '+nB+' ⬇ pour fermer la voile';if(B.tr<t.B-.13)return'trop fermée ! remonte un peu ton pouce '+nB+' ⬆';return'parfait, tiens comme ça !';}
 if(g==='max')return S.flut>.3||(S.sa||0)<.1?'elle tremble : referme un tout petit peu, pouce '+nB+' ⬇':B.tr<t.B-.13?'trop fermée : remonte un peu ton pouce '+nB+' ⬆':B.tr>t.B+.13?'descends un peu ton pouce '+nB+' ⬇':'gonflée, juste avant de trembler :|c\'est là qu\'elle tire le plus !';
 if(g==='stop')return B.tr<.86?'monte ton pouce '+nB+' tout en haut ⬆ pour ouvrir la voile':F.tr<.25?'ton pouce '+nF+' au milieu':'la voile flotte, le vent passe à côté :|tu ralentis…';
 if(g==='back')return B.tr<.84?'pouce '+nB+' tout en haut ⬆':F.tr>.24?'et pouce '+nF+' tout en bas ⬇':'le vent prend la voile dans l\'autre sens|et il te pousse en arrière !';
 if(g==='lofe'||g==='abats'){const d=t.L>0?'DROITE ➡':'GAUCHE ⬅',ok=(F.tl*.6+B.tl*.4)*Math.sign(t.L);return ok<.35?'glisse tes deux pouces vers la '+d:'oui ! vise l\'anneau doré';}
 return'';}
/* ---------- les étapes : 5 missions courtes ---------- */
const t2E=()=>T2.ease||0;
TSTEPS.length=0;TSTEPS.push(
 {txt:()=>'👍  👍',anim:'two',fz:()=>H.L.raw&&H.R.raw,txt2:()=>'…',ok:()=>S.rig.st==='up'&&S.rig.grace<=0,enjoy:1.2},
 /* M1 : ACCÉLÉRER · S'ARRÊTER · RECULER */
 /* un seul élan, sans coupure : accélère → le plus vite possible (15 s) → arrête-toi → recule */
 {get goal(){return t2Ph();},pre:()=>S.rig.st==='up',preTxt:'👍👍 TIENS LA VOILE',still:1,viz:1,lock:1,init:()=>{Object.assign(TUT,{ph:0,hv:0,tm:0,vb:0});T2.nx=0;T2.gs=null;},speedo:1,
  cmd:()=>T2.nx>0?[T2.nxT,'#8fffb0','']:({go:['ACCÉLÈRE !','#ffd23a'],max:['LE PLUS VITE POSSIBLE !','#ffd23a'],stop:['ARRÊTE-TOI !','#18e0ff'],back:['RECULE !','#ff8a3a']})[t2Ph()],txt:()=>'TIENS LA VOILE',
  next:()=>{const p=t2Ph(),v=Math.round(TUT.vb);let t='✔ BIEN JOUÉ !';if(p==='go')t='✔ ÇA PART !';if(p==='max'){const o=SAVE.tutoV||0;t='✔ '+v+' KM/H'+(v>o&&o?' : TON RECORD !':' !');if(v>o){SAVE.tutoV=v;saveGame();}juBurst(26,['#ffd23a','#ff2a8a','#8fffb0']);}
   if(TUT.ph>=t2Phs().length-1)return false;TUT.ph++;TUT.hv=0;TUT.tm=0;T2.nx=p==='max'?2:1.2;T2.nxT=t;T2.stuck=0;T2.ease=0;try{sfxDing();}catch(e){}vib(30);return true;},
  ok:()=>{const dt=T2.dt||.0167,p=t2Ph(),v=t2Fwd()*3.6,e=t2E(),nx=()=>!TSTEPS[1].next();if(T2.nx>0){T2.nx-=dt;return false;}
   if(p==='max'){TUT.tm+=dt;TUT.vb=Math.max(TUT.vb,v);if(v>8)T2.stuck=0;return TUT.tm>15&&nx();}
   const good=p==='go'?v>=15*(1-.45*e):p==='stop'?Math.abs(v)<4*(1+.8*e):v<-3.6*(1-.6*e);if(good)TUT.hv+=dt;return TUT.hv>(p==='back'?1.4:.7)&&nx();},enjoy:3,
  demo:[{d:2.2,tw:1.57,k:0,rake:0,big:'VOILE OUVERTE',cap:'elle flotte, le vent passe à côté : on n\'avance pas'},{d:4.2,tw:1.57,k:t=>Math.min(1,t/2),rake:0,big:'ON LA FERME',cap:'le vent pousse dedans : ça part !'}]},
 {goal:'stop',pre:()=>S.rig.st==='up',preTxt:'👍👍 TIENS LA VOILE',viz:1,lock:1,init:()=>{TUT.hv=0;},cmd:()=>['STOP !','#18e0ff'],gauge:3,txt:()=>'OUVRE LA VOILE',ok:()=>{if(Math.abs(t2Fwd()*1.94)<3*(1+.8*t2E()))TUT.hv+=(T2.dt||.0167);return TUT.hv>.7;},enjoy:3},
 {goal:'back',pre:()=>S.rig.st==='up',preTxt:'👍👍 TIENS LA VOILE',viz:1,lock:1,still:1,init:()=>{TUT.hb=0;},cmd:()=>['RECULE !','#ff8a3a'],gauge:-2,txt:()=>'POUSSE LA VOILE',ok:()=>{if(t2Fwd()*1.94<-2*(1-.6*t2E()))TUT.hb+=(T2.dt||.0167);return TUT.hb>.8;},enjoy:4,
  demo:[{d:1.6,tw:1.57,bw:.01,big:'VOILE OUVERTE',cap:'le vent glisse dessus'},{d:4.2,tw:1.57,bw:1,big:'ON LA POUSSE',cap:'elle dépasse le vent, il tape de l\'autre côté : marche arrière !'}]},
 {rox:1,goal:'go',pre:()=>S.rig.st==='up',preTxt:'👍👍 TIENS LA VOILE',viz:1,lock:1,init:()=>t2RoxInit(),cmd:()=>{const o=T2.rox&&T2.rox.o;return{go:['ACCÉLÈRE !','#ffd23a'],stop:['STOP !','#18e0ff'],back:['RECULE !','#ff8a3a']}[o]||['ROXY DIT…','#ff2a8a'];},txt:()=>'ROXY DIT…',ok:()=>t2RoxTick((T2.dt||.0167)),enjoy:3},
 /* M2 : TOURNER AVEC LA VOILE */
 {goal:'lofe',pre:()=>S.rig.st==='up',preTxt:'👍👍 RELÈVE LA VOILE',viz:2,init:()=>{TUT.h2=0;TUT.a0=Math.abs(t2Twa());},aim:()=>Math.min(1.02,TUT.a0-.45),cmd:()=>['VERS LE VENT ↺','#ff2a8a',null],txt:()=>'VERS LE VENT',ok:()=>{const a=Math.abs(t2Twa());if((a<1.12+.2*t2E()||a<TUT.a0-.45+.2*t2E())&&S.rig.st==='up')TUT.h2+=(T2.dt||.0167);return TUT.h2>.6;},
  demo:[{d:3,tw:.95,k:1,rake:1,big:'VERS LE VENT ↺',cap:'voile en arrière : la planche monte vers le vent'},{d:1.5,tw:1,k:1,rake:-.001,big:'TOUT DROIT',cap:'voile au milieu'},{d:3.4,tw:2.2,k:1,rake:1,big:'DOS AU VENT ↻',cap:'voile en avant : la planche part à l\'opposé'}]},
 {goal:'abats',pre:()=>S.rig.st==='up',preTxt:'👍👍 RELÈVE LA VOILE',viz:2,init:()=>{TUT.h3=0;TUT.a0=Math.abs(t2Twa());},aim:()=>Math.max(2.15,TUT.a0+.5),cmd:()=>['DOS AU VENT ↻','#ff2a8a',null],txt:()=>'DOS AU VENT',ok:()=>{const a=Math.abs(t2Twa());if((a>2.05-.2*t2E()||a>TUT.a0+.45-.2*t2E())&&S.rig.st==='up')TUT.h3+=(T2.dt||.0167);return TUT.h3>.6;}},
 /* M3 : LE TÉLÉPHONE */
 {goal:'fast',pre:()=>S.rig.st==='up',preTxt:'👍👍 RELÈVE LA VOILE',viz:3,init:()=>{TUT.gy=0;TUT.yl=S.yaw;},cmd:()=>S.p>.55?(SENS.ok?['PENCHE LA PLANCHE !','#18e0ff','penche le téléphone à gauche ou à droite : ton téléphone, c\'est la planche']:['PENCHE LA PLANCHE !','#18e0ff','glisse le pouce bleu à gauche ou à droite']):['ACCÉLÈRE !','#ffd23a','plus vite : la planche doit ricocher sur l\'eau'],bar:()=>TUT.gy/.7,txt:()=>'PENCHE LE TÉLÉPHONE',
  ok:()=>{const d=Math.abs(wrapA(S.yaw-TUT.yl));TUT.yl=S.yaw;if(S.p>.45&&S.rig.st==='up')TUT.gy+=d*(1+t2E());return TUT.gy>.7;},
  demo:[{d:2.4,tw:1.57,k:1,rake:-.001,big:'C\'EST LE PLANING',cap:'la planche ricoche sur l\'eau, tes pieds sont dans les straps'},{d:2.3,tw:2.3,k:1,rake:0,gyro:1,big:'ON PENCHE LA PLANCHE',cap:'le téléphone penche à gauche : la planche aussi, et elle tourne'},{d:2.3,tw:1.2,k:1,rake:0,gyro:1,cap:'et de l\'autre côté'}]},
 {goal:'fast',pre:()=>S.rig.st==='up',preTxt:'👍👍 RELÈVE LA VOILE',viz:4,init:()=>{TUT.hist=[];TUT.best=0;},cmd:()=>['VIRE À FOND !','#ff2a8a',SENS.ok?'téléphone penché + les deux pouces du même côté':'les deux pouces du même côté'],bar:()=>TUT.best/(1.05*(1-.4*t2E())),txt:()=>'VOILE + TÉLÉPHONE',
  ok:()=>{const h=TUT.hist,t=S.time;h.push([t,S.yaw]);while(h.length&&t-h[0][0]>3)h.shift();const d=Math.abs(wrapA(S.yaw-h[0][1]));if(S.rig.st==='up')TUT.best=Math.max(TUT.best,d);return TUT.best>1.05*(1-.4*t2E());}},
 /* M4 : LE SAUT */
 {goal:'fast',pre:()=>S.rig.st==='up',preTxt:'👍👍 RELÈVE LA VOILE',lock:1,viz:0,jump:1,init:()=>{TUT.ja=0;t2Ramp(58);},cmd:()=>S.air?['TU VOLES !!!','#ffd23a','garde les deux pouces en bas : tu planes !']:['FONCE SUR LE TREMPLIN !','#ffd23a'],txt:()=>'LE TREMPLIN',ok:()=>{if(S.air)TUT.ja=Math.max(TUT.ja,S.airT);return TUT.ja>.5&&!S.air;},enjoy:4},
 /* M5 : LE DEMI-TOUR */
 {get goal(){return S.side===TUT.s0?'abats':Math.abs(t2Twa())>2?'lofe':'fast';},pre:()=>S.rig.st==='up',preTxt:'👍👍 RELÈVE LA VOILE',viz:4,cmd:()=>S.side===TUT.s0?['DEMI-TOUR !','#ff2a8a','continue de tourner dos au vent, jusqu\'à repartir de l\'autre côté']:['GAGNÉ, REPARS !','#8fcfae'],init:()=>{TUT.s0=S.side;TUT.h4=0;},bar:()=>S.side===TUT.s0?clamp((Math.abs(t2Twa())-1.5)/1.6,0,1)*.8:.8+TUT.h4*.2,txt:()=>'DEMI-TOUR',ok:()=>{if(S.side!==TUT.s0&&S.rig.st==='up'&&Math.abs(t2Twa())<2.7)TUT.h4+=(T2.dt||.0167);return TUT.h4>1;},
  demo:[{sg:1,d:2.2,tw:2.6,k:1,rake:1,gyro:1,big:'DOS AU VENT…',cap:'voile en avant + téléphone penché'},{sg:1,d:2.2,tw:3.9,k:.9,rake:1,gyro:1,big:'ON CONTINUE…',cap:'la voile change de côté toute seule'},{sg:1,d:2.6,tw:4.4,k:1,rake:1,gyro:1,big:'ET HOP !',cap:'on repart dans l\'autre sens'}]});
/* ---------- jeu : ROXY DIT… ---------- */
function t2RoxInit(){T2.rox={n:0,win:0,o:null,t:-1.4,T:11,h:0,N:6,res:[]};}
function t2RoxNext(){const X=T2.rox,v=t2Fwd()*1.94;let c=['go','stop','back'].filter(o=>o!==X.o&&!(o==='stop'&&Math.abs(v)<3.2)&&!(o==='back'&&X.n<2));if(!c.length)c=['go'];if(X.n===0)c=['go'];X.o=c[Math.floor(Math.random()*c.length)];X.t=0;X.h=0;X.T=Math.max(8.5,12-X.n*.5);try{tone(660,990,.12,.07,'square');}catch(e){}vib(30);}
function t2RoxTick(dt){const X=T2.rox;if(!X)return false;X.t+=dt;if(!X.o){if(X.t>=0)t2RoxNext();return false;}const v=t2Fwd()*1.94,ok=X.o==='go'?v>7:X.o==='stop'?Math.abs(v)<2.6:v<-1.7;X.h=ok?X.h+dt:Math.max(0,X.h-dt);
 if(X.h>.35||X.t>X.T){const w=X.h>.35;X.res.push(w);X.n++;if(w){X.win++;try{pluck(JU_SCALE[X.win],.14,0,AU&&AU.sfx,.4);pluck(JU_SCALE[X.win]*1.5,.08,.07,AU&&AU.sfx,.3);}catch(e){}juBurst(16,['#ffd23a','#8fffb0']);pop(['NICKEL !','RAPIDE !','COMME UN PRO !','WOW !','TU L\'AS !','PARFAIT !'][X.n-1]||'OUI !',true);earn(10,'',true);}else pop('RATÉ, C\'EST PAS GRAVE !');if(X.n>=X.N){X.o=null;pop('ROXY DIT : '+X.win+'/'+X.N+(X.win===X.N?' — SANS FAUTE !':' — BIEN JOUÉ !'),true);if(X.win===X.N)confetti(50);X.t=-99;return true;}t2RoxNext();}return false;}
/* ---------- tremplin posé devant le joueur ---------- */
function t2Ramp(d){t2RampOff();const F=[Math.sin(S.yaw),Math.cos(S.yaw)];T2.ramp={x:S.pos[0]+F[0]*d,z:S.pos[2]+F[1]*d,dx:F[0],dz:F[1]};(LVL.ramps=LVL.ramps||[]).push(T2.ramp);}
function t2RampOff(){if(T2.ramp){for(const l of LEVELS)if(l.ramps){const i=l.ramps.indexOf(T2.ramp);if(i>=0)l.ramps.splice(i,1);}T2.ramp=null;}}
function t2RampTick(){const r=T2.ramp;if(!r||S.air)return;const F=[Math.sin(S.yaw),Math.cos(S.yaw)],d=(r.x-S.pos[0])*F[0]+(r.z-S.pos[2])*F[1];if(d<-5){t2Ramp(52);return;}if(d>6){r.x=S.pos[0]+F[0]*d;r.z=S.pos[2]+F[1]*d;r.dx=F[0];r.dz=F[1];}}
{const _ts=tutStart;tutStart=function(){const st=TSTEPS[TUT.i];if(S.game==='tuto'&&st)t2Respawn(!!st.still);if(st&&st.demo&&!st._done&&S.game==='tuto'){st._done=1;const s0=Math.sign(t2Twa())||1;T2.ad=null;T2.demo={st,i:0,t:0,s0};
  $('#gl').classList.add('t2vhs');try{tone(220,180,.2,.05,'square');}catch(e){}setTimeout(gameUI,0);return;}
 T2.toi=1.3;T2.flash=1;T2.stuck=0;T2.ease=0;$('#gl').classList.remove('t2vhs');setTimeout(gameUI,0);try{sfxDing();}catch(e){}return _ts.apply(this,arguments);};}
{const _tu=tutUpdate;tutUpdate=function(dt){T2.dt=dt;if(MS.card||T2.bonus)return;if(T2.demo){t2DemoTick(dt);return;}return _tu(dt);};}
function t2DemoTick(dt){const D=T2.demo,ph=D.st.demo[D.i];T2.sg=ph&&ph.sg?(T2.sg||{d:t2Twa()>=0?1:-1,s:S.side}):null;if(!ph){T2.demo=null;T2.sg=null;t2CtrlOff();tutStart();return;}D.t+=dt;if(ph.bw){t2Bw(ph.bw>.5?Math.min(1,D.t/1.8):0);}else t2Ctrl(ph.tw,typeof ph.k==='function'?ph.k(D.t):ph.k,ph.rake==null?1:ph.rake,ph.gyro||0);D.cap=ph.cap;if(D.t>=ph.d){D.i++;D.t=0;}}
tutDone=function(){if(TEACH.on)teachEnd(false);const st0=TSTEPS[TUT.i];if(st0&&st0.jump)t2RampOff();const e=st0&&st0.enjoy||4;TUT.pr=e;TUT.live=false;T2.enjoy=e;T2.enjoyT=e;T2.stuck=0;try{sfxDing();if(TUT.i>0)[523,659,784].forEach((f,i)=>pluck(f,.1,i*.08,AU&&AU.sfx,.35));}catch(x){}gameUI();if(TUT.i>0&&typeof juBurst==='function')juBurst(20,['#8fcfae','#ffd23a']);};
{const _s=start;start=function(){if(S.game==='tuto'){S.oldTuto=true;for(const st of TSTEPS)st._done=0;T2.demo=null;T2.bonus=null;$('#gl').classList.remove('t2vhs');}return _s.apply(this,arguments);};}
{const _tm=toMenu;toMenu=function(){T2.demo=null;T2.bonus=null;$('#gl').classList.remove('t2vhs');const c=$('#misCard');if(c)c.style.display='none';if(typeof MS!=='undefined')MS.card=false;return _tm.apply(this,arguments);};}
{const _u=update;update=function(dt){_u(dt);if(T2.toi>0)T2.toi-=dt;if(T2.flash>0)T2.flash-=dt*2.5;if(T2.enjoy>0)T2.enjoy-=dt;
 const st=S.game==='tuto'&&TSTEPS[TUT.i];T2.top=0;t2Wind(dt);t2IslPhys();t2BonusTick(dt);
 if(st&&st.lock&&S.mode==='play'){if(T2.lockI!==TUT.i){T2.lockI=TUT.i;T2.lockS=Math.sign(t2Twa())||1;}S.yaw=t2Up()+T2.lockS*1.5708;}else T2.lockI=-1;
 S.bwEasy=!!(st&&S.game==='tuto');window.T2HIDE=S.game==='tuto'&&!TUT.wait;
 if(st&&S.mode==='play'&&!S.freeze&&!MS.card){if(st.jump)t2RampTick();if(TUT.live&&!T2.demo){T2.stuck=(T2.stuck||0)+dt;T2.ease=clamp((T2.stuck-13)/16,0,1);}
  /* dans la première mission, la planche répond plus vite : on sent tout de suite ce que fait la voile */
  if(st.lock&&!S.air&&S.rig.st==='up'){const F=[Math.sin(S.yaw),Math.cos(S.yaw)],v=t2Fwd(),pu=S.push||0,sa=S.sa||0,k=1+(T2.ease||0);let a=0;if(pu>.15){if(v>-2.6)a=-(1.5+(v>0?2.6:0))*pu*k;}else if(sa<.13){a=-v*.95;}else if(sa<.62&&v<6.5)a=(v<0?2.4:.9)*k;S.vel[0]+=F[0]*a*dt;S.vel[2]+=F[1]*a*dt;}}};}
/* ---------- l'île de Roxy ---------- */
function t2IslPlace(){const sd=Math.sign(t2Twa())||1;S.yaw=t2Up()+sd*1.5708;const p=S.pos,F=[Math.sin(S.yaw),Math.cos(S.yaw)];const wl=Math.hypot(S.wind[0],S.wind[2])||1,u=[-S.wind[0]/wl,-S.wind[2]/wl];T2.isl={x:p[0]-F[0]*110-u[0]*70,z:p[2]-F[1]*110-u[1]*70,r:11};T2.home={pos:p.slice(),yaw:S.yaw};T2.homeSide=sd;}
/* chaque petit niveau repart du même endroit dégagé, au travers, dos à l'île */
function t2Respawn(still){if(!T2.home)return;if(S.md===1)S.bwHold=false;const sd=T2.homeSide;S.pos=T2.home.pos.slice();S.yaw=t2Up()+sd*1.5708;const v=still?0:5;S.vel=[Math.sin(S.yaw)*v,0,Math.cos(S.yaw)*v];if(still){S.u=0;S.p=0;}if(S.rig.st==='up'&&S.side!==sd){S.bwHold=false;flipSail();}
 try{if(S.cam){S.cam.eye=V.add(S.pos,[-Math.sin(S.yaw)*8,4,-Math.cos(S.yaw)*8]);S.cam.tgt=V.add(S.pos,[0,1,0]);}}catch(e){}T2.lockI=-1;}
function t2IslPhys(){if(S.game!=='tuto'||!T2.isl||S.mode!=='play')return;const I=T2.isl,dx=S.pos[0]-I.x,dz=S.pos[2]-I.z,d=Math.hypot(dx,dz)||1;if(d<I.r+1.5){const n=[dx/d,dz/d],vn=S.vel[0]*n[0]+S.vel[2]*n[1];S.pos[0]=I.x+n[0]*(I.r+1.5);S.pos[2]=I.z+n[1]*(I.r+1.5);if(vn<0){S.vel[0]-=vn*n[0];S.vel[2]-=vn*n[1];}}}
function t2IslDraw(T){const I=T2.isl;if(!I||S.game!=='tuto')return;
 for(let k=0;k<3;k++){const r=I.r*(1-k*.28),h=.35+k*.35;draw(BOX,basisM([r*1.6,0,0],[0,h,0],[0,0,r*1.6],[I.x,-.3+k*.25,I.z-r*.8]),hx(k?'#f0d6a0':'#d9b483'),1,.35);}
 for(const[a,h]of[[.6,5.5],[2.4,4.6]]){const b=[I.x+Math.cos(a)*3,.6,I.z+Math.sin(a)*3],t=[b[0]+.5,b[1]+h,b[2]];seg(b,t,.22,.16,hx('#7a5230'));for(let i=0;i<6;i++){const q=i/6*6.283+a;seg(t,[t[0]+Math.cos(q)*2.2,t[1]-.8,t[2]+Math.sin(q)*2.2],.3,.04,hx('#3f9f5a'));}}
 if(!ROX.on){const c=[I.x-2,1.75,I.z+1],wave=Math.sin(T*6)*.5;seg(c,[c[0],c[1]+.85,c[2]],.13,.17,hx('#18e0ff'),1,.2);seg([c[0]-.12,c[1]-.85,c[2]],[c[0]-.1,c[1],c[2]],.08,.1,hx('#c98a5a'));seg([c[0]+.12,c[1]-.85,c[2]],[c[0]+.1,c[1],c[2]],.08,.1,hx('#c98a5a'));
 draw(BOX,basisM([.34,0,0],[0,.6,0],[0,0,.12],[c[0],c[1]+.95,c[2]-.2]),hx('#ff2a8a'),1,.3);draw(BOX,basisM([.28,0,0],[0,.3,0],[0,0,.28],[c[0],c[1]+1.03,c[2]-.14]),hx('#c98a5a'),1,.1);seg([c[0]+.2,c[1]+.75,c[2]],[c[0]+.45,c[1]+1.25,c[2]+wave*.4],.06,.07,hx('#c98a5a'));seg([c[0]-.2,c[1]+.75,c[2]],[c[0]-.35,c[1]+.25,c[2]],.06,.07,hx('#c98a5a'));}
 skyRing(I.x,.05,I.z,I.r+2+Math.sin(T*2)*.3,hx('#efe2c4'),.5,T*.3);
 if(T2.bonus)skyRing(I.x,.1,I.z,I.r+3.5,hx('#ffd23a'),.6+.3*Math.sin(T*5),T);}
/* ---------- caméra vue du ciel ---------- */
{const _c=updateCam;updateCam=function(dt){_c(dt);if(T2.top<.01||S.mode!=='play')return;
 const Rh=[-Math.cos(S.yaw),0,Math.sin(S.yaw)],wl=Math.hypot(S.wind[0],S.wind[2])||1,up=[-S.wind[0]/wl,0,-S.wind[2]/wl];
 const dw=Rh[0]*up[0]+Rh[2]*up[2];if(T2.camS==null||Math.abs(dw)>.25)T2.camS=Math.sign(dw)||1;const back=[Rh[0]*T2.camS,0,Rh[2]*T2.camS];
 const eye=V.add(S.pos,[back[0]*7,13,back[2]*7]),tgt=V.add(S.pos,[-back[0]*3,0,-back[2]*3]),q=T2.top;
 S.cam.eye=V.lerp(S.cam.eye,eye,q*.3);S.cam.tgt=V.lerp(S.cam.tgt,tgt,q*.3);S.cam.roll*=1-q;};}
/* ---------- particules de vent ---------- */
function t2Dens(){if(LVL&&LVL.only==='sky')return 0;if(S.game==='tuto')return T2.top>.3?170:110;if(S.mode!=='play')return 0;return CFG.windfx===2?90:CFG.windfx===1?36:0;}
function t2Wind(dt){const N=t2Dens(),P=T2.parts;if(!N){P.length=0;return;}const w=S.wind,wl=Math.hypot(w[0],w[2])||1,dn=[w[0]/wl,w[2]/wl],c=S.pos,R=T2.top>.3?16:30;
 const spawn=p=>{const a=(Math.random()-.5)*2*R;p.x=c[0]-dn[0]*R*(.6+Math.random()*.4)+dn[1]*a;p.z=c[2]-dn[1]*R*(.6+Math.random()*.4)-dn[0]*a;p.y=.4+Math.random()*(T2.top>.3?4.2:5);p.vx=w[0]*1.15;p.vz=w[2]*1.15;p.vy=0;p.hit=0;p.age=0;};
 while(P.length<N){const p={};spawn(p);const b=Math.random()*2*R;p.x+=dn[0]*b;p.z+=dn[1]*b;P.push(p);}if(P.length>N)P.length=N;
 const G=S.G,bounce=S.rig.st==='up'&&(S.sa||0)>.2;
 for(const p of P){const ox=p.x,oy=p.y,oz=p.z;p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=p.vy*dt;p.age+=dt;if(p.hit>0)p.hit-=dt;
  if(G&&G.n&&S.rig.st==='up'){const rel=q=>[q[0]-G.foot[0],q[1]-G.foot[1],q[2]-G.foot[2]],a=rel([ox,oy,oz]),b=rel([p.x,p.y,p.z]),wa=V.dot(a,G.n),wb=V.dot(b,G.n);
   if(Math.sign(wa)!==Math.sign(wb)){const u=V.dot(b,G.m)/G.sc,v=V.dot(b,G.b)/G.sc;if(u>.25&&u<4.3&&v>0&&v<1.95*(1-Math.max(0,u-1.3)/3.2)){
    if(bounce){const vn=p.vx*G.n[0]+p.vz*G.n[2];p.vx-=2*vn*G.n[0]*.9;p.vz-=2*vn*G.n[2]*.9;p.vy+=(Math.random()-.3)*1.5;p.x=ox;p.z=oz;p.hit=.6;if(T2.hits.length<40)T2.hits.push({p:[ox,oy,oz],t:.35});}
    else{const vb=p.vx*G.b[0]+p.vz*G.b[2];p.vx=p.vx*.4+G.b[0]*vb*.6;p.vz=p.vz*.4+G.b[2]*vb*.6;}}}}
  const dx=p.x-c[0],dz=p.z-c[2];if(dx*dn[0]+dz*dn[1]>R||Math.abs(dx*dn[1]-dz*dn[0])>R*1.1||p.age>12)spawn(p);}
 for(const h of T2.hits)h.t-=dt;T2.hits=T2.hits.filter(h=>h.t>0);}
/* ---------- schémas vectoriels : vent, poussée, centre de gravité, couple ---------- */
function t2Arrow(a,b,w,col){seg(a,b,w,w,col,.95,1);const d=V.norm(V.sub(b,a)),s=V.norm(V.cross(d,UP)),L=Math.min(.9,V.len(V.sub(b,a))*.35);seg(b,V.add(V.madd(b,d,-L),V.mul(s,L*.6)),w*.8,w*.8,col,.95,1);seg(b,V.add(V.madd(b,d,-L),V.mul(s,-L*.6)),w*.8,w*.8,col,.95,1);}
function t2Arc(c,R,a0,dir,mag,col,y){const span=.35+mag*1.9;let prev=null;const w=.12+mag*.1;for(let i=0;i<=12;i++){const a=a0+dir*span*(i/12-.5),p=[c[0]+Math.sin(a)*R,y,c[2]+Math.cos(a)*R];if(prev)seg(prev,p,w,w,col,.95,1);prev=p;}
 const aE=a0+dir*span*.5,pE=[c[0]+Math.sin(aE)*R,y,c[2]+Math.cos(aE)*R],tg=[Math.cos(aE)*dir,0,-Math.sin(aE)*dir];t2Arrow(V.madd(pE,tg,-.9),V.madd(pE,tg,.25),w*1.25,col);}
function t2Torque(){const m=S.force?Math.hypot(S.force[0],S.force[2]):0,ph=S.rig.phi||0;return{dir:Math.sign(ph)*(t2Twa()>=0?1:-1),mag:clamp(Math.abs(ph)/.42,0,1)*clamp(m/110,0,1)};}
function t2Viz(T){const st=S.game==='tuto'&&TSTEPS[TUT.i];const lvl=st&&!T2.bonus?(st.viz||0):0;if(!lvl||lvl===3||!S.G||S.rig.st!=='up')return;const G=S.G,y=1.15;
 const cg=[S.pos[0],y,S.pos[2]],Fh=[Math.sin(S.yaw),0,Math.cos(S.yaw)];
 if(lvl===1){/* vitesse : une seule flèche dans l'axe de la planche, longueur = vitesse */
  const v=t2Fwd(),L=clamp(Math.abs(v)*.55,0,7);if(L>.12){const s=Math.sign(v);t2Arrow(V.madd(cg,Fh,s*.5),V.madd(cg,Fh,s*(.5+L)),.3,hx(v>=0?'#ffd23a':'#ff8a3a'));}return;}
 /* couple : axe du vent par le centre de gravité + vecteur perpendiculaire au vent = décalage du centre de poussée */
 const wl=Math.hypot(S.wind[0],S.wind[2])||1,wd=[S.wind[0]/wl,0,S.wind[2]/wl],pp=[-wd[2],0,wd[0]];
 for(let i=-6;i<6;i+=2)seg(V.madd(cg,wd,i*.8),V.madd(cg,wd,(i+1)*.8),.05,.05,hx('#18e0ff'),.7,1);
 const off=(G.CE[0]-cg[0])*pp[0]+(G.CE[2]-cg[2])*pp[2],L=clamp(Math.abs(off)*3.2,0,6);
 if(L>.15){const s=Math.sign(off);t2Arrow(cg,V.madd(cg,pp,s*L),.3,hx('#ff2a8a'));}
 const g=S.steerUsed||0;if(lvl===4&&Math.abs(g)>.1&&S.p>.25)t2Arc(cg,3.5,S.yaw,-Math.sign(g),clamp(Math.abs(g)*S.p,0,1),hx('#18e0ff'),y+.05);}
{const _d=skyDraw;skyDraw=function(T){_d(T);t2IslDraw(T);const P=T2.parts;const strong=S.game==='tuto';
 for(const p of P){const l=strong?.09:.06,a=[p.x-p.vx*l,p.y,p.z-p.vz*l];const col=p.hit>0?hx('#ff2a8a'):hx('#dff6ff');seg(a,[p.x,p.y,p.z],strong?.07:.045,strong?.07:.045,col,strong?.85:.45,1);}
 for(const h of T2.hits)skyRing(h.p[0],h.p[1],h.p[2],.25+(.35-h.t)*2,hx('#ff2a8a'),h.t*2,0);t2Viz(T);};}
/* ---------- HUD ---------- */
function t2Thumb(ctx,x,y,lbl,col,OR,trail){ctx.save();if(trail){ctx.strokeStyle=col;ctx.lineWidth=6;ctx.globalAlpha=.35;ctx.beginPath();ctx.moveTo(trail[0],trail[1]);ctx.lineTo(x,y);ctx.stroke();}
 ctx.globalAlpha=.95;ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,21,0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x,y,21,0,7);ctx.stroke();ctx.font='22px sans-serif';ctx.textAlign='center';ctx.fillText('👍',x,y+8);if(lbl){ctx.font='900 9px '+OR;ctx.fillStyle='#fff';ctx.fillText(lbl,x,y+36);}ctx.restore();}
const T2TH={};
function t2Speedo(c,w,y,OR){const p=t2Ph(),v=t2Fwd()*3.6,gw=Math.min(330,w*.4),gx=w/2-gw/2,mn=-10,mx=48,X=q=>gx+gw*(clamp(q,mn,mx)-mn)/(mx-mn),z=p==='go'?[15,mx]:p==='max'?null:p==='stop'?[-4,4]:[mn,-3.6],ok=z&&v>=z[0]&&v<=z[1],gy=y+30;
 T2.vs=damp(T2.vs||0,v,8,1/60);const n=Math.round(T2.vs),txt=(n<0?'−':'')+Math.abs(n);c.textAlign='center';c.font='900 30px '+OR;c.lineWidth=6;c.strokeStyle='rgba(18,4,31,.9)';c.strokeText(txt,w/2-22,y+14);c.fillStyle=ok||p==='max'&&v>TUT.vb-1&&v>12?'#8fffb0':'#fff';c.fillText(txt,w/2-22,y+14);const nw=c.measureText(txt).width/2;c.textAlign='left';c.font='900 11px '+OR;c.lineWidth=4;c.strokeText('KM/H',w/2-16+nw,y+14);c.fillText('KM/H',w/2-16+nw,y+14);
 c.fillStyle='rgba(10,4,24,.7)';c.fillRect(gx-4,gy-6,gw+8,12);if(z){c.fillStyle=ok?'rgba(143,255,176,.9)':'rgba(143,255,176,.38)';c.fillRect(X(z[0]),gy-4,X(z[1])-X(z[0]),8);}
 if(p==='max'){const g=c.createLinearGradient(X(0),0,X(mx),0);g.addColorStop(0,'#18e0ff');g.addColorStop(.6,'#ffd23a');g.addColorStop(1,'#ff2a8a');c.fillStyle=g;c.fillRect(X(0),gy-4,Math.max(0,X(v)-X(0)),8);c.fillStyle='#8fffb0';c.fillRect(X(TUT.vb)-1.5,gy-9,3,18);}
 c.fillStyle='rgba(255,255,255,.8)';c.fillRect(X(0)-1,gy-6,2,12);c.fillStyle=ok?'#8fffb0':'#ffd23a';c.beginPath();c.moveTo(X(v),gy-5);c.lineTo(X(v)-6,gy-14);c.lineTo(X(v)+6,gy-14);c.fill();
 c.textAlign='center';c.font='900 11px '+OR;const L=(t,yy,col)=>{c.lineWidth=4;c.strokeText(t,w/2,yy);c.fillStyle=col;c.fillText(t,w/2,yy);};
 if(p==='go')L('OBJECTIF : 15 KM/H',gy+21,'#efe2c4');if(p==='stop')L('OBJECTIF : 0 KM/H',gy+21,ok?'#8fffb0':'#18e0ff');if(p==='back')L('OBJECTIF : MARCHE ARRIÈRE',gy+21,ok?'#8fffb0':'#ff8a3a');
 if(p==='max')L('MEILLEUR : '+Math.round(TUT.vb)+(SAVE.tutoV?'   ·   RECORD : '+Math.max(SAVE.tutoV,Math.round(TUT.vb)):'')+'   ·   '+Math.max(0,Math.ceil(15-TUT.tm))+' S',gy+21,'#efe2c4');}
{const _h=skyHUD;skyHUD=function(ctx,w,h,OR){_h(ctx,w,h,OR);if(S.mode!=='play')return;ctx.save();ctx.textAlign='center';
 {const st=S.game==='tuto'&&TSTEPS[TUT.i];let c=null,say='';const Y=h*.17;if(T2.demo){const ph=T2.demo.st.demo[T2.demo.i];if(ph&&ph.big)c=[ph.big,'#ffffff',ph.cap||''];}else if(st&&st.cmd&&TUT.live&&!MS.card&&T2.enjoy<=0&&!T2.bonus&&T2.toi<=0){c=st.cmd();say=c[2]==null?t2Say():'';if(st.speedo&&T2.nx>0)say='';}
  if(c){const pu=1+.03*Math.sin(S.time*6),sz=Math.min(c[0].length>16?29:36,w*.9/Math.max(8,c[0].length)*1.25);ctx.save();ctx.translate(w/2,Y);ctx.scale(pu,pu);ctx.font='900 '+sz+'px '+OR;ctx.lineWidth=8;ctx.strokeStyle='rgba(18,4,31,.85)';ctx.strokeText(c[0],0,0);ctx.fillStyle=c[1];ctx.fillText(c[0],0,0);ctx.restore();
   let y=Y+28;const line=(t,col,f)=>{if(!t)return;ctx.font=f;ctx.lineWidth=5;ctx.strokeStyle='rgba(18,4,31,.9)';ctx.strokeText(t,w/2,y);ctx.fillStyle=col;ctx.fillText(t,w/2,y);y+=19;};
   for(const l of say.split('|'))line(l,/parfait|oui !|flotte|il te pousse|gonflée/.test(say)?'#8fffb0':'#fff','700 16px "Trebuchet MS",sans-serif');line(c[2],say?'rgba(239,226,196,.85)':'#fff',(say?'12px':'700 15px')+' "Trebuchet MS",sans-serif');
   if(st&&TUT.live&&!T2.demo){if(st.rox&&T2.rox){const X=T2.rox,bw=190;ctx.fillStyle='rgba(10,4,24,.65)';ctx.fillRect(w/2-bw/2,y-6,bw,8);const k=clamp(1-X.t/X.T,0,1);ctx.fillStyle=k<.3?'#ff3b4a':'#18e0ff';ctx.fillRect(w/2-bw/2,y-6,bw*k,8);for(let i=0;i<X.N;i++){ctx.fillStyle=i<X.res.length?(X.res[i]?'#ffd23a':'#8a5a6a'):'rgba(255,255,255,.25)';ctx.font='900 15px sans-serif';ctx.fillText(i<X.res.length?(X.res[i]?'★':'✕'):'•',w/2+(i-(X.N-1)/2)*20,y+14);}}
    else if(st.speedo)t2Speedo(ctx,w,y,OR);
    else if(st.gauge!=null){const gw=Math.min(300,w*.36),gx=w/2-gw/2,gy=y+2,mn=-5,mx=12,X=v=>gx+gw*(clamp(v,mn,mx)-mn)/(mx-mn),v=t2Fwd()*1.94,g=st.gauge,z=g>=8?[g,mx]:g>0?[-g,g]:[mn,g],ok=v>=z[0]&&v<=z[1];
     ctx.fillStyle='rgba(10,4,24,.7)';ctx.fillRect(gx-4,gy-8,gw+8,16);ctx.fillStyle=ok?'rgba(143,255,176,.9)':'rgba(143,255,176,.35)';ctx.fillRect(X(z[0]),gy-6,X(z[1])-X(z[0]),12);ctx.fillStyle='#fff';ctx.fillRect(X(0)-1,gy-8,2,16);ctx.beginPath();ctx.moveTo(X(v),gy-3);ctx.lineTo(X(v)-7,gy-15);ctx.lineTo(X(v)+7,gy-15);ctx.fillStyle=ok?'#8fffb0':'#ffd23a';ctx.fill();ctx.fillRect(X(v)-1.5,gy-8,3,16);
     ctx.font='700 9px '+OR;ctx.fillStyle='rgba(255,255,255,.8)';ctx.textAlign='left';ctx.fillText('⏪',gx-22,gy);ctx.textAlign='right';ctx.fillText('⏩',gx+gw+22,gy);ctx.textAlign='center';}
    else if(st.bar){const gw=190,k=clamp(st.bar(),0,1);ctx.fillStyle='rgba(10,4,24,.65)';ctx.fillRect(w/2-gw/2,y-4,gw,8);ctx.fillStyle='#8fffb0';ctx.fillRect(w/2-gw/2,y-4,gw*k,8);}}}
  if(st&&TUT.live&&!T2.demo&&!MS.card&&T2.enjoy<=0&&!T2.bonus&&!S.air&&!(st.speedo&&T2.nx>.6))t2Guide(ctx,w,h,OR,st);
  /* Roxy aide quand ça bloque */
  if(st&&TUT.live&&!T2.demo&&!MS.card&&T2.stuck>9&&!T2.bonus){const M=T2.stuck<17?'📻 ROXY : Pose tes pouces sur les mains lumineuses, et suis-les.':T2.stuck<27?'📻 ROXY : Je t\'aide un peu, continue !':'📻 ROXY : Touche « REVOIR » pour que je te remontre, ou « PASSER » : on y reviendra.';ctx.font='13px "Trebuchet MS",sans-serif';const tw=ctx.measureText(M).width+24;ctx.fillStyle='rgba(14,6,30,.78)';ctx.fillRect(w/2-tw/2,h*.8-13,tw,26);ctx.fillStyle='#18e0ff';ctx.fillRect(w/2-tw/2,h*.8-13,3,26);ctx.fillStyle='#fff';ctx.fillText(M,w/2,h*.8);}}
 if(T2.demo){const D=T2.demo;ctx.fillStyle='rgba(0,0,0,.85)';ctx.fillRect(0,0,w,h*.07);ctx.fillRect(0,h*.93,w,h*.07);
  ctx.fillStyle='rgba(255,255,255,.05)';for(let y=(S.time*40)%4;y<h;y+=4)ctx.fillRect(0,y,w,1);const bl=Math.sin(S.time*6)>0;ctx.font='900 14px '+OR;ctx.textAlign='left';ctx.fillStyle='#ff3b4a';const yb=h*.93+Math.min(h*.07,30)*.7;ctx.fillText((bl?'●':'○')+' DÉMO',w*.22,yb);
  ctx.fillStyle='#efe2c4';ctx.font='700 10px monospace';ctx.textAlign='left';const tt=D.st.demo.slice(0,D.i).reduce((a,p)=>a+p.d,0)+D.t;ctx.fillText('▶ 00:'+String(Math.floor(tt)).padStart(2,'0')+':'+String(Math.floor(tt*30)%30).padStart(2,'0'),w*.22+80,yb);ctx.textAlign='center';
  const P0=D.st.demo[D.i];if(D.cap&&!(P0&&P0.big)){ctx.font='700 15px "Trebuchet MS",sans-serif';ctx.lineWidth=5;ctx.strokeStyle='rgba(18,4,31,.9)';ctx.strokeText(D.cap,w/2,h*.17);ctx.fillStyle='#fff';ctx.fillText(D.cap,w/2,h*.17);}
  const fk=frontKey();for(const k of['L','R']){const hh=HA(k),front=k===fk,sc=thumbOf(k),x=w*(sc==='L'?.25:.75)+(hh.tl||0)*w*.18,y=h*(.12+.76*(1-(hh.tr==null?.5:hh.tr)));const pr=T2TH[k];T2TH[k]=[x,y];
   t2Thumb(ctx,x,y,front?'MÂT':'VOILE',front?'rgba(24,224,255,.6)':'rgba(255,42,138,.6)',OR,pr);}
 }
 if(T2.flash>0){ctx.fillStyle='rgba(255,255,255,'+(T2.flash*.5)+')';ctx.fillRect(0,0,w,h);}
 if(T2.toi>0){const a=Math.min(1,T2.toi/0.4),s=1+.4*Math.max(0,T2.toi-1.4);ctx.save();ctx.translate(w/2,h*.42);ctx.scale(s,s);ctx.globalAlpha=a;ctx.font='900 34px '+OR;ctx.lineWidth=6;ctx.strokeStyle='rgba(18,4,31,.85)';ctx.strokeText('À TOI !',0,0);ctx.fillStyle='#ff2a8a';ctx.fillText('À TOI !',0,0);ctx.restore();}
 if(S.game==='tuto'&&T2.enjoy>0&&TUT.i>0&&!T2.demo&&!MS.card){ctx.font='900 18px '+OR;ctx.lineWidth=5;ctx.strokeStyle='rgba(18,4,31,.8)';const sw=TSTEPS[TUT.i],t='✔ BIEN JOUÉ !'+(sw&&sw.goal==='lofe'?'  ÇA S\'APPELLE LOFER':sw&&sw.goal==='abats'?'  ÇA S\'APPELLE ABATTRE':'');ctx.strokeText(t,w/2,h*.24);ctx.fillStyle='#8fcfae';ctx.fillText(t,w/2,h*.24);
  ctx.font='700 10px '+OR;ctx.fillStyle='#fff';ctx.fillText('PROFITE… LA SUITE ARRIVE',w/2,h*.24+16);ctx.fillStyle='rgba(255,255,255,.2)';ctx.fillRect(w/2-60,h*.24+22,120,3);ctx.fillStyle='#8fcfae';ctx.fillRect(w/2-60,h*.24+22,120*(T2.enjoy/(T2.enjoyT||10)),3);}
 const st=S.game==='tuto'&&TSTEPS[TUT.i];if(st&&st.viz===2&&T2.demo&&S.rig.st==='up'){ctx.textAlign='left';ctx.font='900 9px '+OR;const L=st.viz===1?[['#ffd23a','➜ VITESSE (plus elle est longue, plus ça va vite)']]:st.viz===2?[['#18e0ff','┆ AXE DU VENT'],['#ff2a8a','➜ DÉCALAGE DE LA POUSSÉE = ROTATION']]:st.viz===4?[['#ff2a8a','➜ DÉCALAGE DE LA POUSSÉE (voile)'],['#18e0ff','↻ ROTATION DUE AU TÉLÉPHONE']]:[['#18e0ff','📱 TÉLÉPHONE PENCHÉ = CARVE']];
  L.forEach(([c,t],i)=>{ctx.fillStyle='rgba(10,4,24,.55)';ctx.fillRect(w/2-125,h*.84+i*16-11,250,15);ctx.fillStyle=c;ctx.fillText(t,w/2-119,h*.84+i*16);});}
 if(S.game==='tuto'&&((st&&st.viz===3)||(T2.demo&&T2.demo.st.demo[T2.demo.i]&&T2.demo.st.demo[T2.demo.i].gyro))){const g=S.steerUsed||0;ctx.save();ctx.translate(w*.9,h*.62);ctx.rotate(g*.45);/* la planche posée sur le téléphone : ils penchent ensemble */ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(0,-27,40,5,0,0,7);ctx.fill();ctx.fillStyle='#ff2a8a';ctx.beginPath();ctx.moveTo(-3,-32);ctx.lineTo(3,-66);ctx.lineTo(24,-36);ctx.fill();ctx.fillStyle='rgba(10,4,24,.7)';ctx.strokeStyle='#18e0ff';ctx.lineWidth=3;ctx.beginPath();ctx.roundRect?ctx.roundRect(-34,-17,68,34,6):ctx.rect(-34,-17,68,34);ctx.fill();ctx.stroke();ctx.fillStyle='#18e0ff';ctx.font='900 9px '+OR;ctx.textAlign='center';ctx.fillText('📱',0,4);ctx.restore();
  ctx.font='900 8px '+OR;ctx.textAlign='center';ctx.fillStyle='#18e0ff';ctx.fillText(Math.abs(g)<.1?'À PLAT':g<0?'◂ PENCHÉE À GAUCHE':'PENCHÉE À DROITE ▸',w*.9,h*.62+30);}
 if(S.game==='tuto'){const p0=mpProj(S.pos,w,h),p1=mpProj(V.add(S.pos,V.mul(V.norm([S.wind[0],0,S.wind[2]]),5)),w,h);
  if(p0&&p1){let dx=p1[0]-p0[0],dy=p1[1]-p0[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const cx=w-58,cy=52,L=26;ctx.save();ctx.translate(cx,cy);ctx.fillStyle='rgba(10,4,24,.5)';ctx.beginPath();ctx.arc(0,0,36,0,7);ctx.fill();ctx.strokeStyle='#dff6ff';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-dx*L,-dy*L);ctx.lineTo(dx*L,dy*L);ctx.stroke();
   ctx.fillStyle='#dff6ff';ctx.beginPath();ctx.moveTo(dx*(L+8),dy*(L+8));ctx.lineTo(dx*L-dy*9,dy*L+dx*9);ctx.lineTo(dx*L+dy*9,dy*L-dx*9);ctx.fill();ctx.font='900 9px '+OR;ctx.textAlign='center';ctx.fillText('🌬 VENT',0,48);ctx.restore();}
  if(T2.isl){const q=mpProj([T2.isl.x,3,T2.isl.z],w,h);if(q&&q[0]>0&&q[0]<w&&q[1]>0&&q[1]<h){ctx.font='18px sans-serif';ctx.textAlign='center';ctx.fillText('🏝',q[0],q[1]);ctx.font='900 8px '+OR;ctx.fillStyle='#efe2c4';ctx.fillText('ROXY · '+Math.round(t2Isl())+' M',q[0],q[1]+12);}}}
 ctx.restore();};}
/* ---------- missions ---------- */
const MISSIONS=[
 {n:'VITESSE, STOP, MARCHE ARRIÈRE',ic:'⛵',who:'ROXY',s:'Danny est à l\'hôpital, à cause de Vex. À toi de prendre sa place ! On commence facile : la voile, c\'est ta pédale.',steps:[0,1,2,3,4],rew:60,goal:'suis les mains lumineuses avec tes pouces'},
 {n:'LE GRAND SAUT',ic:'🚀',who:'ROXY',s:'Tu sais accélérer ? Alors on va s\'amuser. Tu vois ce tremplin ? Fonce.',steps:[9],rew:100,goal:'à fond, tout droit !'},
 {n:'TOURNER',ic:'🧭',who:'ROXY',s:'Pas de gouvernail ici ! Penche la voile d\'un côté, et la planche tourne.',steps:[5,6],rew:70,goal:'glisse tes deux pouces ⬅ ➡'},
 {n:'LE PLANING',ic:'📱',who:'ROXY',s:'À fond, la planche ricoche sur l\'eau : c\'est le planing, et tes pieds rentrent dans les straps. Là, ton téléphone EST ta planche. Ce n\'est pas un volant : penche-le à gauche ou à droite.',steps:[7,8],rew:80,goal:'vitesse d\'abord, puis penche la planche'},
 {n:'DEMI-TOUR',ic:'↩',who:'ROXY',s:'Dernier truc : savoir revenir. Après ça, Vex n\'a qu\'à bien se tenir.',steps:[10],rew:120,goal:'tourne jusqu\'à repartir de l\'autre côté'},
 {n:'COURSE CONTRE ROXY',ic:'🏁',who:'ROXY',s:'Allez, montre-moi ce que tu vaux. Deux bouées, et le premier sur l\'île a gagné !',steps:[],rew:0,goal:'suis les anneaux dorés'}];
const MS={card:false,m:0};
function misOf(i){return MISSIONS.findIndex(m=>m.steps.includes(i));}
function misCard(kind,m,onGo,extra){MS.card=true;S.freeze=true;let c=$('#misCard');if(!c){c=document.createElement('div');c.id='misCard';document.body.appendChild(c);}
 const M=MISSIONS[m],dots=MISSIONS.map((x,i)=>'<i class="'+(i<m+(kind==='done'?1:0)?'on':'')+'">'+x.ic+'</i>').join('');
 if(kind==='start')c.innerHTML='<div class="mc-in"><div class="mc-dots">'+dots+'</div><small>MISSION '+(m+1)+' / '+MISSIONS.length+'</small><h2>'+M.ic+' '+M.n+'</h2><p><b>'+M.who+' :</b> « '+M.s+' »</p><div class="mc-goal">'+M.goal+'</div><button class="mbig" id="mcGo">C\'EST PARTI ▸</button></div>';
 else if(kind==='final'){SAVE.tutoP=MISSIONS.length;saveGame();const w=MS.win;c.innerHTML='<div class="mc-in done"><div class="mc-medal">'+(w?'🏆':'🏁')+'</div><h2>'+(w?'TU AS BATTU ROXY !':'ROXY GAGNE, DE PEU !')+'</h2><p><b>ROXY :</b> « '+(w?'Quoi ?! Bon… Danny avait raison sur toi. VEX va avoir une mauvaise surprise.':'Pas mal du tout pour un début ! Une revanche, ou on file à ta première épreuve ?')+' »</p>'+(extra?'<div class="mc-cash">+<b id="mcCash">0</b> $</div>':'')+t2Gift()+'<div style="display:flex;gap:10px;justify-content:center"><button class="mbig alt" id="mcRe" style="min-width:0">↻ REVANCHE</button><button class="mbig" id="mcGo" style="min-width:0">'+(S.firstRun||S.camp?'⏱ PREMIÈRE ÉPREUVE ▸':'MENU ▸')+'</button></div></div>';}
 else{const N=MISSIONS[m+1];c.innerHTML='<div class="mc-in done"><div class="mc-dots">'+dots+'</div><div class="mc-ok">✔ '+M.n+' <span class="mc-cash">+<b id="mcCash">0</b> $</span></div>'+(N?'<small>MISSION '+(m+2)+' / '+MISSIONS.length+'</small><h2>'+N.ic+' '+N.n+'</h2><p><b>'+N.who+' :</b> « '+N.s+' »</p><div class="mc-goal">'+N.goal+'</div>':'')+'<button class="mbig" id="mcGo">C\'EST PARTI ▸</button></div>';}
 if(kind!=='start'){const amt=kind==='final'?(extra||0):M.rew;confetti(110);try{sfxVictory();}catch(e){}vib([40,40,80]);if(amt){let k=0;const iv=setInterval(()=>{k=Math.min(amt,k+Math.ceil(amt/20));const el=$('#mcCash');if(el)el.textContent=k;try{tone(1200+k*3,1200+k*3,.05,.035,'triangle');}catch(e){}if(k>=amt)clearInterval(iv);},45);earn(amt,'',true);}
  }
 c.style.display='flex';c.classList.remove('show');void c.offsetWidth;c.classList.add('show');
 if($('#mcRe')&&kind==='final')$('#mcRe').onclick=()=>{c.style.display='none';MS.card=false;S.freeze=false;t2Race();};
 if(kind==='final')t2GiftOn();
 $('#mcGo').onclick=()=>{try{sfxUI('ok');}catch(e){}c.style.display='none';MS.card=false;S.freeze=!!TEACH.on;onGo&&onGo();};}
{const _s=start;start=function(){const r=_s.apply(this,arguments);if(S.game==='tuto'){T2.isl=null;t2IslPlace();const m=(SAVE.tutoP||0)>=MISSIONS.length?0:SAVE.tutoP||0;t2RampOff();T2.stuck=T2.ease=0;T2.rox=null;T2.fast=0;T2.raced=0;TUT.i=MISSIONS[m].steps[0]||0;MS.card=true;setTimeout(()=>{if(S.game==='tuto'&&S.mode==='play')t2Begin(m);},400);}return r;};}
{const _h=skyHUD;skyHUD=function(ctx,w,h,OR){_h(ctx,w,h,OR);if(S.game!=='tuto'||S.mode!=='play'||T2.demo)return;const m=T2.raced?5:Math.max(0,misOf(TUT.i));ctx.save();ctx.textAlign='left';ctx.font='900 9px '+OR;ctx.fillStyle='#ff2a8a';
 for(let i=0;i<MISSIONS.length;i++){ctx.fillStyle=i<m?'#ffd23a':i===m?'#ff2a8a':'rgba(255,255,255,.25)';ctx.beginPath();ctx.arc(18+i*14,h-16,4,0,7);ctx.fill();}if(MISSIONS[m+1]&&TUT.live&&!MS.card){ctx.font='700 11px "Trebuchet MS",sans-serif';ctx.fillStyle='rgba(255,255,255,.75)';ctx.fillText('Ensuite : '+MISSIONS[m+1].n.toLowerCase(),22+MISSIONS.length*14,h-12);}ctx.restore();};}
/* ---------- astuces avec le vocabulaire de la voile ---------- */
const TIPS=['BORDER = tirer la voile vers soi (pouce arrière en bas).','CHOQUER = relâcher la voile (pouce arrière en haut).','LOFER = tourner vers le vent (mât en arrière).','ABATTRE = s\'éloigner du vent (mât en avant).','LE PRÈS = remonter contre le vent, à ~45°.','LE TRAVERS = vent sur le côté : l\'allure la plus rapide.','LE LARGUE = vent de trois quarts arrière.','VENT ARRIÈRE = le vent dans le dos : instable !','FASEYER = la voile bat car elle n\'est pas assez bordée.','DÉCROCHER = trop bordée, l\'air ne glisse plus : on ralentit.','VIREMENT DE BORD = changer de côté en passant face au vent.','EMPANNAGE = changer de côté en passant vent arrière.','RISÉE = zone de vent plus fort, l\'eau y est plus sombre.','PLANING = la planche glisse sur l\'eau, pieds dans les straps.','LA VOILE SE RÈGLE PAR RAPPORT AU VENT, PAS À LA PLANCHE.','VENT APPARENT = le vent que tu ressens en avançant.','CENTRE DE POUSSÉE = le point de la voile où le vent appuie.','COUPLE = la voile pousse à côté de ton centre de gravité : la planche pivote.'];
function tipNow(){return '💡 '+TIPS[T2.tipI%TIPS.length];}
{const _s=start;start=function(){T2.tipI++;return _s.apply(this,arguments);};}
{const _h=skyHUD;skyHUD=function(ctx,w,h,OR){_h(ctx,w,h,OR);if(S.mode==='play'&&S.count>0&&S.game!=='tuto'){ctx.save();ctx.textAlign='center';ctx.font='700 10px '+OR;ctx.fillStyle='rgba(10,4,24,.6)';const t=tipNow(),tw=ctx.measureText(t).width+20;ctx.fillRect(w/2-tw/2,h*.86-12,tw,20);ctx.fillStyle='#efe2c4';ctx.fillText(t,w/2,h*.86+2);ctx.restore();}};}
{const _a=animateFinish;animateFinish=function(){const r=_a.apply(this,arguments);const tb=$('#fTab');if(tb){const d=document.createElement('div');d.className='trow';d.innerHTML='<span style="opacity:.75;font-size:.85em">'+tipNow()+'</span><b></b>';tb.appendChild(d);}return r;};}
/* ---------- carrière : icône manquante des Sky Race (« undefined ») ---------- */
for(const c of CAREER)if(c.g==='sky'&&c.d)c.d=c.d.replace(' contre des bots difficiles','');
{const _cu=careerUI;careerUI=function(){_cu();for(const e of document.querySelectorAll('#stageList *'))if(e.children.length===0&&e.textContent==='undefined')e.textContent='☁';};}

/* ---------- mains lumineuses : la cible de chaque pouce + la « pédale » de la voile ---------- */
function t2Guide(c,w,h,OR,st){let t=t2Tgt();if(!t||S.rig.st!=='up')return;if(st.speedo){const g=T2.gs||(T2.gs={B:t.B,F:t.F});g.B+=clamp(t.B-g.B,-.02,.02);g.F+=clamp(t.F-g.F,-.02,.02);t={B:g.B,F:g.F,L:0};}const fk=frontKey(),g=t2Goal(),Yt=v=>h*(.12+.76*(1-v)),Xs=k=>w*(thumbOf(k)==='L'?.25:.75);c.save();c.textAlign='center';
 const bk=fk==='R'?'L':'R';
 if(st.lock&&!st.jump){/* pédale : OUVERTE / VITESSE / TROP FERMÉE */const x=Xs(bk)+(thumbOf(bk)==='L'?-58:58),id=t2Ideal(),z=(a,b,col)=>{c.fillStyle=col;c.fillRect(x-7,Yt(a),14,Yt(b)-Yt(a));};z(1,.84,'rgba(24,224,255,.75)');z(.84,id+.12,'rgba(255,255,255,.18)');z(id+.12,Math.max(0,id-.12),'rgba(143,255,176,.8)');z(Math.max(0,id-.12),0,'rgba(255,59,74,.55)');
  c.font='900 10px '+OR;c.lineWidth=4;c.strokeStyle='rgba(18,4,31,.9)';c.textAlign=thumbOf(bk)==='L'?'right':'left';const tx=x+(thumbOf(bk)==='L'?-13:13);const gl=g==='stop'?['STOP','#18e0ff',.92]:g==='back'?['RECULE','#ff8a3a',.95]:['VITESSE','#8fffb0',id];c.strokeText(gl[0],tx,Yt(gl[2]));c.fillStyle=gl[1];c.fillText(gl[0],tx,Yt(gl[2]));const B=HA(bk);if(B.raw){c.fillStyle='#fff';const y=Yt(B.tr);c.beginPath();const q=thumbOf(bk)==='L'?1:-1;c.moveTo(x+q*8,y);c.lineTo(x+q*18,y-7);c.lineTo(x+q*18,y+7);c.fill();}c.textAlign='center';}
 for(const[k,v,col,nm]of[[bk,t.B,'255,42,138','VOILE'],[fk,t.F,'24,224,255','MÂT']]){const H0=HA(k),x=Xs(k)+(t.L||0)*w*.18,y=Yt(v),tol=k===fk&&g!=='back'?.3:.12,hit=H0.raw&&Math.abs(H0.tr-v)<tol&&(!t.L||H0.tl*Math.sign(t.L)>.4),p=1+.07*Math.sin(S.time*7);
  if(H0.raw&&!hit){const x0=Xs(k)+H0.tl*w*.18,y0=Yt(H0.tr);c.strokeStyle='rgba('+col+',.9)';c.lineWidth=5;c.setLineDash([9,8]);c.lineDashOffset=-S.time*50;c.beginPath();c.moveTo(x0,y0);c.lineTo(x,y);c.stroke();c.setLineDash([]);const d=Math.hypot(x-x0,y-y0);if(d>30){const ux=(x-x0)/d,uy=(y-y0)/d,ex=x-ux*30,ey=y-uy*30;c.fillStyle='rgba('+col+',1)';c.beginPath();c.moveTo(ex+ux*13,ey+uy*13);c.lineTo(ex-uy*10,ey+ux*10);c.lineTo(ex+uy*10,ey-ux*10);c.fill();}}
  c.globalAlpha=hit?.28:.95;c.fillStyle=hit?'rgba(143,255,176,.35)':'rgba('+col+',.38)';c.strokeStyle=hit?'#8fffb0':'rgb('+col+')';c.lineWidth=3;c.beginPath();c.arc(x,y,28*(hit?1:p),0,7);c.fill();c.stroke();c.font='24px sans-serif';c.fillStyle='#fff';c.fillText(hit?'✓':'👍',x,y+2);if(!hit){c.font='900 9px '+OR;c.fillText(nm,x,y+41);}c.globalAlpha=1;}
 c.restore();}
/* anneau doré à viser pour tourner */
{const _d=skyDraw;skyDraw=function(T){_d(T);const st=S.game==='tuto'&&S.mode==='play'&&TSTEPS[TUT.i];if(!st||!st.aim||!TUT.live||T2.demo||MS.card)return;const sd=Math.sign(t2Twa())||1,a=t2Up()+sd*st.aim(),c=[S.pos[0]+Math.sin(a)*30,0,S.pos[2]+Math.cos(a)*30],R=[Math.cos(a),0,-Math.sin(a)];let p=null;for(let i=0;i<=18;i++){const q=i/18*6.283,e=[c[0]+R[0]*Math.cos(q)*5,4.2+Math.sin(q)*5,c[2]+R[2]*Math.cos(q)*5];if(p)seg(p,e,.5,.5,hx((i+Math.floor(T*9))%4<2?'#ffd23a':'#ff8a3a'),1,1);p=e;}};}
{const _h=skyHUD;skyHUD=function(c,w,h,OR){_h(c,w,h,OR);const st=S.game==='tuto'&&S.mode==='play'&&TSTEPS[TUT.i];if(!st||!st.aim||!TUT.live||T2.demo||MS.card||T2.toi>0)return;const sd=Math.sign(t2Twa())||1,a=t2Up()+sd*st.aim(),q0=mpProj([S.pos[0]+Math.sin(a)*30,4,S.pos[2]+Math.cos(a)*30],w,h);if(q0&&q0[0]>w*.06&&q0[0]<w*.94)return;edgeMark(c,w,h,[S.pos[0]+Math.sin(a)*30,9.5,S.pos[2]+Math.cos(a)*30],'VISE ICI','#ffd23a',OR);};}
/* boutons : revoir la démo, libellés clairs */
{const b=document.createElement('button');b.id='t2Re';b.className='small alt';b.textContent='↻ REVOIR';b.style.cssText='position:absolute;z-index:6;left:12px;bottom:32px;display:none;opacity:.75;font-size:10px;padding:6px 10px';document.body.appendChild(b);b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();let i=TUT.i;while(i>0&&!TSTEPS[i].demo)i--;const st=TSTEPS[i];if(!st.demo)return;TEACH.on&&teachEnd(false);const cur=TSTEPS[TUT.i];T2.demo=null;t2Respawn(true);T2.demo={st,i:0,t:0,s0:1};$('#gl').classList.add('t2vhs');TUT.live=false;void cur;gameUI();});}
{const _g=gameUI;gameUI=function(){const r=_g.apply(this,arguments);const on=S.mode==='play'&&S.game==='tuto',b=$('#t2Re');if(on){const k=$('#skipBtn');k.textContent=T2.demo?'PASSER LA DÉMO ▸':T2.enjoy>0?'CONTINUER ▸':'PASSER ▸';if(TUT.i<10||autoOn())$('#flipBtn').style.display='none';}if(b)b.style.display=on&&TUT.live&&!T2.demo&&!MS.card&&TUT.i>0?'block':'none';return r;};}
/* rien d'inutile à l'écran pendant le tuto, et une flèche vers l'île au moment de rentrer */
{const _p=pop;pop=function(t){if(S.game==='tuto'&&/^(★ DÉFI|Effets visuels)/.test(t))return;return _p.apply(this,arguments);};}
{const _h=skyHUD;skyHUD=function(c,w,h,OR){_h(c,w,h,OR);if(S.game!=='tuto'||S.mode!=='play'||!T2.bonus||!T2.isl||MS.card)return;const q=mpProj([T2.isl.x,3,T2.isl.z],w,h);if(!q||q[0]<w*.05||q[0]>w*.95)edgeMark(c,w,h,[T2.isl.x,6,T2.isl.z],'🏝 L\'ÎLE','#ffd23a',OR);};}

/* cadeau de Roxy à la fin du tuto : le joueur choisit sa voile, et repart avec */
function t2Gift(){if(SAVE.gift)return'';T2.gift=SAIL_DES.map((d,i)=>i).filter(i=>!SAVE.sdes.includes(i)).slice(0,3);if(!T2.gift.length)return'';return'<div class="gfT">Cadeau de Roxy : choisis ta voile</div><div class="gfR">'+T2.gift.map(i=>'<button class="gf" data-i="'+i+'"><canvas width="54" height="66"></canvas><span>'+SAIL_DES[i].n+'</span></button>').join('')+'</div>';}
function t2GiftOn(){document.querySelectorAll('#misCard .gf').forEach(b=>{const i=+b.dataset.i,c=b.querySelector('canvas').getContext('2d');for(let y=0;y<66;y+=3)for(let x=0;x<54;x+=3){const e=1-y/66,t=x/54;if(t>1.02-e*.82)continue;let q;try{q=SAIL_DES[i].f(e,t)[0];}catch(z){q='#ff2a8a';}c.fillStyle=Array.isArray(q)?'rgb('+q.map(v=>v*255|0)+')':q;c.fillRect(x,y,3,3);}
 b.onclick=()=>{const old=SAVE.gift;if(old!=null&&old!==true&&old!==i)SAVE.sdes=SAVE.sdes.filter(k=>k!==old);if(!SAVE.sdes.includes(i))SAVE.sdes.push(i);SAVE.gift=i||true;SAVE.gear.sdes=i;try{applyLook();}catch(z){}saveGame();document.querySelectorAll('#misCard .gf').forEach(k=>k.classList.toggle('on',k===b));try{sfxVictory();}catch(z){}juBurst(20,['#ffd23a','#ff2a8a']);};});}
