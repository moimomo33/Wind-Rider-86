/* ================= LES RIVIÈRES DU CIEL : eau vive, cascades sur les bords, mer de nuages dessous ================= */
const RV={p:null,cl:null,C:new Map(),plane:null};
const RV_VS=`#version 300 es
precision highp float;
in vec3 aPos;in vec4 aUV;uniform mat4 uVP;out vec3 vW;out vec4 vU;void main(){vW=aPos;vU=aUV;gl_Position=uVP*vec4(aPos,1.);}`;
const RV_FS=`#version 300 es
precision highp float;
in vec3 vW;in vec4 vU;uniform sampler2D uNz,uWk;uniform vec3 uCam,uLight,uSun,uFog,uC0,uC1,uSss,uZ,uMd,uPk,uHz,uSunC;uniform vec2 uFogR;uniform vec3 uWkR;uniform float uT,uNt;out vec4 o;
${SKYF}
void main(){vec3 V=vW-uCam;float d=length(V);V/=d;vec2 p=vW.xz;float fg=smoothstep(uFogR.x,uFogR.y,d);
 if(vU.w>.5){/* cascade */float l=texture(uNz,vec2(vU.x*.085,vU.y*.030-uT*.42)).b*.6+texture(uNz,vec2(vU.x*.210+.3,vU.y*.060-uT*.78)).b*.5;float f=vU.z;vec3 c=mix(uC1,vec3(1.),smoothstep(.35,.85,l+.25*(1.-f)))*(.82+.25*uSunC);c=mix(c,uSss,.18+uNt*.3);float a=(1.-f)*(1.-f*.4)*(.42+.58*smoothstep(.25,.8,l));c=mix(c,mix(uFog,uHz,.35),fg);o=vec4(c,a*(1.-fg*.6));return;}
 float u=vU.x,s=vU.y;vec2 q=vec2(s,u*vU.z);
 vec4 a=texture(uNz,q*vec2(.052,.085)-vec2(uT*.085,0.),-.8),b=texture(uNz,q*vec2(.017,.034)-vec2(uT*.038,-uT*.003)+.3);vec2 r=((a.xy-.5)+(b.xy-.5))*.62/(1.+d*.010);
 vec3 n=normalize(vec3(r.x,1.,r.y));float nv=max(dot(-V,n),0.),F=min(.04+.96*pow(1.-nv,4.4),.85);vec3 R=reflect(V,n);R.y=sqrt(R.y*R.y+.03);R=normalize(R);
 float dif=max(dot(n,uLight),0.);vec3 c=mix(uC0,uC1,.52+.9*(b.a-.5)+.30*u*u)*(.74+.42*dif);c+=uSss*(.10+.16*u*u);c=mix(c,skyG(R),F);float rs=max(dot(R,uSun),0.);c+=uSunC*(pow(rs,130.)*.9+pow(rs,16.)*.12);
 /* veines de courant et bords d'écume */float la=texture(uNz,q*vec2(.10,.21)-vec2(uT*.11,0.)).b,lb=texture(uNz,q*vec2(.030,.072)-vec2(uT*.055,.2)).b,lace=la*.62+lb*.5,e=abs(u);
 float fo=smoothstep(.90,1.12,lace+smoothstep(.60,1.,e)*.62)*smoothstep(.45,.8,e);fo=max(fo,smoothstep(.965,.99,e));fo=max(fo,smoothstep(.96,1.12,lace)*.55);
 vec2 wq=(p-uWkR.xy)*uWkR.z+.5;vec2 ee=min(wq,1.-wq);float ed=smoothstep(0.,.06,min(ee.x,ee.y));if(ed>0.){vec2 wk=texture(uWk,wq).rg*ed;fo=max(fo,smoothstep(1.05-wk.r*1.15,1.22-wk.r*.95,lace)*smoothstep(.02,.16,wk.r));c*=1.-wk.g*.55;}
 c=mix(c,mix(vec3(1.),uHz,.12)*(.70+.35*dif),fo*.92);c+=uSss*uNt*smoothstep(.80,1.,e)*.8;c=mix(c,mix(uFog,uHz,.35),fg);o=vec4(c,1.);}`;
