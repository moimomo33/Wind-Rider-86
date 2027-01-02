/* ================= PLANCHE, GRÉEMENT, VOILE : vrais volumes, toile qui laisse passer la lumière ================= */
const vivid=h=>{const[a,b,c]=rgb2hsl(...hx0(h));return hsl2rgb(a,Math.min(1,b*.94),c>.72?.72+(c-.72)*.9:c);};
const WHT=(()=>{const p=new Float32Array(LP0);const set=(i,c,g)=>{p[i*4]=c[0];p[i*4+1]=c[1];p[i*4+2]=c[2];p[i*4+3]=g;};set(0,[1,1,1],0);set(1,[1,1,1],.55);set(2,[1,1,1],-.85);set(3,[.86,.95,1],.9);set(4,[.07,.05,.11],.35);set(5,[.10,.08,.14],.05);return p;})();
/* ---------- planche ---------- */
const BST=[[-1.172,.060,.052,.030,.026],[-1.165,.150,.054,.046,.040],[-1.135,.196,.055,.054,.050],[-1.05,.232,.055,.056,.054],[-.92,.262,.055,.057,.055],[-.76,.286,.055,.058,.055],[-.58,.302,.055,.060,.055],[-.38,.311,.055,.061,.055],[-.16,.314,.055,.062,.055],[.06,.311,.055,.062,.055],[.28,.302,.055,.061,.055],[.46,.287,.056,.060,.054],[.62,.266,.059,.058,.052],[.76,.239,.065,.055,.050],[.88,.206,.073,.052,.047],[.98,.170,.083,.048,.043],[1.06,.134,.094,.043,.038],[1.13,.096,.106,.036,.032],[1.185,.058,.118,.027,.024],[1.222,.026,.128,.016,.014],[1.236,.002,.132,.002,.002]];
function boardAt(z){for(let i=0;i<BST.length-1;i++)if(z<=BST[i+1][0]){const t=clamp((z-BST[i][0])/(BST[i+1][0]-BST[i][0]),0,1);return BST[i].map((a,k)=>lerp(a,BST[i+1][k],t));}return BST[BST.length-1];}
function buildBoard2(des){const D=BOARD_DES[des]||BOARD_DES[0],ai=des==='ai',B=new MB(),A=(r,s)=>[r,r,r,s],dk=ai?[A(1,7),A(1,8),A(1,7),A(1,7),A(.62,7),A(1,8)]:D.deck.map(vivid),sd=ai?A(1,8):vivid(D.side),bt=ai?A(1,10):vivid(D.bot),fn=ai?A(1,8):vivid(D.fin),W0=ai?A(1,9):[1,1,1],N=ai?14:24,R=[];
 const Z=[];for(let z=-1.172;z<1.236;z+=.052)Z.push(z);for(const s of BST)Z.push(s[0]);Z.sort((a,b)=>a-b);const ZZ=Z.filter((z,i)=>!i||z-Z[i-1]>(ai?.05:.006)||i===Z.length-1);
 for(const z of ZZ){const[,w,y,u,d]=boardAt(z);R.push({c:[0,y,z],rx:w,rf:u,rb:d});}
 const col=(i,j,t,m)=>{const f=Math.sin(t),z=m[2],x=m[0];if(f<-.18)return bt;if(f<.20)return sd;/* pont : bandes en biais, liseré clair */const w=boardAt(z)[1]||.01,u=Math.abs(x)/w;const q=(z+1.15+.20*Math.abs(x)*(z>.3?-1:1))/2.35*6,k=clamp(Math.floor(q),0,5);if(u>.90)return W0;if(k>=2&&q-k<.10)return W0;return dk[k];};
 B.loft(R,N,{s:1,U:[1,0,0],W:[0,1,0],e:2.9,col});
 /* tapis antidérapant rainuré */if(!ai)for(const s of[-1,1])for(let k=0;k<4;k++){const x=s*(.045+k*.052);const z0=-1.02+.02*k,z1=-.20-.03*k,y=(z,xx)=>{const q=boardAt(z);return q[2]+q[3]*Math.pow(1-Math.pow(Math.min(1,Math.abs(xx)/q[1]),2.9),1/2.9)+.004;};B.loft([0,.15,.3,.45,.6,.75,.9,1].map(t=>{const z=lerp(z0,z1,t);return{c:[x,y(z,x),z],rx:.020,rf:.0055,rb:.004};}),6,{s:5,U:[1,0,0],W:[0,1,0],e:3});}
 /* footstraps rembourrés */const st=(x,z,a)=>{const R2=[];for(let i=0;i<=10;i++){const t=i/10*Math.PI,c=Math.cos(t),s=Math.sin(t),X=[Math.cos(a),0,Math.sin(a)];R2.push({c:[x+X[0]*c*.095,.113+Math.pow(s,.75)*.088,z+X[2]*c*.095],rx:.034*(.72+.28*s),rf:.009+.004*s,U:[-Math.sin(a),0,Math.cos(a)],W:V.norm([X[0]*c*1.0,s+.25,X[2]*c*1.0])});}B.loft(R2,8,{s:5,col:(i)=>i===0||i===9?[.5,.5,.5]:i===4||i===5?[9,2.2,5.6]:[1,1,1]});};st(-.125,-.30,.42);st(.125,-.30,-.42);st(0,-.86,0);
 /* aileron en lame */B.loft([[0,.0,.20],[.10,-.02,.175],[.20,-.06,.13],[.29,-.12,.085],[.35,-.18,.045],[.375,-.215,.008]].map(([h,sw,ch])=>({c:[0,.006-h,-.93+sw],rx:.0085*(1-h*1.6),rf:ch*.5,rb:ch*.5})),10,{s:1,col:()=>fn,e:1.6});
 /* rail de pied de mât */B.loft([[.20,.020],[.215,.026],[.47,.026],[.485,.020]].map(([z,w])=>({c:[0,boardAt(z)[2]+boardAt(z)[3]-.001,z],rx:w,rf:.006,rb:.004})),6,{s:4,U:[1,0,0],W:[0,1,0]});
 return B.build();}
