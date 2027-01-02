/* ================= SQUELETTE ET POSES ================= */
let CHM=null,CHM2=null;const chMesh=()=>CHM||(CHM=chBuild());
function chMesh2(){if(CHM2)return CHM2;MBQ=.5;try{CHM2=chBuild();}finally{MBQ=1;}return CHM2;}
/* pose -> os. J : {hip,neck,up,fwd, pel(up bassin), headF, headU, kn:{}, footL/R:{p,f,u}, handL/R:{p,el}, face:{}} */
const _CB=new Float32Array(LBN*16);
function bSet(M,i,X,Y,Z,O,r){const k=i*16;M[k]=X[0];M[k+1]=X[1];M[k+2]=X[2];M[k+3]=0;M[k+4]=Y[0];M[k+5]=Y[1];M[k+6]=Y[2];M[k+7]=0;M[k+8]=Z[0];M[k+9]=Z[1];M[k+10]=Z[2];M[k+11]=0;M[k+12]=O[0]-X[0]*r[0]-Y[0]*r[1]-Z[0]*r[2];M[k+13]=O[1]-X[1]*r[0]-Y[1]*r[1]-Z[1]*r[2];M[k+14]=O[2]-X[2]*r[0]-Y[2]*r[1]-Z[2]*r[2];M[k+15]=1;}
/* repère d'un membre : Y de b vers a, Z vers l'avant donné */
function limb(M,i,a,b,f,r,L){const d=V.sub(a,b),l=V.len(d)||1e-4,Y=V.mul(d,1/l);let Z=V.madd(f,Y,-V.dot(f,Y));const zl=V.len(Z);Z=zl>1e-3?V.mul(Z,1/zl):V.norm(V.cross([1,0,0],Y));const X=V.cross(Y,Z);bSet(M,i,X,V.mul(Y,l/L),Z,a,r);return[X,Y,Z];}
const orth=(u,f)=>{const Y=V.norm(u);let Z=V.madd(f,Y,-V.dot(f,Y));const l=V.len(Z);Z=l>1e-3?V.mul(Z,1/l):V.norm(V.cross([1,0,0],Y));return[V.cross(Y,Z),Y,Z];};
/* articulation à deux segments : renvoie le coude / genou et l'extrémité atteinte */
function ik2(a,t,l1,l2,pole){let d=V.sub(t,a),L=V.len(d);const u=V.mul(d,1/(L||1));L=clamp(L,Math.abs(l1-l2)+.01,l1+l2-.002);const e=V.madd(a,u,L),x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x));let p=V.madd(pole,u,-V.dot(pole,u));const pl=V.len(p);p=pl>1e-3?V.mul(p,1/pl):[0,1,0];return[V.add(V.madd(a,u,x),V.mul(p,h)),e];}
function chBones(J,D,fem,M){M=M||_CB;const E0=[0,0,0],[PX,PY,PZ]=orth(J.pel||J.up,J.pf||J.fwd),[CX,CY,CZ]=orth(J.up,J.fwd),tl=V.len(V.sub(J.neck,J.hip))/.62;
 bSet(M,0,PX,PY,PZ,J.hip,E0);bSet(M,1,CX,V.mul(CY,1),CZ,J.neck,[0,.62,0]);
 const [HX,HY,HZ]=orth(J.headU||J.up,J.headF||J.fwd),hp=V.madd(J.neck,CY,.006);bSet(M,2,HX,HY,HZ,hp,[0,.655,0]);void tl;
 for(const s of[1,-1]){const q=s>0?3:6,F=s>0?J.footL:J.footR,hj=V.add(J.hip,V.add(V.mul(PX,s*D.hipX),V.mul(PY,CHR.hipY))),fu=F.u||[0,1,0],an=V.madd(F.p,fu,CHR.sole),[kn,an2]=ik2(hj,an,CHR.thigh,CHR.shin,F.k||V.add(PZ,V.mul(PX,s*.25)));const kf=V.norm(V.add(V.sub(kn,V.lerp(hj,an2,.5)),V.mul(PZ,.08)));
  limb(M,q,hj,kn,kf,[s*D.hipX,CHR.hipY,0],CHR.thigh);limb(M,q+1,kn,an2,kf,[s*D.hipX,CHR.hipY-CHR.thigh,0],CHR.shin);const[FX,FY,FZ]=orth(fu,F.f||J.fwd);bSet(M,q+2,FX,FY,FZ,an2,[s*D.hipX,CHR.hipY-CHR.thigh-CHR.shin,0]);}
 for(const s of[1,-1]){const q=s>0?9:12,H=s>0?J.handL:J.handR,sj=V.add(J.neck,V.add(V.mul(CX,s*D.shX),V.mul(CY,D.shY-.62)));const[el,wr]=ik2(sj,H.p,CHR.ua,CHR.fa,H.el||V.add(V.mul(CY,-1),V.mul(CX,s*.55)));const bf=V.norm(V.sub(V.lerp(sj,wr,.5),V.madd(el,CZ,-.001)));const ff=H.f||V.add(CZ,V.mul(bf,.6));
  limb(M,q,sj,el,ff,[s*D.shX,D.shY,0],CHR.ua);const fr=limb(M,q+1,el,wr,ff,[s*D.shX,D.shY-CHR.ua,0],CHR.fa),hy=H.y?V.norm(H.y):fr[1];const[X,Y,Z]=orth(hy,H.z||fr[2]);bSet(M,q+2,X,Y,Z,wr,[s*D.shX,D.shY-CHR.ua-CHR.fa,0]);}
 /* cheveux : deux segments qui traînent derrière la tête */
 const hb=V.add(hp,V.add(V.mul(HY,.19),V.mul(HZ,-.09))),w=J.hairV||[0,0,0],d1=V.norm(V.add(V.mul(HY,-1),w)),d2=V.norm(V.add(V.mul(HY,-1),V.mul(w,1.9)));{const r1=[0,.845,-.09],A=orth(V.mul(d1,-1),HZ);bSet(M,15,A[0],A[1],A[2],hb,r1);const m=V.madd(hb,d1,.20),B=orth(V.mul(d2,-1),HZ);bSet(M,16,B[0],B[1],B[2],m,[0,.645,-.09]);}
 /* visage */const f=J.face||FACE0,hs=D.hs,at=(x,y,z)=>V.add(hp,V.add(V.mul(HX,x),V.add(V.mul(HY,y),V.mul(HZ,z))));
 for(const s of[1,-1]){const a=(f.brow||0)*.55*s+(f.browT||0)*s,c=Math.cos(a),n=Math.sin(a),X=V.add(V.mul(HX,c),V.mul(HY,n)),Y=V.sub(V.mul(HY,c),V.mul(HX,n)),r=[s*.0335*hs,.655+.2145*hs,.09*hs];bSet(M,s>0?17:18,X,Y,HZ,at(r[0],r[1]-.655+(f.browY||0)*.010*hs-Math.abs(f.brow||0)*.004*hs,r[2]),r);}
 {const o=clamp(f.eye??1,0,1.25),a=lerp(.35,1.42,1-o)-.93,ca=Math.cos(a),sa=Math.sin(a),Y=V.add(V.mul(HY,ca),V.mul(HZ,-sa*-1)),Z=V.add(V.mul(HZ,ca),V.mul(HY,-sa)),r=[0,.655+.184*hs,.0650*hs];bSet(M,19,HX,Y,Z,at(0,r[1]-.655,r[2]),r);}
 {const r=[0,.755,.09];bSet(M,20,HX,HY,HZ,at(0,r[1]-.655-(f.open||0)*.020*hs,r[2]-(f.open||0)*.004),r);bSet(M,21,V.mul(HX,1+(f.wide||0)*.22),HY,HZ,at(0,r[1]-.655+(f.smile||0)*.0105*hs-(f.open||0)*.006*hs,r[2]-.002*Math.abs(f.smile||0)),r);}
 {const r=[0,.655+.184*hs,.08*hs];bSet(M,22,HX,HY,HZ,at((f.lx||0)*.0065*hs,r[1]-.655+(f.ly||0)*.005*hs,r[2]-Math.abs(f.lx||0)*.001),r);}
 bSet(M,23,HX,HY,HZ,hp,[0,.655,0]);return M;}
