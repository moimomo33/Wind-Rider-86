/* ================= NOUVEAU TUTO : simple, visuel, peu de mots =================
   Démo par l'ordinateur (avec les pouces affichés) → « À TOI ! » → petit objectif.
   Le vent est rendu très visible : particules qui traversent l'écran et qui tapent dans la voile quand elle est bordée. */
const T2={demo:null,toi:0,top:0,parts:[],hits:[],tipI:Math.floor(Math.random()*99)};
if(CFG.windfx==null)CFG.windfx=1;
OPTS.splice(5,0,['windfx','VENT VISIBLE (particules)',['NON','LÉGER','FORT']]);
const t2Up=()=>Math.atan2(-S.wind[0],-S.wind[2]);
const t2Twa=()=>wrapA(S.yaw-t2Up());
/* ---------- pilote de démonstration ---------- */
function t2Ctrl(tw,sheetK,carve){const fk=frontKey(),F=HA(fk),B=HA(fk==='R'?'L':'R');MAN.on=true;for(const h of[H.L,H.R]){h.raw=h.touch=h.held=true;}
 const s0=T2.demo?T2.demo.s0:1,target=t2Up()+tw*s0,e=wrapA(target-S.yaw);
 const Fh=[Math.sin(S.yaw),0,Math.cos(S.yaw)],Rh=[-Math.cos(S.yaw),0,Math.sin(S.yaw)],vx=S.va[0]*Rh[0]+S.va[2]*Rh[2],vz=S.va[0]*Fh[0]+S.va[2]*Fh[2],awa=Math.atan2(Math.abs(vx),-vz);
 const th=clamp((awa-.33)*(sheetK==null?1:sheetK),.03,1.5);F.tr=.45;B.tr=clamp((th+.05)/1.25,0,1);const rk=clamp(e*2.2,-1,1);F.tl=B.tl=rk;MAN.steer=carve?clamp(-e*3,-1,1):clamp(-e*2.5,-1,1);}
function t2CtrlOff(){MAN.on=false;MAN.steer=null;for(const h of[H.L,H.R]){h.raw=h.touch=h.held=false;h.tl=0;}}
/* ---------- les étapes ---------- */
const sheetOK=()=>{const a=Math.asin(clamp(S.sa||0,0,1))*57.3;return a>11&&a<30;};
TSTEPS.length=0;TSTEPS.push(
 {txt:()=>'👍  👍',anim:'two',fz:()=>H.L.raw&&H.R.raw,txt2:()=>'…',ok:()=>S.rig.st==='up'&&S.rig.grace<=0},
 {pre:()=>S.rig.st==='up',preTxt:'…',top:1,still:1,txt:()=>'BORDE LA VOILE ⬇',anim:'back',fz:()=>backH().raw&&backH().tr<.4,txt2:()=>'🌬 → ⛵ → 🏄',ok:()=>S.u>2.2,
  demo:[{d:3.2,tw:1.57,k:.25,cap:'VOILE OUVERTE : LE VENT PASSE'},{d:3.8,tw:1.57,k:1,cap:'VOILE FERMÉE : LE VENT POUSSE !'}]},
 {txt:()=>'TOURNE ⬅ ➡',anim:'slide',fz:()=>Math.abs(H.L.tl)>.45||Math.abs(H.R.tl)>.45,init:()=>{TUT.y0=S.yaw;},txt2:()=>'↻ 30°',ok:()=>Math.abs(wrapA(S.yaw-TUT.y0))>.5,
  demo:[{d:3,tw:1.1,cap:'MÂT EN ARRIÈRE ↺'},{d:3.2,tw:2,cap:'MÂT EN AVANT ↻'}]},
 {top:1,txt:()=>'🌬  LA VOILE SUIT LE VENT',init:()=>{TUT.ok3=0;},txt2:()=>'🟢 '+Math.min(3,TUT.ok3||0).toFixed(1)+' / 3 s',ok:()=>{if(sheetOK()&&S.u>1.5&&S.rig.st==='up')TUT.ok3=(TUT.ok3||0)+1/60;return TUT.ok3>=3;},
  demo:[{d:3,tw:1.3,k:1,cap:'PLANCHE ICI → VOILE ICI'},{d:3.5,tw:2.2,k:1,cap:'LA PLANCHE TOURNE, LA VOILE GARDE SON ANGLE AU VENT'}]},
 {txt:()=>'VITE ! 🌬 SUR LE CÔTÉ',txt2:()=>'⚡ '+(S.u*1.944).toFixed(0)+' NDS',ok:()=>S.p>.9,
  demo:[{d:5,tw:1.65,k:1,cap:'VENT SUR LE CÔTÉ = VITESSE MAX'}]},
 {pre:()=>S.p>.6&&S.rig.st==='up',preTxt:'⚡ VITE D\'ABORD',txt:()=>SENS.ok?'PENCHE LE TÉLÉPHONE':'POUCE AVANT SUR LE CÔTÉ',anim:'tilt',fz:()=>SENS.ok?Math.abs(SENS.rel)>.22:Math.abs(frontH().tl)>.45,init:()=>{TUT.y0=S.yaw;},txt2:()=>'↻ 40°',ok:()=>Math.abs(wrapA(S.yaw-TUT.y0))>.7},
 {pre:()=>S.rig.st==='up'&&S.u>1,preTxt:'⚡',txt:()=>autoOn()?'⇄  CHANGE DE CÔTÉ':'RETOURNE LE TÉLÉPHONE',anim:'flip',init:()=>{TUT.s0=S.side;},fz:()=>S.side!==TUT.s0,txt2:()=>'⚡',ok:()=>S.side!==TUT.s0&&S.rig.st==='up'&&S.u>2.5},
 {pre:()=>S.rig.st==='up'&&S.u>3.2&&!S.air,preTxt:'⚡ VITE D\'ABORD',txt:()=>'SAUTE ! ⬇⬇',anim:'pop',fz:()=>S.air||H.L.popT>0&&H.R.popT>0,txt2:()=>'🚀',ok:()=>S.air&&S.airH>.25});
