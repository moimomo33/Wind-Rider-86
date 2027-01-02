/* ================= MOUVEMENTS FLUIDES : aucune pose ne se téléporte =================
   Chaque point du corps est suivi dans le repère du personnage. Quand la pose voulue saute d'un coup (un bras en bas,
   puis en l'air), l'écart est absorbé en douceur : petit élan, arc de cercle, léger dépassement, puis retour au calme. */
const JSM=new Map();
function jSm(J){const[key,O,X,Y,Z]=J._k;J._k=null;const T=S.time;let s=JSM.get(key);const fresh=!s||T<s.T-.001||T-s.T>.28||Math.hypot(O[0]-s.O[0],O[1]-s.O[1],O[2]-s.O[2])>Math.max(1.3,40*(T-s.T));if(fresh){if(JSM.size>40)JSM.clear();JSM.set(key,s={c:{},f:{}});}const dt=fresh?0:T-s.T;s.T=T;s.O=O.slice();
 /* le personnage se retourne : il pivote au lieu de sauter d'un cap à l'autre */const ya=Math.atan2(Z[0],Z[2]);let yo=0;if(!fresh&&J._piv){const d=wrapA(ya-s.y);if(Math.abs(d)>Math.max(.10,dt*4)){s.yo=wrapA((s.yn||0)-d);s.yt=0;s.yd=clamp(.25+.22*Math.abs(s.yo),.3,.9);}if(s.yo){s.yt+=dt;const q=clamp(s.yt/s.yd,0,1);yo=s.yo*(1-q*q*(3-2*q));if(q>=1)s.yo=0;}}else s.yo=0;s.y=ya;s.yn=yo;
 const cy=Math.cos(yo),sy=Math.sin(yo),TX=yo?V.sub(V.mul(X,cy),V.mul(Z,sy)):X,TZ=yo?V.add(V.mul(Z,cy),V.mul(X,sy)):Z;
 const W=(q,o)=>[o[0]+TX[0]*q[0]+Y[0]*q[1]+TZ[0]*q[2],o[1]+TX[1]*q[0]+Y[1]*q[1]+TZ[1]*q[2],o[2]+TX[2]*q[0]+Y[2]*q[1]+TZ[2]*q[2]],Z0=[0,0,0];
 const ch=(n,p,vec,hand)=>{const d=vec?p:[p[0]-O[0],p[1]-O[1],p[2]-O[2]],q=[V.dot(d,X),V.dot(d,Y),V.dot(d,Z)];let c=s.c[n];if(!c||c.T!==s.pT||fresh){c=s.c[n]={g:q,v:q,o:null,t:0,d:1};c.T=T;return yo?W(q,vec?Z0:O):p;}
  const j=Math.hypot(q[0]-c.g[0],q[1]-c.g[1],q[2]-c.g[2]),th=vec?Math.max(.16,dt*9):Math.max(.045,dt*4.6);if(j>th){c.o=[c.v[0]-q[0],c.v[1]-q[1],c.v[2]-q[2]];c.t=0;const l=Math.hypot(...c.o);c.d=vec?clamp(.20+.16*l,.22,.5):clamp(.24+.34*l,.26,.66);}
  c.g=q;c.T=T;let v=q;if(c.o){c.t+=dt;const u=clamp(c.t/c.d,0,1),e=u*u*(3-2*u)+(hand?.22*Math.sin(Math.PI*u)*u*u:0),k=1-e;v=[q[0]+c.o[0]*k,q[1]+c.o[1]*k,q[2]+c.o[2]*k];if(hand){const l=Math.min(1,Math.abs(c.o[1])*1.1),b=Math.sin(Math.PI*u)*l;v[0]+=hand*b*.13;v[2]+=b*.17;if(c.o[1]<-.35&&u<.26)v[1]-=.05*Math.sin(Math.PI*u/.26);}if(u>=1)c.o=null;}c.v=v;return v===q&&!yo?p:W(v,vec?Z0:O);};
 J.hip=ch('hip',J.hip);J.neck=ch('neck',J.neck);J.up=V.norm(V.sub(J.neck,J.hip));J.fwd=V.norm(ch('fwd',J.fwd,1));if(J.pf)J.pf=V.norm(ch('pf',J.pf,1));if(J.pel)J.pel=V.norm(ch('pel',J.pel,1));if(J.headU)J.headU=V.norm(ch('hu',J.headU,1));if(J.headF)J.headF=V.norm(ch('hf',J.headF,1));
 for(const k of['footL','footR']){const f=J[k],g=J[k]=Object.assign({},f);g.p=ch(k,f.p);if(f.f)g.f=V.norm(ch(k+'f',f.f,1));if(f.k)g.k=ch(k+'k',f.k,1);}
 for(const k of['handL','handR']){const f=J[k],g=J[k]=Object.assign({},f);g.p=ch(k,f.p,0,k==='handL'?1:-1);g.el=V.norm(ch(k+'e',V.norm(f.el||[0,-1,0]),1));/* la paume suit le bras pendant le trajet */const c=s.c[k],mv=c&&c.o&&c.t/c.d<.72;if(mv){g.y=null;g.z=null;}const op=!!f.open;if(s[k]==null||fresh)s[k]=op;if(op!==s[k]&&(!c||!c.o||c.t/c.d>.4))s[k]=op;g.open=s[k];}
 if(J.face){const f=J.face=Object.assign({},J.face),p=s.f;for(const n in f){if(typeof f[n]!=='number')continue;const r=n==='eye'?34:n==='open'?26:10;p[n]=p[n]==null||fresh?f[n]:lerp(p[n],f[n],1-Math.exp(-r*dt));f[n]=p[n];}}
 s.pT=T;return J;}
{const _b=chBones;chBones=function(J,D,fem,M){if(J._k)jSm(J);return _b(J,D,fem,M);};
 const _s=poseStand;poseStand=function(pos,yaw,t,k){const J=_s(pos,yaw,t,k);if(k&&k.key){J._k=[k.key,pos,[Math.cos(yaw),0,-Math.sin(yaw)],UP,[Math.sin(yaw),0,Math.cos(yaw)]];J._piv=1;}return J;};
 const _r=riderPose;riderPose=function(e,o,fin,T,d){const J=_r(e,o,fin,T,d),k=e.key||e.name||e.n;if(k&&!e.nosm)J._k=['r'+k,o.p,o.R,o.U,o.F];return J;};}
