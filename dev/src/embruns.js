/* ================= EMBRUNS : gouttes rondes, brume, gerbes de rail et d'atterrissage ================= */
const EB={cap:900,n:0,p:null,d:null,vao:null,b:null,L:[],ac:0};
const EB_VS=`#version 300 es
precision highp float;
in vec3 aP;in vec2 aS;in vec4 aC;uniform mat4 uVP;uniform float uH;out vec4 vC;out float vK;out float vB;
void main(){vC=aC;vK=aS.y;gl_Position=uVP*vec4(aP,1.);float px=aS.x*uH/max(.1,gl_Position.w),h=uH/400.;vB=aS.y>.5?0.:smoothstep(5.*h,17.*h,px);gl_PointSize=clamp(px,1.,aS.y>.5?110.:46.*h);}`,EB_FS=`#version 300 es
precision mediump float;
in vec4 vC;in float vK;in float vB;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float a=mix(smoothstep(1.,.72,r),(1.-r)*(1.-r),vK);/* près de l'objectif, une goutte est transparente : un liseré et un reflet */a*=mix(1.,.10+.42*smoothstep(.30,.92,r)+.75*smoothstep(.20,.02,length(q-vec2(-.34,-.38))),vB);vec3 c=vC.rgb*(1.+.22*(1.-vK)*(-q.y-.1));o=vec4(c,vC.a*a);}`;
function ebInit(){EB.p=mkProg(EB_VS,EB_FS);EB.d=new Float32Array(EB.cap*9);EB.vao=gl.createVertexArray();gl.bindVertexArray(EB.vao);EB.b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,EB.b);gl.bufferData(gl.ARRAY_BUFFER,EB.d.byteLength,gl.DYNAMIC_DRAW);for(const[n,k,o]of[['aP',3,0],['aS',2,12],['aC',4,20]]){const l=gl.getAttribLocation(EB.p.p,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,k,gl.FLOAT,false,36,o);}gl.bindVertexArray(null);}
/* une goutte : position, vitesse, vie, taille, brume 0..1, couleur, gravité */
function ebAdd(p,v,life,s,k,c,g){if(EB.L.length>=EB.cap)EB.L.shift();EB.L.push({x:p[0],y:p[1],z:p[2],u:v[0],v:v[1],w:v[2],t:0,l:life,s,k:k||0,c:c||null,g:g??1});}
const rnd1=()=>Math.random()*2-1;
/* gerbe ronde : atterrissage, chute, impact */
function splash(x,y,z,k,vx,vz,c){const n=Math.round(clamp(14+k*26,10,70)*(QP>.6?1:.55));for(let i=0;i<n;i++){const a=Math.random()*6.283,r=.25+Math.random()*.5*k,up=(1.4+Math.random()*2.9)*(.6+.55*k),o=(.8+Math.random()*2.1)*(.5+.5*k);ebAdd([x+Math.cos(a)*r,y+.05,z+Math.sin(a)*r],[Math.cos(a)*o+(vx||0)*.35,up,Math.sin(a)*o+(vz||0)*.35],.5+Math.random()*.6,.05+Math.random()*.10*(.7+.3*k),0,c);}
 for(let i=0;i<7+k*5;i++){const a=Math.random()*6.283;ebAdd([x+Math.cos(a)*.5*k,y+.3,z+Math.sin(a)*.5*k],[Math.cos(a)*1.4+(vx||0)*.3,.9+Math.random()*1.3,Math.sin(a)*1.4+(vz||0)*.3],.7+Math.random()*.5,.5+Math.random()*.7*k,1,c,.18);}}
