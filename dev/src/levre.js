/* ================= LA LÈVRE DE LA VAGUE GÉANTE : elle se soulève, s'enroule et retombe en rideau d'écume =================
   Tout est calculé sur la carte graphique : une simple grille (tour du rouleau, distance le long de la crête). */
const LIPG={p:null,v:null,n:0,bad:0};
const LIP_VS=`#version 300 es
precision highp float;precision highp sampler2D;
in vec2 aP;uniform mat4 uVP;uniform vec4 uBig;uniform float uTime;uniform sampler2D uNz;
out vec3 vWP;out vec3 vN;out vec3 vT;
float bH(float s,float q){float k=q<0.?mix(.55,1.,smoothstep(-130.,-14.,q)):mix(1.,.42,smoothstep(2.,46.,q));float f=s>0.?exp(-s*s/430.):exp(-s*s/2600.);float t=(s-44.)/13.;return k*f-.07*exp(-t*t);}
float nz(vec2 p){return textureLod(uNz,p,0.).a*2.-1.;}
vec3 lip(float u,float q){
 /* k : avancement du déferlement. D'abord une corniche qui se soulève, puis elle se jette en avant, enfin elle retombe en rideau */
 float k=smoothstep(-40.,-4.,q),e=smoothstep(6.,46.,q),n=nz(vec2(q*.017-uTime*.010,.13)),n2=nz(vec2(q*.072-uTime*.045,.57)),n3=nz(vec2(q*.23-uTime*.11,.31));
 float li=smoothstep(0.,.42,k),ad=smoothstep(.10,1.,k),hb=bH(-6.,q),sf=mix(-12.,2.5,u),hf=bH(sf,q)-.045;
 float R=(19.5+5.*n+1.2*n2)*mix(.40,1.,smoothstep(.05,.85,k))*(1.-.5*e),top=hb*(1.+(.21+.08*n)*li),hc=hb*(.55+.05*n2),am=mix(.20,2.06+.14*n2+.07*n3,ad),s,h;
 if(u<.24){float t=u/.24;s=mix(-12.,-1.,t);h=mix(bH(-12.,q)-.02,top,t*t*(3.-2.*t));}
 else{float a=(u-.24)/.76*am;s=-1.+R*sin(a);h=hc+(top-hc)*cos(a);}
 vec2 f=mix(vec2(sf,hf),vec2(s,h),li);f.y+=.010*n2*li*sin(u*9.);
 return vec3(uBig.x+f.x,f.y*uBig.z,uBig.y+q);}
void main(){float u=aP.x,q=mix(-42.,48.,aP.y);vec3 p=lip(u,q),a=lip(u+.012,q)-p,b=lip(u,q+.5)-p;vN=cross(b,a);vWP=p;vT=vec3(u,q,smoothstep(-40.,-4.,q));gl_Position=uVP*vec4(p,1.);}`;
const LIP_FS=`#version 300 es
precision highp float;
in vec3 vWP;in vec3 vN;in vec3 vT;uniform sampler2D uNz;
uniform vec3 uCam,uLight,uSun,uFog,uC0,uC1,uSss,uZ,uMd,uPk,uHz,uSunC;uniform vec2 uFogR;uniform float uTime,uLum;out vec4 o;
${SKYF}
void main(){
 float u=vT.x,q=vT.y,k=vT.z;vec3 V=vWP-uCam;float d=length(V);V/=d;vec3 N=normalize(vN);bool dd=dot(N,V)>0.;if(dd)N=-N;
 /* l'eau file le long du rouleau et se déchire au bout */
 vec4 a=texture(uNz,vec2(q*.050,u*.40-uTime*.30)),b=texture(uNz,vec2(q*.170,u*1.10-uTime*.80)+(a.rg-.5)*.14);float st=texture(uNz,vec2(q*.42,u*.16-uTime*.46)+(a.rg-.5)*.05).b,lace=a.a*.46+b.a*.54;
 float fi=texture(uNz,vec2(q*.75,u*3.1-uTime*1.7)).a,cut=(u-.78)/.22;if(k>.02&&cut>0.&&lace*.62+fi*.34+.08*st<cut*.86)discard;
 /* tout près de la caméra, le rideau devient transparent */float al=smoothstep(1.6,8.,d);if(al<.01)discard;
 if(q>26.+22.*lace)discard;
 N=normalize(N+vec3(a.r-.5,0.,a.g-.5)*.42+vec3(b.r-.5,0.,b.g-.5)*.26);
 float tip=smoothstep(.50,1.,u)*k,bk=smoothstep(-2.,18.,q),w=clamp(.14+1.05*tip+.60*bk,0.,1.);
 float fo=smoothstep(.98-w*.92,1.18-w*.86,lace+.22*st);
 float dif=max(dot(N,uLight),0.),nv=max(dot(-V,N),0.),tw=pow(max(dot(normalize(V.xz),normalize(uSun.xz)),0.),2.),th=smoothstep(.10,.90,u);
 vec3 c;if(dd){c=mix(uC1*.80,uSss*.92,.30+.60*th)*(.72+.42*st)+uSss*(.10+.40*tw)*th*uLum;}
 else c=mix(uC1*1.04,uSss,.30+.50*th)*(.66+.50*dif)+uSss*(.10+.42*tw)*th*uLum;
 c+=uSss*smoothstep(.62,.95,st)*.20;
 vec3 R=reflect(V,N),R2=normalize(vec3(R.x,abs(R.y)+.05,R.z));float F=min(.03+.95*pow(1.-nv,4.5),.75);c=mix(c,skyG(R2),F*(dd?.25:.55));
 c+=uSunC*pow(max(dot(R,uSun),0.),70.)*.55*(dd?.3:1.);
 vec3 fc=mix(vec3(1.),uHz,.08)*(.84+.28*dif+.16*(lace-.5))*mix(.66,1.,uLum);if(dd)fc*=mix(uSss,vec3(1.),.72);c=mix(c,fc,fo*(dd?.62:.94));
 float f=smoothstep(uFogR.x,uFogR.y,d);c=mix(c,mix(uFog,uHz,.35),f*f*(3.-2.*f));o=vec4(c,al);}`;
