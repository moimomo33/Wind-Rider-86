/* Réalisateur : cinématiques rendues image par image avec le moteur et les personnages du jeu. */
window.DIR={t:0,heroes:[],figs:[],extra:null,cam:null};
frame=()=>{};drawHUD=()=>{};CFG.q=3;CFG.hud=1;CFG.trail=0;CFG.cam=0;
const LK={danny:{look:{skin:0,hair:0,style:1,sp:1,gl:0,g:0,out:0,num:0},gear:{sail:1,board:0,sdes:0,bdes:0}},
 vex:{look:{skin:1,hair:3,style:3,sp:5,gl:1,g:0,out:3,num:5},gear:{sail:1,board:0,sdes:6,bdes:5}},
 roxy:{look:{skin:1,hair:4,style:0,sp:1,gl:0,g:1,out:2,num:6},gear:{sail:1,board:0,sdes:5,bdes:2}},
 dannyh:{look:{skin:0,hair:0,style:1,sp:4,gl:0,g:0,out:1,num:0},gear:{sail:1,board:0,sdes:0,bdes:0}},
 kid:{look:{skin:0,hair:2,style:2,sp:0,gl:1,g:0,out:0,num:1},gear:{sail:1,board:0,sdes:2,bdes:1}}};
function setLK(k){SAVE.look=Object.assign({},LK[k].look);SAVE.gear=Object.assign({},SAVE.gear,LK[k].gear);applyLook();}
const KEEP=['pos','vel','yaw','side','sS','wsRaw','md','air','p','u','omega','walk','crouch','hike','steerUsed','trim','sa','fsgn','force','va','wv','basis','G','P','Nsm','handPos','handHeld','gsgn','loop','hmap'];
function hero(h){/* h:{k,pos,yaw,th,psi,phi,hike,p,crouch,st,loop,air,vy,lean} */
 const keep={};for(const q of KEEP)keep[q]=S[q];const rig=Object.assign({},S.rig);setLK(h.k);h.mem=h.mem||{};
 S.pos=h.pos.slice();S.yaw=h.yaw;const w=S.wind,R=[-Math.cos(h.yaw),0,Math.sin(h.yaw)],sd=h.side||(-(w[0]*R[0]+w[2]*R[2])>=0?1:-1);S.side=S.sS=S.wsRaw=sd;S.md=0;S.air=!!h.air;S.p=h.p==null?.9:h.p;S.hike=h.hike==null?.75:h.hike;S.crouch=h.crouch||0;S.steerUsed=h.st2||0;S.trim=0;S.walk=0;
 S.vel=[Math.sin(h.yaw)*8,h.vy||0,Math.cos(h.yaw)*8];S.sa=h.flap?0:.45;S.fsgn=-sd;const wl=Math.hypot(w[0],w[2])||1;S.force=h.flap?[0,0,0]:[w[0]/wl*380,0,w[2]/wl*380];S.va=[w[0]-S.vel[0],0,w[2]-S.vel[2]];
 S.loop={type:h.loop?1:0,ang:h.loop||0,done:0};Object.assign(S.rig,{st:h.st||'up',t:1,th:h.th==null?.6:h.th,psi:h.psi==null?.16:h.psi,phi:h.phi||0,psiV:0,grace:999});S.Nsm=h.mem.N||null;S.handPos=h.mem.hp||{};S.handHeld=h.mem.hh||{};H.L.held=H.R.held=(h.st||'up')==='up';
 S.wv=waveAt(S.pos[0],S.pos[2],S.time);if(!S.air)S.pos[1]=S.wv[0]+(h.dy||0);S.basis=boardBasis();
 if(h.tip){const a=h.tip,b=S.basis,c=Math.cos(a),s=Math.sin(a),nR=V.add(V.mul(b.Rb,c),V.mul(b.Ub,s)),nU=V.sub(V.mul(b.Ub,c),V.mul(b.Rb,s));b.Rb=nR;b.Ub=nU;}
 S.G=rigGeom(S.basis);rigBoom(S.G,S.basis);S.P=pose(S.basis,S.G);h.mem.N=S.Nsm;const D=gb(),x=S.basis;
 if(h.ride!==false){draw(BOARD,basisM(V.mul(x.Rb,D.wid),x.Ub,V.mul(x.Fb,D.len),S.pos),[1,1,1]);drawRig(x,S.G);if(SAIL_ORD.length>SAIL_OPQ)draw(SAIL,IDM,[1,1,1],1,.25,0,SAIL_OPQ*6,(SAIL_ORD.length-SAIL_OPQ)*6);}if(h.body!==false)drawSailor(x,S.G,false);h.mem.hp=S.handPos;h.mem.hh=S.handHeld;h.out={pos:S.pos.slice()};
 for(const q of KEEP)S[q]=keep[q];Object.assign(S.rig,rig);}
