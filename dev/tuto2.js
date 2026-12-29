/* ================= TUTO EN 3 MISSIONS AUTOUR DE L'ÎLE DE DANNY =================
   1 PARTIR (border la voile, la poussée grandit) · 2 SE DIRIGER (couple voile / centre de gravité) · 3 DEMI-TOUR (revenir vers l'île)
   puis bonus : 30 s pour revenir sur l'île. Démo « vidéo » (filtre + pouces qui suivent le rider) → À TOI ! → objectif → 10 s pour profiter. */
const T2={sg:1,demo:null,toi:0,top:0,parts:[],hits:[],tipI:Math.floor(Math.random()*99),isl:null,enjoy:0,bonus:null,flash:0};
if(CFG.windfx==null)CFG.windfx=1;
OPTS.splice(5,0,['windfx','VENT VISIBLE (particules)',['NON','LÉGER','FORT']]);
const t2Up=()=>Math.atan2(-S.wind[0],-S.wind[2]);
const t2Twa=()=>wrapA(S.yaw-t2Up());
const t2Isl=()=>T2.isl?Math.hypot(S.pos[0]-T2.isl.x,S.pos[2]-T2.isl.z):999;
function t2ToIsl(){if(!T2.isl)return 9;const a=Math.atan2(T2.isl.x-S.pos[0],T2.isl.z-S.pos[2]);return Math.abs(wrapA(a-S.yaw));}
/* ---------- pilote de démonstration ---------- */
function t2Ctrl(tw,sheetK){const fk=frontKey(),F=HA(fk),B=HA(fk==='R'?'L':'R');MAN.on=true;for(const h of[H.L,H.R]){h.raw=h.touch=h.held=true;}
 const ta=Math.abs(t2Twa()),err=Math.abs(tw)-ta,A=T2.ad||(T2.ad={sg:{},last:ta,bad:0}),sd=t2Twa()>=0?1:-1;if(A.sg[sd]==null)A.sg[sd]=1;
 const c=clamp(err*2.2,-1,1)*sd;const dtt=Math.max(1e-3,S.time-(A.lt||S.time-1/60));A.lt=S.time;const rate=(ta-A.last)/dtt;A.last=ta;
 if(Math.abs(err)>.25&&S.rig.st==='up'&&S.u>1.5){if(rate*Math.sign(err)<-.03)A.bad+=dtt;else A.bad=Math.max(0,A.bad-dtt);if(A.bad>.5){A.sg[sd]*=-1;A.bad=0;}}
 const Fh=[Math.sin(S.yaw),0,Math.cos(S.yaw)],Rh=[-Math.cos(S.yaw),0,Math.sin(S.yaw)],vx=S.va[0]*Rh[0]+S.va[2]*Rh[2],vz=S.va[0]*Fh[0]+S.va[2]*Fh[2],awa=Math.atan2(Math.abs(vx),-vz);
 const th=clamp((awa-.33)*(sheetK==null?1:sheetK),.03,1.5);F.tr=.45;B.tr=clamp((th+.05)/1.25,0,1);F.tl=B.tl=-c;MAN.steer=-c;}
