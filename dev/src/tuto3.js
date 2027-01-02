/* ===== TUTO, SUITE : choix de niveau au départ · Roxy qui montre le chemin sur l'eau · course finale contre Roxy ===== */
const ROX={on:false,x:0,z:0,y:0,yaw:0,spd:0,side:1,sS:1,j:0,a:.6,tag:''};
const roxCol=hx('#ff3a9a');
/* ---------- 1. « tu en as déjà fait ? » ---------- */
/* ordre : vitesse (ouvrir, fermer, stop, recule, d'une traite), tourner, planing, demi-tour, puis la course */const SEQ=[0,1,5,6,7,8,10],SEQF=[0,1,7],RM=MISSIONS.length-1;/* stop, recule et « Roxy dit » sont maintenant dans l'étape 1 */
function t2Begin(m){const go=()=>m>=RM?misCard('start',RM,()=>t2Race()):misCard('start',m,null);
 if(m>0){go();return;}
 MS.card=true;S.freeze=true;let c=$('#misCard');if(!c){c=document.createElement('div');c.id='misCard';document.body.appendChild(c);}
 const b=(id,ic,t,d)=>'<button class="t3ch" id="'+id+'"><i>'+ic+'</i><span><b>'+t+'</b><small>'+d+'</small></span></button>';
 c.innerHTML='<div class="mc-in"><small>ROXY</small><h2>T\'AS DÉJÀ RIDÉ ?</h2>'+b('t3a','🌱','JAMAIS','3 minutes')+b('t3b','🏄','JE FAIS DE LA PLANCHE','1 minute')+b('t3c','🎮','JE SAIS DÉJÀ JOUER','La course, tout de suite')+'</div>';
 c.style.display='flex';c.classList.remove('show');void c.offsetWidth;c.classList.add('show');
 const pick=(id,fn)=>{$(id).onclick=()=>{try{sfxUI('ok');}catch(e){}T2.fast=id==='#t3b'?1:0;if(T2.fast)TSTEPS[1]._done=1;fn();};};
 pick('#t3a',go);pick('#t3b',go);pick('#t3c',()=>{SAVE.tutoP=RM;saveGame();misCard('start',RM,()=>t2Race());});}
{const st=document.createElement('style');st.textContent=`.t3ch{display:flex;align-items:center;gap:12px;width:min(400px,76vw);margin:7px auto;padding:8px 14px;text-align:left;background:rgba(24,224,255,.08);border:2px solid #18e0ff;border-radius:10px;color:#fff}
.t3ch i{font-style:normal;font-size:24px}.t3ch b{display:block;font:900 14px Orbitron,sans-serif;letter-spacing:.05em}.t3ch small{display:block;font:12px 'Trebuchet MS',sans-serif!important;letter-spacing:0!important;color:#efe2c4!important}#t3a{border-color:#ff2a8a;background:rgba(255,42,138,.14)}`;document.head.appendChild(st);}
/* ---------- 2. enchaînement des étapes ---------- */
{const _tn=tutNext;tutNext=function(e){if(S.game!=='tuto')return _tn(e);
 if(T2.demo&&!e){T2.demo=null;T2.sg=null;t2CtrlOff();T2.dm=1;S.rig.grace=Math.max(S.rig.grace||0,2.6);tutStart();return;}
 if(!e&&TUT.i===1&&TUT.live&&TSTEPS[1].next())return;
 if(T2.bonus){if(!e){T2.bonus=null;ROX.on=false;MS.win=0;misCard('final',RM,t2Out,0);}return;}
 t2RampOff();ROX.on=false;T2.enjoy=0;const m=misOf(TUT.i);const Q=T2.fast?SEQF:SEQ,qi=Q.indexOf(TUT.i),n=qi<0||qi+1>=Q.length?99:Q[qi+1],fin=n===99,m2=fin?RM:misOf(n),go=()=>{TUT.i=n-1;_tn(e);};
 if(m2!==m){SAVE.tutoP=m2;saveGame();TUT.live=false;T2.fast?misCard('start',m2,fin?t2Trim:go):misCard('done',m,fin?t2Trim:go);return;}
 go();};}
