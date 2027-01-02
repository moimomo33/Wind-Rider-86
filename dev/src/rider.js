/* ================= LES PERSONNAGES SUR L'EAU : joueur, adversaires, amis, boss ================= */
var FXP=0;
let PDEF=null;
function playerDef(){if(PDEF)return PDEF;const e=SAVE.look,a=e.gl|0;return PDEF={fem:e.g===1?1:0,skin:SKINS[e.skin%SKINS.length],hair:HAIRS[e.hair%HAIRS.length],hs:(e.style|0)%4,out:(e.out|0)%4,c1:SPEEDOS[e.sp%SPEEDOS.length],c2:SPEEDOS[(e.sp+1)%SPEEDOS.length],shades:a===1,lens:'#ff8a2a',bandOn:a===2||a===0&&(e.style|0)===0?1:0,band:SPEEDOS[(e.sp+1)%SPEEDOS.length],cap:a===3,harnOn:1,iris:'#3a86b0',lip:e.g===1?'#d8506a':null};}
{const _a=applyLook;applyLook=function(){_a.apply(this,arguments);PDEF=null;};PDEF=null;}
/* ---------- posture : le corps se suspend au wishbone, jambes tendues, et s'incline autant que les bras le permettent ---------- */
const _SHO=[0,0,0];
function leanSolve(mid,U,F,out,leg,want,grip,reach,aft){let lo=0,hi=want,A=want,r=null;const at=a=>{const al=.05+.62*a,be=al*1.18+.05,hip=V.add(V.add(mid,V.mul(U,Math.cos(al)*leg)),V.mul(out,Math.sin(al)*leg)),up=V.norm(V.add(V.add(V.mul(U,Math.cos(be)),V.mul(out,Math.sin(be))),V.mul(F,aft||0))),neck=V.madd(hip,up,.62);return{hip,neck,up,d:grip?V.len(V.sub(grip,V.madd(neck,up,-.07))):0};};
 r=at(A);if(grip&&r.d>reach){for(let i=0;i<6;i++){const m=(lo+hi)/2,q=at(m);if(q.d>reach)hi=m;else{lo=m;r=q;A=m;}}if(r.d>reach)r=at(lo);if(r.d>reach){const O=V.sub(grip,V.madd(r.neck,r.up,-.07)),k=Math.min(.45,(r.d-reach))/r.d;r.neck=V.madd(r.neck,O,k);r.hip=V.madd(r.hip,O,k*.35);r.up=V.norm(V.sub(r.neck,r.hip));}}
 r.a=A;return r;}
{const _p=pose;pose=function(e,t){const P=_p(e,t),n=S.sS;if(S.rig.st!=='up'||S.md===1||!t.grip)return P;
 const sg=n>=0?1:-1,out=V.mul(e.Rb,sg),k=Math.min(1,Math.abs(n)*1.25),p=S.p,o=S.crouch,fc=clamp(V.len(S.force)/240,.25,1);
 const want=clamp((.10+.78*p*fc+.45*Math.max(0,S.hike)-.3*o+(S.air?.10:0))*k,0,1),dt=clamp(S.time-(S._pT||0),0,.06);S._pT=S.time;S.pLean=S.pLean==null?want:damp(S.pLean,want,5,dt);
 const hR=HA('R').held,hL=HA('L').held,w=V.dot(P.sR,e.Fb)>0,gR=w?t.grip[0]:t.grip[1],gL=w?t.grip[1]:t.grip[0],g=hR&&hL?V.lerp(gR,gL,.5):hR?gR:hL?gL:V.lerp(gR,gL,.5);
 /* écart des pieds : on fléchit les jambes sur un pont court */const mid=V.madd(V.lerp(P.footF,P.footB,.5),e.Ub,.07),sp=V.len(V.sub(P.footF,P.footB))*.5,mx=Math.sqrt(Math.max(.2,.905*.905-sp*sp)),leg=mx-.03-.46*o-.03*Math.sin(S.time*9)*p*(S.air?0:1);
 const r=leanSolve(mid,e.Ub,e.Fb,out,leg,S.pLean,g,.555,.02);
 /* au centre pendant un changement de bord */P.hip=r.hip;P.neck=r.neck;P.tdir=r.up;P.head=V.madd(r.neck,r.up,.2);return P;};}