/* couleur par facette dans les tubes sculptés */
{const _l=MB.prototype.loft;MB.prototype.loft=function(R,N,o){if(!o||!o.col)return _l.apply(this,arguments);const a=this.count,P=_l.apply(this,arguments),d=this.d,M=R.length;/* chaque face = 6 sommets, dans l'ordre i puis j */let q=a*13;for(let i=0;i<M-1;i++)for(let j=0;j<N;j++){const k=(j+1)%N,p=P[i][j],r=P[i][k],s=P[i+1][k],u=P[i+1][j],n=V.cross(V.sub(s,p),V.sub(u,r));if(V.len(n)<1e-9)continue;const m=V.mul(V.add(V.add(p,r),V.add(s,u)),.25),c=o.col(i,j,(j+.5+(o.ph||0))/N*6.28318530718,m);for(let v=0;v<6;v++){d[q+6]*=c[0];d[q+7]*=c[1];d[q+8]*=c[2];if(c.length>3)d[q+12]=c[3];q+=13;}}return P;};}
let BD2=null,BD2k=-1;const BD2C={};
function board2(des){const k=des||0;return BD2C[k]||(BD2C[k]=buildBoard2(k));}
{const _b=buildBoard;buildBoard=function(e){_b(e);BD2k=e||0;BD2=board2(BD2k);};
 const _d=draw;draw=function(m,M,t,a,em,w,i,r){if(m===BOARD&&LIT_ON){if(!BD2)BD2=board2(SAVE.gear.bdes||0);litDraw(BD2,litMat(M),WHT,a??1,em||0);return;}return _d(m,M,t,a,em,w,i,r);};}
