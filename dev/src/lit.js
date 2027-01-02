/* ================= RENDU « LIT » : normales lissées, lumière d'ambiance, contre-jour, toile translucide, squelette =================
   Sert aux personnages, aux planches et aux voiles. Un personnage = un seul maillage animé par 24 os (calcul sur la carte graphique). */
const LBN=24,LPN=20;
const LIT_VS=`#version 300 es
precision highp float;
in vec3 aPos;in vec3 aNor;in vec3 aCol;in vec4 aBW;
uniform mat4 uVP;uniform mat4 uB[${LBN}];uniform vec4 uPal[${LPN}];
out vec3 vN;out vec3 vW;out vec3 vC;out float vGl;
void main(){int a=int(aBW.x+.5),b=int(aBW.y+.5);mat4 M=uB[a]*(1.-aBW.z)+uB[b]*aBW.z;vec4 w=M*vec4(aPos,1.);vW=w.xyz;vN=mat3(M)*aNor;
 vec4 p=uPal[int(aBW.w+.5)];vC=p.rgb*aCol;vGl=p.a;gl_Position=uVP*w;}`;
const LIT_FS=`#version 300 es
precision highp float;
in vec3 vN;in vec3 vW;in vec3 vC;in float vGl;
uniform vec3 uCam,uLight,uSunC,uSkyA,uGndA,uFog,uRim;uniform vec2 uFogR;uniform float uAlpha,uEm;
out vec4 o;
void main(){
 if(vGl>1.5){o=vec4(.01,.02,.07,vC.r*uAlpha);return;}
 vec3 n=normalize(vN),v=normalize(uCam-vW);float f=dot(n,v);
 if(vGl<0.&&f<0.){n=-n;f=-f;}f=max(f,0.);
 float nl=dot(n,uLight);float d=clamp(nl*.68+.32,0.,1.);d*=d;
 vec3 amb=mix(uGndA,uSkyA,n.y*.5+.5);
 vec3 c=vC*(amb+uSunC*d);
 if(vGl<0.){float bk=clamp(-nl,0.,1.),th=pow(clamp(dot(-v,uLight),0.,1.),2.);c+=vC*uSunC*bk*(.55+1.25*th)*-vGl;}
 else if(vGl>0.){vec3 h=normalize(uLight+v);c+=uSunC*pow(max(dot(n,h),0.),mix(14.,110.,vGl))*vGl;c+=mix(uGndA,uSkyA,reflect(-v,n).y*.5+.5)*vGl*(.1+.5*pow(1.-f,3.));}
 c+=uRim*pow(1.-f,3.)*(.3+.7*clamp(n.y*.6+.5,0.,1.))*(vGl<0.?.35:1.);
 c=mix(c,vC,uEm);
 float fg=smoothstep(uFogR.x,uFogR.y,length(vW-uCam));c=mix(c,uFog,fg);
 o=vec4(c,uAlpha);}`;
const LIT=mkProg(LIT_VS,LIT_FS),LUU=LIT.u;
/* une image = une seule mise à jour des réglages de lumière */
const LENV={vp:null,sky:[.6,.55,.85],gnd:[.5,.3,.5],sun:[1,.8,.6],rim:[.5,.3,.5]};
const lumi=c=>c[0]*.3+c[1]*.59+c[2]*.11;
function litEnv(){const t=look(),n=t.skyC,k=t.lum||1,N=(c,l)=>V.mul(c,l/Math.max(.06,lumi(c))),mx=(a,b,q)=>V.lerp(a,b,q),E=LENV;
 const day=clamp(lumi(n[0])*2.2,0,1);
 E.sky=V.mul(mx(N(mx(n[0],n[1],.5),.6),[.62,.62,.72],.38),lerp(.8,1,k));
 E.gnd=V.mul(mx(N(mx(n[2],t.watC[1],.45),.4),[.44,.38,.44],.35),lerp(.75,1,k));
 E.sun=V.mul(mx(N(mx(n[3],[1,.86,.7],.55),.86),[1,.9,.78],.4),lerp(.55,.92,k)*lerp(1,1.08,day));
 E.rim=V.mul(mx(N(n[2],.55),[1,.9,1],.25),lerp(.75,.62,k));}
