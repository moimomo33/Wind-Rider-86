/* ================= LA MER, LE CIEL, LES EMBRUNS =================
   Une seule petite texture fabriquée au démarrage sert aux rides, à la dentelle d'écume et aux nuages. */
const NZ={t:null,N:256};
function nzMake(){const N=NZ.N,M=N-1,H=new Float32Array(N*N),rnd=rng(7),T=6.283185307;
 for(let i=0;i<30;i++){const k=2+Math.pow(i/29,1.25)*17,a=rnd()*T,kx=Math.round(Math.cos(a)*k),ky=Math.round(Math.sin(a)*k);if(!kx&&!ky)continue;const f=rnd()*T,A=1/Math.pow(Math.hypot(kx,ky),.85),su=new Float32Array(N),cu=new Float32Array(N),sv=new Float32Array(N),cw=new Float32Array(N);for(let x=0;x<N;x++){su[x]=Math.sin(T*kx*x/N+f)*A;cu[x]=Math.cos(T*kx*x/N+f)*A;sv[x]=Math.sin(T*ky*x/N);cw[x]=Math.cos(T*ky*x/N);}for(let y=0;y<N;y++){const s=sv[y],c=cw[y],o=y*N;for(let x=0;x<N;x++)H[o+x]+=su[x]*c+cu[x]*s;}}
 let m=0;for(let i=0;i<H.length;i++)m+=H[i]*H[i];m=1/Math.sqrt(m/H.length);const R=new Float32Array(N*N);for(let i=0;i<H.length;i++){const h=H[i]*m;R[i]=.62*(1-Math.sqrt(h*h+.03))+.30*h;}
 const C=9,px=[],py=[];for(let i=0;i<C*C;i++){px.push(rnd());py.push(rnd());}
 /* bruit de nuages raccordable */const F=new Float32Array(N*N);let am=.5,su=0;for(let o=0;o<5;o++){const P=4<<o,L=new Float32Array(P*P);for(let i=0;i<L.length;i++)L[i]=rnd();for(let y=0;y<N;y++){const fy=y/N*P,y0=Math.floor(fy),ty=fy-y0,wy=ty*ty*(3-2*ty),a=(y0%P)*P,b=((y0+1)%P)*P;for(let x=0;x<N;x++){const fx=x/N*P,x0=Math.floor(fx),tx=fx-x0,wx=tx*tx*(3-2*tx),c=x0%P,d=(x0+1)%P;F[y*N+x]+=am*((L[a+c]*(1-wx)+L[a+d]*wx)*(1-wy)+(L[b+c]*(1-wx)+L[b+d]*wx)*wy);}}su+=am;am*=.52;}
 let lo=9,hi=-9;for(const v of F){if(v<lo)lo=v;if(v>hi)hi=v;}
 const D=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,dx=R[y*N+((x+1)&M)]-R[y*N+((x-1)&M)],dy=R[((y+1)&M)*N+x]-R[((y-1)&M)*N+x];
  const wx=x/N*C+H[i]*m*.16,wy=y/N*C+H[((y+40)&M)*N+((x+90)&M)]*m*.16,cx=Math.floor(wx),cy=Math.floor(wy);let f1=9,f2=9;for(let j=-1;j<2;j++)for(let k=-1;k<2;k++){const gx=cx+k,gy=cy+j,q=((gy+C*2)%C)*C+((gx+C*2)%C),ex=gx+px[q]-wx,ey=gy+py[q]-wy,e=ex*ex+ey*ey;if(e<f1){f2=f1;f1=e;}else if(e<f2)f2=e;}
  const lace=1-Math.min(1,(Math.sqrt(f2)-Math.sqrt(f1))*1.9);D[i*4]=clamp(128+dx*620,0,255);D[i*4+1]=clamp(128+dy*620,0,255);D[i*4+2]=lace*255;D[i*4+3]=(F[i]-lo)/(hi-lo)*255;}
 const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,D);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.bindTexture(gl.TEXTURE_2D,null);NZ.t=t;}