/* démos avant les étapes qui en ont une */
{const _ts=tutStart;tutStart=function(){const st=TSTEPS[TUT.i];if(st&&st.demo&&!st._done&&S.game==='tuto'){st._done=1;const s0=Math.sign(t2Twa())||1;T2.demo={st,i:0,t:0,s0};if(st.still){S.vel=[0,0,0];S.u=0;S.p=0;}if(S.rig.st!=='up')Object.assign(S.rig,{st:'up',psi:.05,th:.9,phi:0,psiV:0,grace:0});pop('🎬',false);return;}
 T2.toi=1.6;try{sfxDing();}catch(e){}return _ts.apply(this,arguments);};}
{const _tu=tutUpdate;tutUpdate=function(dt){if(T2.demo){t2DemoTick(dt);return;}return _tu(dt);};}
function t2DemoTick(dt){const D=T2.demo,ph=D.st.demo[D.i];if(!ph){T2.demo=null;t2CtrlOff();tutStart();return;}D.t+=dt;t2Ctrl(ph.tw,ph.k,ph.carve);D.cap=ph.cap;if(D.t>=ph.d){D.i++;D.t=0;}}
{const _td=tutDone;tutDone=function(){_td.apply(this,arguments);if(TUT.pr>2.2)TUT.pr=2.2;};}
/* l'école de voile et son long blabla ne remplacent plus le tuto : on revient au tuto d'origine simplifié */
{const _s=start;start=function(){if(S.game==='tuto'){S.oldTuto=true;for(const st of TSTEPS)st._done=0;T2.demo=null;}return _s.apply(this,arguments);};}
{const _u=update;update=function(dt){if(T2.demo&&S.mode==='play'){/* pendant la démo, le joueur ne peut pas couper la manœuvre */}_u(dt);if(T2.toi>0)T2.toi-=dt;
 const st=S.game==='tuto'&&TSTEPS[TUT.i];T2.top=damp(T2.top,st&&st.top&&S.mode==='play'?1:0,2.5,dt);t2Wind(dt);};}
/* ---------- caméra vue du ciel pour comprendre le vent ---------- */
{const _c=updateCam;updateCam=function(dt){_c(dt);if(T2.top<.01||S.mode!=='play')return;const dw=[S.wind[0],0,S.wind[2]],l=Math.hypot(dw[0],dw[2])||1,d=[dw[0]/l,0,dw[2]/l];
 const eye=V.add(S.pos,[d[0]*5.5,14,d[2]*5.5]),tgt=V.add(S.pos,[-d[0]*1.5,1,-d[2]*1.5]),k=T2.top;S.cam.eye=V.lerp(S.cam.eye,eye,k*.25+.0);S.cam.tgt=V.lerp(S.cam.tgt,tgt,k*.25);S.cam.roll*=1-k;};}