/* personnage debout / assis / couché, sans planche */
function fig(f){const keep={};for(const q of KEEP)keep[q]=S[q];const rig=Object.assign({},S.rig);setLK(f.k);const U0=f.up||[0,1,0],y=f.face,v=V.norm(V.cross(y,U0)),d=f.pos,b=Math.sin(S.time*1.7)*.008;
 const lean=f.lean||0,td=V.norm(V.add(V.mul(U0,Math.cos(lean)),V.mul(y,Math.sin(lean))));const hip=V.add(d,V.add(V.mul(U0,(f.sit?.5:.94)+b),[0,0,0])),neck=V.madd(hip,td,.6);
 S.P={facing:y,sR:v,hip,tdir:td,neck,head:V.madd(neck,td,.2),frontH:'R',footF:V.add(V.madd(d,v,.13),V.mul(y,f.sit?.5:.05)),footB:V.add(V.madd(d,v,-.13),V.mul(y,f.sit?.44:-.03))};
 if(f.feet){/* marche : pieds posés au sol, bassin qui suit, bras qui balancent */S.P.footF=f.feet.F;S.P.footB=f.feet.B;}
 S.rig.st='down';S.handPos={};S.handHeld={};H.L.held=H.R.held=false;S.va=[Math.sin(S.time)*1.2,0,f.wind||.6];S.pos=d.slice();const m={Fb:v,Ub:U0,Rb:V.mul(y,-1),N:U0};if(f.hands){for(const q of['R','L'])if(f.hands[q])S.handPos[q]=V.sub(f.hands[q],d);}
 S.G=Object.assign({},S.G||{});drawSailor(m,S.G,false);
 for(const q of KEEP)S[q]=keep[q];Object.assign(S.rig,rig);}