/* sortie du tuto : directement vers la première épreuve */
function t2Out(){ROX.on=false;T2.bonus=null;const camp=S.firstRun||S.camp;S.firstRun=false;try{chalEvent('TUTO');}catch(e){}if(camp){S.camp={i:0};campResult(true);SAVE.tutoDone=1;saveGame();S.from='#career';S.mode='menu';gameUI();SAVE.brief.trim?launchStage(1):playBrief('trim',()=>launchStage(1));}else toMenu();}
/* ouvrir au large, fermer face au vent : expliqué juste avant de courir contre Roxy */
function t2Trim(){S.freeze=true;if(window.NOBRIEF){S.freeze=false;t2Race();return;}playBrief('trim',()=>{S.freeze=false;if(S.game==='tuto'&&S.mode==='play')t2Race();});}
/* ---------- 3. la course ---------- */
function t2Race(){const I=T2.isl,wl=Math.hypot(S.wind[0],S.wind[2])||1,up=[-S.wind[0]/wl,-S.wind[2]/wl],F=[Math.sin(T2.home.yaw),Math.cos(T2.home.yaw)],H0=T2.home.pos,at=(f,u)=>[H0[0]+F[0]*f+up[0]*u,H0[2]+F[1]*f+up[1]*u];
 TUT.i=TSTEPS.length-1;TUT.live=false;TUT.pr=0;T2.enjoy=0;T2.demo=null;T2.toi=0;t2RampOff();
 const p0=at(0,0);S.air=false;S.omega=0;S.crashes=0;t2Respawn(true);S.pos=[p0[0],0,p0[1]];S.vel=[0,0,0];S.yaw=T2.home.yaw;try{S.cam.eye=V.add(S.pos,[-F[0]*8,4,-F[1]*8]);S.cam.tgt=V.add(S.pos,[0,1,0]);}catch(e){}
 T2.bonus={race:1,c:3.6,t:0,cp:0,P:[at(75,-8),at(8,-34),[I.x,I.z]],rcp:0,rfin:0,pos:1};
 const q=at(1,8);Object.assign(ROX,{on:true,race:1,x:q[0],z:q[1],yaw:T2.home.yaw,spd:0,side:S.side,sS:S.side,j:0,a:1,tag:'ROXY'});T2.home2=p0;T2.raced=1;
 {const a=T2.bonus.P[1],dx=I.x-a[0],dz=I.z-a[1],l=Math.hypot(dx,dz)||1,d=[dx/l,dz/l],q=[I.x-d[0]*44-d[1]*7,I.z-d[1]*44+d[0]*7];T2.ramp={x:q[0],z:q[1],dx:d[0],dz:d[1]};(LVL.ramps=LVL.ramps||[]).push(T2.ramp);T2.rs=0;}gameUI();}
function t2Leg(cp,x,z){const P=T2.bonus.P;let d=0;for(let i=cp+1;i<P.length;i++)d+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);const g=P[Math.min(cp,P.length-1)];return d+Math.hypot(g[0]-x,g[1]-z);}
t2BonusTick=function(dt){const B=T2.bonus;if(!B||S.mode!=='play'||MS.card)return;
 if(B.c>0){const a=Math.ceil(B.c);B.c-=dt;S.vel=[0,S.vel[1],0];S.u=0;S.p=0;S.yaw=T2.home.yaw;S.omega=0;S.pos[0]=T2.home2[0];S.pos[2]=T2.home2[1];if(Math.ceil(B.c)!==a){try{B.c>0?sfxBeep(660):sfxHorn();}catch(e){}if(B.c<=0)pop('GO !',true);}roxMove(dt,null,0);return;}
 B.t+=dt;const mine=t2Leg(B.cp,S.pos[0],S.pos[2]),hers=B.rfin?0:t2Leg(B.rcp,ROX.x,ROX.z),gap=mine-hers;B.pos=gap>0?2:1;
 /* Roxy s'adapte : elle attend un peu, ou se dépêche */
 if(!B.rfin){const g=B.P[B.rcp],base=(gap>0?4.2-clamp(gap,0,40)*.06:5.2+clamp(-gap-10,0,40)*.03);roxMove(dt,g,clamp(base,1.9,6.1));if(Math.hypot(g[0]-ROX.x,g[1]-ROX.z)<(B.rcp===2?T2.isl.r+4:9)){if(B.rcp===2){B.rfin=B.t;pop('ROXY EST ARRIVÉE !');}else B.rcp++;}}else roxMove(dt,null,0);
 const g=B.P[B.cp],d=Math.hypot(g[0]-S.pos[0],g[1]-S.pos[2]);
 if(B.cp<2&&d<12){B.cp++;try{sfxDing();}catch(e){}vib(40);juBurst(18,['#ffd23a','#ff2a8a']);pop(B.cp===2?'🏝 VERS L\'ÎLE !':'BOUÉE ✓',true);}
 else if(B.cp===2&&t2Isl()<T2.isl.r+3.5&&!S.air||B.t>150){t2RampOff();const win=B.t<=150&&!B.rfin;MS.win=win;T2.bonus=null;ROX.on=false;if(win)juBurst(40,['#ffd23a','#ff2a8a','#18e0ff']);misCard('final',RM,t2Out,win?250:80);}};