function t2CtrlOff(){MAN.on=false;MAN.steer=null;for(const h of[H.L,H.R]){h.raw=h.touch=h.held=false;h.tl=0;}}
/* ---------- les étapes ---------- */
TSTEPS.length=0;TSTEPS.push(
 {txt:()=>'👍  👍',anim:'two',fz:()=>H.L.raw&&H.R.raw,txt2:()=>'…',ok:()=>S.rig.st==='up'&&S.rig.grace<=0,enjoy:4},
 {pre:()=>S.rig.st==='up',preTxt:'👍👍 TIENS LA VOILE',top:1,still:1,home:1,viz:1,txt:()=>'BORDE ⬇  ·  ÉLOIGNE-TOI DE L\'ÎLE',anim:'back',fz:()=>backH().raw&&backH().tr<.4,txt2:()=>'🏝 '+Math.round(t2Isl())+' / 45 m',ok:()=>S.u>2.2&&t2Isl()>45,
  demo:[{d:2.6,tw:1.57,k:.2,cap:'VOILE OUVERTE : LE VENT GLISSE, PAS DE POUSSÉE'},{d:4.5,tw:1.57,k:t=>.2+.8*Math.min(1,t/3.2),cap:'ON BORDE… LE VENT TAPE LA VOILE : LA FLÈCHE GRANDIT !'},{d:2.5,tw:1.57,k:1,cap:'ÇA AVANCE !'}]},
 {pre:()=>S.rig.st==='up',preTxt:'👍👍 RELÈVE LA VOILE',top:1,viz:2,init:()=>{TUT.h2=0;TUT.a0=Math.abs(t2Twa());},txt:()=>'MÂT EN ARRIÈRE ↺  MONTE VERS LE VENT',anim:'slide',fz:()=>Math.abs(H.L.tl)>.35||Math.abs(H.R.tl)>.35,txt2:()=>'🧭 '+Math.round(Math.abs(t2Twa())*57.3)+'° → '+Math.round(Math.max(63,(TUT.a0-.5)*57.3))+'°',ok:()=>{const a=Math.abs(t2Twa());if((a<1.1||a<TUT.a0-.5)&&S.rig.st==='up')TUT.h2+=1/60;return TUT.h2>1.2;},
  demo:[{d:2.2,tw:1.57,k:1,cap:'VOILE AU MILIEU : PAS DE ROTATION'},{d:4.5,tw:.85,k:1,cap:'VOILE EN ARRIÈRE : LE COUPLE FAIT PIVOTER ↺ VERS LE VENT'}]},
 {pre:()=>S.rig.st==='up',preTxt:'👍👍 RELÈVE LA VOILE',top:1,viz:2,init:()=>{TUT.h3=0;TUT.a0=Math.abs(t2Twa());},txt:()=>'MÂT EN AVANT ↻  DESCENDS LE VENT',txt2:()=>'🧭 '+Math.round(Math.abs(t2Twa())*57.3)+'° → '+Math.round(Math.min(120,(TUT.a0+.5)*57.3))+'°',ok:()=>{const a=Math.abs(t2Twa());if((a>2.1||a>TUT.a0+.5)&&S.rig.st==='up')TUT.h3+=1/60;return TUT.h3>1.2;},
  demo:[{d:4.5,tw:2.3,k:1,cap:'VOILE EN AVANT : LE COUPLE FAIT PIVOTER ↻ LOIN DU VENT'}]},
 {pre:()=>S.rig.st==='up',preTxt:'👍👍 RELÈVE LA VOILE',top:0,viz:1,init:()=>{TUT.s0=S.side;TUT.h4=0;},txt:()=>'DEMI-TOUR ↻  VISE L\'ÎLE 🏝',txt2:()=>(S.side===TUT.s0?'↻ CONTINUE À TOURNER':'🏝 VISE L\'ÎLE'),ok:()=>{if(S.side!==TUT.s0&&t2ToIsl()<.7&&S.rig.st==='up')TUT.h4+=1/60;return TUT.h4>1.2;},
  demo:[{d:2,tw:1.57,k:1,cap:'ON PREND DE LA VITESSE…'},{d:2.5,tw:2.2,k:1,cap:'MÂT EN AVANT : ON S\'ÉLOIGNE DU VENT…'},{d:2.4,tw:3.6,k:.9,cap:'…ON PASSE VENT ARRIÈRE, LA VOILE CHANGE DE CÔTÉ TOUTE SEULE…'},{d:3,tw:-2.2,k:1,cap:'…ET ON REPART DANS L\'AUTRE SENS !'}]});
{const _ts=tutStart;tutStart=function(){const st=TSTEPS[TUT.i];if(st&&st.demo&&!st._done&&S.game==='tuto'){st._done=1;const s0=Math.sign(t2Twa())||1;T2.ad=null;{const a=Math.abs(t2Twa());if(a<.9||a>2.7){S.yaw=t2Up()+s0*1.57;S.vel=[0,0,0];}}T2.demo={st,i:0,t:0,s0,sv:{pos:S.pos.slice(),vel:S.vel.slice(),yaw:S.yaw,side:S.side,rig:Object.assign({},S.rig)}};if(!st.still&&S.u<5){S.vel=[Math.sin(S.yaw)*6,0,Math.cos(S.yaw)*6];}if(st.home&&T2.home){S.pos=T2.home.pos.slice();S.yaw=T2.home.yaw;}if(st.still){S.vel=[0,0,0];S.u=0;S.p=0;}
  $('#gl').classList.add('t2vhs');try{tone(220,180,.2,.05,'square');}catch(e){}return;}
 T2.toi=1.8;T2.flash=1;$('#gl').classList.remove('t2vhs');try{sfxDing();}catch(e){}return _ts.apply(this,arguments);};}
{const _tu=tutUpdate;tutUpdate=function(dt){if(MS.card||T2.bonus)return;if(T2.demo){t2DemoTick(dt);return;}return _tu(dt);};}
function t2DemoTick(dt){const D=T2.demo,ph=D.st.demo[D.i];if(!ph){const sv=D.sv;T2.demo=null;t2CtrlOff();if(sv){S.pos=sv.pos;S.vel=D.st.still?[0,0,0]:sv.vel;S.yaw=sv.yaw;S.side=sv.side;Object.assign(S.rig,sv.rig);if(S.cam){S.cam.eye=V.add(S.pos,[0,6,-9]);}}tutStart();return;}D.t+=dt;t2Ctrl(ph.tw,typeof ph.k==='function'?ph.k(D.t):ph.k,ph.carve);D.cap=ph.cap;if(D.t>=ph.d){D.i++;D.t=0;}}
tutDone=function(){if(TEACH.on)teachEnd(false);const st=TSTEPS[TUT.i],e=st&&st.enjoy||10;TUT.pr=e;TUT.live=false;T2.enjoy=e;T2.enjoyT=e;try{sfxDing();}catch(x){}gameUI();if(typeof juBurst==='function')juBurst(20,['#8fcfae','#ffd23a']);};
{const _s=start;start=function(){if(S.game==='tuto'){S.oldTuto=true;for(const st of TSTEPS)st._done=0;T2.demo=null;T2.bonus=null;$('#gl').classList.remove('t2vhs');}return _s.apply(this,arguments);};}
{const _tm=toMenu;toMenu=function(){T2.demo=null;T2.bonus=null;$('#gl').classList.remove('t2vhs');const c=$('#misCard');if(c)c.style.display='none';if(typeof MS!=='undefined')MS.card=false;return _tm.apply(this,arguments);};}
{const _u=update;update=function(dt){_u(dt);if(T2.toi>0)T2.toi-=dt;if(T2.flash>0)T2.flash-=dt*2.5;if(T2.enjoy>0)T2.enjoy-=dt;
 const st=S.game==='tuto'&&TSTEPS[TUT.i];T2.top=damp(T2.top,st&&st.top&&S.mode==='play'&&!T2.bonus?1:0,2.5,dt);t2Wind(dt);t2IslPhys();t2BonusTick(dt);};}