function ebTick(dt){const L=EB.L;let j=0;for(let i=0;i<L.length;i++){const e=L[i];e.t+=dt;if(e.t>=e.l)continue;e.v-=9.81*e.g*dt;const dr=e.k?Math.exp(-1.8*dt):Math.exp(-.35*dt);e.u*=dr;e.w*=dr;e.x+=e.u*dt;e.y+=e.v*dt;e.z+=e.w*dt;if(e.v<0&&e.k<.5&&e.y<waveH(e.x,e.z,S.time)-.05)continue;L[j++]=e;}L.length=j;}
/* jupe d'eau derrière le rail sous le vent, plus dense quand on accélère ou qu'on tourne */
function railSpray(dt){const b=S.basis;if(!b||S.air||S.mode!=='play'||S.pos[1]<-.3||S.pos[1]>waveH(S.pos[0],S.pos[2],S.time)+.5)return;const sp=Math.hypot(S.vel[0],S.vel[2]);if(sp<3.2)return;const k=clamp((sp-3)/8,0,1),tr=clamp(Math.abs(S.omega||0)*.55,0,1),rate=(k*k*46+tr*52*k)*(QP>.6?1:.5);EB.ac+=rate*dt;while(EB.ac>=1){EB.ac--;const z=lerp(.35,-1.05,Math.pow(Math.random(),.7)),sd=Math.random()<.5+.34*Math.sign(S.omega||S.sS)*tr?-1:1,hw=.30*(1-Math.pow(Math.abs(z)*.72,3)),p=V.add(S.pos,V.add(V.mul(b.Rb,sd*hw),V.mul(b.Fb,z))),o=(.5+Math.random()*1.5)*(1+tr*1.5),back=.28+.4*Math.random();
  ebAdd([p[0],Math.max(p[1],waveH(p[0],p[2],S.time))+.03,p[2]],[b.Rb[0]*sd*o+S.vel[0]*(1-back),.7+Math.random()*(1.3+1.5*tr)*(.6+k*.7),b.Rb[2]*sd*o+S.vel[2]*(1-back)],.34+Math.random()*.42,.028+Math.random()*.062,0);
  if(Math.random()<.16)ebAdd([p[0],p[1]+.12,p[2]],[b.Rb[0]*sd*.5+S.vel[0]*.45,.5+Math.random()*.6,b.Rb[2]*sd*.5+S.vel[2]*.45],.5+Math.random()*.35,.22+Math.random()*.30*k,.95,null,.12);}}
window.sprayDraw=function(){const L=EB.L;if(!L.length||!EB.p)return;const t=look(),day=Math.min(1,t.lum||1),hz=t.skyC[3],base=[lerp(1,hz[0],.16)*lerp(.72,1,day),lerp(1,hz[1],.16)*lerp(.72,1,day),lerp(1,hz[2],.16)*lerp(.76,1,day)],D=EB.d;let n=0;for(const e of L){const f=e.t/e.l,c=e.c||base,a=e.k?Math.sin(Math.PI*Math.min(1,f*1.15+.12))*.20:Math.min(1,(1-f)*2.2)*.92,s=e.k?e.s*(1+f*1.7):e.s*(1-.35*f);D[n++]=e.x;D[n++]=e.y;D[n++]=e.z;D[n++]=s;D[n++]=e.k;D[n++]=c[0];D[n++]=c[1];D[n++]=c[2];D[n++]=a;}
 gl.useProgram(EB.p.p);gl.uniformMatrix4fv(EB.p.u.uVP,false,window.LASTVP);gl.uniform1f(EB.p.u.uH,cv.height/(2*Math.tan(.55)));gl.bindBuffer(gl.ARRAY_BUFFER,EB.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,D,0,n);gl.bindVertexArray(EB.vao);gl.drawArrays(gl.POINTS,0,n/9);gl.useProgram(PR);};
try{ebInit();}catch(e){window.sprayDraw=null;console.warn('embruns',e.message);}
{const _s=spawnSpray;spawnSpray=function(n,big){if(!window.sprayDraw)return _s(n,big);if(big&&S.pos[1]>-1)splash(S.pos[0],waveH(S.pos[0],S.pos[2],S.time),S.pos[2],clamp(n/22,.35,2),S.vel[0],S.vel[2]);};
 const _u=updateFX;updateFX=function(dt){_u(dt);if(window.sprayDraw){railSpray(dt);ebTick(dt);}};
 const _r=resetRun;resetRun=function(){EB.L.length=0;WK.trk.clear();WK.ring.length=0;return _r.apply(this,arguments);};}
/* ombres et sillages : tout passe par la carte d'écume, donc tout épouse les vagues */
const SHL=[];
{const _a=shadowAdd;shadowAdd=function(x,y,z,yaw,k,key){if(LVL.only==='sky'&&y<-.5)return;if(!MER.ok)return _a(x,y,z,yaw,k);SHL.push([x,z,yaw,Math.max(0,y-waveH(x,z,S.time)),k||1]);wakeTrack(key||'moi',x,y,z,1);};}
function wakeMore(T){for(const[x,z,yaw,h,k]of SHL){const q=1+h*.045,F=[Math.sin(yaw),Math.cos(yaw)],L=[F[1],-F[0]],a=clamp(.95-h*.03,.45,.95),at=(t,r)=>[x+L[0]*Math.cos(t)*.60*q*r*k+F[0]*Math.sin(t)*1.62*q*r*k,z+L[1]*Math.cos(t)*.60*q*r*k+F[1]*Math.sin(t)*1.62*q*r*k];for(let i=0;i<14;i++){const t=i/14*6.2832,u=(i+1)/14*6.2832,K=[[0,a],[.55,a*.82],[1.12,0]];for(let r=0;r<2;r++){const A=at(t,K[r][0]),B=at(u,K[r][0]),C=at(u,K[r+1][0]),D=at(t,K[r+1][0]);if(WK.n+6>WK.cap)break;wkV(A[0],A[1],0,K[r][1]);wkV(B[0],B[1],0,K[r][1]);wkV(C[0],C[1],0,K[r+1][1]);wkV(A[0],A[1],0,K[r][1]);wkV(C[0],C[1],0,K[r+1][1]);wkV(D[0],D[1],0,K[r+1][1]);}}}SHL.length=0;
 if(typeof boatWakes==='function')boatWakes(T);}