/* ---------- palettes : chaque lieu a son ciel et son eau ---------- */
const WLOOK={
 miami:{sky:['#1b1152','#8a2f93','#ff6a9c','#ffbe84'],c:['#12174a','#21719f','#3fe6d2'],fog:'#f2a08c',shal:'#3fc4bd'},
 wissant:{sky:['#123057','#3a8aa6','#ffa467','#ffe2a0'],c:['#0a2d47','#1d93a0','#86f2cc'],fog:'#f4c48e',shal:'#55c9b4'},
 concarneau:{sky:['#1a1656','#5f43ac','#ff86ab','#ffd2a2'],c:['#101c55','#2a67bd','#66d6ff'],fog:'#f3ae9f',shal:'#4cc0c8'},
 leman:{sky:['#15194f','#4c49a8','#ff97b4','#ffdaa6'],c:['#0c2055','#2b70cc','#74c8ff'],fog:'#f0b6ae',shal:'#58c4d6'},
 gauntlet:{sky:['#0c1234','#232f6c','#5b4a9c','#5f88b4'],c:['#080f2e','#21448a','#6f9cff'],fog:'#3e5580',shal:'#3a78a8'},
 storm:{sky:['#0c1234','#232f6c','#5b4a9c','#5f88b4'],c:['#080f2e','#21448a','#6f9cff'],fog:'#3e5580',shal:'#3a78a8'},
 goulet:{sky:['#2a1155','#8c3378','#ff8772','#ffc76a'],c:['#15134a','#2f62b0','#7ae8dc'],fog:'#f0a07c',shal:'#4ab0b4'},
 fjord:{sky:['#33506e','#6d8ea4','#b4c3c8','#e8e6d2'],c:['#0c2f3c','#2c7a80','#8fe0c8'],fog:'#b2c2c6',shal:'#5cb0a4'},
 hawaii:{sky:['#15335f','#4486b6','#ff9f86','#ffd893'],c:['#07344c','#1c94a2','#86f2d6'],fog:'#f2b890',shal:'#4cc8b4'},
 _amb:{AUBE:{sky:['#4a78b8','#c79ac4','#ffc2b0','#ffecc4'],c:['#1a4a74','#4aa0b4','#c8fff0'],fog:'#ffd8c4',shal:'#7ad8d0'},'PLEIN JOUR':{sky:['#2a78d6','#5cb0ee','#a8e0ff','#eefcff'],c:['#0c5a94','#1fb0c4','#a8fff0'],fog:'#cfeefa',shal:'#5ee6d4'},'NUIT NÉON':{sky:['#070a26','#161c5c','#4a2a92','#3568ac'],c:['#060a2a','#1a3a86','#38d0ff'],fog:'#33407c',shal:'#2a7aa8'},'CRÉPUSCULE':{sky:['#170d44','#5a2288','#d6489a','#ff8f6c'],c:['#140e42','#2f58a8','#6fe8e0'],fog:'#b0608c',shal:'#3f88a8'}}};
function wlPrep(o,w){o.skyC=w.sky.map(hx0);o.watC=[hx0(w.c[0]),hx0(w.c[1]),o.watC?o.watC[2]:hx0('#18e0ff')];o.sss=hx0(w.c[2]);o.shal=hx0(w.shal);o.fog=hx0(w.fog);}
for(const l of LEVELS){const w=WLOOK[l.id];if(w)wlPrep(l,w);else{l.sss=V.lerp(l.watC[1],[.6,1,.95],.55);l.shal=V.lerp(l.watC[1],[.4,.9,.85],.5);if(l.only==='sky'){l.skyC=l.sky.map((h,i)=>mute(hx0(h),.82,.95));}}}
for(const a of AMBS)if(a.look&&WLOOK._amb[a.n])wlPrep(a.look,WLOOK._amb[a.n]);
{const s=LEVELS.find(l=>l.id==='storm');Object.assign(STORMLOOK,{skyC:s.skyC,watC:s.watC,fog:s.fog,sss:s.sss,shal:s.shal});for(const l of LEVELS)if(l.id==='fjord'){l.lum=1.02;l.ownStorm=1;l.ambK=1.75;}}
/* ---------- eau ---------- */
const SKYF=`vec3 skyG(vec3 d){float e=max(d.y,0.);vec3 c=mix(uHz,uPk,smoothstep(0.,.085,e));c=mix(c,uMd,smoothstep(.06,.30,e));c=mix(c,uZ,smoothstep(.26,.80,e));float s=max(dot(d,uSun),0.);return c+uPk*(.20*pow(s,5.)+.16*pow(s,34.));}`;
const MER_VS=`#version 300 es
precision highp float;
in vec3 aPos;
uniform mat4 uVP,uM;uniform float uTime;uniform vec4 uWv[4];uniform vec2 uWp[4];uniform vec4 uBeach;uniform vec3 uBD;uniform vec4 uGust[6];uniform vec4 uBig;
out vec3 vWP;out vec3 vN;out vec2 vFo;out vec2 vB;out float vG;
float bigH(vec2 p){float s=p.x-uBig.x,q=p.y-uBig.y;float k=q<0.?mix(.55,1.,smoothstep(-130.,-14.,q)):mix(1.,.42,smoothstep(2.,46.,q));float f=s>0.?exp(-s*s/430.):exp(-s*s/2600.);float t=(s-44.)/13.;return uBig.z*(k*f-.07*exp(-t*t));}
float waveH(vec2 p,out vec2 fo){float d=1e4,fade=1.,sh=1.,c=0.,brk=0.;
 if(uBeach.w>0.){d=dot(uBeach.xy,p)-uBeach.z;fade=smoothstep(0.,uBD.z,d);float q=1.-smoothstep(uBD.y,uBD.x,d);sh=mix(1.,uBeach.w,q);if(uBeach.w>1.01){c=.6*q;brk=1.-smoothstep(uBD.y,uBD.y+70.,d);}}
 float h=0.,hs=0.,as=0.;for(int i=0;i<4;i++){vec4 w=uWv[i];float s=sin(w.z*dot(w.xy,p)-sqrt(9.81*w.z)*uTime+uWp[i].x);float sw=uWp[i].y;float a=w.w*mix(1.,sh,sw);float e=a*(s+c*sw*(s*s-.5));h+=e;hs+=e*sw;as+=a*sw;}
 fo=vec2(brk*smoothstep(.40,.88,hs/max(as,.01))*step(2.,d),uBeach.w>0.?1.-smoothstep(0.,7.,d):0.);return h*fade;}
float hA(vec2 p){vec2 f;float h=waveH(p,f);return uBig.z>.01?h+bigH(p):h;}
void main(){vec4 wp=uM*vec4(aPos,1.);vFo=vec2(0.);vG=0.;vB=vec2(0.);float h=waveH(wp.xz,vFo);
 if(uBig.z>.01){float bh=bigH(wp.xz);h+=bh;vB=vec2(bh/uBig.z,uBig.w);float s=wp.x-uBig.x,q=wp.z-uBig.y;vFo.x=max(vFo.x,smoothstep(-3.,5.,q)*smoothstep(-18.,-5.,s)*(1.-smoothstep(20.,31.,s))*(1.-smoothstep(60.,150.,q)*.5));vFo.x=max(vFo.x,(1.-smoothstep(0.,3.4,abs(s+1.5)))*smoothstep(-70.,-8.,q)*.9);}
 for(int i=0;i<6;i++){vec4 G=uGust[i];float dd=length(wp.xz-G.xy);vG+=G.w*(1.-smoothstep(G.z*.45,G.z,dd));}
 wp.y=h;float e=.8;vN=vec3(h-hA(wp.xz+vec2(e,0.)),e,h-hA(wp.xz+vec2(0.,e)));vWP=wp.xyz;gl_Position=uVP*wp;}`;