var LIT_ON=true;
/* ---------- mât + wishbone : rigides, repère X = normale, Y = mât, Z = vers le point d'écoute ---------- */
let RG2=null;const RB2=new Float32Array(LB0);function rig2(){if(RG2)return RG2;const B=new MB(),b1=[1,1,0];
 /* mât carbone à bagues */B.loft(Array.from({length:17},(_,i)=>{const t=i/16,y=.02+4.13*t;return{c:[0,y,-.010*Math.sin(t*3.1)],rx:lerp(.030,.0125,t),rf:lerp(.030,.0125,t)};}),8,{s:4,col:i=>i%5===2?[8,2.6,6]:[1.6,1.5,1.9]});
 B.ball([0,4.16,0],.016,.020,.016,8,5,4);
 /* pied de mât articulé */B.loft([[-.005,.055],[.012,.052],[.018,.026],[.075,.022],[.085,.036],[.135,.036],[.145,.028]].map(([y,r])=>({c:[0,y,0],rx:r,rf:r})),10,{s:4});
 /* bras du wishbone, grip rainuré */for(const s of[1,-1]){const R=[];for(let i=0;i<=22;i++){const t=i/22,x=s*.205*Math.pow(Math.sin(Math.PI*clamp(t,.006,.994)),.82),y=1.325-.05*t,z=1.76*t;R.push({c:[x,y,z],rx:.0165,rf:.0165,U:[1,0,0],W:[0,1,0],b:b1});}B.loft(R,8,{s:5,col:i=>i<2||i>19?[9,8.4,10.6]:i%2?[1.9,1.5,2.6]:[2.6,2,3.6]});
  /* bouts de harnais */for(const z of[.66]){const R3=[];for(let i=0;i<=12;i++){const t=i/12,x=s*.205*Math.pow(Math.sin(Math.PI*clamp(((z+t*.24-.03)/1.755),0,1)),.82);R3.push({c:[x+s*.02*Math.sin(t*3.14),1.325-.05*z/1.755-.30*Math.sin(Math.PI*t),z+t*.24],rx:.0052,rf:.0052,b:b1});}B.loft(R3,5,{s:5,col:()=>[9,7.5,2],U:[1,0,0],W:[.2,.6,.8]});}}
 B.ball([0,1.325,.015],.050,.045,.060,10,6,4,b1);B.ball([0,1.275,1.79],.034,.026,.040,8,5,4,b1);
 /* tire-veille */B.loft(Array.from({length:12},(_,i)=>{const t=i/11;return{c:[.012*Math.sin(t*9),lerp(1.27,.16,t),-.055-.05*Math.sin(t*3.14)],rx:.011,rf:.011};}),6,{s:5,col:i=>i%2?[9,2.3,5.6]:[9,8.6,9.6]});
 return RG2=B.build();}
/* ---------- voile ---------- */
const SVQ=[[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]];
const SVI=18,SVJ=9,SVN=SVI*SVJ*6;
/* contour lissé de la voile : hauteur au guindant, hauteur et recul à la chute */
function sailEdge(u){const M=SAIL_ST,c=M.length-1,p=clamp(u,0,1)*c,i=Math.min(c-1,Math.floor(p)),t=p-i,g=k=>M[clamp(k,0,c)],cr=(a,b,d,e)=>.5*((2*b)+(-a+d)*t+(2*a-5*b+4*d-e)*t*t+(-a+3*b-3*d+e)*t*t*t);return[0,1,2].map(k=>cr(g(i-1)[k],g(i)[k],g(i+1)[k],g(i+2)[k]));}
const SEDGE=Array.from({length:SVI+1},(_,i)=>sailEdge(i/SVI));
/* profil : creux vers l'avant */
const SPROF=Array.from({length:SVJ+1},(_,j)=>{const L=j/SVJ;return 5.6*Math.pow(L,.92)*Math.pow(1-L,1.75);});
function sailVAO(){const o=gl.createVertexArray(),p=gl.createBuffer(),c=gl.createBuffer();gl.bindVertexArray(o);const at=(b,n,k,st,of)=>{gl.bindBuffer(gl.ARRAY_BUFFER,b);const l=gl.getAttribLocation(LIT.p,n);if(l>=0){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,k,gl.FLOAT,false,st,of);}};
 const T=SVN+SVB;gl.bindBuffer(gl.ARRAY_BUFFER,p);gl.bufferData(gl.ARRAY_BUFFER,T*24,gl.DYNAMIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,c);gl.bufferData(gl.ARRAY_BUFFER,T*28,gl.DYNAMIC_DRAW);at(p,'aPos',3,24,0);at(p,'aNor',3,24,12);at(c,'aCol',3,28,0);at(c,'aBW',4,28,12);gl.bindVertexArray(null);return{vao:o,pb:p,cb:c,pos:new Float32Array(T*6),col:new Float32Array(T*7),opq:0,n:T,ord:null,key:''};}