function boatWakes(T){if(!LVL||!LVL.mobs)return;LVL.mobs.forEach((M,i)=>{const k=mobPos(M,T);if(Math.hypot(k[0]-WK.cx,k[1]-WK.cz)<WK.size*.6)wakeTrack('m'+i,k[0]-Math.sin(k[2])*1.6,0,k[1]-Math.cos(k[2])*1.6,1.5);});}
/* ================= HALOS : faisceaux de balise, rubans de lumière, lueurs — un seul lot par image ================= */
const GLW={cap:15000,n:0,p:null,d:null,vao:null,b:null};
const GLW_VS=`#version 300 es
in vec3 aP;in vec4 aC;uniform mat4 uVP;out vec4 vC;void main(){vC=aC;gl_Position=uVP*vec4(aP,1.);}`,GLW_FS=`#version 300 es
precision mediump float;in vec4 vC;out vec4 o;void main(){o=vec4(vC.rgb,vC.a);}`;
function glwInit(){GLW.p=mkProg(GLW_VS,GLW_FS);GLW.d=new Float32Array(GLW.cap*7);GLW.vao=gl.createVertexArray();gl.bindVertexArray(GLW.vao);GLW.b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,GLW.b);gl.bufferData(gl.ARRAY_BUFFER,GLW.d.byteLength,gl.DYNAMIC_DRAW);for(const[n,k,o]of[['aP',3,0],['aC',4,12]]){const l=gl.getAttribLocation(GLW.p.p,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,k,gl.FLOAT,false,28,o);}gl.bindVertexArray(null);}
function glV(p,c,a){const i=GLW.n*7,D=GLW.d;D[i]=p[0];D[i+1]=p[1];D[i+2]=p[2];D[i+3]=c[0];D[i+4]=c[1];D[i+5]=c[2];D[i+6]=a;GLW.n++;}
function glQ(a,b,c,d,ca,aa,ab,ac,ad,cc){if(GLW.n+6>GLW.cap)return;const k=cc||ca;glV(a,ca,aa);glV(b,ca,ab);glV(c,k,ac);glV(a,ca,aa);glV(c,k,ac);glV(d,k,ad);}
const glFog=(x,z)=>{const t=look(),d=Math.hypot(x-S.cam.eye[0],z-S.cam.eye[2]),f=clamp((d-t.fogR[0])/(t.fogR[1]-t.fogR[0]),0,1);return 1-f*f*(3-2*f)*.8;};
/* colonne de lumière tournée vers la caméra */
window.glowBeam=function(x,z,w,col,k){if(!GLW.p)return;const e=S.cam.eye,dx=x-e[0],dz=z-e[2],l=Math.hypot(dx,dz)||1,s=[-dz/l,0,dx/l],y0=waveH(x,z,S.time),f=glFog(x,z)*k,W=w*(1+l*.004),pu=.86+.14*Math.sin(S.time*3.2),H=[[0,.95],[7,.8],[24,.34],[62,0]],U=[[-1,0],[-.34,.16],[0,.62],[.34,.16],[1,0]];
 for(let i=0;i<3;i++)for(let j=0;j<4;j++){const p=(h,u)=>[x+s[0]*W*u*(1+h*.006),y0+h,z+s[2]*W*u*(1+h*.006)];glQ(p(H[i][0],U[j][0]),p(H[i][0],U[j+1][0]),p(H[i+1][0],U[j+1][0]),p(H[i+1][0],U[j][0]),col,U[j][1]*H[i][1]*f*pu,U[j+1][1]*H[i][1]*f*pu,U[j+1][1]*H[i+1][1]*f*pu,U[j][1]*H[i+1][1]*f*pu);}
 /* cœur blanc */const WC=[1,1,1];for(let i=0;i<2;i++){const p=(h,u)=>[x+s[0]*.16*u,y0+h,z+s[2]*.16*u];glQ(p(H[i][0],-1),p(H[i][0],0),p(H[i+1][0],0),p(H[i+1][0],-1),WC,0,.5*H[i][1]*f,.5*H[i+1][1]*f,0);glQ(p(H[i][0],0),p(H[i][0],1),p(H[i+1][0],1),p(H[i+1][0],0),WC,.5*H[i][1]*f,0,0,.5*H[i+1][1]*f);}
 /* anneaux qui s'ouvrent sur l'eau */for(let r=0;r<2;r++){const t=(S.time*.55+r*.5)%1,R=1.4+t*5.5,a=(1-t)*.5*f;ring3(x,z,R,.22+.3*t,col,a);}};