const MER_FS=`#version 300 es
precision highp float;
in vec3 vWP;in vec3 vN;in vec2 vFo;in vec2 vB;in float vG;
uniform sampler2D uNz,uWk,uSh;
uniform vec3 uCam,uLight,uSun,uFog,uC0,uC1,uSss,uShal,uGrid,uZ,uMd,uPk,uHz,uSunC;uniform vec2 uFogR,uWd;uniform vec3 uWkR,uShR;uniform float uTime,uAmp,uLum,uCap,uBeat,uShOn;
out vec4 o;
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
${SKYF}
void main(){
 vec3 V=vWP-uCam;float d=length(V);V/=d;vec2 p=vWP.xz;vec3 N=normalize(vN);
 vec2 w=uWd,wx=vec2(-w.y,w.x),q=vec2(dot(p,w),dot(p,wx));
 vec4 a=texture(uNz,q*vec2(.074,.040)-vec2(uTime*.036,uTime*.004),-.9),b=texture(uNz,q*vec2(.0150,.0105)+vec2(-uTime*.0085,uTime*.0021)+.37,-.7);
 float g=clamp(vG*1.6,-.7,1.),near=1./(1.+d*.012),am=(.16+.24*uCap+.18*max(g,0.))*(.30+.70*near);
 vec2 r=((a.xy-.5)+(b.xy-.5)*.95)*2.*am;r=w*r.x+wx*r.y;
 vec3 n=normalize(vec3(N.x+r.x,N.y,N.z+r.y));
 float nv=max(dot(-V,n),0.),F=.035+.965*pow(1.-nv,4.6);F=min(F,.88);
 vec3 R=reflect(V,n),R2=R;R2.y=sqrt(R.y*R.y*.9+.030);R2=normalize(R2);vec3 rf=skyG(R2);rf=mix(rf,uC1*.9+uPk*.10,smoothstep(.02,-.22,R.y)*.55);
 float h=clamp(vWP.y/(uAmp*1.7+.05)+.5,0.,1.),dif=max(dot(n,uLight),0.);
 vec3 c=mix(uC0,uC1,clamp(smoothstep(.10,1.05,h)*.85+(b.a-.5)*.55,0.,1.))*(.70+.55*dif);
 /* hauts-fonds */float sd=40.;vec2 sq=(p-uShR.xy)*uShR.z;if(uShOn>.5&&sq.x>0.&&sq.y>0.&&sq.x<1.&&sq.y<1.)sd=texture(uSh,sq).r*40.;float sl=exp(-sd*.085);c=mix(c,uShal*(.62+.5*dif),sl*.85*smoothstep(40.,30.,sd));
 /* lumière à travers les crêtes */vec2 vh=normalize(V.xz);float tw=max(dot(vh,normalize(uSun.xz)),0.),cr=smoothstep(.50,1.,h);c+=uSss*cr*(.16+.58*tw*tw)*(1.-.45*nv)*uLum;
 c*=1.-.24*max(g,0.)+.10*max(-g,0.);
 if(vB.y>.5){float k=clamp(vB.x,0.,1.);vec3 t=mix(uC0*1.15,uC1*1.05,smoothstep(.02,.55,k));t=mix(t,uSss*.95,smoothstep(.22,.95,k)*.80);float ln=texture(uNz,vec2(p.y*.145,(p.x-uTime*13.)*.0105)).a*.62+texture(uNz,vec2(p.y*.41,(p.x-uTime*17.)*.019)).a*.38;t+=uSss*smoothstep(.50,.80,ln)*.40*smoothstep(.06,.5,k);t*=1.-.16*smoothstep(.52,.30,ln)*smoothstep(.06,.5,k);c=mix(c,t*(.74+.60*dif),smoothstep(.02,.14,k));F*=mix(1.,.26,smoothstep(.05,.4,k));}
 c=mix(c,rf*(.86+.14*uLum),F);
 /* soleil : chemin de lumière puis éclats */float rs=max(dot(R,uSun),0.),k2=mix(210.,64.,smoothstep(20.,220.,d)),su=vB.y>.5?.35:1.;c+=uSunC*(pow(rs,k2)*1.05+pow(rs,20.)*.13)*su;
 /* écume : des plaques déchirées, allongées dans le vent, trouées de bulles ; jamais un filet à mailles */vec2 pw=vec2(q.x*.55,q.y);vec4 e1=texture(uNz,pw*.052+vec2(-uTime*.004,.31),-.4),e2=texture(uNz,pw*.235+vec2(-uTime*.011,.13)+(e1.rg-.5)*.20,-.5);float la=texture(uNz,p*.61+vec2(uTime*.010,-uTime*.014)+(e2.rg-.5)*.16,-.3).b,lb=b.b,lace=.10+.46*smoothstep(.34,.88,e1.a*.55+e2.a*.62)+.42*(e2.a-.42)+.26*la;
 float cp=clamp(uCap*.95+g*1.1,0.,1.),wc=cp*smoothstep(.60,1.06,h+(b.a-.52)*.80),fo=smoothstep(1.05-wc*.62,1.30-wc*.62,lace+.10*wc);fo*=smoothstep(.02,.2,wc)*(1.-smoothstep(160.,320.,d));
 float br=clamp(vFo.x,0.,1.);fo=max(fo,smoothstep(1.02-br*.74,1.34-br*.74,lace)*smoothstep(0.,.12,br));if(vB.y>.5)fo=max(fo,smoothstep(.98-br*.98,1.16-br*.80,lace)*smoothstep(0.,.2,br));
 {float s2=sd+(b.a-.5)*3.,ph=s2*.72+uTime*1.05+lb*2.2;fo=max(fo,smoothstep(.62,.98,sin(ph))*(1.-smoothstep(1.5,10.,s2))*smoothstep(.35,.75,lace)*.9);fo=max(fo,1.-smoothstep(.3,1.5+la,s2));}
 {vec2 wq=(p-uWkR.xy)*uWkR.z+.5;vec2 e=min(wq,1.-wq);float ed=smoothstep(0.,.06,min(e.x,e.y));if(ed>0.){vec2 wk=texture(uWk,wq).rg*ed;float m=wk.r;fo=max(fo,smoothstep(1.05-m*1.15,1.22-m*.95,lace)*smoothstep(.02,.16,m));c+=uSss*m*.16;c*=1.-wk.g*.62;}}
 vec3 fc=mix(vec3(1.),uHz,.16)*(.62+.46*dif)*mix(.62,1.,uLum);c=mix(c,fc,clamp(fo,0.,1.)*(.66+.28*la));
 float f=smoothstep(uFogR.x,uFogR.y,d);c=mix(c,mix(uFog,uHz,.35),f*f*(3.-2.*f));
 o=vec4(c,1.);}`;