/* le joueur « normal » est caché : on ne dessine que les acteurs */
const _ds=drawSailor,_dr=drawRig,_dd=draw;let INACT=false;
drawRig=function(){if(INACT)return _dr.apply(this,arguments);};drawSailor=function(){if(INACT)return _ds.apply(this,arguments);};
draw=function(e){if(e===BOARD&&!INACT)return;return _dd.apply(this,arguments);};
{const o=skyDraw;skyDraw=function(T){o(T);INACT=true;try{for(const h of DIR.heroes)hero(h);for(const f of DIR.figs)fig(f);DIR.extra&&DIR.extra(T);}finally{INACT=false;}};}
updateCam=function(){};
function camTo(eye,tgt,fov,roll){S.cam.eye=eye;S.cam.tgt=tgt;S.cam.fov=fov||0;S.cam.roll=roll||0;}
const bx=(c,w,h,d,col,em,a)=>{const ca=Math.cos(a||0),sa=Math.sin(a||0);draw(BOX,basisM([w*ca,0,-w*sa],[0,h,0],[d*sa,0,d*ca],[c[0]-d*sa/2,c[1]+h/2,c[2]-d*ca/2]),typeof col==='string'?hx(col):col,1,em==null?.12:em);};
function spray(p,n,v,s){for(let i=0;i<n;i++)S.spray.push({p:[p[0]+(Math.random()-.5),p[1]+Math.random()*.4,p[2]+(Math.random()-.5)],v:[(Math.random()-.5)*v,Math.random()*v*.9+1,(Math.random()-.5)*v],t:0,life:.8+Math.random()*.9,s:s||.11});}
function stepFX(dt){for(const i of S.spray){i.t+=dt;i.v[1]-=9.81*dt;i.p=V.madd(i.p,i.v,dt);}S.spray=S.spray.filter(i=>i.t<i.life);if(S.shake>0)S.shake=Math.max(0,S.shake-dt*1.4);for(const s of S.streaks)s.t+=dt,s.p=V.madd(s.p,s.w,dt);S.streaks=S.streaks.filter(i=>i.t<i.life);while(S.streaks.length<34){const e=S.cam.eye;S.streaks.push({p:[e[0]+(Math.random()-.5)*70,1+Math.random()*8,e[2]+(Math.random()-.5)*70],w:S.wind.slice(),m:1,t:0,life:1.5+Math.random()*2,ph:Math.random()*6});}}
function scene(lv,amb,wl){S.camp=null;S.game='free';S.lv=LVI(lv);S.wl=wl||1;S.mode='menu';S.editCam=0;resetRun();S.mode='pause';S.stormFx=false;ambSet(amb||0);S.pos=[0,-60,0];S.spray=[];S.wake=[];S.flow=[];S.pops=[];EV.c=null;K7.l=[];DIR.heroes=[];DIR.figs=[];DIR.extra=null;WB=windBase(0);WBm=Math.hypot(WB[0],WB[2]);S.wind=WB.slice();for(const c of PANELS)show(c,0);}
const lerpA=(a,b,k)=>a+(b-a)*k,E3=k=>V3e(k),V3e=k=>{k=clamp(k,0,1);return k*k*(3-2*k);};
const fw=(y,d)=>[Math.sin(y)*d,0,Math.cos(y)*d];
const wake=(h,n)=>{/* sillage d'un acteur */const F=fw(h.yaw,1);for(let i=0;i<(n||7);i++){const q=[h.pos[0]-F[0]*(1+i*1.3),0,h.pos[2]-F[2]*(1+i*1.3)];seg([q[0],waveH(q[0],q[2],S.time)+.05,q[2]],[q[0]-F[0]*1.2,waveH(q[0]-F[0]*1.2,q[2]-F[2]*1.2,S.time)+.05,q[2]-F[2]*1.2],.3+i*.16,.05,hx('#e9dcff'),1,.35);}};
/* ============ scènes ============ */
window.SCN={};
/* 1. LE CRASH */
SCN.crash={dur:27,init(){scene('miami',0);},tick(t,dt){const y=Math.PI/2,W=S.time;const D={k:'danny',yaw:y,th:.5,hike:.85},X={k:'vex',yaw:y,th:.5,hike:.9};DIR.figs=[];DIR.extra=null;
 if(t<5.5){const x=-90+t*9;D.pos=[x+7,0,22];X.pos=[x-6,0,16];DIR.heroes=[D,X];camTo([x+21-t*1.3,2.4,31-t*.5],[x+1,2.4,18],-6);DIR.extra=()=>{wake(D);wake(X);for(const b of[[10,12],[40,30],[40,12]])bx([b[0],waveH(b[0],b[1],W)-.3,b[1]],1,2.4,1,'#ffd23a',.5);};spray([x-1,.3,15],1,2.5,.06);spray([x+6,.3,22],1,2.5,.06);}
 else if(t<9.5){const u=t-5.5,x=-20+u*9;D.pos=[x,0,22];X.pos=[x-12+u*.9,0,16];DIR.heroes=[D,X];camTo([x+4.6-u*.3,1.7,26.6],[x-1.2,2.1,21],-12);DIR.extra=()=>{wake(D);wake(X);};spray([x-1,.2,22],2,3,.06);}
 else if(t<13){const u=t-9.5,x=18+u*9.5;X.pos=[x,0,16+u*.9];X.yaw=y-.1;X.hike=1;D.pos=[x+9-u*1.6,0,23];DIR.heroes=[X,D];camTo([x+3.1,1.5,20+u*.9],[x-.5,2.15,16+u*.9],-18+u*2);DIR.extra=()=>{wake(X);wake(D);};spray([x-1,.2,16+u],2,3.2,.06);}
 else if(t<18.3){const u=t-13,sl=u<.35?u*1:.35+(u-.35)*.3,x=52+sl*9,hit=clamp((sl-.3)/.9,0,1);X.pos=[x-3.4+sl*3,0,19.4+sl*1.5];X.yaw=y-.34+hit*.25;X.hike=1;D.pos=[x+1.5+hit*.9,hit>0?Math.sin(hit*2.6)*1.7:0,22.6+hit*1.6];D.air=hit>0;D.yaw=y-hit*1.3;D.tip=-hit*1.5;D.psi=.16+hit*.7;D.phi=hit*.5;D.flap=hit>.1;D.hike=.85-hit*1.1;D.st=hit>.25?'falling':'up';DIR.heroes=[D,X];
  camTo([x+7.4-sl*2.2,1.5+sl*.9,31-sl*.5],[x+.4,2.1,21.5],-8);if(!SCN.b&&hit>0){SCN.b=1;spray([x+1,.5,22.3],170,8,.13);S.shake=1.1;}if(hit>0&&hit<.95)spray([x+1.5,.3,22.6],3,5,.1);DIR.extra=()=>wake(X);DIR.slow=.34;}
 else if(t<22.5){DIR.slow=1;const u=t-18.3;X.pos=[78+u*7,0,8-u*4.6];X.yaw=y+.55;DIR.heroes=[X];camTo([70.5,1.15+u*.12,20.5],[79+u*3.2,2.3,4-u*3],-4);
  DIR.extra=()=>{wake(X);const c=[73.6,0,15.6],h=waveH(c[0],c[2],W),r=Math.sin(W*1.3)*.07;bx([c[0],h-.05,c[2]],.62,.13,2.5,'#f4f0ff',.15,1.1+r);seg([c[0]+.3,h+.1,c[2]-.2],[c[0]+3.6,h+.16,c[2]-1.7],.07,.07,hx('#20123a'));const q=[[.6,-.5],[1.7,-1],[2.9,-1.5]],col=['#ff2a8a','#efe2c4','#18e0ff'];q.forEach((a,i)=>bx([c[0]+a[0]+.3,h+.05+.03*Math.sin(W*2+i),c[2]+a[1]+.6],1.05,.05,1.5-i*.35,col[i],.25,.44));};}
 else{room(t-22.5);}}};