function roxMove(dt,g,v){const R=ROX,up=t2Up();let r=R.yaw;if(g){r=Math.atan2(g[0]-R.x,g[1]-R.z);const w=wrapA(r-up);if(Math.abs(w)<.8)r=up+(w>=0?1:-1)*.85;}const e=wrapA(r-R.yaw);R.yaw=wrapA(R.yaw+clamp(e,-1.25*dt,1.25*dt));R.spd=damp(R.spd,v*(Math.abs(e)>.6?.75:1),1.1,dt);R.x+=Math.sin(R.yaw)*R.spd*dt;R.z+=Math.cos(R.yaw)*R.spd*dt;roxPose(dt);}
function roxPose(dt){const R=ROX,i=-(S.wind[0]*-Math.cos(R.yaw)+S.wind[2]*Math.sin(R.yaw));if(Math.abs(i)>.6)R.side=i>=0?1:-1;R.sS=damp(R.sS,R.side,5,dt);if(R.j>0){R.j-=dt;R.y=waveH(R.x,R.z,S.time)+Math.sin(Math.PI*clamp(1-R.j/1.5,0,1))*4.2;}else R.y=waveH(R.x,R.z,S.time);
 /* on ne se rentre pas dedans */const dx=R.x-S.pos[0],dz=R.z-S.pos[2],d=Math.hypot(dx,dz);if(R.race&&d<4&&d>.01){R.x+=dx/d*(4-d)*dt*3;R.z+=dz/d*(4-d)*dt*3;}}