/* ---------- humeur du joueur ---------- */
const MOOD={f:{brow:0,browY:0,eye:1,open:0,smile:.2,lx:0,ly:0,wide:0},k:'',t:0,hit:0,win:0};
function blink(t,ph){const q=(t+ph*1.7)%3.7;return q<.13?Math.abs(q-.065)/.065:1;}
function moodTo(f,g,k){for(const q in f)f[q]=lerp(f[q],g[q]??0,k);}
const MD_={calm:{eye:1,smile:.25},plan:{brow:.15,eye:.95,smile:.7},work:{brow:.55,eye:.82,smile:-.1,open:.08},wow:{brow:-.25,browY:1,eye:1.22,open:.85,smile:.7,wide:.3},joy:{browY:.6,eye:.9,open:.55,smile:1,wide:.5},ouch:{brow:-.75,browY:.5,eye:.55,open:.45,smile:-.8,wide:.5},trick:{brow:.6,eye:.9,open:.25,smile:.1},fear:{brow:-.55,browY:1,eye:1.25,open:.5,smile:-.3}};
function moodTick(dt){const r=S.rig;let g='calm';if(S.mode==='play'){if(MOOD.hit>0){MOOD.hit-=dt;g='ouch';}else if(MOOD.win>0){MOOD.win-=dt;g='joy';}else if(r.st==='uphaul')g='work';else if(r.st==='down')g='ouch';else if(S.loop&&S.loop.type)g='trick';else if(S.air&&S.airH>2.2)g='wow';else if(S.game==='tsu')g='fear';else if(S.p>.6)g='plan';else if(Math.abs(S.trim||0)>.8)g='work';}
 moodTo(MOOD.f,MD_[g],1-Math.exp(-7*dt));}
{const _d=dropSail;dropSail=function(){MOOD.hit=1.6;return _d.apply(this,arguments);};
 const _t=trick;trick=function(){MOOD.win=1.8;MOOD.hit=0;return _t.apply(this,arguments);};}
/* direction du regard : la prochaine bouée, sinon loin devant */
function gaze(P,e){let d=V.norm(V.add(V.mul(e.F0||e.Fb,.95),V.mul(P.facing,.30)));if(S.mode==='play'){const q=typeof arrowTgt==='function'?arrowTgt():null;if(q){const v=[q[0]-S.pos[0],0,q[1]-S.pos[2]],l=Math.hypot(v[0],v[2]);if(l>6){const u=V.mul(v,1/l);if(V.dot(u,P.facing)>-.35)d=V.norm(V.lerp(d,u,.55));}}if(S.air)d=V.norm(V.add(d,[0,-.35,0]));}
 /* le cou a ses limites */const c=V.dot(d,P.facing);if(c<.15)d=V.norm(V.madd(d,P.facing,.15-c+.25));return d;}