/* chambre d'hôpital, construite très haut au-dessus de l'eau pour garder le ciel dans la fenêtre */
const RY=300;
function room(u,cut){const W=S.time;DIR.heroes=[];
 DIR.extra=()=>{bx([0,RY-.2,0],9,.2,8,'#3a3358',.12);bx([0,RY+3.2,0],9,.2,8,'#2a2446',.1);bx([4.4,RY,0],.2,3.2,8,'#4a4170',.12);bx([-4.4,RY,0],.2,3.2,8,'#4a4170',.12);bx([0,RY,4.1],9,3.2,.2,'#4a4170',.12);bx([-2.6,RY,3.98],1.3,2.4,.06,'#2a2050',.1);bx([1.2,RY+1.3,3.98],1.4,.9,.05,'#ff2a8a',.5);bx([1.2,RY+1.36,3.95],1.28,.78,.05,'#1b0c33',.2);
  /* mur du fond avec grande fenêtre */bx([0,RY,-3.9],9,.9,.2,'#544a80',.14);bx([0,RY+2.6,-3.9],9,.6,.2,'#544a80',.14);bx([-3.4,RY+.9,-3.9],2.2,1.7,.2,'#544a80',.14);bx([3.4,RY+.9,-3.9],2.2,1.7,.2,'#544a80',.14);for(const x of[-2.3,0,2.3])bx([x,RY+.9,-3.82],.07,1.7,.07,'#efe2c4',.3);bx([0,RY+1.7,-3.82],4.6,.05,.07,'#efe2c4',.3);
  /* ville au loin, sous la fenêtre */for(let i=0;i<14;i++){const x=-46+i*7.3,h=9+((i*37)%17);bx([x,RY-14,-70-(i%3)*6],5.4,h,4,'#2a1250',.25);for(let j=0;j<4;j++)bx([x-1.6+(j%2)*2.6,RY-12+((i*13+j*29)%Math.max(2,h-4)),-67.8-(i%3)*6],1,.7,.2,['#ffd23a','#18e0ff','#ff2a8a'][(i+j)%3],.95);}
  /* lit */bx([.3,RY+.45,-1.3],2.5,.18,1.15,'#c9c3e6',.2);bx([.3,RY+.3,-1.3],2.6,.16,1.2,'#6a6494',.15);for(const[x,z]of[[-.9,-.8],[1.5,-.8],[-.9,-1.8],[1.5,-1.8]])bx([x,RY,z],.07,.35,.07,'#8a84b0',.2);bx([1.62,RY+.3,-1.3],.08,1,1.2,'#8a84b0',.2);bx([1.25,RY+.62,-1.3],.5,.16,.8,'#f4f0ff',.35);
  /* couverture + plâtre suspendu */bx([-.02,RY+.66,-1.48],1.35,.2,.78,'#3a8fb0',.2);seg([-.05,RY+.86,-1.05],[-.95,RY+1.3,-1.05],.27,.27,hx('#f6f4ff'),1,.35);seg([-.95,RY+1.3,-1.05],[-1.0,RY+1.52,-1.05],.24,.34,hx('#f6f4ff'),1,.35);seg([-.85,RY+1.4,-1.05],[-.85,RY+2.9,-1.05],.02,.02,hx('#efe2c4'),1,.4);seg([-.85,RY+2.9,-1.05],[1.7,RY+2.9,-1.3],.05,.05,hx('#8a84b0'),1,.2);
  /* moniteur */bx([2.5,RY,-2.2],.1,1.15,.1,'#8a84b0',.2);bx([2.45,RY+1.15,-2.2],.85,.62,.16,'#161028',.1,-.35);let p=null;for(let i=0;i<=26;i++){const k=i/26,ph=((k*1.5-W*.9)%1+1)%1,dy=ph>.45&&ph<.5?.2:ph>.5&&ph<.55?-.1:0,x=2.1+k*.68,q=[x,RY+1.46+dy,-2.06-(x-2.45)*-.36+.02];if(p)seg(p,q,.022,.022,hx('#5bff9a'),1,1);p=q;}
  /* planche cassée contre le mur, et le magnéto */bx([-3.6,RY,-3.2],.6,1.7,.1,'#ff2a8a',.25,.25);bx([-3.3,RY,-2.9],.55,.9,.1,'#efe2c4',.25,-.3);bx([2.6,RY,-.9],.55,.55,.5,'#5a5084',.15);bx([2.6,RY+.55,-.9],.34,.13,.22,'#20123a',.1);bx([2.6,RY+.6,-.78],.2,.06,.02,'#ffd23a',.9);
  seg([-1.3,RY+3.15,-.6],[1.5,RY+3.15,-.6],.12,.05,hx('#cfe6ff'),1,.9);};
 /* Danny couché, appuyé sur l'oreiller */
 const hd=V.norm([.93,.36,0]);DIR.figs=[{k:'dannyh',pos:[-.55,RY+.52,-1.3],up:hd,face:V.norm([-.36,.93,0])}];
 if(!cut)camTo([-2.6+u*.16,RY+1.75,2.9-u*.1],[.5,RY+1.15,-1.5],8);}