const FACE0={brow:0,browY:0,eye:1,open:0,smile:.15,lx:0,ly:0,wide:0};
/* ---------- fiches des personnages ---------- */
const PC=(h,s)=>{const c=hx0(h);return[c[0],c[1],c[2],s||0];};
const shade=(c,k)=>[c[0]*k,c[1]*k,c[2]*k,c[3]||0];
/* out : tenue 0 maillot 1 lycra + short 2 shorty 3 combi intégrale 4 short de surf 5 blouson */
function chPal(d){const P=new Float32Array(LPN*4),set=(i,c)=>{P[i*4]=c[0];P[i*4+1]=c[1];P[i*4+2]=c[2];P[i*4+3]=c[3]||0;},sk=PC(d.skin||'#e0a070'),c1=PC(d.c1||'#ff2a8a',.12),c2=PC(d.c2||'#18e0ff',.12),c3=PC(d.c3||d.c2||'#18e0ff',.12),dk=PC('#171127',.16),hr=PC(d.hair||'#e8c56a',.22),o=d.out??1;
 const top=o===0||o===4?(d.fem?[sk,c1,sk,sk]:[sk,sk,sk,sk]):o===1?[c1,c2,c2,sk]:o===2?[dk,c1,c2,sk]:o===3?[dk,c1,c2,dk]:[c1,c2,c1,c1];
 const bot=o===0?[c1,c2,sk,sk,sk,sk]:o===1?[dk,c1,dk,sk,sk,sk]:o===2?[dk,c1,dk,sk,sk,sk]:o===3?[dk,c1,dk,dk,dk,PC('#0e0a18',.2)]:o===4?[c1,c2,c1,c1,sk,sk]:[c3,c3,c3,c3,c3,PC('#f4f0ff',.1)];
 set(0,sk);set(1,top[0]);set(2,top[1]);set(3,top[2]);set(4,top[3]);set(5,bot[0]);set(6,bot[1]);set(7,bot[2]);set(8,bot[3]);set(9,bot[4]);set(10,d.shoe?PC(d.shoe,.15):bot[5]);set(11,hr);set(12,shade(hr,.66));set(13,[.03,.02,.05,.3]);set(14,d.lens?PC(d.lens,.95):PC(d.iris||'#3a7a9a',.7));set(15,[.97,.96,.98,.25]);set(16,d.lip?PC(d.lip,.3):[sk[0]*.80,sk[1]*.56,sk[2]*.56,.15]);set(17,PC(d.band||'#ff2a8a',.05));set(18,PC(d.harn||'#1d1730',.2));set(19,PC(d.harn2||d.c2||'#18e0ff',.15));return P;}