/* ---------- ciel : dégradé, soleil strié, nuages éclairés par la tranche ---------- */
const CIEL_FS=`#version 300 es
precision highp float;
in vec2 vUV;uniform sampler2D uNz;uniform vec3 uR,uU,uF,uSun,uZ,uMd,uPk,uHz;uniform vec2 uTan;uniform float uT,uNt,uCl,uDay,uBk;out vec4 o;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
${SKYF}
float cm(vec2 q){return texture(uNz,q).a*.62+texture(uNz,q*2.7+.31).a*.38;}
void main(){
 vec3 d=normalize(uF+vUV.x*uTan.x*uR+vUV.y*uTan.y*uU);float e=d.y;vec3 c=skyG(d);
 float sd=acos(clamp(dot(d,uSun),-1.,1.)),sr=mix(.155,.085,uDay);
 c+=mix(uHz,vec3(1.),.35)*(.26*exp(-sd*6.5)+.10*exp(-sd*2.2));
 float sm=1.-smoothstep(sr-.004,sr+.002,sd);
 if(sm>0.){float t=(d.y-uSun.y)/sr;vec3 sc=mix(vec3(1.,.95,.74),mix(vec3(1.,.30,.52),vec3(1.,.92,.70),uDay),clamp(.48-t*.72,0.,1.));float st=1.;if(t<.20&&uDay<.5){float s=fract(t*6.2-uT*.05);st=smoothstep(.13+(.20-t)*.36,.17+(.20-t)*.36,s);}c=mix(c,sc,st*sm);if(uBk>0.){float rm=smoothstep(sr*.80,sr,sd);c=mix(c,mix(vec3(.030,.004,.030),vec3(1.,.50,.20),rm*rm*rm),sm*uBk);}}
 if(uBk>0.){float q=max(sd-sr,0.);c+=vec3(1.,.46,.18)*uBk*(1.-sm)*(exp(-q*34.)*.95+exp(-q*7.)*.30*(.85+.15*sin(atan(d.y-uSun.y,dot(d,normalize(vec3(uSun.z,0.,-uSun.x))))*9.+uT*.5)));}
 if(uCl>0.&&e>.004){
  /* voiles hauts */vec2 q=d.xz/(e+.16);float ci=texture(uNz,vec2(q.x*.020+uT*.0006,q.y*.062)).a;ci=smoothstep(.50,.86,ci)*smoothstep(.10,.34,e)*(1.-smoothstep(.55,.95,e));c=mix(c,mix(uMd,uHz,.62)*1.06,ci*.34);
  /* cumulus bas, liseré vers le soleil */float an=atan(d.x,d.z),sa=atan(uSun.x,uSun.z);vec2 k=vec2(an*.318,e*1.55);k.x+=uT*.00045;float be=smoothstep(.0,.045,e)*(1.-smoothstep(.10,.34,e));float n=cm(k),th=.56-.10*(1.-smoothstep(.02,.20,e));float cl=smoothstep(th,th+.09,n)*be;
  float sx=sin(sa-an);vec2 ls=normalize(vec2(sx,uSun.y-e+.05))*.020;float n2=cm(k+ls),li=clamp((n-n2)*5.5+.42,0.,1.);float nr=exp(-sd*1.25);vec3 sh=mix(uMd,uPk,.38)*.86,hi=mix(uHz,vec3(1.),.35);vec3 cc=mix(sh,hi,li*(.40+.60*nr));c=mix(c,cc,cl*.86);}
 if(uNt>0.&&e>.05){float an=atan(d.x,d.z),w=(texture(uNz,vec2(an*.16+uT*.004,uT*.005)).a-.5)*.42,y=e-.20-w,band=smoothstep(0.,.02,y)*exp(-y*6.5),ray=.50+.50*texture(uNz,vec2(an*1.3+uT*.012,uT*.01)).a;c+=mix(vec3(.10,.95,.72),vec3(.85,.20,.80),clamp(y*4.,0.,1.))*band*ray*.46*uNt;
  float k=floor(uT/5.),ph=fract(uT/5.)*6.;if(ph<1.){float a0=h1(vec2(k,1.))*6.28;vec3 s0=normalize(vec3(cos(a0),.55+.3*h1(vec2(k,2.)),sin(a0))),dr=normalize(vec3(-sin(a0),-.35,cos(a0))),hp=normalize(s0+dr*ph*.5),dl=d-hp;float al=-dot(dl,dr),pr=length(dl+dr*al);c+=vec3(1.,.95,1.)*step(0.,al)*exp(-al*14.)*exp(-pr*420.)*sin(ph*3.14);}}
 if(e>.10&&uDay<.5){vec3 q=d*150.,i=floor(q);float h=fract(sin(dot(i,vec3(12.9898,78.233,37.719)))*43758.5453);if(h>.9955){vec3 f=fract(q)-.5;float s=max(0.,1.-length(f)*2.6);c+=vec3(.92,.86,1.)*s*s*min(1.,(e-.10)*3.2)*(.60+.40*sin(uT*2.4+h*900.))*(1.15+uNt*.8);}}
 c+=(h1(gl_FragCoord.xy)-.5)/190.;o=vec4(c,1.);}`;