/* 2. LA VISITE */
SCN.visite={dur:25,init(){scene('miami',4);},tick(t,dt){const W=S.time;room(t,1);/* Roxy MARCHE : chaque pied se pose et ne glisse plus */
 const X0=-3.5,D=3.15,T=3.9,L=.525,k=clamp(t/T,0,1),s=D*(k<.82?k*1.0989:1-Math.pow((1-k)/.18,2)*.0989),rx=X0+s,mv=t<T,go=clamp((T-t)/.25,0,1);
 const turn=V3e((t-3.35)/.9),lk=V.norm([1.15-rx,0,-1.65]),fc=V.norm([lerpA(1,lk[0],turn),0,lerpA(0,lk[2],turn)]),sv=V.norm(V.cross(fc,[0,1,0]));
 const foot=o=>{const c=s/(2*L)+o,n=Math.floor(c),f=c-n,base=(n-o)*2*L+L/2;if(f<.5)return[base,0,0];const q=(f-.5)*2,e=V3e(q);return[base+2*L*e,Math.sin(Math.PI*q)*.13,q];};
 const Z=.35,mk=(o,sg)=>{const q=foot(o),w=[X0+q[0],RY+q[1],Z],id=V.add([X0+D,RY,Z],V.mul(sv,sg*.13));const e=V3e((t-3.5)/.45+(sg>0?0:-.35));w[2]+=sg*.085;return V.lerp(w,[id[0],RY+Math.sin(Math.PI*clamp(e,0,1))*.05,id[2]],e);};
 const ph=s/(2*L)*6.283,bob=mv?Math.abs(Math.cos(ph))*.03*go:0,pr=[rx,RY-.035*go+bob,Z],sw=Math.sin(ph+1.57)*.26*go;
 const hips=pr[1]+.94,hnd=sg=>V.add([pr[0],hips+.02+Math.abs(sw)*.12,pr[2]],V.add(V.mul(sv,sg*.25),V.mul(fc,.06+sw*-sg)));
 DIR.figs.push({k:'roxy',pos:pr,face:fc,lean:lerpA(.07,.13,turn),feet:{F:mk(0,1),B:mk(.5,-1)},hands:t<T+.1?{R:hnd(1),L:hnd(-1)}:null});
 if(t<4.6)camTo([-2.9,RY+1.7,3],[.2,RY+1.2,-1.4],8);
 else if(t<9.2)camTo([1.5+(t-4.6)*.06,RY+1.72,-2.55],[-.35,RY+1.42,.35],-8);
 else if(t<14.2)camTo([-.1+(t-9.2)*.03,RY+1.75,-.2],[1.15,RY+.95,-1.42],-6);
 else if(t<18.6)camTo([1.35,RY+1.66,-2.35],[-.35,RY+1.5,.35],-16);
 else camTo([-.5+(t-18.6)*.05,RY+1.5+(t-18.6)*.1,3.1+(t-18.6)*.06],[.25,RY+1.55,-3],4);}};