function litUse(){gl.useProgram(LIT.p);if(LENV.vp===window.LASTVP&&LENV.cam===S.cam.eye[0]+S.time)return;LENV.vp=window.LASTVP;LENV.cam=S.cam.eye[0]+S.time;litEnv();const t=look(),E=LENV;gl.uniformMatrix4fv(LUU.uVP,false,window.LASTVP);gl.uniform3fv(LUU.uCam,S.cam.eye);gl.uniform3fv(LUU.uLight,t.LIGHT);gl.uniform3fv(LUU.uSunC,E.sun);gl.uniform3fv(LUU.uSkyA,E.sky);gl.uniform3fv(LUU.uGndA,E.gnd);gl.uniform3fv(LUU.uRim,E.rim);gl.uniform3fv(LUU.uFog,t.fog);gl.uniform2f(LUU.uFogR,t.fogR[0],t.fogR[1]);}
const litEnd=()=>gl.useProgram(PR);
/* ---------- maillages : position, normale, couleur, os a / os b / poids / case de palette ---------- */
function litVAO(data,dyn){const o=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(o);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,dyn?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);let q=0;for(const[n,k]of[['aPos',3],['aNor',3],['aCol',3],['aBW',4]]){const l=gl.getAttribLocation(LIT.p,n);if(l>=0){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,k,gl.FLOAT,false,52,q);}q+=k*4;}gl.bindVertexArray(null);return{vao:o,vb:b,n:data.length/13};}
let MBQ=1;/* finesse des volumes : 1 de près, .5 pour les adversaires au loin */
class MB{constructor(){this.d=[];this.parts={};}
 v(p,n,c,b,s){this.d.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],b[0],b[1],b[2],s);}
 get count(){return this.d.length/13;}
 part(name,fn){const a=this.count;fn();this.parts[name]=[a,this.count-a];}
 /* facette simple, normale plate */
 tri(a,b,c,s,bw,col,out){let n=V.norm(V.cross(V.sub(b,a),V.sub(c,a)));if(out&&V.dot(n,out)<0)n=V.mul(n,-1);const k=col||[1,1,1],w=bw||[0,0,0];this.v(a,n,k,w,s);this.v(b,n,k,w,s);this.v(c,n,k,w,s);}
 quad(a,b,c,d,s,bw,col,out){this.tri(a,b,c,s,bw,col,out);this.tri(a,c,d,s,bw,col,out);}
 /* tube sculpté : anneaux {c:[x,y,z], rx, rf, rb, e, b:[os,os,poids], s, k} ; U et W = axes de la coupe */
 loft(R,N,o){o=o||{};if(MBQ<1)N=Math.max(4,Math.round(N*MBQ));const U0=o.U||[1,0,0],W0=o.W||[0,0,1],P=[],NN=[];
  for(const r of R){const U=r.U||U0,W=r.W||W0,e=2/(r.e||o.e||2),row=[];for(let j=0;j<N;j++){const t=(j+(o.ph||0))/N*6.28318530718,a=Math.cos(t),b=Math.sin(t),ca=Math.sign(a)*Math.pow(Math.abs(a),e)*r.rx,sb=Math.sign(b)*Math.pow(Math.abs(b),e)*(b>0?(r.rf??r.rx):(r.rb??r.rf??r.rx));let p=V.madd(V.madd(r.c,U,ca),W,sb);if(o.warp)p=o.warp(p,t,r);row.push(p);}P.push(row);NN.push(row.map(()=>[0,0,0]));}
  const M=R.length,F=[];for(let i=0;i<M-1;i++)for(let j=0;j<N;j++){const q=(j+1)%N,a=P[i][j],b=P[i][q],c=P[i+1][q],d=P[i+1][j];let n=V.cross(V.sub(c,a),V.sub(d,b));const m=V.mul(V.add(V.add(a,b),V.add(c,d)),.25),ct=V.lerp(R[i].c,R[i+1].c,.5),l=V.len(n);if(l<1e-9)continue;if(V.dot(n,V.sub(m,ct))<0)n=V.mul(n,-1);F.push([i,j,q]);for(const[x,y]of[[i,j],[i,q],[i+1,q],[i+1,j]])NN[x][y]=V.add(NN[x][y],n);}
  const nrm=(i,j)=>V.norm(NN[i][j]),S0=o.s||0;
  for(const[i,j,q]of F){const s=o.slot?o.slot(i,j,(j+.5+(o.ph||0))/N*6.28318530718):(R[i].s??S0),V4=[[i,j],[i,q],[i+1,q],[i+1,j]];let fl=null;if(o.flat){fl=V.norm(V.cross(V.sub(P[i+1][q],P[i][j]),V.sub(P[i+1][j],P[i][q])));if(V.dot(fl,nrm(i,j))<0)fl=V.mul(fl,-1);}
   for(const k of[0,1,2,0,2,3]){const[x,y]=V4[k],r=R[x],sh=(r.k??1)*(o.shade?o.shade(P[x][y],nrm(x,y),x,y):1);this.v(P[x][y],fl||nrm(x,y),[sh,sh,sh],r.b||o.b||[0,0,0],s);}}
  return P;}
 /* ellipsoïde */
 ball(c,rx,ry,rz,N,M,s,b,o){if(MBQ<1)M=Math.max(3,Math.round(M*MBQ));const R=[];for(let i=0;i<=M;i++){const t=-Math.PI/2+Math.PI*i/M,q=Math.max(.02,Math.cos(t));R.push({c:[c[0],c[1]+Math.sin(t)*ry,c[2]],rx:rx*q,rf:rz*q,rb:rz*q,b,s,k:1});}this.loft(R,N,Object.assign({s,b},o));}
 build(dyn){const d=new Float32Array(this.d),m=litVAO(d,dyn);m.parts=this.parts;m.data=d;this.d=null;return m;}}
/* ---------- dessin ---------- */
const LB0=new Float32Array(LBN*16),LP0=new Float32Array(LPN*4).fill(1);for(let i=0;i<LBN;i++)LB0[i*16]=LB0[i*16+5]=LB0[i*16+10]=LB0[i*16+15]=1;for(let i=0;i<LPN;i++)LP0[i*4+3]=0;
function litMat(M){const o=litMat.m||(litMat.m=new Float32Array(LB0));o.set(M,0);return o;}
/* gloss : >0 brillant, <0 toile translucide */
function litDraw(mesh,bones,pal,alpha,em,parts){litUse();gl.uniformMatrix4fv(LUU.uB,false,bones);gl.uniform4fv(LUU.uPal,pal);gl.uniform1f(LUU.uAlpha,alpha??1);gl.uniform1f(LUU.uEm,em||0);gl.bindVertexArray(mesh.vao);if(parts){for(const p of parts){const r=mesh.parts[p];r&&r[1]&&gl.drawArrays(gl.TRIANGLES,r[0],r[1]);}}else gl.drawArrays(gl.TRIANGLES,0,mesh.n);gl.useProgram(PR);}