/* ---------- carte d'écume autour du joueur : sillages, impacts, ombres ---------- */
const WK={N:512,size:104,t:null,f:null,p:null,vao:null,b:null,cap:26000,d:null,n:0,cx:0,cz:0,trk:new Map(),ring:[],last:0};
const WKP_VS=`#version 300 es
in vec2 aP;in vec2 aF;uniform vec3 uR;out vec2 vF;void main(){vF=aF;gl_Position=vec4((aP-uR.xy)*uR.z*2.,0.,1.);}`,WKP_FS=`#version 300 es
precision mediump float;in vec2 vF;out vec4 o;void main(){o=vec4(vF,0.,1.);}`;
const MER={ok:false,p:null,sky:null,vao:null,sh:null,shL:null,shR:[0,0,1],shOn:0,beat:0};
function merInit(){nzMake();MER.p=mkProg(MER_VS,MER_FS);MER.sky=mkProg(SKY_VS,CIEL_FS);WK.p=mkProg(WKP_VS,WKP_FS);
 WK.t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,WK.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,WK.N,WK.N,0,gl.RG,gl.UNSIGNED_BYTE,null);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);WK.f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,WK.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,WK.t,0);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw new Error('écume');gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 WK.d=new Float32Array(WK.cap*4);WK.vao=gl.createVertexArray();gl.bindVertexArray(WK.vao);WK.b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,WK.b);gl.bufferData(gl.ARRAY_BUFFER,WK.d.byteLength,gl.DYNAMIC_DRAW);for(const[n,o]of[['aP',0],['aF',8]]){const l=gl.getAttribLocation(WK.p.p,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,16,o);}gl.bindVertexArray(null);
 const q=gl.createTexture();MER.sh=q;gl.bindTexture(gl.TEXTURE_2D,q);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,1,1,0,gl.RED,gl.UNSIGNED_BYTE,new Uint8Array([255]));for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.bindTexture(gl.TEXTURE_2D,null);
 /* le ciel garde son triangle plein écran, l'eau son maillage : mêmes positions, emplacements relus */MER.ok=true;}