function lipInit(){const P=mkProg(LIP_VS,LIP_FS),q=CFG.q===1?.6:1,N=Math.round(26*q),M=Math.round(88*q),d=new Float32Array((N+1)*(M+1)*2),ix=new Uint16Array(N*M*6);let n=0;for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){d[n++]=i/N;d[n++]=j/M;}n=0;for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;ix.set([a,a+1,b+1,a,b+1,b],n);n+=6;}
 const v=gl.createVertexArray();gl.bindVertexArray(v);const B=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,B);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);const l=gl.getAttribLocation(P.p,'aP');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);const E=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,E);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);gl.bindVertexArray(null);LIPG.p=P;LIPG.v=v;LIPG.n=n;}
/* demandé pendant le décor, dessiné après le ciel : la transparence tombe juste */
function lipDraw(){if(LIPG.bad||!MER.ok)return false;LIPG.go=1;return true;}
function lipRender(){if(LIPG.bad||!MER.ok)return false;try{if(!LIPG.p)lipInit();}catch(e){LIPG.bad=1;console.warn('lèvre',e.message);return false;}const u=LIPG.p.u,t=look(),nt=t.night?.45:stormy()?.5:1;gl.useProgram(LIPG.p.p);merTex();gl.uniform1i(u.uNz,3);gl.uniformMatrix4fv(u.uVP,false,window.LASTVP);gl.uniform4f(u.uBig,BIGW.x,BIGW.z,BIGW.a,1);gl.uniform1f(u.uTime,S.time%900);
 gl.uniform3fv(u.uCam,S.cam.eye);gl.uniform3fv(u.uLight,t.LIGHT);gl.uniform3fv(u.uSun,t.SUN);gl.uniform3fv(u.uFog,t.fog);gl.uniform2f(u.uFogR,t.fogR[0],t.fogR[1]);gl.uniform3fv(u.uC0,t.watC[0]);gl.uniform3fv(u.uC1,t.watC[1]);gl.uniform3fv(u.uSss,t.sss||t.watC[1]);gl.uniform3fv(u.uZ,t.skyC[0]);gl.uniform3fv(u.uMd,t.skyC[1]);gl.uniform3fv(u.uPk,t.skyC[2]);gl.uniform3fv(u.uHz,t.skyC[3]);gl.uniform3f(u.uSunC,nt,.90*nt,.72*nt);gl.uniform1f(u.uLum,Math.min(1,t.lum||1));
 gl.bindVertexArray(LIPG.v);gl.drawElements(gl.TRIANGLES,LIPG.n,gl.UNSIGNED_SHORT,0);gl.bindVertexArray(null);gl.useProgram(PR);return true;}