/* ---------- l'île de Danny ---------- */
function t2IslPlace(){const p=S.pos,F=[Math.sin(S.yaw),Math.cos(S.yaw)];T2.isl={x:p[0]-F[0]*17,z:p[2]-F[1]*17,r:11};T2.home={pos:p.slice(),yaw:S.yaw};}
function t2IslPhys(){if(S.game!=='tuto'||!T2.isl||S.mode!=='play')return;const I=T2.isl,dx=S.pos[0]-I.x,dz=S.pos[2]-I.z,d=Math.hypot(dx,dz)||1;if(d<I.r+1.5){const n=[dx/d,dz/d],vn=S.vel[0]*n[0]+S.vel[2]*n[1];S.pos[0]=I.x+n[0]*(I.r+1.5);S.pos[2]=I.z+n[1]*(I.r+1.5);if(vn<0){S.vel[0]-=vn*n[0];S.vel[2]-=vn*n[1];}}}
function t2IslDraw(T){const I=T2.isl;if(!I||S.game!=='tuto')return;
 for(let k=0;k<3;k++){const r=I.r*(1-k*.28),h=.35+k*.35;draw(BOX,basisM([r*1.6,0,0],[0,h,0],[0,0,r*1.6],[I.x,-.3+k*.25,I.z-r*.8]),hx(k?'#f0d6a0':'#d9b483'),1,.35);}
 for(const[a,h]of[[.6,5.5],[2.4,4.6]]){const b=[I.x+Math.cos(a)*3,.6,I.z+Math.sin(a)*3],t=[b[0]+.5,b[1]+h,b[2]];seg(b,t,.22,.16,hx('#7a5230'));for(let i=0;i<6;i++){const q=i/6*6.283+a;seg(t,[t[0]+Math.cos(q)*2.2,t[1]-.8,t[2]+Math.sin(q)*2.2],.3,.04,hx('#3f9f5a'));}}
 const c=[I.x-2,1.75,I.z+1],wave=Math.sin(T*6)*.5;seg(c,[c[0],c[1]+.85,c[2]],.13,.17,hx('#18e0ff'),1,.2);seg([c[0]-.12,c[1]-.85,c[2]],[c[0]-.1,c[1],c[2]],.08,.1,hx('#c98a5a'));seg([c[0]+.12,c[1]-.85,c[2]],[c[0]+.1,c[1],c[2]],.08,.1,hx('#c98a5a'));
 draw(BOX,basisM([.28,0,0],[0,.3,0],[0,0,.28],[c[0],c[1]+1.03,c[2]-.14]),hx('#c98a5a'),1,.1);seg([c[0]+.2,c[1]+.75,c[2]],[c[0]+.45,c[1]+1.25,c[2]+wave*.4],.06,.07,hx('#c98a5a'));seg([c[0]-.2,c[1]+.75,c[2]],[c[0]-.35,c[1]+.25,c[2]],.06,.07,hx('#c98a5a'));
 skyRing(I.x,.05,I.z,I.r+2+Math.sin(T*2)*.3,hx('#efe2c4'),.5,T*.3);
 if(T2.bonus)skyRing(I.x,.1,I.z,I.r+3.5,hx('#ffd23a'),.6+.3*Math.sin(T*5),T);}