function wkV(x,z,f,g){const i=WK.n*4;WK.d[i]=x;WK.d[i+1]=z;WK.d[i+2]=f;WK.d[i+3]=g;WK.n++;}
function wkQuad(a,b,c,d,fa,fb,fc,fd,g){if(WK.n+6>WK.cap)return;wkV(a[0],a[1],fa,g);wkV(b[0],b[1],fb,g);wkV(c[0],c[1],fc,g);wkV(a[0],a[1],fa,g);wkV(c[0],c[1],fc,g);wkV(d[0],d[1],fd,g);}
/* chaque rider laisse sa trace : un cœur d'écume et deux moustaches qui s'écartent */
function wakeTrack(key,x,y,z,k){let q=WK.trk.get(key);const T=S.time;if(!q||T<q.t||Math.hypot(x-q.x,z-q.z)>14){q={p:[],x,z,t:T,air:false,v:0,h:0};WK.trk.set(key,q);}const w=waveH(x,z,T),up=y-w>.45,dt=T-q.t,mv=Math.hypot(x-q.x,z-q.z);if(up)q.h=Math.max(q.h,y-w);
 if(q.air&&!up){wakeRing(x,z,clamp(.6+q.h*.22,.7,2.2));q.h=0;}q.air=up;
 if(mv>.55||dt>.5){if(dt>0)q.v=mv/dt;q.p.push(up||q.v<1.2?null:[x,z,T,clamp(q.v/11,.15,1.15)*(k||1)]);q.x=x;q.z=z;q.t=T;while(q.p.length&&(q.p.length>96||q.p[0]===null||T-q.p[0][2]>5.2))q.p.shift();}q.s=T;}
function wakeRing(x,z,k){WK.ring.push({x,z,t:S.time,k});if(WK.ring.length>14)WK.ring.shift();}
function wakePass(){if(!MER.ok)return;const T=S.time;WK.n=0;if(T<WK.last-.5){WK.trk.clear();WK.ring.length=0;}WK.last=T;const tx=WK.size/WK.N,f=V.sub(S.cam.tgt,S.cam.eye),fl=Math.hypot(f[0],f[2])||1,ox=S.mode==='menu'?S.pos[0]:S.cam.eye[0]+f[0]/fl*36,oz=S.mode==='menu'?S.pos[2]:S.cam.eye[2]+f[2]/fl*36;WK.cx=Math.round(ox/tx)*tx;WK.cz=Math.round(oz/tx)*tx;
 for(const[k,q]of WK.trk){if(T-q.s>6){WK.trk.delete(k);continue;}const P=q.p;let A=null;for(let i=0;i<P.length;i++){const a=P[i];if(!a){A=null;continue;}const nx=P[i+1]||(i===P.length-1&&!q.air?[q.x,q.z,T,a[3]]:null),pv=P[i-1]||a,r=nx||a,dx=r[0]-pv[0],dz=r[1]-pv[1],l=Math.hypot(dx,dz)||1,sx=-dz/l,sz=dx/l,t=T-a[2],v=a[3],lf=1-t/5.2;if(lf<=0){A=null;continue;}
   const c=Math.pow(lf,1.3)*v,hw=.20+.34*Math.sqrt(t)*(.5+v*.5),ar=.30+t*.95*v,aw=.16+t*.07,ai=Math.pow(Math.max(0,1-t/3.1),1.2)*v*.95,at=u=>[a[0]+sx*u,a[1]+sz*u],L=[at(-ar-aw),at(-ar),at(-ar+aw),at(-hw),at(0),at(hw),at(ar-aw),at(ar),at(ar+aw)],I=[0,ai,0,c*.10,c,c*.10,0,ai,0];
   if(A){for(const[u,w]of[[0,1],[1,2],[3,4],[4,5],[6,7],[7,8]])wkQuad(A.L[u],A.L[w],L[w],L[u],A.I[u],A.I[w],I[w],I[u],0);}A={L,I};}}
 for(const r of WK.ring){const t=(T-r.t)/1.7;if(t<0||t>1)continue;const R=r.k*(.5+3.2*Math.pow(t,.55)),w=r.k*(.5+.55*t),i=Math.pow(1-t,1.4);for(let j=0;j<18;j++){const a=j/18*6.2832,b=(j+1)/18*6.2832,p=(q,u)=>[r.x+Math.cos(q)*u,r.z+Math.sin(q)*u],i0=Math.max(.02,R-w),i2=R+w*.35;wkQuad(p(a,i0),p(b,i0),p(b,R),p(a,R),i*.25,i*.25,i,i,0);wkQuad(p(a,R),p(b,R),p(b,i2),p(a,i2),i,i,0,0,0);}}
 if(typeof wakeMore==='function')wakeMore(T);
 gl.bindFramebuffer(gl.FRAMEBUFFER,WK.f);gl.viewport(0,0,WK.N,WK.N);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);
 if(WK.n){gl.enable(gl.BLEND);gl.blendEquation(gl.MAX);gl.useProgram(WK.p.p);gl.uniform3f(WK.p.u.uR,WK.cx,WK.cz,1/WK.size);gl.bindBuffer(gl.ARRAY_BUFFER,WK.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,WK.d,0,WK.n*4);gl.bindVertexArray(WK.vao);gl.drawArrays(gl.TRIANGLES,0,WK.n);gl.blendEquation(gl.FUNC_ADD);gl.disable(gl.BLEND);}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindVertexArray(null);}