function hairBlow(va,t,k){const l=V.len(va),f=Math.min(1.5,l*.095)*(k??1),d=l>.1?V.mul(va,f/l):[0,0,0],w=Math.min(1,l*.12);return[d[0]+Math.sin(t*11)*.10*w,d[1]+Math.sin(t*8.3+1)*.14*w,d[2]+Math.cos(t*9.7)*.10*w];}
/* prise en main : poing fermé autour du tube */
function gripHand(g,axis,sh){const d=V.norm(V.sub(sh,g));let y=V.madd(d,axis,-V.dot(d,axis));y=V.len(y)>.05?V.norm(y):UP;return{p:V.madd(g,y,.062),y,z:axis};}
const _BP=new Float32Array(LBN*16);
drawSailor=function(e,t,n){const o=S.P,d=playerDef(),T=S.time,dt=clamp(T-(MOOD.t||0),0,.06);MOOD.t=T;moodTick(dt);
 if(o.stand!=null){const nr=S.editCam===1,J=poseStand(S.pos,o.stand,T,{fem:d.fem,key:'stand',gL:'hip',gR:S.showcase?'point':null,face:Object.assign({},FACE0,{smile:.55,eye:blink(T,0),lx:Math.sin(T*.6)*.5}),turn:Math.sin(T*.45)*.22,tilt:Math.sin(T*.7)*.2,hairV:hairBlow([.8+Math.sin(T*.6)*.8,0,.5],T,1)});void nr;chDraw(chBones(J,CHD[d.fem?'f':'m'],d.fem,_BP),d,{openR:J.handR.open,harn:0});return;}
 const r=S.rig,F=o.facing,U=o.tdir,J={hip:o.hip,neck:o.neck,up:U,fwd:F,pf:V.norm(V.add(F,V.mul(e.Fb,.22))),pel:V.norm(V.add(V.mul(U,.55),V.mul(e.Ub,.45)))},up=r.st==='up';
 const ft=(p,a,b,k)=>({p:V.madd(p,e.Ub,-.005),f:V.norm(V.add(V.mul(F,a),V.mul(e.Fb,b))),u:e.Ub,k});const kp=V.add(V.mul(F,1),V.mul(e.Fb,.28));
 const A=ft(o.footF,.72,.70,V.add(V.mul(F,1),V.mul(e.Fb,.5))),B=ft(o.footB,1,.10,kp);if(o.frontH==='R'){J.footR=A;J.footL=B;}else{J.footL=A;J.footR=B;}
 J.headF=gaze(o,e);J.headU=V.norm(V.add(V.mul(U,.45),V.mul(S.loop&&S.loop.type?U:UP,.55)));J.hairV=V.add(hairBlow(S.va||[0,0,0],T,1),V.mul(S.vel||[0,0,0],-.012));
 MOOD.f.lx=Math.sin(T*.9)*.25;const face=Object.assign({},MOOD.f,{eye:MOOD.f.eye*blink(T,0)});J.face=face;
 const CX=V.mul(o.sR,-1),dm=CHD[d.fem?'f':'m'],open={};
 for(const E of['R','L']){const s=E==='L'?1:-1,sh=V.add(o.neck,V.add(V.mul(CX,s*dm.shX),V.mul(U,dm.shY-.62))),D=HA(E),fr=E===o.frontH;let x,held=false,h=null;
  const tf=S.mode==='play'&&typeof FGX!=='undefined'&&trkFree(D);
  if(up&&D.held&&!tf){x=fr?t.grip[0]:t.grip[1];held=true;}
  else if(r.st==='uphaul')x=V.madd(t.foot,t.m,lerp(.6,1.3,ease(r.t/1.5))+(fr?.05:-.15));
  else if(r.st==='trans')x=V.madd(t.foot,t.m,1.25+(fr?.08:-.1));
  else if(tf){x=V.add(V.madd(sh,e.Ub,.40),V.add(V.mul(CX,s*.40),V.mul(F,.05+.05*Math.sin(T*9+s))));open[E]=1;}
  else if(up){x=V.add(V.madd(sh,e.Ub,-.30),V.add(V.mul(CX,s*.30),V.mul(F,.16)));open[E]=1;}
  else{x=V.add(V.madd(sh,e.Ub,-.50),V.add(V.mul(CX,s*.14),V.mul(F,.14)));}
  if(S.handPos[E])x=V.lerp(V.add(S.handPos[E],S.pos),x,held&&S.handHeld&&S.handHeld[E]?.9:.3);S.handPos[E]=V.sub(x,S.pos);(S.handHeld=S.handHeld||{})[E]=held;
  const el=V.add(V.mul(e.Ub,-1),V.add(V.mul(CX,s*.75),V.mul(F,-.1)));
  if(held){const ax=V.norm(V.madd(t.b,t.n,(S.gsgn||1)*(fr?.28:-.05)));h=gripHand(x,V.dot(ax,CX)*s>0?ax:V.mul(ax,-1),sh);h.el=el;}
  else if(r.st==='uphaul'||r.st==='trans'){h=gripHand(x,t.m,sh);h.el=el;}else h={p:x,el,f:F};
  J[E==='L'?'handL':'handR']=h;}
 J._k=['hero',S.pos,e.Rb,e.Ub,e.Fb];const M=chBones(J,dm,d.fem,_BP);if(n){const q=d._p||(d._p=chPal(d)),g=d.fem?'f':'m';litDraw(chMesh(),M,q,1,0,['b'+g,(open.L?'open':'fist')+g+'L',(open.R?'open':'fist')+g+'R']);}
 else chDraw(M,d,{openL:open.L,openR:open.R});
 if(S.mode!=='menu'||!S.editCam)shadowAdd(S.pos[0],S.pos[1],S.pos[2],S.yaw,1);};