const SBAT=[3,6,9,12,15],SVB=SBAT.length*SVJ*6*2+SVI*6*2*2+24;/* lattes, fourreau de mât et la petite croix rouge de Roxy */
/* couleurs d'une voile : cases opaques d'abord, film transparent ensuite */
function sailPaint(m,des,num){const T=SAIL_DES[des]||SAIL_DES[0],key=des+'';if(m.key===key)return;m.key=key;const L=[];for(let i=0;i<SVI;i++)for(let j=0;j<SVJ;j++){const[h,tr]=T.f((i+.5)/SVI,(j+.5)/SVJ);L.push({i,j,c:vivid(h),tr:!!tr});}L.sort((a,b)=>a.tr-b.tr);m.ord=L;m.opq=L.filter(x=>!x.tr).length*6;let q=0;const C=m.col,put=(c,s)=>{for(let v=0;v<6;v++){C[q++]=c[0];C[q++]=c[1];C[q++]=c[2];C[q++]=0;C[q++]=0;C[q++]=0;C[q++]=s;}};
 for(const x of L)put(x.tr?[1,1,1]:x.c,x.tr?3:2);m.bat=q/7;const lc=vivid(T.f(.06,.02)[0]);for(let b=0;b<SBAT.length;b++)for(let j=0;j<SVJ;j++)for(let s=0;s<2;s++)put(j>SVJ-2?[9,2.3,5.6]:[1,1,1],4);for(let i=0;i<SVI;i++)for(let s=0;s<4;s++)put(i<4?[.9,.85,1]:V.mul(lc,.92),i<4?4:2);for(let k=0;k<4;k++)put([11.5,1.3,1.9],4);
 gl.bindBuffer(gl.ARRAY_BUFFER,m.cb);gl.bufferSubData(gl.ARRAY_BUFFER,0,C);}
/* forme : pt(mât, bôme, normale) ; k = {f:creux signé, lu:battement, t:temps, tw:vrillage} */
const _SP=Array.from({length:SVI+1},()=>Array.from({length:SVJ+1},()=>[0,0,0])),_SN=Array.from({length:SVI+1},()=>Array.from({length:SVJ+1},()=>[0,0,0]));
function sailGrid(pt,k){const t=k.t,P=_SP,N=_SN;for(let i=0;i<=SVI;i++){const[g,y,v]=SEDGE[i],u=i/SVI,ch=Math.hypot(y-g,v),top=i===SVI?.25:1,cam=(k.f*(.055+.105*k.p)*ch*(1-.35*u)+k.lu*.13*ch*Math.sin(t*22+u*6.2))*top,tw=k.f*(.05+.17*k.p)*u*u*v;for(let j=0;j<=SVJ;j++){const L=j/SVJ,w=cam*SPROF[j]+tw*L*L+k.lu*.10*L*L*Math.sin(t*25-L*5+u*4)+k.p*.010*L*L*L*Math.sin(t*31+u*15),q=pt(lerp(g,y,L),v*L,w);P[i][j]=q;}}
 for(let i=0;i<=SVI;i++)for(let j=0;j<=SVJ;j++){const a=P[Math.min(SVI,i+1)][j],b=P[Math.max(0,i-1)][j],c=P[i][Math.min(SVJ,j+1)],d=P[i][Math.max(0,j-1)];N[i][j]=V.norm(V.cross(V.sub(c,d),V.sub(a,b)));}}