/* ---------- carte des rivages : distance à la terre, calculée par tranches ---------- */
const SHN=160;let SHB=null;
function shoreStart(){const l=LVL;MER.shOn=0;SHB=null;MER.shL=l;if(!l||l.only==='sky')return;let x0=-430,x1=430,z0=-430,z1=430;if(l.chan&&l.chan.cl){x0=z0=1e9;x1=z1=-1e9;for(const[a,b]of l.chan.cl){x0=Math.min(x0,a);x1=Math.max(x1,a);z0=Math.min(z0,b);z1=Math.max(z1,b);}x0-=110;x1+=110;z0-=110;z1+=110;}else if(l.lake){let m=0;for(let i=0;i<24;i++)m=Math.max(m,lakeRho(l.lake,i/24*6.283));m+=60;x0=z0=-m;x1=z1=m;}const s=Math.max(x1-x0,z1-z0),cx=(x0+x1)/2,cz=(z0+z1)/2;SHB={l,x:cx-s/2,z:cz-s/2,s,y:0,d:new Uint8Array(SHN*SHN)};}
function shoreStep(){if(MER.shL!==LVL)shoreStart();if(!SHB)return;const b=SHB,t0=performance.now();while(b.y<SHN&&performance.now()-t0<2.2){const z=b.z+(b.y+.5)/SHN*b.s,o=b.y*SHN;for(let i=0;i<SHN;i++)b.d[o+i]=clamp(landD(b.x+(i+.5)/SHN*b.s,z,0)/40*255,0,255);b.y++;}if(b.y>=SHN){gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,MER.sh);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,SHN,SHN,0,gl.RED,gl.UNSIGNED_BYTE,b.d);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.activeTexture(gl.TEXTURE0);MER.shR=[b.x,b.z,1/b.s];MER.shOn=1;SHB=null;}}
/* ---------- dessin ---------- */
function merTex(){gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,NZ.t);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,WK.t);gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,MER.sh);gl.activeTexture(gl.TEXTURE0);}
function merDraw(M){const P=MER.p,u=P.u,t=look(),e=LVL,m=e.beach;gl.useProgram(P.p);merTex();gl.uniform1i(u.uNz,3);gl.uniform1i(u.uWk,4);gl.uniform1i(u.uSh,5);gl.uniformMatrix4fv(u.uVP,false,window.LASTVP);gl.uniformMatrix4fv(u.uM,false,M);gl.uniform1f(u.uTime,S.time);gl.uniform4fv(u.uWv,_wv);gl.uniform2fv(u.uWp,_wp);let v=0;for(const w of WAVES)v+=w.A;gl.uniform1f(u.uAmp,Math.max(.12,v));gl.uniform4f(u.uBig,BIGW.x,BIGW.z,BIGW.on?BIGW.a:0,BIGW.on?1:0);
 m?(gl.uniform4f(u.uBeach,m.n[0],m.n[1],m.off,m.gain),gl.uniform3f(u.uBD,m.D[0],m.D[1],m.D[2])):gl.uniform4f(u.uBeach,0,0,0,0);gl.uniform4fv(u.uGust,_g6);
 gl.uniform3fv(u.uCam,S.cam.eye);gl.uniform3fv(u.uLight,t.LIGHT);gl.uniform3fv(u.uSun,t.SUN);gl.uniform3fv(u.uFog,t.fog);gl.uniform2f(u.uFogR,t.fogR[0],t.fogR[1]);gl.uniform3fv(u.uC0,t.watC[0]);gl.uniform3fv(u.uC1,t.watC[1]);gl.uniform3fv(u.uSss,t.sss||t.watC[1]);gl.uniform3fv(u.uShal,t.shal||t.watC[1]);gl.uniform3fv(u.uGrid,t.watC[2]);
 gl.uniform3fv(u.uZ,t.skyC[0]);gl.uniform3fv(u.uMd,t.skyC[1]);gl.uniform3fv(u.uPk,t.skyC[2]);gl.uniform3fv(u.uHz,t.skyC[3]);const nt=t.night?.45:stormy()?.5:1;gl.uniform3f(u.uSunC,1*nt,.90*nt,.72*nt);gl.uniform2f(u.uWd,WB[0]/WBm,WB[2]/WBm);gl.uniform1f(u.uCap,clamp((WBm-5.5)/8,.04,.8));gl.uniform1f(u.uLum,Math.min(1,t.lum||1));gl.uniform1f(u.uBeat,MER.beat);gl.uniform3f(u.uWkR,WK.cx,WK.cz,1/WK.size);gl.uniform3fv(u.uShR,MER.shR);gl.uniform1f(u.uShOn,MER.shOn);
 gl.bindVertexArray(WATER.vao);gl.drawElements(gl.TRIANGLES,WATER.n,gl.UNSIGNED_INT,0);gl.useProgram(PR);}