/* ---------- particules de vent ---------- */
function t2Dens(){if(LVL&&LVL.only==='sky')return 0;if(S.game==='tuto')return T2.top>.3?170:110;if(S.mode!=='play')return 0;return CFG.windfx===2?90:CFG.windfx===1?36:0;}
function t2Wind(dt){const N=t2Dens(),P=T2.parts;if(!N){P.length=0;return;}const w=S.wind,wl=Math.hypot(w[0],w[2])||1,dn=[w[0]/wl,w[2]/wl],c=S.pos,R=T2.top>.3?16:30;
 while(P.length<N){const a=(Math.random()-.5)*2*R,b=Math.random()*2*R;P.push({x:c[0]-dn[0]*R+dn[1]*a+dn[0]*(b-R*0),z:c[2]-dn[1]*R-dn[0]*a+dn[1]*(b-R*0),y:.4+Math.random()*(T2.top>.3?4.2:5),vx:w[0]*1.15,vz:w[2]*1.15,vy:0,hit:0,age:0});}
 if(P.length>N)P.length=N;const G=S.G,bounce=S.rig.st==='up'&&(S.sa||0)>.2;
 for(const p of P){const ox=p.x,oy=p.y,oz=p.z;p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=p.vy*dt;p.age+=dt;if(p.hit>0)p.hit-=dt;
  /* collision avec la voile */
  if(G&&G.n&&S.rig.st==='up'){const rel=q=>[q[0]-G.foot[0],q[1]-G.foot[1],q[2]-G.foot[2]],a=rel([ox,oy,oz]),b=rel([p.x,p.y,p.z]),wa=V.dot(a,G.n),wb=V.dot(b,G.n);
   if(Math.sign(wa)!==Math.sign(wb)){const u=V.dot(b,G.m)/G.sc,v=V.dot(b,G.b)/G.sc;if(u>.25&&u<4.3&&v>0&&v<1.95*(1-Math.max(0,u-1.3)/3.2)){
    if(bounce){const vn=p.vx*G.n[0]+p.vz*G.n[2];p.vx-=2*vn*G.n[0]*.9;p.vz-=2*vn*G.n[2]*.9;p.vy+=(Math.random()-.3)*1.5;p.x=ox;p.z=oz;p.hit=.6;if(T2.hits.length<40)T2.hits.push({p:[ox,oy,oz],t:.35});}
    else{const vb=p.vx*G.b[0]+p.vz*G.b[2];p.vx=p.vx*.4+G.b[0]*vb*.6;p.vz=p.vz*.4+G.b[2]*vb*.6;}}}}
  const dx=p.x-c[0],dz=p.z-c[2];if(dx*dn[0]+dz*dn[1]>R||Math.abs(dx*dn[1]-dz*dn[0])>R*1.1||p.age>12){const a=(Math.random()-.5)*2*R;p.x=c[0]-dn[0]*R+dn[1]*a;p.z=c[2]-dn[1]*R-dn[0]*a;p.y=.4+Math.random()*(T2.top>.3?4.2:5);p.vx=w[0]*1.15;p.vz=w[2]*1.15;p.vy=0;p.hit=0;p.age=0;}}
 for(const h of T2.hits)h.t-=dt;T2.hits=T2.hits.filter(h=>h.t>0);}
{const _d=skyDraw;skyDraw=function(T){_d(T);const P=T2.parts;if(!P.length)return;const strong=S.game==='tuto';
 for(const p of P){const l=strong?.09:.06,a=[p.x-p.vx*l,p.y,p.z-p.vz*l];const col=p.hit>0?hx('#ff2a8a'):hx('#dff6ff');seg(a,[p.x,p.y,p.z],strong?.07:.045,strong?.07:.045,col,strong?.85:.45,1);}
 for(const h of T2.hits)skyRing(h.p[0],h.p[1],h.p[2],.25+(.35-h.t)*2,hx('#ff2a8a'),h.t*2,0);
 /* flèche de poussée de la voile (en tuto) */
 if(strong&&S.G&&S.rig.st==='up'&&S.force){const f=[S.force[0],0,S.force[2]],m=Math.hypot(f[0],f[2]);if(m>4){const c0=V.add(S.G.CE,[0,.3,0]),L=Math.min(4.5,m/40),e=V.add(c0,V.mul(V.norm(f),L));seg(c0,e,.16,.16,hx('#ffd23a'),.95,1);const s=V.norm(V.cross(V.norm(f),UP));seg(e,V.add(V.madd(e,V.norm(f),-.7),V.mul(s,.45)),.12,.12,hx('#ffd23a'),.95,1);seg(e,V.add(V.madd(e,V.norm(f),-.7),V.mul(s,-.45)),.12,.12,hx('#ffd23a'),.95,1);}}};}