function sailShape(m,pt,k){sailGrid(pt,k);const P=_SP,N=_SN;const D=m.pos;let q=0;const put=(p,n)=>{D[q++]=p[0];D[q++]=p[1];D[q++]=p[2];D[q++]=n[0];D[q++]=n[1];D[q++]=n[2];};
 for(const x of m.ord){const i=x.i,j=x.j;for(const[a,b]of SVQ)put(P[i+a][j+b],N[i+a][j+b]);}
 for(const i of SBAT)for(let j=0;j<SVJ;j++)for(const s of[1,-1]){const a=P[i][j],b=P[i][j+1],na=N[i][j],nb=N[i][j+1],h=.016,up=V.norm(V.sub(P[i+1][j],P[i][j]));const p=(o,n,z)=>V.madd(V.madd(o,n,s*.0065),up,z*h);const A=p(a,na,-1),B2=p(b,nb,-1),C=p(b,nb,1),E=p(a,na,1),n1=V.mul(na,s),n2=V.mul(nb,s);put(A,n1);put(B2,n2);put(C,n2);put(A,n1);put(C,n2);put(E,n1);}
 /* fourreau : la toile enveloppe le mât */for(let i=0;i<SVI;i++)for(const s of[1,-1])for(const r of[0,1]){const f=(k2,w)=>{const g=SEDGE[k2][0],o=P[k2][0],nn=N[k2][0],bk=V.norm(V.sub(P[k2][1],P[k2][0]));const th=.040*(1-.45*k2/SVI);return w===0?[V.madd(o,bk,-th*1.05),V.mul(bk,-1)]:w===1?[V.add(V.madd(o,nn,s*th*.92),V.mul(bk,-th*.1)),V.mul(nn,s)]:[V.add(V.madd(o,nn,s*.006),V.mul(bk,th*2.4)),V.mul(nn,s)];};const A=f(i,r),B2=f(i,r+1),C=f(i+1,r+1),E=f(i+1,r);for(const x of[A,B2,C,A,C,E])put(x[0],x[1]);}
 {/* croix cousue au point d'amure */const c=V.lerp(P[1][1],P[2][2],.4),n=N[2][1],a=V.norm(V.sub(P[2][1],P[1][1])),b=V.norm(V.cross(n,a));for(const s of[1,-1])for(const[u,v]of[[a,b],[b,a]]){const o=V.madd(c,n,s*.011),q=(x,y)=>V.madd(V.madd(o,u,x),v,y),nn=V.mul(n,s),A=q(-.060,-.013),B2=q(.060,-.013),C=q(.060,.013),E=q(-.060,.013);for(const z of[A,B2,C,A,C,E])put(z,nn);}}
 gl.bindBuffer(gl.ARRAY_BUFFER,m.pb);gl.bufferSubData(gl.ARRAY_BUFFER,0,D);}