/* 3. VEX T'ATTEND */
SCN.vex={dur:20,init(){scene('storm',0,2);S.stormFx=true;},tick(t,dt){const W=S.time;const fl=[2.1,2.3,7.2,11.9,12.1,16.5].some(a=>t>a&&t<a+.13);S.stormFx=false;window.AMBLOOK=Object.assign({},STORMLOOK,fl?{lum:2.3,skyC:STORMLOOK.skyC.map(c=>c.map(v=>v*.5+.5)),fog:[.72,.74,.9]}:{lum:1.45,fog:[.13,.16,.34],skyC:STORMLOOK.skyC.map(c=>c.map(v=>v*1.25+.02))});const y=-Math.PI*.5;const X={k:'vex',yaw:y,th:.55,hike:.8,pos:[30-t*5,0,-10]};DIR.heroes=[X];const x=X.pos[0];DIR.extra=()=>wake(X,9);spray([x+1,.3,-10],2,3.5,.07);
 if(t<4.5)camTo([x-24+t*2.2,1.3,-2],[x,2.3,-10],-4);
 else if(t<10)camTo([x-4.6+(t-4.5)*.12,1.5,-7.2],[x+.2,2.1,-10],-14);
 else if(t<14.5)camTo([x+6.5,4.6-(t-10)*.25,-14.5],[x-2,1.8,-9.5],-4);
 else camTo([x-2.6+(t-14.5)*.06,2.05,-7.9],[x+.55,1.72,-10.3],-20);}};