const CLD_FS=`#version 300 es
precision highp float;
in vec3 vW;in vec4 vU;uniform sampler2D uNz;uniform vec3 uCam,uSun,uFog,uZ,uMd,uPk,uHz;uniform float uT,uNt;out vec4 o;
float f(vec2 p){return texture(uNz,p).a*.58+texture(uNz,p*2.63+.21).a*.28+texture(uNz,p*7.1+.6).a*.14;}
void main(){vec3 V=vW-uCam;float d=length(V);V/=d;vec2 p=vW.xz*.00165+vec2(uT*.0016,uT*.0007);float n=f(p),h=smoothstep(.34,.74,n);vec2 L=normalize(uSun.xz)*.014;float n2=f(p+L),li=clamp(.5+(n-n2)*4.6,0.,1.);
 vec3 lo=mix(uZ,uMd,.55)*mix(.95,.6,uNt),hi=mix(uHz,vec3(1.),.45*(1.-uNt)),c=mix(lo,mix(uPk,hi,li),h*.92);float s=max(dot(V,uSun),0.);c+=uHz*pow(s,8.)*.25*h;float fg=smoothstep(260.,1500.,d);c=mix(c,mix(uFog,uHz,.55),fg);o=vec4(c,1.);}`;
function rvInit(){RV.p=mkProg(RV_VS,RV_FS);RV.cl=mkProg(RV_VS,CLD_FS);}
function rvVAO(D){const o=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(o);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(D),gl.STATIC_DRAW);for(const[n,k,q]of[['aPos',3,0],['aUV',4,12]]){const l=gl.getAttribLocation(RV.p.p,n);if(l>=0){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,k,gl.FLOAT,false,28,q);}}gl.bindVertexArray(null);return{vao:o,n:D.length/7};}
function rvBuild(L){const A=[],B=[],ch=L.chan,N=ch.cl.length,v=(D,p,u)=>D.push(p[0],p[1],p[2],u[0],u[1],u[2],u[3]),quad=(D,a,b,c,d,ua,ub,uc,ud)=>{v(D,a,ua);v(D,b,ub);v(D,c,uc);v(D,a,ua);v(D,c,uc);v(D,d,ud);};
 const gap=(i,t)=>(L.gaps||[]).some(g=>g.i===i&&t>g.a&&t<g.b);let s=0,P=null;
 const fall=(a,b,na,nb,sa,sb)=>{const Y=[0,.10,.28,.52,.78,1],H=30;for(let k=0;k<5;k++){const q=(p,n,t)=>{const o=.10+1.9*Math.sqrt(t);return[p[0]+n[0]*o,.06-H*t,p[1]+n[1]*o];};quad(B,q(a,na,Y[k]),q(b,nb,Y[k]),q(b,nb,Y[k+1]),q(a,na,Y[k+1]),[sa,-H*Y[k],Y[k],1],[sb,-H*Y[k],Y[k],1],[sb,-H*Y[k+1],Y[k+1],1],[sa,-H*Y[k+1],Y[k+1],1]);}};
 const cap=(E,dir)=>{const n=[E.T[0]*dir,E.T[1]*dir],K=8;for(let k=0;k<K;k++){const a=-1+2*k/K,b=-1+2*(k+1)/K,pt=u=>[E.x+E.N[0]*u*E.hw,E.z+E.N[1]*u*E.hw];fall(pt(a),pt(b),n,n,a*E.hw,b*E.hw);}};
 for(let i=0;i<N-1;i++){const len=Math.hypot(ch.cl[i+1][0]-ch.cl[i][0],ch.cl[i+1][1]-ch.cl[i][1]),K=Math.max(4,Math.round(len/2.6));for(let k=0;k<=K;k++){if(k===0&&i>0)continue;const t=k/K,E=chanAt(L,i,Math.min(.9999,t)),g=gap(i,t);if(g){if(P&&P.ok)cap(P.E,1);P={E,ok:false,s};continue;}const ds=P?Math.hypot(E.x-P.E.x,E.z-P.E.z):0;s+=ds;if(P&&!P.ok){cap(E,-1);P={E,ok:true,s};continue;}
   if(P){const U=[-1,-.82,-.45,0,.45,.82,1],pt=(Q,u)=>[Q.x+Q.N[0]*u*Q.hw,.045,Q.z+Q.N[1]*u*Q.hw];for(let j=0;j<6;j++)quad(A,pt(P.E,U[j]),pt(P.E,U[j+1]),pt(E,U[j+1]),pt(E,U[j]),[U[j],P.s,P.E.hw,0],[U[j+1],P.s,P.E.hw,0],[U[j+1],s,E.hw,0],[U[j],s,E.hw,0]);for(const q of[-1,1]){const a=pt(P.E,q),b=pt(E,q);fall([a[0],a[2]],[b[0],b[2]],[P.E.N[0]*q,P.E.N[1]*q],[E.N[0]*q,E.N[1]*q],P.s,s);}}P={E,ok:true,s};}}
 for(const[x,z,r]of L.pads||[])for(let j=0;j<24;j++){const a=j/24*6.2832,b=(j+1)/24*6.2832,p=(t,q)=>[x+Math.cos(t)*r*q,.05,z+Math.sin(t)*r*q];quad(A,p(a,0),p(a,1),p(b,1),p(b,0),[0,a*r,r,0],[1,a*r,r,0],[1,b*r,r,0],[0,b*r,r,0]);fall([p(a,1)[0],p(a,1)[2]],[p(b,1)[0],p(b,1)[2]],[Math.cos(a),Math.sin(a)],[Math.cos(b),Math.sin(b)],a*r,b*r);}
 return{a:rvVAO(A),b:rvVAO(B)};}