/* ---------- 4. Roxy montre le chemin pendant les étapes où l'on tourne, et sur le tremplin ---------- */
function roxGuide(dt){const st=TSTEPS[TUT.i],i=TUT.i,want=S.game==='tuto'&&S.mode==='play'&&!T2.bonus&&!T2.demo&&TUT.live&&!MS.card&&st&&(st.aim||st.jump||i===10);
 if(T2.bonus)return;if(!want){ROX.on=false;return;}
 const sd=Math.sign(t2Twa())||1,up=t2Up();let lead=0;
 if(st.aim)lead=clamp(wrapA(up+sd*st.aim()-S.yaw),-.55,.55);
 else if(i===10){const s0=TUT.roxD||(TUT.roxD=sd);let a=s0*t2Twa();if(a<-.3)a+=6.2832;lead=s0*clamp(4.35-a,0,.6);}
 const h=S.yaw+lead,D=st.jump?24:15,tx=S.pos[0]+Math.sin(h)*D,tz=S.pos[2]+Math.cos(h)*D;
 if(!ROX.on){Object.assign(ROX,{on:true,race:0,x:tx,z:tz,yaw:h,side:S.side,sS:S.side,j:0,a:0,tag:'SUIS-MOI !'});TUT.roxD=sd;}
 ROX.a=damp(ROX.a,.72,2,dt);ROX.x=damp(ROX.x,tx,2.6,dt);ROX.z=damp(ROX.z,tz,2.6,dt);ROX.yaw+=wrapA(h+lead*.4-ROX.yaw)*(1-Math.exp(-3*dt));if(st.jump&&T2.ramp&&ROX.j<=0&&Math.hypot(T2.ramp.x-ROX.x,T2.ramp.z-ROX.z)<3)ROX.j=1.5;roxPose(dt);}
{const _u=update;update=function(dt){_u(dt);if(S.game==='tuto'&&S.mode==='play'&&!S.freeze)roxGuide(dt);else if(S.game!=='tuto')ROX.on=false;};}
{const _d=skyDraw;skyDraw=function(T){_d(T);if(!ROX.on||S.game!=='tuto')return;drawRider({x:ROX.x,z:ROX.z,y:ROX.y,yaw:ROX.yaw,side:ROX.side,sS:ROX.sS,fem:1,def:ROLES.roxy},roxCol,ROX.a,false);
 const B=T2.bonus;if(B&&B.cp<2){const g=B.P[B.cp],a=Math.atan2(g[0]-S.pos[0],g[1]-S.pos[2]),R=[Math.cos(a),0,-Math.sin(a)];let p=null;for(let i=0;i<=18;i++){const q=i/18*6.283,e=[g[0]+R[0]*Math.cos(q)*6,5+Math.sin(q)*6,g[1]+R[2]*Math.cos(q)*6];if(p)seg(p,e,.55,.55,hx((i+Math.floor(T*9))%4<2?'#ffd23a':'#ff2a8a'),1,1);p=e;}seg([g[0],0,g[1]],[g[0],46,g[1]],1.4,1.4,hx('#ffd23a'),.22,1);}};}
{const _h=skyHUD;skyHUD=function(c,w,h,OR){_h(c,w,h,OR);if(S.game!=='tuto'||S.mode!=='play'||MS.card)return;const B=T2.bonus;
 if(ROX.on&&T2.toi<=0&&(ROX.race||TUT.t<4)){const q=mpProj([ROX.x,ROX.y+5.4,ROX.z],w,h);if(q&&q[0]>0&&q[0]<w&&q[1]>0){c.save();c.textAlign='center';c.font='900 10px '+OR;c.lineWidth=4;c.strokeStyle='rgba(18,4,31,.9)';const y=Math.max(h*.3,q[1]);c.strokeText(ROX.tag,q[0],y);c.fillStyle='#ff5aa8';c.fillText(ROX.tag,q[0],y);c.restore();}}
 if(!B)return;c.save();c.textAlign='center';const tx=(t,x,y,s,col)=>{c.font='900 '+s+'px '+OR;c.lineWidth=s*.25;c.strokeStyle='rgba(18,4,31,.9)';c.strokeText(t,x,y);c.fillStyle=col;c.fillText(t,x,y);};
 if(B.c>0){tx(String(Math.min(3,Math.ceil(B.c))),w/2,h*.42,60,'#ffd23a');}
 else{tx(B.pos===1?'1ER':'2E',w/2,h*.14,28,B.pos===1?'#8fffb0':'#ff8a3a');const g=B.P[B.cp];t2RampHint(c,w,h,tx);if(S.rig.st==='up'&&!S.air)rkGauge(c,w,h,OR);if(B.cp<2)edgeMark(c,w,h,[g[0],11,g[1]],'BOUÉE '+(B.cp+1),'#ffd23a',OR);}
 c.restore();};}
{const _g=gameUI;gameUI=function(){const r=_g.apply(this,arguments);if(S.mode==='play'&&S.game==='tuto'&&T2.bonus){const k=$('#skipBtn');k.style.display='block';k.textContent='PASSER ▸';$('#flipBtn').style.display='none';$('#t2Re').style.display='none';}return r;};}

/* ---------- 5. de la place ! le tuto se joue dans une baie de Miami sans aucun obstacle, départ loin de l'île ---------- */
{const M=LEVELS[0],L=Object.assign({},M,{open:1,only:'tuto',caps:[],marks:[],mobs:[],ramps:[],mesh:null,zone:460,start:{pos:[-120,0,60],yaw:Math.PI/2}});LEVELS.push(L);}
const TUTO_LV=LEVELS.length-1;FORCE_LV.tuto=TUTO_LV;
{const _s=start;start=function(){if(S.game==='tuto')S.lv=TUTO_LV;return _s.apply(this,arguments);};}
{const _t=toMenu;toMenu=function(){ROX.on=false;if(S.lv===TUTO_LV){S.lv=0;if(S.game==='tuto')S.game='free';}return _t.apply(this,arguments);};}