/* ---------- caméra vue du ciel ---------- */
{const _c=updateCam;updateCam=function(dt){_c(dt);if(T2.top<.01||S.mode!=='play')return;const dw=[S.wind[0],0,S.wind[2]],l=Math.hypot(dw[0],dw[2])||1,d=[dw[0]/l,0,dw[2]/l];
 const eye=V.add(S.pos,[d[0]*5.5,15,d[2]*5.5]),tgt=V.add(S.pos,[-d[0]*1.5,1,-d[2]*1.5]),k=T2.top;S.cam.eye=V.lerp(S.cam.eye,eye,k*.25);S.cam.tgt=V.lerp(S.cam.tgt,tgt,k*.25);S.cam.roll*=1-k;};}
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
function t2Viz(T){const st=S.game==='tuto'&&TSTEPS[TUT.i];const lvl=st?(st.viz||0):0;if(!lvl||!S.G||S.rig.st!=='up'||!S.force)return;const G=S.G,y=.25;
 const f=[S.force[0],0,S.force[2]],m=Math.hypot(f[0],f[2]),fn=m>1?[f[0]/m,0,f[2]/m]:[0,0,0];
 const ce=[G.CE[0],y,G.CE[2]],cg=[S.pos[0],y,S.pos[2]];
 const wl=Math.hypot(S.wind[0],S.wind[2])||1,wd=[S.wind[0]/wl,0,S.wind[2]/wl];t2Arrow(V.madd(ce,wd,-4.5),V.madd(ce,wd,-1.2),.12,hx('#18e0ff'));
 const L=Math.min(5,m/35);if(L>.15)t2Arrow(ce,V.madd(ce,fn,L),.2,hx('#ffd23a'));
 skyRing(ce[0],y,ce[2],.45,hx('#ffd23a'),.95,0);skyRing(cg[0],y,cg[2],.45,hx('#8fcfae'),.95,0);
 if(lvl<2)return;
 const dx=ce[0]-cg[0],dz=ce[2]-cg[2];for(let i=0;i<6;i+=2)seg(V.lerp(cg,ce,i/6),V.lerp(cg,ce,(i+1)/6),.06,.06,hx('#efe2c4'),.8,1);
 const tau=dx*f[2]-dz*f[0],mag=clamp(Math.abs(tau)/120,0,1);if(mag<.05)return;const sg=tau>0?1:-1,R=2.6,a0=S.yaw+Math.PI,span=.4+mag*2.2,col=hx(sg>0?'#ff2a8a':'#c9a0ff');
 let prev=null;for(let i=0;i<=10;i++){const a=a0+sg*span*(i/10-.5),p=[cg[0]+Math.sin(a)*R,y,cg[2]+Math.cos(a)*R];if(prev)seg(prev,p,.13+mag*.08,.13+mag*.08,col,.9,1);prev=p;}
 const aE=a0+sg*span*.5,pE=[cg[0]+Math.sin(aE)*R,y,cg[2]+Math.cos(aE)*R],tg=[Math.cos(aE)*sg,0,-Math.sin(aE)*sg];t2Arrow(V.madd(pE,tg,-.8),V.madd(pE,tg,.2),.16,col);}
{const _d=skyDraw;skyDraw=function(T){_d(T);t2IslDraw(T);const P=T2.parts;const strong=S.game==='tuto';
 for(const p of P){const l=strong?.09:.06,a=[p.x-p.vx*l,p.y,p.z-p.vz*l];const col=p.hit>0?hx('#ff2a8a'):hx('#dff6ff');seg(a,[p.x,p.y,p.z],strong?.07:.045,strong?.07:.045,col,strong?.85:.45,1);}
 for(const h of T2.hits)skyRing(h.p[0],h.p[1],h.p[2],.25+(.35-h.t)*2,hx('#ff2a8a'),h.t*2,0);t2Viz(T);};}