/* ---------- HUD : DÉMO, pouces fantômes, À TOI !, flèche de vent géante ---------- */
function t2Thumb(ctx,x,y,lbl,col,OR){ctx.save();ctx.globalAlpha=.9;ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,17,0,7);ctx.fill();ctx.globalAlpha=1;ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,17,0,7);ctx.stroke();ctx.font='18px sans-serif';ctx.textAlign='center';ctx.fillText('👍',x,y+6);if(lbl){ctx.font='900 8px '+OR;ctx.fillStyle='#fff';ctx.fillText(lbl,x,y+32);}ctx.restore();}
{const _h=skyHUD;skyHUD=function(ctx,w,h,OR){_h(ctx,w,h,OR);if(S.mode!=='play')return;ctx.save();ctx.textAlign='center';
 if(T2.demo){const D=T2.demo,bl=Math.sin(S.time*6)>0;ctx.fillStyle='rgba(10,4,24,.55)';ctx.fillRect(w/2-58,64,116,24);ctx.font='900 14px '+OR;ctx.fillStyle='#18e0ff';ctx.fillText((bl?'● ':'  ')+'DÉMO',w/2,81);
  if(D.cap){ctx.font='900 12px '+OR;ctx.lineWidth=4;ctx.strokeStyle='rgba(10,4,24,.8)';ctx.strokeText(D.cap,w/2,h*.8);ctx.fillStyle='#fff';ctx.fillText(D.cap,w/2,h*.8);}
  /* les pouces de la démo : position verticale = écoute, décalage horizontal = mât avant/arrière */
  const fk=frontKey(),sideOf=k=>thumbOf(k)==='L'?.22:.78;for(const k of['L','R']){const hh=HA(k),front=k===fk,x=w*sideOf(k)+(hh.tl||0)*w*.06*(thumbOf(k)==='L'?1:-1),y=h*(.4+.32*(1-(hh.tr==null?.5:hh.tr)));t2Thumb(ctx,x,y,front?'AVANT':'ARRIÈRE',front?'rgba(24,224,255,.55)':'rgba(255,42,138,.55)',OR);}}
 if(T2.toi>0){const a=Math.min(1,T2.toi/0.4),s=1+.4*Math.max(0,T2.toi-1.2);ctx.save();ctx.translate(w/2,h*.42);ctx.scale(s,s);ctx.globalAlpha=a;ctx.font='900 34px '+OR;ctx.lineWidth=6;ctx.strokeStyle='rgba(18,4,31,.85)';ctx.strokeText('À TOI !',0,0);ctx.fillStyle='#ff2a8a';ctx.fillText('À TOI !',0,0);ctx.restore();}
 /* flèche de vent géante en tuto */
 if(S.game==='tuto'){const cf=V.norm([S.cam.tgt[0]-S.cam.eye[0],S.cam.tgt[1]-S.cam.eye[1],S.cam.tgt[2]-S.cam.eye[2]]),p0=mpProj(S.pos,w,h),p1=mpProj(V.add(S.pos,V.mul(V.norm([S.wind[0],0,S.wind[2]]),5)),w,h);
  if(p0&&p1){let dx=p1[0]-p0[0],dy=p1[1]-p0[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const cx=w*.13,cy=h*.3,L=34;ctx.translate(cx,cy);ctx.fillStyle='rgba(10,4,24,.5)';ctx.beginPath();ctx.arc(0,0,44,0,7);ctx.fill();ctx.strokeStyle='#dff6ff';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-dx*L,-dy*L);ctx.lineTo(dx*L,dy*L);ctx.stroke();
   ctx.fillStyle='#dff6ff';ctx.beginPath();ctx.moveTo(dx*(L+8),dy*(L+8));ctx.lineTo(dx*L-dy*9,dy*L+dx*9);ctx.lineTo(dx*L+dy*9,dy*L-dx*9);ctx.fill();ctx.font='900 9px '+OR;ctx.fillText('🌬 VENT',0,58);}}
 ctx.restore();};}