function sailDraw(m,M,pal,a,em,film){litUse();gl.uniformMatrix4fv(LUU.uB,false,M);gl.uniform4fv(LUU.uPal,pal);gl.uniform1f(LUU.uEm,em||0);gl.bindVertexArray(m.vao);if(film){if(m.opq<SVN){gl.uniform1f(LUU.uAlpha,.30*(a??1));gl.drawArrays(gl.TRIANGLES,m.opq,SVN-m.opq);}}else{gl.uniform1f(LUU.uAlpha,a??1);if(m.opq)gl.drawArrays(gl.TRIANGLES,0,m.opq);gl.drawArrays(gl.TRIANGLES,SVN,m.n-SVN);}gl.useProgram(PR);}
/* la voile du joueur */
let SV0=null;const FILMQ=[];
function rigMat(t){RB2.set(basisM(t.n,V.mul(t.m,t.sc),V.mul(t.b,t.sc),t.foot),0);RB2.set(basisM(t.n,t.m,V.mul(t.b,t.sc),t.foot),16);return RB2;}
drawRig=function(e,t){if(!SV0)SV0=sailVAO();sailPaint(SV0,SAVE.gear.sdes||0);const n=S.rig,lu=n.st==='up'||n.st==='trans'?clamp(1-S.sa*5,0,1):n.st==='down'?0:.5;S.flut=lu;const p=clamp(V.len(S.force)/350,0,1),sc=t.sc;
 sailShape(SV0,(a,b,w)=>V.add(V.add(t.foot,V.mul(t.m,a*sc)),V.add(V.mul(t.b,b*sc),V.mul(t.n,w))),{f:S.fsgn||1,p,lu,t:S.time});
 sailDraw(SV0,LB0,WHT,1,0);litDraw(rig2(),rigMat(t),WHT,1,0);FILMQ.push([SV0,LB0,WHT,1]);
 /* grille réduite pour les autocollants et le numéro */const l=[];for(let i=0;i<=SNI;i++){const r=[];for(let j=0;j<=SNJ;j++){const u=i/SNI*SVI,v=j/SNJ*SVJ,a=Math.min(SVI-1,Math.floor(u)),b=Math.min(SVJ-1,Math.floor(v)),f=u-a,g=v-b;r.push(V.lerp(V.lerp(_SP[a][b],_SP[a][b+1],g),V.lerp(_SP[a+1][b],_SP[a+1][b+1],g),f));}l.push(r);}drawStickers(l);};