function ring3(x,z,R,w,col,a,y){for(let j=0;j<20;j++){const q=j/20*6.2832,u=(j+1)/20*6.2832,p=(t,r)=>{const X=x+Math.cos(t)*r,Z=z+Math.sin(t)*r;return[X,(y??waveH(X,Z,S.time))+.10,Z];};glQ(p(q,R-w),p(u,R-w),p(u,R),p(q,R),col,0,0,a,a);glQ(p(q,R),p(u,R),p(u,R+w*.6),p(q,R+w*.6),col,a,a,0,0);}}
/* lueur ronde face caméra */
function glowDot(p,r,col,a){const e=S.cam.eye,f=V.norm(V.sub(p,e)),sx=V.norm(V.cross(f,UP)),sy=V.cross(sx,f);for(let j=0;j<10;j++){const q=j/10*6.2832,u=(j+1)/10*6.2832,at=t=>V.add(p,V.add(V.mul(sx,Math.cos(t)*r),V.mul(sy,Math.sin(t)*r)));if(GLW.n+3>GLW.cap)return;glV(p,col,a);glV(at(q),col,0);glV(at(u),col,0);}}
/* ruban lumineux posé sur une suite de points [p, demi-largeur, alpha, couleur] avec l'axe latéral donné */
function glowRib(P){let A=null;for(const q of P){if(!q){A=null;continue;}const[p,w,a,c,s]=q,L=V.madd(p,s,-w),R=V.madd(p,s,w);if(A){const[p0,a0,c0,L0,R0]=A;glQ(L0,p0,p,L,c0,0,a0,a,0,c);glQ(p0,R0,R,p,c0,a0,0,0,a,c);}A=[p,a,c,L,R];}}
/* flamme, ampoule : même dégradé, mais opaque au cœur (reste lisible sur un fond clair) */
const GLA=[];function flameDot(p,r,col,a){GLA.push([p,r,col,a]);}
function glowFlush(){if(GLA.length&&GLW.p){const n0=GLW.n;for(const[p,r,c,a]of GLA){const e=S.cam.eye,f=V.norm(V.sub(p,e)),sx=V.norm(V.cross(f,UP)),sy=V.cross(sx,f);for(let j=0;j<10;j++){const q=j/10*6.2832,u=(j+1)/10*6.2832,at=(t,k)=>V.add(p,V.add(V.mul(sx,Math.cos(t)*r*k),V.mul(sy,Math.sin(t)*r*k)));glQ(at(q,0),at(u,0),at(u,.5),at(q,.5),c,a,a,a*.8,a*.8);glQ(at(q,.5),at(u,.5),at(u,1),at(q,1),c,a*.8,a*.8,0,0);}}GLA.length=0;gl.useProgram(GLW.p.p);gl.uniformMatrix4fv(GLW.p.u.uVP,false,window.LASTVP);gl.bindBuffer(gl.ARRAY_BUFFER,GLW.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,GLW.d,n0*7,(GLW.n-n0)*7);gl.bindVertexArray(GLW.vao);gl.drawArrays(gl.TRIANGLES,0,GLW.n-n0);gl.useProgram(PR);GLW.n=n0;}
 if(!GLW.n||!GLW.p){GLW.n=0;return;}gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.useProgram(GLW.p.p);gl.uniformMatrix4fv(GLW.p.u.uVP,false,window.LASTVP);gl.bindBuffer(gl.ARRAY_BUFFER,GLW.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,GLW.d,0,GLW.n*7);gl.bindVertexArray(GLW.vao);gl.drawArrays(gl.TRIANGLES,0,GLW.n);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(PR);GLW.n=0;}
try{glwInit();}catch(e){window.glowBeam=null;console.warn('halos',e.message);}
{const _s=window.sprayDraw;window.sprayDraw=function(){glowFlush();_s&&_s();};}