/* ---------- astuces avec le vocabulaire de la voile (pendant le décompte et sur l'écran de fin) ---------- */
const TIPS=['BORDER = tirer la voile vers soi (pouce arrière en bas).','CHOQUER = relâcher la voile (pouce arrière en haut).','LOFER = tourner vers le vent (mât en arrière).','ABATTRE = s\'éloigner du vent (mât en avant).','LE PRÈS = remonter contre le vent, à ~45°.','LE TRAVERS = vent sur le côté : l\'allure la plus rapide.','LE LARGUE = vent de trois quarts arrière.','VENT ARRIÈRE = le vent dans le dos : instable !','FASEYER = la voile bat car elle n\'est pas assez bordée.','DÉCROCHER = trop bordée, l\'air ne glisse plus : on ralentit.','VIREMENT DE BORD = changer de côté en passant face au vent.','EMPANNAGE = changer de côté en passant vent arrière.','RISÉE = zone de vent plus fort, l\'eau y est plus sombre.','PLANING = la planche glisse sur l\'eau, pieds dans les straps.','LA VOILE SE RÈGLE PAR RAPPORT AU VENT, PAS À LA PLANCHE.','VENT APPARENT = le vent que tu ressens en avançant.'];
function tipNow(){return '💡 '+TIPS[T2.tipI%TIPS.length];}
{const _s=start;start=function(){T2.tipI++;return _s.apply(this,arguments);};}
{const _h=skyHUD;skyHUD=function(ctx,w,h,OR){_h(ctx,w,h,OR);if(S.mode==='play'&&S.count>0&&S.game!=='tuto'){ctx.save();ctx.textAlign='center';ctx.font='700 10px '+OR;ctx.fillStyle='rgba(10,4,24,.6)';const t=tipNow(),tw=ctx.measureText(t).width+20;ctx.fillRect(w/2-tw/2,h*.86-12,tw,20);ctx.fillStyle='#efe2c4';ctx.fillText(t,w/2,h*.86+2);ctx.restore();}};}
{const _a=animateFinish;animateFinish=function(){const r=_a.apply(this,arguments);const tb=$('#fTab');if(tb){const d=document.createElement('div');d.className='trow';d.innerHTML='<span style="opacity:.75;font-size:.85em">'+tipNow()+'</span><b></b>';tb.appendChild(d);}return r;};}

/* ================= LE TUTO EN 5 PETITES MISSIONS (histoire + récompenses) ================= */
const MISSIONS=[
 {n:'PREMIER BORD',ic:'🌬',who:'DANNY',s:'Le vent, c\'est ton moteur. Regarde-le bien.',steps:[0,1],rew:50,goal:'👍👍  ·  ⬇ BORDE'},
 {n:'PRENDRE LE CAP',ic:'🧭',who:'DANNY',s:'Tourne… mais garde ta voile face au vent.',steps:[2,3],rew:75,goal:'⬅➡ TOURNE  ·  🟢 RÉGLAGE'},
 {n:'PLEINE VITESSE',ic:'⚡',who:'DANNY',s:'Vent sur le côté… et ça décolle !',steps:[4,5],rew:100,goal:'⚡ PLANING  ·  ↻ CARVE'},
 {n:'DEMI-TOUR',ic:'⇄',who:'DANNY',s:'Tu vas loin ? Faut savoir revenir !',steps:[6],rew:100,goal:'⇄ CHANGE DE CÔTÉ'},
 {n:'PREMIER SAUT',ic:'🚀',who:'DANNY',s:'Allez, montre-moi que tu sais voler.',steps:[7],rew:150,goal:'⬇⬇ SAUTE'}];