function rvMesh(){let m=RV.C.get(LVL);if(!m){try{m=rvBuild(LVL);}catch(e){console.warn('rivière',e.message);m={};}RV.C.set(LVL,m);}return m;}
function rvSet(P){const u=P.u,t=look();gl.useProgram(P.p);merTex();gl.uniform1i(u.uNz,3);gl.uniform1i(u.uWk,4);gl.uniformMatrix4fv(u.uVP,false,window.LASTVP);gl.uniform3fv(u.uCam,S.cam.eye);gl.uniform3fv(u.uLight,t.LIGHT);gl.uniform3fv(u.uSun,t.SUN);gl.uniform3fv(u.uFog,t.fog);gl.uniform2f(u.uFogR,t.fogR[0],t.fogR[1]);gl.uniform3fv(u.uC0,t.watC[0]);gl.uniform3fv(u.uC1,t.watC[1]);gl.uniform3fv(u.uSss,t.sss||t.watC[1]);gl.uniform3fv(u.uZ,t.skyC[0]);gl.uniform3fv(u.uMd,t.skyC[1]);gl.uniform3fv(u.uPk,t.skyC[2]);gl.uniform3fv(u.uHz,t.skyC[3]);const k=LVL.night?.4:1;gl.uniform3f(u.uSunC,k,.92*k,.78*k);gl.uniform3f(u.uWkR,WK.cx,WK.cz,1/WK.size);gl.uniform1f(u.uT,S.time);gl.uniform1f(u.uNt,LVL.night?1:0);}
function rvDraw(){if(!RV.p||!LVL||LVL.only!=='sky'||!LVL.chan)return;const m=rvMesh();rvSet(RV.p);if(m.a){gl.bindVertexArray(m.a.vao);gl.drawArrays(gl.TRIANGLES,0,m.a.n);}
 if(!RV.plane){const D=[],R=[0,120,320,700,1500,2600],N=20,y=-62;for(let i=0;i<5;i++)for(let j=0;j<N;j++){const a=j/N*6.2832,b=(j+1)/N*6.2832,p=(r,t)=>[Math.cos(t)*r,y,140+Math.sin(t)*r,0,0,0,0];D.push(...p(R[i],a),...p(R[i+1],a),...p(R[i+1],b),...p(R[i],a),...p(R[i+1],b),...p(R[i],b));}RV.plane=rvVAO(D);}
 rvSet(RV.cl);gl.bindVertexArray(RV.plane.vao);gl.drawArrays(gl.TRIANGLES,0,RV.plane.n);gl.useProgram(PR);}
function rvFalls(){if(!RV.p||!LVL||LVL.only!=='sky'||!LVL.chan)return;const m=rvMesh();if(!m.b)return;rvSet(RV.p);gl.bindVertexArray(m.b.vao);gl.drawArrays(gl.TRIANGLES,0,m.b.n);gl.useProgram(PR);}
try{if(MER.ok)rvInit();}catch(e){RV.p=null;console.warn('ciel',e.message);}
{const _r=window.envPR;let on=false;const _s=skyDraw;skyDraw=function(T){rvDraw();return _s.apply(this,arguments);};const _f=filmDraw;filmDraw=function(){rvFalls();return _f.apply(this,arguments);};void _r;void on;}
/* couleurs des trois circuits du ciel */
{const K={sky:{sky:['#2f58c0','#76a8ee','#f7b4d2','#ffdcb8'],c:['#125a9e','#2fb4d4','#a8f8ec'],fog:'#cdb8e0',shal:'#7ae6e0'},sky2:{sky:['#4a2a7c','#a768b0','#ffb98c','#ffe9b4'],c:['#1f4f9a','#3aaed0','#ffe6b0'],fog:'#f6cdb0',shal:'#7ae6e0'},sky3:{sky:['#0b0a2c','#25166a','#7a2aa0','#ff4f9e'],c:['#0a1046','#2348b4','#ff6ad0'],fog:'#3a1f66',shal:'#5a7af0'}};for(const l of LEVELS)if(K[l.id])wlPrep(l,K[l.id]);}