window.skyPass=function(R,Uu,F,tx,ty,t,a){if(!MER.ok)return false;const P=MER.sky,u=P.u;gl.useProgram(P.p);merTex();gl.uniform1i(u.uNz,3);gl.bindVertexArray(SKYQ);gl.uniform3fv(u.uR,R);gl.uniform3fv(u.uU,Uu);gl.uniform3fv(u.uF,F);gl.uniform3fv(u.uSun,t.SUN);gl.uniform3fv(u.uZ,t.skyC[0]);gl.uniform3fv(u.uMd,t.skyC[1]);gl.uniform3fv(u.uPk,t.skyC[2]);gl.uniform3fv(u.uHz,t.skyC[3]);gl.uniform1f(u.uT,a%3600);gl.uniform1f(u.uNt,t.aur||0);gl.uniform1f(u.uCl,CFG.q===1?0:1);gl.uniform1f(u.uDay,t.SUN[1]>.5?1:0);gl.uniform1f(u.uBk,t.bk||0);gl.uniform2f(u.uTan,tx,ty);gl.drawArrays(gl.TRIANGLES,0,3);return true;};
/* lumière du décor : même soleil et même ciel que les personnages */
window.envPR=function(){if(!U.uAmbS)return;litEnv();const E=LENV,k=LVL&&LVL.ambK||1;gl.uniform3fv(U.uAmbS,V.mul(E.sky,k));gl.uniform3fv(U.uAmbG,V.mul(E.gnd,k));gl.uniform3fv(U.uSunL,E.sun);};
{const _d=draw;draw=function(m,M,t,a,em,w){if(m===WATER&&w&&MER.ok){merDraw(M);return;}return _d.apply(this,arguments);};
 try{merInit();}catch(e){MER.ok=false;console.warn('mer',e.message);}
 const _r=render;render=function(){if(MER.ok){try{shoreStep();wakePass();}catch(e){MER.ok=false;console.warn('mer',e.message);}}return _r.apply(this,arguments);};}
/* maillage de l'eau : deux fois plus fin près du joueur, de plus en plus lâche au loin */
{const _b=buildWater;buildWater=function(e){if(!MER.ok)return _b(e);freeMesh(WATER);const ax=[];const near=Math.min(28,e*.8),s=e/2*4;for(let x=0;x<near;x+=2)ax.push(x);for(let x=Math.ceil(near/4)*4;x<=s;x+=4)ax.push(x);let o=4.6,a=s;while(a<1500){a+=o;ax.push(a);o*=1.27;}const r=[...ax.slice(1).reverse().map(x=>-x),...ax],c=r.length,l=new Float32Array(c*c*3),f=new Float32Array(c*c*3).fill(1),u=new Uint32Array((c-1)*(c-1)*6);for(let b=0;b<c;b++)for(let h=0;h<c;h++){const T=(b*c+h)*3;l[T]=r[h];l[T+2]=r[b];}let p=0;for(let b=0;b<c-1;b++)for(let h=0;h<c-1;h++){const T=b*c+h,d=T+1,g=T+c,y=g+1;(h+b)%2?u.set([T,d,y,T,y,g],p):u.set([T,d,g,d,y,g],p);p+=6;}WATER=mkMesh(l,f,u);};buildWater(typeof gridN==='number'&&gridN?gridN:36);}