/* ---------- HUD ---------- */
function t2Thumb(ctx,x,y,lbl,col,OR,trail){ctx.save();if(trail){ctx.strokeStyle=col;ctx.lineWidth=6;ctx.globalAlpha=.35;ctx.beginPath();ctx.moveTo(trail[0],trail[1]);ctx.lineTo(x,y);ctx.stroke();}
 ctx.globalAlpha=.95;ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,21,0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x,y,21,0,7);ctx.stroke();ctx.font='22px sans-serif';ctx.textAlign='center';ctx.fillText('👍',x,y+8);if(lbl){ctx.font='900 9px '+OR;ctx.fillStyle='#fff';ctx.fillText(lbl,x,y+36);}ctx.restore();}
const T2TH={};
{const _h=skyHUD;skyHUD=function(ctx,w,h,OR){_h(ctx,w,h,OR);if(S.mode!=='play')return;ctx.save();ctx.textAlign='center';
 if(T2.demo){const D=T2.demo;ctx.fillStyle='rgba(0,0,0,.85)';ctx.fillRect(0,0,w,h*.07);ctx.fillRect(0,h*.93,w,h*.07);
  ctx.fillStyle='rgba(255,255,255,.05)';for(let y=(S.time*40)%4;y<h;y+=4)ctx.fillRect(0,y,w,1);const bl=Math.sin(S.time*6)>0;ctx.font='900 14px '+OR;ctx.textAlign='left';ctx.fillStyle='#ff3b4a';const yb=h*.93+Math.min(h*.07,30)*.7;ctx.fillText((bl?'●':'○')+' DÉMO',w*.22,yb);
  ctx.fillStyle='#efe2c4';ctx.font='700 10px monospace';ctx.textAlign='left';const tt=D.st.demo.slice(0,D.i).reduce((a,p)=>a+p.d,0)+D.t;ctx.fillText('▶ 00:'+String(Math.floor(tt)).padStart(2,'0')+':'+String(Math.floor(tt*30)%30).padStart(2,'0'),w*.22+80,yb);ctx.textAlign='center';
  if(D.cap){ctx.font='900 12px '+OR;ctx.lineWidth=4;ctx.strokeStyle='rgba(10,4,24,.85)';ctx.strokeText(D.cap,w/2,h*.88);ctx.fillStyle='#fff';ctx.fillText(D.cap,w/2,h*.88);}
  const fk=frontKey();for(const k of['L','R']){const hh=HA(k),front=k===fk,side=thumbOf(k)==='L',x=w*(side?.2:.8)+(hh.tl||0)*w*.07*(side?1:-1),y=h*(.36+.34*(1-(hh.tr==null?.5:hh.tr)));const pr=T2TH[k];T2TH[k]=[x,y];
   t2Thumb(ctx,x,y,front?'AVANT (MÂT)':'ARRIÈRE (VOILE)',front?'rgba(24,224,255,.6)':'rgba(255,42,138,.6)',OR,pr);}}
 if(T2.flash>0){ctx.fillStyle='rgba(255,255,255,'+(T2.flash*.5)+')';ctx.fillRect(0,0,w,h);}
 if(T2.toi>0){const a=Math.min(1,T2.toi/0.4),s=1+.4*Math.max(0,T2.toi-1.4);ctx.save();ctx.translate(w/2,h*.42);ctx.scale(s,s);ctx.globalAlpha=a;ctx.font='900 34px '+OR;ctx.lineWidth=6;ctx.strokeStyle='rgba(18,4,31,.85)';ctx.strokeText('À TOI !',0,0);ctx.fillStyle='#ff2a8a';ctx.fillText('À TOI !',0,0);ctx.restore();}
 if(S.game==='tuto'&&T2.enjoy>0&&!T2.demo&&!MS.card){ctx.font='900 18px '+OR;ctx.lineWidth=5;ctx.strokeStyle='rgba(18,4,31,.8)';const t='✔ BIEN JOUÉ ! PROFITE…';ctx.strokeText(t,w/2,h*.24);ctx.fillStyle='#8fcfae';ctx.fillText(t,w/2,h*.24);
  ctx.font='700 10px '+OR;ctx.fillStyle='#fff';ctx.fillText('SUITE DANS '+Math.ceil(T2.enjoy)+' S',w/2,h*.24+16);ctx.fillStyle='rgba(255,255,255,.2)';ctx.fillRect(w/2-60,h*.24+22,120,3);ctx.fillStyle='#8fcfae';ctx.fillRect(w/2-60,h*.24+22,120*(T2.enjoy/(T2.enjoyT||10)),3);}
 const st=S.game==='tuto'&&TSTEPS[TUT.i];if(st&&st.viz&&S.rig.st==='up'){ctx.textAlign='left';ctx.font='900 9px '+OR;const L=[['#18e0ff','➜ VENT'],['#ffd23a','➜ POUSSÉE DE LA VOILE'],['#8fcfae','● TOI (centre de gravité)']];if(st.viz>1)L.push(['#ff2a8a','↻ ROTATION (couple)']);
  L.forEach(([c,t],i)=>{ctx.fillStyle='rgba(10,4,24,.55)';ctx.fillRect(w-170,h*.4+i*16-11,160,15);ctx.fillStyle=c;ctx.fillText(t,w-164,h*.4+i*16);});}
 if(S.game==='tuto'){const p0=mpProj(S.pos,w,h),p1=mpProj(V.add(S.pos,V.mul(V.norm([S.wind[0],0,S.wind[2]]),5)),w,h);
  if(p0&&p1){let dx=p1[0]-p0[0],dy=p1[1]-p0[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const cx=w*.13,cy=h*.3,L=34;ctx.save();ctx.translate(cx,cy);ctx.fillStyle='rgba(10,4,24,.5)';ctx.beginPath();ctx.arc(0,0,44,0,7);ctx.fill();ctx.strokeStyle='#dff6ff';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-dx*L,-dy*L);ctx.lineTo(dx*L,dy*L);ctx.stroke();
   ctx.fillStyle='#dff6ff';ctx.beginPath();ctx.moveTo(dx*(L+8),dy*(L+8));ctx.lineTo(dx*L-dy*9,dy*L+dx*9);ctx.lineTo(dx*L+dy*9,dy*L-dx*9);ctx.fill();ctx.font='900 9px '+OR;ctx.textAlign='center';ctx.fillText('🌬 VENT',0,58);ctx.restore();}
  if(T2.isl){const q=mpProj([T2.isl.x,3,T2.isl.z],w,h);if(q&&q[0]>0&&q[0]<w&&q[1]>0&&q[1]<h){ctx.font='18px sans-serif';ctx.textAlign='center';ctx.fillText('🏝',q[0],q[1]);ctx.font='900 8px '+OR;ctx.fillStyle='#efe2c4';ctx.fillText('DANNY · '+Math.round(t2Isl())+' M',q[0],q[1]+12);}}}
 if(T2.bonus){const B=T2.bonus;ctx.textAlign='center';ctx.font='900 16px '+OR;ctx.lineWidth=5;ctx.strokeStyle='rgba(18,4,31,.8)';const t='💰 BONUS : REVIENS SUR L\'ÎLE !';ctx.strokeText(t,w/2,h*.2);ctx.fillStyle='#ffd23a';ctx.fillText(t,w/2,h*.2);
  ctx.font='900 22px '+OR;ctx.fillStyle=B.t<8?'#ff3b4a':'#fff';ctx.fillText(Math.ceil(B.t)+' s',w/2,h*.2+26);ctx.font='700 10px '+OR;ctx.fillStyle='#efe2c4';ctx.fillText('🏝 '+Math.round(Math.max(0,t2Isl()-T2.isl.r-3.5))+' M',w/2,h*.2+42);}
 ctx.restore();};}