/* ---------- fiches des adversaires : chacun sa tête, sa tenue, son allure ---------- */
Object.assign(ROLES.vex,{rc:'#d01030',ac:'#1a1424',sd:3});Object.assign(ROLES.viper,{rc:'#8a2be2',ac:'#39e08a',sd:3});Object.assign(ROLES.roxy,{rc:'#18c8e8',ac:'#ffd23a',sd:0});Object.assign(ROLES.danny,{rc:'#ff7b2e',ac:'#18c8a8',sd:2});
Object.assign(ROLES,{SPLASH:{fem:0,skin:'#f2c29a',hair:'#e8b45a',hs:2,cap:1,band:'#ff4b4b',out:1,sd:0},BLADE:{fem:1,skin:'#7a4a2a',hair:'#1c1216',hs:3,out:2,iris:'#4a2a14',lip:'#a83a4a',sd:1},TURBO:{fem:0,skin:'#d99a6a',hair:'#3a2414',hs:1,shades:1,lens:'#3a5aff',out:3,mous:1,sd:2},NEON:{fem:1,skin:'#e8b48a',hair:'#f6e27a',hs:0,bandOn:1,out:1,lip:'#e0407a',sd:0},MIRAGE:{fem:1,skin:'#c98d5e',hair:'#7a2ad0',hs:1,out:2,lip:'#8a2aa0',sd:2},'LE BOSS':{fem:0,skin:'#8a5632',hair:'#f4f0e6',hs:3,shades:1,out:3,lens:'#201030',sd:3}});
for(const a of AIPROF)if(a.n==='VIPER')a.n='MIRAGE';
const RDC={};
function contrast(c){const[h,s,l]=rgb2hsl(c[0],c[1],c[2]);return s<.12?[.10,.07,.20]:hsl2rgb((h+.46)%1,Math.min(1,s*.95),clamp(1-l,.22,.62));}
function riderDef(e,t){if(e.def)return e.def;const nm=(e.name||e.n||'').replace(/ II$/,''),key=nm+'|'+t.map(x=>Math.round(x*12)).join()+'|'+(e.fem?1:0);let d=RDC[key];if(d)return d;let h=7;for(const c of key)h=(h*33+c.charCodeAt(0))>>>0;const r=(n,m)=>(h>>>n)%m,b=ROLES[nm];
 d=Object.assign({fem:e.fem?1:0,skin:SKINS[r(3,4)],hair:['#e8d39a','#b5651d','#201018','#5a3219','#ff5a2a','#f4f0e6'][r(6,6)],hs:r(9,4),out:1+r(12,3),shades:r(15,3)===0,cap:r(17,4)===0,bandOn:r(19,3)===0},b||{});d.c1=d.c1||t;d.c2=d.c2||contrast(t);d.band=d.band||d.c2;return RDC[key]=d;}
const _BR=new Float32Array(LBN*16),_RF={brow:.2,browY:0,eye:1,open:0,smile:.2,lx:0,ly:0,wide:0};
function riderPose(e,o,fin,T,d){const U=o.U,F=o.F,out=V.mul(o.R,o.sg),p=o.p,lo=(x,y,z)=>V.add(p,V.add(V.add(V.mul(out,x),V.mul(U,y)),V.mul(F,z))),rg=q=>V.add(p,V.add(V.add(V.mul(o.X,q[0]),V.mul(o.Y,q[1])),V.mul(o.RF||F,q[2])));
 const sp=clamp((e.spd??(e.vel?Math.hypot(e.vel[0],e.vel[2]):7))/9,0,1),fl=(e.tilt||0)>.3,ph=(e.slot||0)*1.7+(d.fem?1:0),pl=fl?0:sp;
 const fF=lo(.09,.115,lerp(.04,-.26,pl)),fB=lo(.05,.115,lerp(-.40,-.80,pl)),mid=V.madd(V.lerp(fF,fB,.5),U,.07),half=V.len(V.sub(fF,fB))*.5;
 const arm=(t,s)=>rg(V.add(AIPT(1.325-.05*t,0),V.add(V.mul(AIB3,1.76*t),V.mul(AIN,s*.205*Math.pow(Math.sin(Math.PI*t),.82))))),g0=arm(.19,-1),g1=arm(.56,-1),hop=fin?Math.abs(Math.sin((e.finT||T)*7))*.05:0;
 const leg=Math.sqrt(.81-half*half)-.03-.03*Math.sin(T*8+ph)*pl-(e.rot?.22:0)-hop,r=leanSolve(mid,U,F,out,leg,fl||fin?0:(.25+.7*sp)*Math.min(1,Math.abs(e.sS??1)),fl||fin?null:V.lerp(g0,g1,.5),.555,.02);
 const fc=V.norm(V.add(V.mul(out,-1),V.mul(F,.3))),sR=V.cross(fc,U),J={hip:r.hip,neck:r.neck,up:r.up,fwd:fc,pf:fc,pel:V.norm(V.add(r.up,U)),headU:V.norm(V.add(V.mul(r.up,.5),V.mul(e.rot?r.up:UP,.5)))};
 J.headF=e.look?V.norm(V.sub(e.look,r.neck)):V.norm(V.add(V.mul(F,.9),V.mul(fc,.35)));const frontR=V.dot(sR,F)>0,A={p:fF,f:V.norm(V.add(V.mul(fc,.72),V.mul(F,.7))),u:U},B={p:fB,f:V.norm(V.add(fc,V.mul(F,.1))),u:U};J[frontR?'footR':'footL']=A;J[frontR?'footL':'footR']=B;
 const CX=V.mul(sR,-1),ax=V.norm(V.madd(V.sub(g1,g0),U,0)),dm=CHD[d.fem?'f':'m'];J.op={};
 for(const E of['R','L']){const s=E==='L'?1:-1,fr=(E==='R')===frontR,sh=V.add(r.neck,V.add(V.mul(CX,s*dm.shX),V.mul(r.up,dm.shY-.62))),el=V.add(V.mul(U,-1),V.mul(CX,s*.75));let h;
  if(fin&&(!fr||fl)||e.wave&&!fr){h={p:V.add(V.madd(sh,UP,.46+.04*Math.sin(T*9+s)),V.add(V.mul(CX,s*.18),V.mul(out,Math.sin(T*9)*.07))),el:V.mul(CX,s),y:[0,-1,0]};J.op[E]=fin?0:1;}
  else if(fl){h={p:V.add(V.madd(sh,U,-.42),V.add(V.mul(fc,.30),V.mul(CX,-s*.10))),el};}
  else{h=gripHand(fr?g0:g1,V.dot(ax,CX)*s>0?ax:V.mul(ax,-1),sh);h.el=el;}J[E==='L'?'handL':'handR']=h;}
 const f=Object.assign({},_RF,fin?{smile:1,open:.5,brow:0,browY:.5}:fl?{brow:-.7,smile:-.7,open:.3}:e.face||{smile:sp>.7?.5:.1});f.eye=(f.eye||1)*blink(T,ph);J.face=f;J.hairV=hairBlow(V.add(V.mul(F,-7*sp-1),V.mul(out,-3)),T+ph,1);return J;}