const ROLES={
 danny:{fem:0,skin:'#c98d5e',hair:'#5a3219',hs:'danny',out:4,c1:'#ff7b2e',c2:'#ffe08a',iris:'#5a3a1a',brow:1},
 roxy:{fem:1,skin:'#d99a6a',hair:'#ff5a2a',hs:'roxy',out:1,c1:'#18c8e8',c2:'#ffd23a',band:'#ffd23a',iris:'#2a9a6a',lip:'#e0405a'},
 vex:{fem:0,skin:'#e6bd98',hair:'#1a1420',hs:'vex',out:3,c1:'#c0162e',c2:'#2a2236',lens:'#30203a',shades:1,mous:1},
 viper:{fem:1,skin:'#f0cba8',hair:'#14101c',hs:'viper',out:3,c1:'#8a2be2',c2:'#39e08a',iris:'#2fd07a',lip:'#a0123a'}};
function chDraw(M,d,o){o=o||{};const m=o.low?chMesh2():chMesh(),g=d.fem?'f':'m',P=d._p||(d._p=chPal(d)),L=['b'+g,'h'+g,(o.openL?'open':'fist')+g+'L',(o.openR?'open':'fist')+g+'R'];const h=d.hs==null?'h0':d.hs;{const q=typeof h==='number'?'h'+h+g:h;if(d.cap){L.push(q+'L');if(h===2||h===3)L.push();}else L.push(q,q+'L');}if(d.shades&&!o.noShades)L.push('shades'+g);if(d.bandOn)L.push('band'+g);if(d.cap)L.push('cap'+g);if(d.mous)L.push('mous');if(o.harn??d.harnOn)L.push('harn'+g);if(d.plast)L.push('plast');litDraw(m,M,P,o.a,o.em,L);}
/* pose debout, vivante : t = temps, k = réglages (gestes, humeur) */
function poseStand(pos,yaw,t,k){k=k||{};const F=[Math.sin(yaw),0,Math.cos(yaw)],L=[Math.cos(yaw),0,-Math.sin(yaw)],U=[0,1,0],at=(x,y,z)=>V.add(pos,V.add(V.mul(L,x),V.add(V.mul(U,y),V.mul(F,z)))),br=Math.sin(t*1.7+(k.ph||0))*.008,sw=Math.sin(t*.7+(k.ph||0)),hipx=(k.lean??.035)*1+sw*.012,fem=k.fem,ch=k.gL==='cheer'||k.gR==='cheer',pq=(t*1.45)%1,pu=pq<.30?1-Math.pow(1-pq/.30,3):1-(q=>q*q*(3-2*q))((pq-.30)/.70),cr=(k.crouch||0)+(ch?.045*(1-pu):0);
 const hip=at(hipx,.992+br*.4-cr,-.01),neck=at(hipx*.25-sw*.006,1.612+br-cr*1.05,(k.bow||0)*.35-.005-(ch?.03*pu:0)),up=V.norm(V.sub(neck,hip)),J={hip,neck,up,fwd:F,pel:V.norm(V.add(U,V.mul(L,-hipx*.9))),pf:F,headU:V.norm(V.add(U,V.add(V.mul(L,(k.tilt||0)*.3+sw*.02),V.mul(F,(k.nod||0)*.25)))),headF:k.look?V.norm(V.sub(k.look,neck)):V.norm(V.add(F,V.mul(L,(k.turn||0)))),face:k.face||FACE0,hairV:k.hairV||[L[0]*sw*.05,0,L[2]*sw*.05]};
 J.footL={p:at(.115,0,.03),f:V.norm(V.add(F,V.mul(L,.28)))};J.footR={p:at(-.120,0,-.02),f:V.norm(V.add(F,V.mul(L,-.30)))};
 const sh=fem?.175:.21,hand=(s,g)=>{const q=Math.sin(t*2.3+s),w=Math.sin(t*6);switch(g){case'hip':return{p:at(s*.245,1.03+br,.02),el:V.add(V.mul(L,s),V.mul(F,-.35)),f:F,y:V.norm(V.add(V.mul(L,s*.7),V.mul(F,-.5)))};case'wave':{const v=Math.sin(t*8.5);return{p:at(s*(.39+.085*v),1.83-.02*v*v,.15),el:V.add(V.mul(L,s),V.mul(U,-.6)),f:F,y:V.norm(V.add([0,-1,0],V.mul(L,-s*.42*v))),z:V.mul(L,-s),open:1};}case'point':return{p:at(s*.15,1.34+br+.02*q,.50),el:V.add(V.mul(L,s*.9),V.mul(U,-.8)),f:U};case'talk':return{p:at(s*(.25+.03*q),1.24+.07*Math.sin(t*3.1+s*1.3),.34+.04*q),el:V.add(V.mul(L,s*.8),V.mul(U,-1)),f:U,open:1};case'cross':return{p:at(-s*.10,1.27+br+(s>0?.03:-.02),.20),el:V.add(V.mul(L,s),V.mul(U,-.55)),f:U};case'cheer':return{p:at(s*(.34-.07*pu),1.79+.27*pu,.13-.08*pu),el:V.add(V.mul(L,s),V.mul(F,-.25)),f:F,y:[0,-1,0]};case'head':return{p:at(s*.13,1.76,-.02),el:V.add(V.mul(L,s),V.mul(F,.3)),f:F,open:1};case'chin':return{p:at(s*.05,1.60+br,.17),el:V.add(V.mul(L,s*.7),V.mul(U,-1)),f:F};default:return{p:at(s*(sh+.075),.99+br,.045+.012*q),el:V.add(V.mul(L,s*.5),V.mul(F,-1)),f:F};}};
 J.handL=hand(1,k.gL);J.handR=hand(-1,k.gR);return J;}