/* ---------- missions ---------- */
const MISSIONS=[
 {n:'PARTIR',ic:'⛵',who:'DANNY',s:'Bienvenue sur mon île ! Le vent, c\'est ton moteur : va faire un tour.',steps:[0,1],rew:60,goal:'👍👍  ·  ⬇ BORDE  ·  🏝➜ 45 M'},
 {n:'SE DIRIGER',ic:'🧭',who:'DANNY',s:'Pas de gouvernail : c\'est la voile qui fait tourner la planche.',steps:[2,3],rew:90,goal:'↺ MONTE AU VENT  ·  ↻ DESCENDS'},
 {n:'DEMI-TOUR',ic:'↩',who:'DANNY',s:'Hé ! Tu reviens me voir ? Fais demi-tour vers l\'île !',steps:[4],rew:120,goal:'↻ DEMI-TOUR  ·  🏝 VISE L\'ÎLE'}];
const MS={card:false,m:0};
function misOf(i){return MISSIONS.findIndex(m=>m.steps.includes(i));}
function misCard(kind,m,onGo,extra){MS.card=true;S.freeze=true;let c=$('#misCard');if(!c){c=document.createElement('div');c.id='misCard';document.body.appendChild(c);}
 const M=MISSIONS[m],dots=MISSIONS.map((x,i)=>'<i class="'+(i<m+(kind==='done'?1:0)?'on':'')+'">'+x.ic+'</i>').join('');
 if(kind==='start')c.innerHTML='<div class="mc-in"><div class="mc-dots">'+dots+'</div><small>MISSION '+(m+1)+' / '+MISSIONS.length+'</small><h2>'+M.ic+' '+M.n+'</h2><p><b>'+M.who+' :</b> « '+M.s+' »</p><div class="mc-goal">'+M.goal+'</div><button class="mbig" id="mcGo">C\'EST PARTI ▸</button></div>';
 else if(kind==='final')c.innerHTML='<div class="mc-in done"><div class="mc-medal">'+(extra?'🏆':'🏁')+'</div><h2>'+(extra?'RETOUR SUR L\'ÎLE !':'TUTO TERMINÉ !')+'</h2><p><b>DANNY :</b> « '+(extra?'Trop fort ! Tiens, un petit bonus.':'Pas mal du tout ! Tu es prêt pour ta première course.')+' »</p>'+(extra?'<div class="mc-cash">+<b id="mcCash">0</b> $</div>':'')+'<button class="mbig" id="mcGo">🏁 EN ROUTE POUR LA MIAMI OPEN ▸</button></div>';
 else{const N=MISSIONS[m+1];c.innerHTML='<div class="mc-in done"><div class="mc-dots">'+dots+'</div><div class="mc-medal">🏅</div><h2>MISSION RÉUSSIE !</h2><div class="mc-stars"><span>★</span><span>★</span><span>★</span></div><div class="mc-cash">+<b id="mcCash">0</b> $</div><button class="mbig" id="mcGo">'+(N?'MISSION SUIVANTE : '+N.ic+' '+N.n+' ▸':'💰 BONUS : REVIENS SUR L\'ÎLE ▸')+'</button></div>';}
 if(kind!=='start'){const amt=kind==='final'?(extra||0):M.rew;confetti(110);try{sfxVictory();}catch(e){}vib([40,40,80]);if(amt){let k=0;const iv=setInterval(()=>{k=Math.min(amt,k+Math.ceil(amt/20));const el=$('#mcCash');if(el)el.textContent=k;try{tone(1200+k*3,1200+k*3,.05,.035,'triangle');}catch(e){}if(k>=amt)clearInterval(iv);},45);earn(amt,'',true);}
  if(kind==='done')[0,1,2].forEach(i=>setTimeout(()=>{try{tone(880*(1+i*.26),880*(1+i*.26),.25,.1,'triangle');}catch(e){}},500+i*380));}
 c.style.display='flex';c.classList.remove('show');void c.offsetWidth;c.classList.add('show');
 $('#mcGo').onclick=()=>{try{sfxUI('ok');}catch(e){}c.style.display='none';MS.card=false;S.freeze=!!TEACH.on;onGo&&onGo();};}
{const _tn=tutNext;tutNext=function(e){if(S.game!=='tuto')return _tn(e);const m=misOf(TUT.i),M=MISSIONS[m];T2.enjoy=0;
 if(M&&TUT.i===M.steps[M.steps.length-1]){SAVE.tutoM=m+1;saveGame();
  if(m+1<MISSIONS.length)misCard('done',m,()=>{misCard('start',m+1,()=>_tn(e));});
  else misCard('done',m,()=>{T2.bonus={t:30,fin:()=>{TUT.i=TSTEPS.length-1;_tn(e);}};pop('💰 30 s POUR REVENIR SUR L\'ÎLE !',true);});return;}
 return _tn(e);};}