/* 4. LE RETOUR */
SCN.retour={dur:24,init(){scene('miami',1);},tick(t,dt){const W=S.time,y=Math.PI/2;const x=-110+t*7.6;const D={k:'danny',yaw:y+Math.sin(t*.5)*.05,hike:.7,th:.5,pos:[x,0,20]},R={k:'roxy',yaw:y+Math.sin(t*.5+1)*.05,hike:.7,th:.5,pos:[x-4.5,0,14]},K={k:'kid',yaw:y+Math.sin(t*.5+2)*.05,hike:.75,th:.5,pos:[x-3.5,0,26.5]};DIR.heroes=[D,R,K];
 if(t>11&&t<14.5){const u=(t-11)/3.5,h=Math.sin(Math.PI*u)*3.4;D.air=u>.02&&u<.98;D.pos[1]=D.air?h:0;D.vy=Math.cos(Math.PI*u)*6;D.loop=u>.14&&u<.9?(u-.14)/.76*6.283:0;if(u>.95&&!SCN.r1){SCN.r1=1;spray([x,.4,20],120,6,.12);}}
 DIR.extra=()=>{if(!D.air)wake(D);wake(R);wake(K);if(t>17.4&&t<19.4){const u=(t-17.4)/2,q=[x-1-u*5,2+Math.sin(u*3.1)*2.2-u*2,20-u*6],a=t*9;draw(BOX,basisM([.34*Math.cos(a),.1,-.34*Math.sin(a)],[0,.22,0],[.1*Math.sin(a),0,.1*Math.cos(a)],q),hx('#ff2a8a'),1,.6);}if(t>19.3&&!SCN.r2){SCN.r2=1;spray([x-6,.2,14],26,3,.08);}};
 spray([x-1,.2,20],1,2.6,.06);spray([x-5.5,.2,14],1,2.6,.06);
 if(t<5)camTo([x+17-t,2.2,37-t*.5],[x-2,2.2,20],-4);
 else if(t<11)camTo([x+4.6,1.7,24.4],[x-1.4,2.1,19.2],-10);
 else if(t<14.6)camTo([x+8,1.7,31],[x-.5,3.2,20],2);
 else if(t<17.3)camTo([x-.6,1.8,18.2],[x-5.2,2.1,13.4],-10);
 else if(t<19.8)camTo([x+4,2.7,24.5],[x-2.5,2,18],-4);
 else camTo([x-13-(t-19.8)*2.2,3+(t-19.8)*1.2,20],[x+20,2.4,18],0);}};
window.dirStart=(n)=>{DIR.slow=1;SCN.b=SCN.r1=SCN.r2=0;let s=7;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647;};DIR.s=SCN[n];DIR.s.init();DIR.t=0;S.time=10;S.streaks=[];cv.width=innerWidth;cv.height=innerHeight;W=innerWidth;Hh=innerHeight;resize=()=>{};S.cam.eye=[0,3,0];S.cam.tgt=[0,0,1];return DIR.s.dur;};
window.dirFrame=(t,dt)=>{const sl=DIR.slow||1;S.time+=dt*sl;S.shake=Math.max(0,S.shake);worldTick(0);DIR.s.tick(t,dt);stepFX(dt*sl);PP.off=false;PP.slow=0;PP.last=0;render();return cv.toDataURL('image/jpeg',.93);};