/* films transparents : dessinés avec les effets, une fois l'eau posée */
function filmDraw(){shadowFlush();for(const[m,M,p,a,f]of FILMQ)if(m===AIR2)litDraw(m,litMat(M),p,.30*a,0,f);else sailDraw(m,M,p,a,0,1);FILMQ.length=0;}
/* ombre portée sur l'eau : on lit tout de suite la hauteur du saut et le point de chute */
let SHM=null;const SHQ=[],SHP=(()=>{const p=new Float32Array(LP0);p[3]=2;return p;})();
function shMesh(){if(SHM)return SHM;const B=new MB(),K=[[0,1],[.45,.86],[.75,.42],[1,0]],N=20;for(let r=0;r<3;r++)for(let i=0;i<N;i++){const a=i/N*6.28318,b=(i+1)/N*6.28318,p=(q,t)=>[Math.cos(t)*K[q][0],0,Math.sin(t)*K[q][0]],c=q=>[K[q][1],0,0],n=[0,1,0],z=[0,0,0];for(const[q,t]of[[r,a],[r+1,a],[r+1,b],[r,a],[r+1,b],[r,b]])B.v(p(q,t),n,c(q),z,0);}return SHM=B.build();}
function shadowAdd(x,y,z,yaw,k){if(LVL.only==='sky')return;const w=waveH(x,z,S.time),h=Math.max(0,y-w);SHQ.push([x,w,z,yaw,h,k||1]);}
function shadowFlush(){for(const[x,w,z,yaw,h,k]of SHQ){const e=.9,dx=(waveH(x+e,z,S.time)-waveH(x-e,z,S.time))/(2*e),dz=(waveH(x,z+e,S.time)-waveH(x,z-e,S.time))/(2*e),F=[Math.sin(yaw),0,Math.cos(yaw)],L=[Math.cos(yaw),0,-Math.sin(yaw)];F[1]=F[0]*dx+F[2]*dz;L[1]=L[0]*dx+L[2]*dz;const q=1+h*.05;litDraw(shMesh(),litMat(basisM(V.mul(L,.62*q*k),UP,V.mul(F,1.62*q*k),[x,w+.07,z])),SHP,clamp(.62-h*.022,.26,.62),0);}SHQ.length=0;}
/* ---------- gréement des adversaires : un seul maillage, couleurs par palette ---------- */
let AIR2=null,AIB2=null;const AIN=V.norm(V.cross(AIGEO.m,AIGEO.b)),AIB3=V.norm(V.madd(AIGEO.b,AIGEO.m,-V.dot(AIGEO.b,AIGEO.m)));
/* quatre coupes de voile, panneaux calés sur les lattes : 1 principale, 2 blanc, 6 contraste, 3 fenêtre */
const AIDES=[(i,j)=>i>=3&&i<9&&j>=2&&j<8?3:i<3?6:i===9?2:i===10||i===11?6:i>=16?2:1,(i,j)=>i>=3&&i<6&&j>=2&&j<8?3:i===6||i===7?2:i>=15?6:j<1&&i>7?6:i<3?1:1,(i,j)=>i>=2&&i<8&&j>=1&&j<8?3:i>=9&&i<15&&j>=3&&((i>>1)+(j>>1))%2?6:i===8||i===15?2:1,(i,j)=>{const q=i-4-j*.9;return i>=3&&i<8&&j>=3&&j<8?3:q>3&&q<6?6:q>=6&&q<7?2:1;}];
function aiRig2(){if(AIR2)return AIR2;const B=new MB(),pt=(a,b,n)=>V.add(V.add(V.add(AIGEO.foot,V.mul(AIGEO.m,a)),V.mul(AIB3,b)),V.mul(AIN,n)),P0=[],N0=[];sailGrid(pt,{f:1,p:.75,lu:0,t:0});for(let i=0;i<=SVI;i++){P0.push(_SP[i].map(p=>p.slice()));N0.push(_SN[i].map(p=>p.slice()));}
 const cell=(i,j,s)=>{for(const[a,b]of SVQ)B.v(P0[i+a][j+b],N0[i+a][j+b],[1,1,1],[0,0,0],s);};
 AIDES.forEach((f,k)=>{B.part('sail'+k,()=>{for(let i=0;i<SVI;i++)for(let j=0;j<SVJ;j++){const s=f(i,j);s!==3&&cell(i,j,s);}});B.part('film'+k,()=>{for(let i=0;i<SVI;i++)for(let j=0;j<SVJ;j++)f(i,j)===3&&cell(i,j,3);});});
 B.part('hard',()=>{
  for(const i of[3,6,9,12,15])for(const s of[1,-1]){const R=[];for(let j=0;j<=SVJ;j++)R.push(V.madd(P0[i][j],N0[i][j],s*.008));for(let j=0;j<SVJ;j++){const u=V.norm(V.sub(P0[i+1][j],P0[i][j])),a=V.madd(R[j],u,-.018),b=V.madd(R[j+1],u,-.018),c=V.madd(R[j+1],u,.018),d=V.madd(R[j],u,.018);B.quad(a,b,c,d,4,[0,0,0],[1,1,1],V.mul(N0[i][j],s));}}
  B.loft(Array.from({length:10},(_,i)=>({c:pt(4.14*i/9,0,0),rx:lerp(.04,.02,i/9),rf:lerp(.04,.02,i/9)})),6,{s:4,U:AIN,W:AIB3});
  for(const s of[1,-1])B.loft(Array.from({length:11},(_,i)=>{const t=i/10;return{c:pt(1.325-.05*t,1.76*t,s*.205*Math.pow(Math.sin(Math.PI*clamp(t,.01,.99)),.82)),rx:.021,rf:.021};}),6,{s:5,U:AIN,W:AIGEO.m});});
 return AIR2=B.build();}
const aiBoard2=()=>AIB2||(AIB2=buildBoard2('ai'));
function rigPal(c,acc){const p=new Float32Array(WHT),set=(i,q,g)=>{p[i*4]=q[0];p[i*4+1]=q[1];p[i*4+2]=q[2];p[i*4+3]=g;},a=acc||[.10,.07,.20];set(1,c,-.85);set(2,[1,1,1],-.85);set(6,a,-.6);set(7,c,.5);set(8,a,.4);set(9,[1,1,1],.5);set(10,[.16,.12,.26],.4);set(5,[.22,.18,.30],.05);return p;}
{const _c=buildSailCols;buildSailCols=function(e){_c(e);SAIL_OPQ=SAIL_ORD.length;if(SV0)SV0.key='';};buildSailCols(SAVE.gear.sdes);}