function t2BonusTick(dt){const B=T2.bonus;if(!B||S.mode!=='play'||MS.card)return;B.t-=dt;const ok=t2Isl()<T2.isl.r+3.5;
 if(ok||B.t<=0){T2.bonus=null;const amt=ok?Math.round(150+B.t*10):0;if(ok&&typeof juBurst==='function')juBurst(40,['#ffd23a','#ff2a8a','#18e0ff']);misCard('final',2,()=>B.fin(),amt);}}
{const _s=start;start=function(){const r=_s.apply(this,arguments);if(S.game==='tuto'){T2.isl=null;t2IslPlace();const m=Math.min(SAVE.tutoM||0,MISSIONS.length-1);TUT.i=MISSIONS[m].steps[0];MS.card=true;setTimeout(()=>{if(S.game==='tuto'&&S.mode==='play')misCard('start',m,null);},400);}return r;};}
{const _h=skyHUD;skyHUD=function(ctx,w,h,OR){_h(ctx,w,h,OR);if(S.game!=='tuto'||S.mode!=='play'||T2.demo)return;const m=Math.max(0,misOf(TUT.i));ctx.save();ctx.textAlign='left';ctx.font='900 9px '+OR;ctx.fillStyle='#ff2a8a';ctx.fillText('MISSION '+(m+1)+'/'+MISSIONS.length+' · '+MISSIONS[m].n,12,h-14);
 for(let i=0;i<MISSIONS.length;i++){ctx.fillStyle=i<m?'#ffd23a':i===m?'#ff2a8a':'rgba(255,255,255,.25)';ctx.beginPath();ctx.arc(16+i*14,h-30,4.5,0,7);ctx.fill();}ctx.restore();};}
