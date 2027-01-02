/* ===== PERSONNALISATION DU MATOS : la voile gréée sur sa planche, sur un présentoir qui tourne ; la caméra ne la lâche pas ===== */
const GCM={a:.9,t:0,y:2.5,d:7.2,e:1.2,c:null,on:false};
function gearCtr(){return[S.pos[0]-.9,BEACH.y,S.pos[2]-2.5];}
/* selon la ligne choisie, on cadre toute la voile ou on descend sur la planche */
function gearFocus(){if(S.showcase)return S.showcase.k==='board'||S.showcase.k==='bdes'?'board':'sail';const i=ED['#gearList']||0;return i===2||i===3?'board':'sail';}
window.gearCam=function(){const G=GCM,now=S.time,dt=clamp(now-(G.t||now),0,.05),b=gearFocus()==='board',p=W<Hh,sc=Math.sqrt(gs().a/6);if(!G.on||now<G.t){G.on=true;G.y=b?.9:2.75;G.d=b?5:7.4;G.e=b?2.5:.9;}G.t=now;G.a+=dt*.42;const va=1.36+.20*Math.sin(now*.23);
 G.y=damp(G.y,b?.5:.95+1.75*sc,4,dt);G.d=damp(G.d,(b?3.9:3.5+4.2*sc)*(S.showcase?1.12:1)*(p?1.5:1),4,dt);G.e=damp(G.e,b?2.7:.9,4,dt);
 const c=gearCtr(),t=[c[0],c[1]+G.y-(S.showcase?(b?.75:1.15):0),c[2]],o=V.add(t,[Math.cos(va)*G.d,G.e,Math.sin(va)*G.d]),r=V.norm(V.cross(V.norm(V.sub(t,o)),UP)),half=Math.tan(26*Math.PI/180)*G.d*(W/Hh),k=p||S.showcase?0:half*.45;return[V.madd(o,r,k),V.madd(t,r,k)];};
{const _b=beachScene;beachScene=function(n){if(S.editCam!==2&&!S.showcase){GCM.on=false;return _b.apply(this,arguments);}
 /* le décor de plage sans le rider ni le matos couché au sol */
 const ds=drawSailor,dr=drawRig,dd=draw;try{drawSailor=()=>{};drawRig=()=>{};draw=function(m){if(m===BOARD)return;return dd.apply(this,arguments);};_b.apply(this,arguments);}finally{drawSailor=ds;drawRig=dr;draw=dd;}
 const c=gearCtr(),T=S.time,u=[0,1,0],h=gb(),yaw=-GCM.a,f=[Math.sin(yaw),0,Math.cos(yaw)],p=[-Math.cos(yaw),0,Math.sin(yaw)];
 /* présentoir : disque sombre et anneaux néon */
 for(let i=0;i<24;i++){const a=i/24*6.283,b=(i+1)/24*6.283,A=[c[0]+Math.cos(a)*1.95,c[1]+.1,c[2]+Math.sin(a)*1.95],B=[c[0]+Math.cos(b)*1.95,c[1]+.1,c[2]+Math.sin(b)*1.95];seg(A,B,.07,.07,hx(i%2?'#ff2a8a':'#18e0ff'),1,.9);const q=(a+b)/2;draw(BOX,basisM([Math.cos(q)*1.9,0,Math.sin(q)*1.9],[0,.16,0],[-Math.sin(q)*.5,0,Math.cos(q)*.5],[c[0]+Math.cos(q)*.95,c[1]+.04,c[2]+Math.sin(q)*.95]),hx('#2a1740'),1,.25);}
 for(const z of[-.62,.62]){const q=V.madd([c[0],c[1]+.12,c[2]],f,z);for(const s of[-1,1])seg(V.madd(q,p,s*.28),V.madd([q[0],q[1]+.3,q[2]],p,s*.17),.05,.05,hx('#efe2c4'));}
 /* planche et voile gréée, gonflée par la brise */
 const B={Fb:f,Ub:u,Rb:p,N:u},k={pos:S.pos,side:S.side,sS:S.sS,rig:Object.assign({},S.rig),force:S.force,sa:S.sa,fs:S.fsgn,gsgn:S.gsgn},w=330+70*Math.sin(T*.8);
 S.pos=[c[0],c[1]+.5,c[2]];S.side=S.sS=1;Object.assign(S.rig,{st:'up',psi:.02,phi:0,th:.3});S.sa=.45;S.fsgn=-1;S.force=[-p[0]*w,0,-p[2]*w];
 try{const G=rigGeom(B);rigBoom(G,B);draw(BOARD,basisM(V.mul(p,h.wid),u,V.mul(f,h.len),S.pos),[1,1,1]);drawRig(B,G);}finally{Object.assign(S.rig,k.rig);S.pos=k.pos;S.side=k.side;S.sS=k.sS;S.force=k.force;S.sa=k.sa;S.fsgn=k.fs;S.gsgn=k.gsgn;}};}