const MS={card:false,m:0};
function misOf(i){return MISSIONS.findIndex(m=>m.steps.includes(i));}
function misCard(kind,m,onGo){MS.card=true;S.freeze=true;let c=$('#misCard');if(!c){c=document.createElement('div');c.id='misCard';document.body.appendChild(c);}
 const M=MISSIONS[m],dots=MISSIONS.map((x,i)=>'<i class="'+(i<m+(kind==='done'?1:0)?'on':'')+'">'+x.ic+'</i>').join('');
 if(kind==='start')c.innerHTML='<div class="mc-in"><div class="mc-dots">'+dots+'</div><small>MISSION '+(m+1)+' / '+MISSIONS.length+'</small><h2>'+M.ic+' '+M.n+'</h2><p><b>'+M.who+' :</b> « '+M.s+' »</p><div class="mc-goal">'+M.goal+'</div><button class="mbig" id="mcGo">C\'EST PARTI ▸</button></div>';
 else{const N=MISSIONS[m+1];c.innerHTML='<div class="mc-in done"><div class="mc-dots">'+dots+'</div><div class="mc-medal">🏅</div><h2>MISSION RÉUSSIE !</h2><div class="mc-stars"><span>★</span><span>★</span><span>★</span></div><div class="mc-cash">+<b id="mcCash">0</b> $</div><button class="mbig" id="mcGo">'+(N?'MISSION SUIVANTE : '+N.ic+' '+N.n+' ▸':'🏁 EN ROUTE POUR LA MIAMI OPEN ▸')+'</button></div>';
  /* récompense juicy : confettis, fanfare, compteur qui défile, étoiles qui tombent */
  confetti(110);try{sfxVictory();}catch(e){}vib([40,40,80]);let k=0;const tgt=M.rew,iv=setInterval(()=>{k=Math.min(tgt,k+Math.ceil(tgt/20));const el=$('#mcCash');if(el)el.textContent=k;try{tone(1200+k*4,1200+k*4,.05,.035,'triangle');}catch(e){}if(k>=tgt)clearInterval(iv);},45);
  [0,1,2].forEach(i=>setTimeout(()=>{try{tone(880*(1+i*.26),880*(1+i*.26),.25,.1,'triangle');}catch(e){}},500+i*380));earn(M.rew,'',true);}
 c.style.display='flex';c.classList.remove('show');void c.offsetWidth;c.classList.add('show');
 $('#mcGo').onclick=()=>{try{sfxUI('ok');}catch(e){}c.style.display='none';MS.card=false;S.freeze=!!TEACH.on;onGo&&onGo();};}
{const _tn=tutNext;tutNext=function(e){if(S.game!=='tuto')return _tn(e);const m=misOf(TUT.i),M=MISSIONS[m];
 if(M&&TUT.i===M.steps[M.steps.length-1]){SAVE.tutoM=m+1;saveGame();
  if(m+1<MISSIONS.length)misCard('done',m,()=>{misCard('start',m+1,()=>_tn(e));});
  else misCard('done',m,()=>{TUT.i=TSTEPS.length-1;_tn(e);});return;}
 return _tn(e);};}
{const _tu=tutUpdate;tutUpdate=function(dt){if(MS.card)return;return _tu(dt);};}
{const _s=start;start=function(){const r=_s.apply(this,arguments);if(S.game==='tuto'){const m=Math.min(SAVE.tutoM||0,MISSIONS.length-1);TUT.i=MISSIONS[m].steps[0];MS.card=true;setTimeout(()=>{if(S.game==='tuto'&&S.mode==='play')misCard('start',m,null);},400);}return r;};}
/* progression des missions dans le HUD */
{const _h=skyHUD;skyHUD=function(ctx,w,h,OR){_h(ctx,w,h,OR);if(S.game!=='tuto'||S.mode!=='play')return;const m=Math.max(0,misOf(TUT.i));ctx.save();ctx.textAlign='left';ctx.font='900 9px '+OR;ctx.fillStyle='#ff2a8a';ctx.fillText('MISSION '+(m+1)+'/'+MISSIONS.length+' · '+MISSIONS[m].n,12,h-14);
 for(let i=0;i<MISSIONS.length;i++){ctx.fillStyle=i<m?'#ffd23a':i===m?'#ff2a8a':'rgba(255,255,255,.25)';ctx.beginPath();ctx.arc(16+i*14,h-30,4.5,0,7);ctx.fill();}ctx.restore();};}