/* ---------- astuces avec le vocabulaire de la voile ---------- */
const TIPS=['BORDER = tirer la voile vers soi (pouce arrière en bas).','CHOQUER = relâcher la voile (pouce arrière en haut).','LOFER = tourner vers le vent (mât en arrière).','ABATTRE = s\'éloigner du vent (mât en avant).','LE PRÈS = remonter contre le vent, à ~45°.','LE TRAVERS = vent sur le côté : l\'allure la plus rapide.','LE LARGUE = vent de trois quarts arrière.','VENT ARRIÈRE = le vent dans le dos : instable !','FASEYER = la voile bat car elle n\'est pas assez bordée.','DÉCROCHER = trop bordée, l\'air ne glisse plus : on ralentit.','VIREMENT DE BORD = changer de côté en passant face au vent.','EMPANNAGE = changer de côté en passant vent arrière.','RISÉE = zone de vent plus fort, l\'eau y est plus sombre.','PLANING = la planche glisse sur l\'eau, pieds dans les straps.','LA VOILE SE RÈGLE PAR RAPPORT AU VENT, PAS À LA PLANCHE.','VENT APPARENT = le vent que tu ressens en avançant.','CENTRE DE POUSSÉE = le point de la voile où le vent appuie.','COUPLE = la voile pousse à côté de ton centre de gravité : la planche pivote.'];
function tipNow(){return '💡 '+TIPS[T2.tipI%TIPS.length];}
{const _s=start;start=function(){T2.tipI++;return _s.apply(this,arguments);};}
{const _h=skyHUD;skyHUD=function(ctx,w,h,OR){_h(ctx,w,h,OR);if(S.mode==='play'&&S.count>0&&S.game!=='tuto'){ctx.save();ctx.textAlign='center';ctx.font='700 10px '+OR;ctx.fillStyle='rgba(10,4,24,.6)';const t=tipNow(),tw=ctx.measureText(t).width+20;ctx.fillRect(w/2-tw/2,h*.86-12,tw,20);ctx.fillStyle='#efe2c4';ctx.fillText(t,w/2,h*.86+2);ctx.restore();}};}
{const _a=animateFinish;animateFinish=function(){const r=_a.apply(this,arguments);const tb=$('#fTab');if(tb){const d=document.createElement('div');d.className='trow';d.innerHTML='<span style="opacity:.75;font-size:.85em">'+tipNow()+'</span><b></b>';tb.appendChild(d);}return r;};}
/* ---------- carrière : icône manquante des Sky Race (« undefined ») ---------- */
for(const c of CAREER)if(c.g==='sky'&&c.d)c.d=c.d.replace(' contre des bots difficiles','');
{const _cu=careerUI;careerUI=function(){_cu();for(const e of document.querySelectorAll('#stageList *'))if(e.children.length===0&&e.textContent==='undefined')e.textContent='☁';};}