const AIPS=[0,1,2,3].map(k=>['sail'+k,'hard']),AIFS=[0,1,2,3].map(k=>['film'+k]);
drawRider=function(e,t,n,s){const a=n??1,T=S.time,gh=a<.995,d=e.def||riderDef(e,t),x=e.pos?e.pos[0]:e.x,z=e.pos?e.pos[2]:e.z,y=(e.y||0)+(s?Math.abs(Math.sin(e.finT*7))*.2:0),far=Math.hypot(x-S.cam.eye[0],z-S.cam.eye[2]);if(far>900)return;
 const o=aiMats(x,y,z,e.yaw+(e.spin||0),e.sS==null?e.side:e.sS,e.tilt||0,e.rot||0),kc=t.join()+gh,ds=d.sd??(d.sd=(d.skin.charCodeAt(2)+d.hs.toString().length+(d.out|0)*3)%3),P=d._rk===kc?d._rp:(d._rk=kc,d._rp=rigPal(gh?[.55,.95,1]:d.rc?vivid(d.rc):t,d.ac?vivid(d.ac):contrast(t))),J=riderPose(e,o,s,T,d),M=chBones(J,CHD[d.fem?'f':'m'],d.fem,_BR),em=gh?.55:0;
 const all=()=>{litDraw(aiBoard2(),litMat(o.body),P,a,em);litDraw(aiRig2(),litMat(o.rig),P,a,em,AIPS[ds]);if(far>160){const g=d.fem?'f':'m',q=typeof d.hs==='number'?'h'+d.hs+g:d.hs;litDraw(chMesh2(),M,d._p||(d._p=chPal(d)),a,em,['b'+g,'h'+g,q,'fist'+g+'L','fist'+g+'R']);}else chDraw(M,d,{a,em,openL:J.op.L,openR:J.op.R,low:far>32});};
 if(gh){gl.depthMask(true);gl.colorMask(false,false,false,false);all();gl.colorMask(true,true,true,true);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthFunc(gl.LEQUAL);all();gl.depthFunc(gl.LESS);if(FXP)gl.depthMask(false);else gl.disable(gl.BLEND);}
 else{if(FXP)gl.depthMask(true);all();if(FXP)gl.depthMask(false);if(far<260){const m=new Float32Array(16);m.set(o.rig);FILMQ.push([AIR2,m,P,1,AIFS[ds]]);}if(far<220)shadowAdd(x,y,z,e.yaw,1,e.key||e.name||d);}};
/* accessoires : rien, lunettes, bandeau, casquette */
{const _r=render;render=function(){FXP=0;FILMQ.length=0;SHQ.length=0;return _r.apply(this,arguments);};}
