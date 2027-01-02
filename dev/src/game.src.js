"use strict";
const $ = (e) => document.querySelector(e), $$ = (e) => [...document.querySelectorAll(e)], clamp = (e, t, n) => e < t ? t : e > n ? n : e, lerp = (e, t, n) => e + (t - e) * n, damp = (e, t, n, s) => e + (t - e) * (1 - Math.exp(-n * s)), ease = (e) => e < 0 ? 0 : e > 1 ? 1 : e * e * (3 - 2 * e), sst = (e, t, n) => ease((n - e) / (t - e)), wrapA = (e) => Math.atan2(Math.sin(e), Math.cos(e)), V = { add: (e, t) => [e[0] + t[0], e[1] + t[1], e[2] + t[2]], sub: (e, t) => [e[0] - t[0], e[1] - t[1], e[2] - t[2]], mul: (e, t) => [e[0] * t, e[1] * t, e[2] * t], madd: (e, t, n) => [e[0] + t[0] * n, e[1] + t[1] * n, e[2] + t[2] * n], dot: (e, t) => e[0] * t[0] + e[1] * t[1] + e[2] * t[2], cross: (e, t) => [e[1] * t[2] - e[2] * t[1], e[2] * t[0] - e[0] * t[2], e[0] * t[1] - e[1] * t[0]], len: (e) => Math.hypot(e[0], e[1], e[2]), norm: (e) => {
  const t = Math.hypot(e[0], e[1], e[2]) || 1;
  return [e[0] / t, e[1] / t, e[2] / t];
}, lerp: (e, t, n) => [e[0] + (t[0] - e[0]) * n, e[1] + (t[1] - e[1]) * n, e[2] + (t[2] - e[2]) * n], rot: (e, t, n) => {
  const s = Math.cos(n), o = Math.sin(n), a = V.dot(e, t), i = V.cross(t, e);
  return [e[0] * s + i[0] * o + t[0] * a * (1 - s), e[1] * s + i[1] * o + t[1] * a * (1 - s), e[2] * s + i[2] * o + t[2] * a * (1 - s)];
} }, UP = [0, 1, 0];
function rgb2hsl(e, t, n) {
  const s = Math.max(e, t, n), o = Math.min(e, t, n), a = (s + o) / 2;
  let i = 0, r = 0;
  if (s !== o) {
    const c = s - o;
    r = a > 0.5 ? c / (2 - s - o) : c / (s + o), i = s === e ? (t - n) / c + (t < n ? 6 : 0) : s === t ? (n - e) / c + 2 : (e - t) / c + 4, i *= 60;
  }
  return [i, r, a];
}
function hsl2rgb(e, t, n) {
  const s = (o) => {
    const a = (o + e / 30) % 12, i = t * Math.min(n, 1 - n);
    return n - i * Math.max(-1, Math.min(a - 3, 9 - a, 1));
  };
  return [s(0), s(8), s(4)];
}
const hueD = (e, t) => {
  const n = Math.abs(e - t) % 360;
  return n > 180 ? 360 - n : n;
};
function mute(e, t, n) {
  let [s, o, a] = rgb2hsl(e[0], e[1], e[2]);
  return o *= t, a > n && (a = n + (a - n) * 0.4), hsl2rgb(s, o, a);
}
function soft(e) {
  const [t, n, s] = rgb2hsl(e[0], e[1], e[2]);
  return n < 0.35 || s < 0.12 || hueD(t, 332) < 20 || hueD(t, 187) < 16 ? e : mute(e, 0.42, 0.66);
}
const hx0 = (e) => [parseInt(e.slice(1, 3), 16) / 255, parseInt(e.slice(3, 5), 16) / 255, parseInt(e.slice(5, 7), 16) / 255], hx = (e) => soft(hx0(e)), LS = { get(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}, set(e, t) {
  try {
    localStorage.setItem(e, t);
  } catch {
  }
} };
function rng(e) {
  let t = e >>> 0;
  return () => {
    t |= 0, t = t + 1831565813 | 0;
    let n = Math.imul(t ^ t >>> 15, 1 | t);
    return n = n + Math.imul(n ^ n >>> 7, 61 | n) ^ n, ((n ^ n >>> 14) >>> 0) / 4294967296;
  };
}
function persp(e, t, n, s) {
  const o = 1 / Math.tan(e / 2), a = 1 / (n - s);
  return new Float32Array([o / t, 0, 0, 0, 0, o, 0, 0, 0, 0, (s + n) * a, -1, 0, 0, 2 * s * n * a, 0]);
}
function lookAt(e, t, n) {
  const s = V.norm(V.sub(e, t)), o = V.norm(V.cross(n, s)), a = V.cross(s, o);
  return new Float32Array([o[0], a[0], s[0], 0, o[1], a[1], s[1], 0, o[2], a[2], s[2], 0, -V.dot(o, e), -V.dot(a, e), -V.dot(s, e), 1]);
}
function mmul(e, t) {
  const n = new Float32Array(16);
  for (let s = 0; s < 4; s++) for (let o = 0; o < 4; o++) {
    let a = 0;
    for (let i = 0; i < 4; i++) a += e[i * 4 + o] * t[s * 4 + i];
    n[s * 4 + o] = a;
  }
  return n;
}
function rotZM(e) {
  const t = Math.cos(e), n = Math.sin(e);
  return new Float32Array([t, n, 0, 0, -n, t, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
}
const _MP = [];
for (let e = 0; e < 8; e++) _MP.push(new Float32Array(16));
let _mpi = 0;
function basisM(e, t, n, s) {
  const o = _MP[_mpi = _mpi + 1 & 7];
  return o[0] = e[0], o[1] = e[1], o[2] = e[2], o[3] = 0, o[4] = t[0], o[5] = t[1], o[6] = t[2], o[7] = 0, o[8] = n[0], o[9] = n[1], o[10] = n[2], o[11] = 0, o[12] = s[0], o[13] = s[1], o[14] = s[2], o[15] = 1, o;
}
const IDM = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
function segBasis(e, t) {
  const n = V.sub(t, e), s = V.len(n) || 1e-4, o = V.mul(n, 1 / s), a = Math.abs(o[1]) < 0.9 ? UP : [1, 0, 0], i = V.norm(V.cross(a, o));
  return [i, V.cross(o, i), o, s];
}
function segM(e, t, n, s) {
  const [o, a, i, r] = segBasis(e, t);
  return basisM(V.mul(o, n), V.mul(a, s), V.mul(i, r), e);
}
function segMo(e, t, n, s, o) {
  const a = V.sub(t, e), i = V.len(a) || 1e-4, r = V.mul(a, 1 / i), c = V.norm(V.madd(n, r, -V.dot(n, r))), l = V.cross(r, c);
  return basisM(V.mul(c, s), V.mul(l, o), V.mul(r, i), e);
}
function trM(e, t = 1) {
  return basisM([t, 0, 0], [0, t, 0], [0, 0, t], e);
}
const cv = $("#gl"), hud = $("#hud"), ctx = hud.getContext("2d"), gl = cv.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "high-performance" });
if (!gl) throw $("#err").style.display = "flex", new Error("no webgl2");
const VS = `#version 300 es
precision highp float;
in vec3 aPos;in vec4 aCol;in vec4 aNor;
uniform mat4 uVP,uM;uniform float uWater,uTime;uniform vec4 uWv[4];uniform vec2 uWp[4];uniform vec4 uBeach;uniform vec3 uBD;uniform vec4 uGust[6];uniform vec4 uBig;
out vec3 vCol;out vec3 vWP;out vec2 vFo;out float vG;out vec2 vB;out vec3 vN;out vec3 vOP;out float vAo;flat out float vMt;
float bigH(vec2 p){float s=p.x-uBig.x,q=p.y-uBig.y;float k=q<0.?mix(.55,1.,smoothstep(-130.,-14.,q)):mix(1.,.42,smoothstep(2.,46.,q));float f=s>0.?exp(-s*s/430.):exp(-s*s/2600.);float t=(s-44.)/13.;return uBig.z*(k*f-.07*exp(-t*t));}
float waveH(vec2 p,out vec2 fo){
 float d=1e4,fade=1.,sh=1.,c=0.,brk=0.;
 if(uBeach.w>0.){d=dot(uBeach.xy,p)-uBeach.z;fade=smoothstep(0.,uBD.z,d);float q=1.-smoothstep(uBD.y,uBD.x,d);sh=mix(1.,uBeach.w,q);
  if(uBeach.w>1.01){c=.6*q;brk=1.-smoothstep(uBD.y,uBD.y+70.,d);}}
 float h=0.,hs=0.,as=0.;
 for(int i=0;i<4;i++){vec4 w=uWv[i];float s=sin(w.z*dot(w.xy,p)-sqrt(9.81*w.z)*uTime+uWp[i].x);float sw=uWp[i].y;
  float a=w.w*mix(1.,sh,sw);float e=a*(s+c*sw*(s*s-.5));h+=e;hs+=e*sw;as+=a*sw;}
 fo=vec2(brk*smoothstep(.15,.7,hs/max(as,.01))*step(2.,d),uBeach.w>0.?1.-smoothstep(0.,7.,d):0.);
 return h*fade;}
void main(){vec3 q0=aPos;vMt=floor(aNor.w*127.+.5);vAo=aCol.a;vN=mat3(uM)*aNor.xyz;vOP=aPos;vec4 wp=uM*vec4(q0,1.);if(vMt==8.){float k=1.-aCol.a;vAo=1.;float a=wp.x*.07+wp.z*.05;wp.x+=(sin(uTime*1.25+a)+.45*sin(uTime*2.9+a*3.))*k*.34;wp.z+=cos(uTime*1.05+a*1.3)*k*.26;wp.y+=sin(uTime*1.6+a*2.)*k*.14;}vFo=vec2(0.);vG=0.;vB=vec2(0.);if(uWater>.5){wp.y=waveH(wp.xz,vFo);if(uBig.z>.01){float bh=bigH(wp.xz);wp.y+=bh;vB=vec2(bh/uBig.z,uBig.w);float s=wp.x-uBig.x,q=wp.z-uBig.y;vFo.x=max(vFo.x,smoothstep(-3.,5.,q)*smoothstep(-18.,-5.,s)*(1.-smoothstep(20.,31.,s))*(1.-smoothstep(60.,150.,q)*.5));vFo.x=max(vFo.x,(1.-smoothstep(0.,3.4,abs(s+1.5)))*smoothstep(-70.,-8.,q)*.9);}for(int i=0;i<6;i++){vec4 G=uGust[i];float dd=length(wp.xz-G.xy);vG+=G.w*(1.-smoothstep(G.z*.45,G.z,dd));}}vWP=wp.xyz;vCol=aCol.rgb;gl_Position=uVP*wp;}`, FS = `#version 300 es
precision highp float;
in vec3 vCol;in vec3 vWP;in vec2 vFo;in float vG;in vec2 vB;in vec3 vN;in vec3 vOP;in float vAo;flat in float vMt;uniform sampler2D uDet,uDetN;uniform vec3 uRimC;uniform vec2 uNi;
uniform vec3 uTint,uCam,uLight,uSun,uFog,uWc0,uWc1,uGrid;uniform vec2 uFogR,uWd;uniform float uAlpha,uEmis,uWater,uCap,uTime,uAmp,uLum;uniform vec3 uRefl;uniform vec3 uAmbS,uAmbG,uSunL;
out vec4 o;
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec4 decor(vec3 gn,vec3 vd){
 float nq=dot(vN,vN);vec3 n=nq>.2?vN/sqrt(nq):gn;if(dot(n,gn)<0.)n=-n;
 float d=length(vWP-uCam),mt=vMt,gl=0.,tr=0.,sh=40.,em=0.;vec3 base=vCol*uTint,emc=vec3(0.);
 if(mt>.5&&mt<20.){
  bool top=abs(n.y)>.68;vec2 uv=top?vOP.xz:(abs(n.x)>abs(n.z)?vOP.zy:vOP.xy);
  float lb=log2(max(d,1.)*.36)+.6*log2(1./max(.22,abs(dot(gn,vd))));
  float near=1.-smoothstep(60.,220.,d);
  if(mt==7.){gl=.9;sh=90.;float lw=step(1.28,vCol.r+vCol.g*.6);em=lw*uNi.x*.72;emc=vCol;}
  else if(mt==18.){em=1.;emc=vCol*1.15;base*=.4;}
  else if(mt==10.){vec4 t=textureLod(uDet,uv*.10,lb-3.3);base*=.93+.14*t.r;gl=.5;sh=60.;}
  else if(mt==11.){/* façade : fenêtres allumées ou non */
   if(!top){vec2 q=vec2((abs(n.x)>abs(n.z)?vOP.z:vOP.x)/2.5,vOP.y/3.2);vec2 id=floor(q),f=fract(q);float s0=floor(vCol.r*61.+vCol.b*37.);float h=hash(id+s0),w=smoothstep(.13,.20,f.x)*(1.-smoothstep(.80,.87,f.x))*smoothstep(.22,.30,f.y)*(1.-smoothstep(.78,.86,f.y));
    float fa=1.-smoothstep(170.,520.,d);w=mix(.30,w,fa);float lit=mix(.34,step(.62,h),fa);vec3 wc=mix(vec3(1.,.74,.40),mix(vec3(.55,.85,1.),vec3(1.,.55,.75),step(.5,hash(id+9.))),step(.8,hash(id+3.)));
    base=mix(base*(.94+.1*step(.5,f.y)),vec3(.10,.10,.20),w*.72);em=w*lit*uNi.x;emc=wc;gl=w*.5;}
   else base*=.8;}
  else{
   vec2 s=mt==1.||mt==13.||mt==14.?vec2(.040,.19):mt==2.?vec2(.034,.31):mt==3.?vec2(.030,.42):mt==9.?vec2(.018,.16):vec2(.060,.33);
   vec4 a=textureLod(uDet,uv*s.x,lb+log2(s.x)),b=textureLod(uDet,uv*s.y,lb+log2(s.y));
   vec4 nm=textureLod(uDetN,uv*s.y,lb+log2(s.y))*2.-1.;vec4 nl=textureLod(uDetN,uv*s.x,lb+log2(s.x))*2.-1.;float bk=0.;
   float wet=1.-smoothstep(.10,.95,vWP.y+(a.r-.5)*.9);
   if(mt==1.){vec2 ru=top?uv*.050:vec2(uv.x*.046,uv.y*.017);vec4 r1=textureLod(uDet,ru,lb-4.6);nl=textureLod(uDetN,ru,lb-4.6)*2.-1.;float st=sin(vOP.y*.95+a.r*6.+uv.x*.04);base*=(.60+.76*a.r)*(.80+.40*b.g)*(.76+.24*smoothstep(.02,.30,r1.b))*(1.+.08*st);bk=.95;
    float ms=smoothstep(.45,.80,n.y+(a.g-.5)*.9)*uNi.y;base=mix(base,vec3(.30,.46,.20)*(.55+.9*b.g),ms*.85);base*=mix(1.,.42,wet);base=mix(base,vec3(.16,.24,.12),wet*.35);gl=wet*.55;sh=36.;}
   else if(mt==13.){/* craie */float st=fract(vOP.y*.13+a.r*.55+.04*sin(uv.x*.11));float fl=smoothstep(.0,.03,st)*(1.-smoothstep(.04,.09,st))*smoothstep(.35,.62,b.r);base*=(.80+.36*a.r)*(.90+.18*b.g);base=mix(base,base*vec3(.66,.64,.70),fl*.6);float er=textureLod(uDet,vec2(uv.x*.11,uv.y*.012),lb-3.2).r;base*=.78+.44*er;bk=.8;base*=mix(1.,.5,wet);gl=wet*.4;}
   else if(mt==14.){/* pierres taillées */vec2 q=vec2(uv.x/1.55,uv.y/.74);float rw=floor(q.y);q.x+=.5*mod(rw,2.)+.21*sin(rw*3.7);vec2 f=fract(q);float h=hash(vec2(floor(q.x),rw));float m=smoothstep(0.,.045,f.x)*smoothstep(0.,.045,1.-f.x)*smoothstep(0.,.08,f.y)*smoothstep(0.,.08,1.-f.y);m=mix(1.,m,near);base*=(.80+.34*h)*(.72+.5*a.r)*(.84+.3*b.g)*mix(.50,1.,m);bk=.7;base*=mix(1.,.45,wet);base=mix(base,vec3(.15,.25,.14),wet*.35);gl=wet*.5;}
   else if(mt==2.){base*=(.62+.74*a.r)*(.70+.58*b.g);base=mix(base,base*vec3(1.35,1.16,.72),smoothstep(.50,.78,a.g)*.55);bk=.85;tr=.22;}
   else if(mt==3.){float rp=sin(uv.y*3.1+a.r*9.)*.5+.5;base*=(.88+.22*a.r)*(.90+.18*b.g)*(1.-.07*rp*near);base*=mix(1.,.56,wet);gl=wet*.55;sh=26.;bk=.40*(1.-wet*.6);}
   else if(mt==4.){base*=(.86+.26*a.r)*(.94+.11*b.g);base*=mix(.80,1.,smoothstep(0.,2.6,vAo*3.));bk=.22;}
   else if(mt==5.){float r=vOP.y*3.1,fy=fract(r);float cx=fract(uv.x*2.3+.5*mod(floor(r),2.));float t=mix(1.,(.62+.46*smoothstep(0.,.32,fy))*(.84+.18*smoothstep(0.,.14,cx)*smoothstep(0.,.14,1.-cx)),near);base*=t*(.80+.40*a.r)*(.88+.24*hash(vec2(floor(uv.x*2.3+.5*mod(floor(r),2.)),floor(r))));bk=.35;}
   else if(mt==6.){vec4 g=textureLod(uDet,vec2(uv.x*.55,uv.y*.045),lb-1.2);float pl=fract(uv.x*1.5);float ln=mix(1.,smoothstep(0.,.07,pl)*smoothstep(0.,.07,1.-pl)*.35+.65,near);base*=(.68+.58*g.r)*ln*(.9+.2*hash(vec2(floor(uv.x*1.5),2.)));bk=.3;}
   else if(mt==8.){float lf=textureLod(uDet,uv*.95,lb).g;base*=(.74+.40*a.r)*(.62+.72*mix(.5,lf,near));bk=.9;tr=.62;gl=.10;}
   else if(mt==9.){base*=.90+.16*a.r;bk=.55;gl=.10;}
   else if(mt==12.){base*=.95+.09*a.r;tr=.85;}
   else if(mt==15.){/* cascade */float t=uTime;vec4 w1=textureLod(uDet,vec2(uv.x*.16,uv.y*.035+t*.34),lb-2.2),w2=textureLod(uDet,vec2(uv.x*.37+.3,uv.y*.06+t*.52),lb-1.2);float f=smoothstep(.32,.78,w1.r*.6+w2.g*.5);base=mix(base*.72,vec3(.97,.99,1.),f*.85);gl=.25;tr=.3;}
   else if(mt==16.){/* nuage */base*=.93+.12*a.r;tr=.45;}
   else {base*=(.90+.20*a.r)*(.95+.09*b.g);bk=.18;gl=.06;}
   if(bk>.01){bool rk=mt==1.||mt==9.;vec2 g=(rk?nm.zw*.85+nl.xy*1.05:nm.zw*.9+nl.zw*.5)*bk*(.35+.65*near);n=normalize(n-(top?vec3(g.x,0.,g.y):abs(n.x)>abs(n.z)?vec3(0.,g.y,g.x):vec3(g.x,g.y,0.)));if(dot(n,vd)>.15)n=normalize(n-vd*(dot(n,vd)-.15)*1.02);}
  }
 }
 vec3 v=-vd;float f=max(dot(n,v),0.),nl=dot(n,uLight),dl=clamp(nl*.68+.32,0.,1.);dl*=dl;
 vec3 am=mix(uAmbG,uAmbS,n.y*.5+.5);float ao=mt==4.?1.:vAo;
 vec3 c=base*(am*(.45+.55*ao)+uSunL*dl*mix(.55,1.,ao));
 if(tr>0.){float bk=clamp(-nl,0.,1.),th=pow(clamp(dot(vd,uLight),0.,1.),2.);c+=base*uSunL*bk*(.40+1.1*th)*tr;}
 if(gl>0.){vec3 h=normalize(uLight+v);c+=uSunL*pow(max(dot(n,h),0.),sh)*gl;vec3 r=reflect(vd,n);c+=mix(uAmbG,uRefl,smoothstep(-.1,.5,r.y))*gl*(.10+.62*pow(1.-f,3.));}
 if(nq>.2)c+=uRimC*pow(1.-f,3.)*(.20+.55*clamp(n.y*.6+.5,0.,1.))*(mt>.5?.62:.45)*ao;
 c+=emc*em;
 c=mix(c,base,uEmis);
 float fg=smoothstep(uFogR.x,uFogR.y,d);vec3 fc=mix(uFog,uSunL*1.05,.42*pow(clamp(dot(vd,uSun),0.,1.),7.));
 c=mix(c,fc,fg*(1.-uEmis*.5));
 return vec4(c,uAlpha);}

void main(){
 vec3 n=normalize(cross(dFdx(vWP),dFdy(vWP)));
 vec3 vd=normalize(vWP-uCam);
 if(dot(n,vd)>0.)n=-n;
 if(uWater<.5){o=decor(n,vd);return;}
 vec3 base=vCol*uTint;
 float dif=max(dot(n,uLight),0.);
 vec3 amb=mix(uAmbG,uAmbS,n.y*.5+.5);float wd=dot(n,uLight)*.72+.28;wd=max(wd,0.);
 vec3 c=base*(amb+uSunL*wd*wd)*1.04;
 float d=length(vWP-uCam);
 if(uWater>.5){
  float h=clamp(vWP.y*.6+.5,0.,1.);
  c=mix(uWc0,uWc1,h)*(.75+.5*dif)*mix(1.,uLum,.5);
  float g=vG;
  c*=1.-.3*clamp(g*1.6,-.7,1.);
  vec3 r=reflect(vd,n);
  if(vB.y>.5){float b=clamp(vB.x,0.,1.);c=mix(uWc0*1.5,uWc1*1.25,b*.8)*(.62+.6*dif);c=mix(c,vec3(.16,.86,.9),smoothstep(.45,1.,b)*.55);float st=abs(fract(vB.x*7.-uTime*.12)-.5);c+=vec3(.2,.75,1.)*(1.-smoothstep(.0,.07,st))*.28*smoothstep(.08,.3,b);}
  float fr=pow(1.-max(dot(-vd,n),0.),3.)*(vB.y>.5?.45:1.);
  c=mix(c,mix(uFog*vec3(1.,.8,1.),uRefl,smoothstep(0.,.4,r.y)),fr*.58);
  float rs=max(dot(r,uSun),0.);c+=vec3(1.,.75,.6)*pow(rs,70.)*(vB.y>.5?.22:.7);
  if(d<170.&&rs>.6){vec2 gp=vWP.xz*1.6;vec2 gc=floor(gp);float gh=hash(gc+floor(uTime*5.+hash(gc)*9.));vec2 gf=abs(fract(gp)-.5);c+=vec3(1.,.86,.72)*step(.9,gh)*step(gf.x+gf.y*2.2,.38)*pow(rs,9.)*.85*(1.-smoothstep(70.,170.,d));}
  vec2 gq=abs(fract(vWP.xz/12.)-.5);vec2 fw=fwidth(vWP.xz/12.);
  float ln=max(1.-smoothstep(0.,fw.x*1.6,.5-gq.x),1.-smoothstep(0.,fw.y*1.6,.5-gq.y));
  c+=uGrid*ln*.16*(1.-smoothstep(25.,120.,d));
  float capd=clamp(uCap+g*1.4,0.,1.);
  if(capd>.02&&d<260.){vec2 q=vec2(dot(vWP.xz,uWd)-uTime*3.,dot(vWP.xz,vec2(-uWd.y,uWd.x)));vec2 cs=vec2(1.5,3.4);vec2 cell=floor(q/cs);vec2 f=fract(q/cs);
   float hh=hash(cell),sz=.35+.65*hash(cell+7.3);
   float on=step(1.-capd*.2,hh)*(1.-smoothstep(.05,.11,abs(f.x-.5)/sz))*(1.-smoothstep(.2,.36,abs(f.y-.5)/sz))*smoothstep(-.25,.35,vWP.y/max(uAmp,.05));
   c=mix(c,vec3(1.,.97,1.),on*.75*(1.-smoothstep(130.,260.,d))*smoothstep(3.,9.,d));}
  c=mix(c,vec3(1.,.97,1.),clamp(vFo.x+vFo.y*.8,0.,1.)*.92);
 }
 if(uWater<.5&&uLum<.95){float sx=max(base.r,max(base.g,base.b))-min(base.r,min(base.g,base.b));c=mix(c,base*1.1,smoothstep(.42,.62,sx)*(1.-uLum)*2.2);}
 c=mix(c,base,uEmis);
 float f=smoothstep(uFogR.x,uFogR.y,d);
 c=mix(c,uFog,f*(1.-uEmis*.5));
 o=vec4(c,uAlpha);
}`, SKY_VS = `#version 300 es
in vec2 aP;out vec2 vUV;void main(){vUV=aP;gl_Position=vec4(aP,0.9999,1.);}`, SKY_FS = `#version 300 es
precision highp float;
in vec2 vUV;uniform vec3 uR,uU,uF,uSun,uZ,uMd,uPk,uHz;uniform vec2 uTan;uniform float uT,uNt,uCl;out vec4 o;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
void main(){
 vec3 d=normalize(uF+vUV.x*uTan.x*uR+vUV.y*uTan.y*uU);
 float e=d.y;vec3 c;
 if(e>0.){c=mix(uHz,uPk,smoothstep(0.,.07,e));c=mix(c,uMd,smoothstep(.07,.28,e));c=mix(c,uZ,smoothstep(.28,.75,e));}else c=uHz;
 float sd=acos(clamp(dot(d,uSun),-1.,1.));float sr=.17;
 c+=uPk*.22*exp(-sd*5.);
 if(sd<sr){float t=(d.y-uSun.y)/sr;vec3 sc=mix(vec3(.98,.86,.66),vec3(1.,.16,.54),clamp(.45-t*.7,0.,1.));float st=1.;
  if(t<.15){float s=fract(t*6.5);st=step(.18+(.15-t)*.35,s);}
  c=mix(c,sc,st*(1.-smoothstep(sr-.006,sr,sd)));}
 if(uCl>0.&&e>.015&&e<.7){vec2 q=d.xz/(e+.1);q=vec2(q.x*.55+uT*.012,q.y*1.5);float n=vn(q)*.55+vn(q*2.3+7.)*.3+vn(q*5.1+3.)*.15;
  float cl=smoothstep(.5,.74,n)*smoothstep(.015,.1,e)*(1.-smoothstep(.3,.68,e))*uCl;float lit=.5+.5*exp(-sd*1.6);vec3 cc=mix(uMd*1.15,mix(uPk,uHz,.55),lit*(1.-smoothstep(.05,.42,e)*.6));c=mix(c,cc,cl*.5);}
 if(uNt>0.&&e>.05){float an=atan(d.x,d.z);float w=vn(vec2(an*2.2+uT*.05,uT*.06))*.26+vn(vec2(an*6.-uT*.09,3.))*.07;float y=e-.16-w;float band=smoothstep(0.,.015,y)*exp(-y*7.);
  float ray=.55+.45*vn(vec2(an*46.+uT*.5,uT*.25));c+=mix(vec3(.1,.95,.72),vec3(.85,.16,.75),clamp(y*4.,0.,1.))*band*ray*.42*uNt;
  float k=floor(uT/5.);float ph=fract(uT/5.)*6.;if(ph<1.){float a0=h1(vec2(k,1.))*6.28;vec3 s0=normalize(vec3(cos(a0),.55+.3*h1(vec2(k,2.)),sin(a0)));vec3 dr=normalize(vec3(-sin(a0),-.35,cos(a0)));vec3 hp=normalize(s0+dr*ph*.5);vec3 dl=d-hp;float al=-dot(dl,dr);float pr=length(dl+dr*al);c+=vec3(1.,.95,1.)*step(0.,al)*exp(-al*14.)*exp(-pr*420.)*sin(ph*3.14);}}
 if(e>.12){vec3 q=floor(d*170.);float h=fract(sin(dot(q,vec3(12.9898,78.233,37.719)))*43758.5453);if(h>.9965)c+=vec3(.9,.8,1.)*min(1.,(e-.12)*3.)*(.65+.35*sin(uT*3.+h*900.))*(1.+uNt*.8);}
 o=vec4(c,1.);
}`, PT_VS = `#version 300 es
precision highp float;
in vec3 aPos;in float aA;uniform mat4 uVP;uniform vec3 uCam;out float vA;out float vD;
void main(){vA=aA;vD=length(aPos-uCam);gl_Position=uVP*vec4(aPos,1.);}`, PT_FS = `#version 300 es
precision highp float;
in float vA;in float vD;uniform vec3 uFog;uniform vec2 uFogR;out vec4 o;
void main(){float f=smoothstep(uFogR.x,uFogR.y,vD);o=vec4(mix(vec3(1.),uFog,f*.6),vA*(1.-f*.7));}`;
function mkProg(e, t) {
  const n = gl.createProgram();
  for (const [a, i] of [[gl.VERTEX_SHADER, e], [gl.FRAGMENT_SHADER, t]]) {
    const r = gl.createShader(a);
    if (gl.shaderSource(r, i), gl.compileShader(r), !gl.getShaderParameter(r, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(r));
    gl.attachShader(n, r);
  }
  if (gl.linkProgram(n), !gl.getProgramParameter(n, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(n));
  const s = {}, o = gl.getProgramParameter(n, gl.ACTIVE_UNIFORMS);
  for (let a = 0; a < o; a++) {
    const i = gl.getActiveUniform(n, a).name;
    s[i.replace("[0]", "")] = gl.getUniformLocation(n, i);
  }
  return { p: n, u: s };
}
const PRG = mkProg(VS, FS), SKYP = mkProg(SKY_VS, SKY_FS), PTP = mkProg(PT_VS, PT_FS), PR = PRG.p, U = PRG.u, SU = SKYP.u, PU = PTP.u;
function mkMesh(e, t, n, s) {
  const o = gl.createVertexArray();
  gl.bindVertexArray(o);
  const a = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, a), gl.bufferData(gl.ARRAY_BUFFER, e, s ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
  const i = gl.getAttribLocation(PR, "aPos");
  gl.enableVertexAttribArray(i), gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 0, 0);
  const r = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, r), gl.bufferData(gl.ARRAY_BUFFER, t, gl.STATIC_DRAW);
  const c = gl.getAttribLocation(PR, "aCol");
  gl.enableVertexAttribArray(c), gl.vertexAttribPointer(c, 3, gl.FLOAT, false, 0, 0);
  let l = null, f = e.length / 3;
  return n && (l = gl.createBuffer(), gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, l), gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, n, gl.STATIC_DRAW), f = n.length), gl.bindVertexArray(null), { vao: o, pb: a, cb: r, ib: l, n: f };
}
function freeMesh(e) {
  e && (gl.deleteVertexArray(e.vao), gl.deleteBuffer(e.pb), e.ib && gl.deleteBuffer(e.ib));
}
class GB {
  constructor() {
    this.p = [], this.c = [];
  }
  tri(t, n, s, o) {
    this.p.push(t[0], t[1], t[2], n[0], n[1], n[2], s[0], s[1], s[2]);
    for (let a = 0; a < 3; a++) this.c.push(o[0], o[1], o[2]);
  }
  quad(t, n, s, o, a) {
    this.tri(t, n, s, a), this.tri(t, s, o, a);
  }
  hexa(t, n, s) {
    const o = [[0, 1, 2, 3], [0, 1, 5, 4], [2, 3, 7, 6], [1, 2, 6, 5], [0, 3, 7, 4]];
    for (const a of o) this.quad(t[a[0]], t[a[1]], t[a[2]], t[a[3]], n);
    this.quad(t[4], t[5], t[6], t[7], s || n);
  }
  box(t, n, s, o, a, i = 1, r) {
    const [c, l, f] = segBasis(t, n), u = [];
    for (const [p, b] of [[t, 1], [n, i]]) for (const [h, T] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) u.push(V.add(p, V.add(V.mul(c, h * s * 0.5 * b), V.mul(l, T * o * 0.5 * b))));
    this.hexa(u, a, r);
  }
  obox(t, n, s, o, a, i, r, c, l) {
    const f = Math.cos(r), u = Math.sin(r), p = [];
    for (const b of [n, n + a]) for (const [h, T] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const d = h * o * 0.5, g = T * i * 0.5;
      p.push([t + d * f + g * u, b, s - d * u + g * f]);
    }
    this.hexa(p, c, l);
  }
  cyl(t, n, s, o, a, i, r, c, l) {
    for (let f = 0; f < r; f++) {
      const u = f / r * 6.2832, p = (f + 1) / r * 6.2832, b = [t + Math.cos(u) * o, n, s + Math.sin(u) * o], h = [t + Math.cos(p) * o, n, s + Math.sin(p) * o], T = [t + Math.cos(u) * a, n + i, s + Math.sin(u) * a], d = [t + Math.cos(p) * a, n + i, s + Math.sin(p) * a];
      this.quad(b, h, d, T, f % 2 ? c : V.mul(c, 0.88)), this.tri(T, d, [t, n + i, s], l || c);
    }
  }
  mesh() {
    if (window.dcFinish) return dcFinish(this);
    const e = mkMesh(new Float32Array(this.p), new Float32Array(this.c));
    return e.raw = this, e;
  }
}
const MDL = (() => {
  try {
    const e = document.getElementById("models");
    return e ? JSON.parse(e.textContent) : {};
  } catch {
    return {};
  }
})(), MDLC = {};
function mdl(e) {
  if (MDLC[e]) return MDLC[e];
  const t = MDL[e];
  if (!t) return null;
  const n = atob(t.p), s = new Uint8Array(n.length);
  for (let c = 0; c < n.length; c++) s[c] = n.charCodeAt(c);
  const o = new Int16Array(s.buffer), a = new Float32Array(o.length);
  for (let c = 0; c < o.length; c += 3) for (let l = 0; l < 3; l++) a[c + l] = t.mn[l] + (o[c + l] + 32500) * t.sc;
  const i = atob(t.c), r = [];
  for (let c = 0; c < t.n; c++) r.push(soft([i.charCodeAt(c * 3) / 255, i.charCodeAt(c * 3 + 1) / 255, i.charCodeAt(c * 3 + 2) / 255]));
  return MDLC[e] = { P: a, C: r, n: t.n, size: t.size };
}
function addModel(e, t, n, s, o, a, i, r, c, l) {
  const f = mdl(t);
  if (!f) return false;
  r == null && (r = i), c == null && (c = i);
  const u = Math.cos(a), p = Math.sin(a), b = f.P;
  for (let h = 0; h < f.n; h++) {
    const T = [];
    for (let g = 0; g < 3; g++) {
      const y = (h * 3 + g) * 3, v = b[y] * i, m = b[y + 1] * r, E = b[y + 2] * c;
      T.push([n + v * u + E * p, s + m, o - v * p + E * u]);
    }
    let d = f.C[h];
    l && (d = [d[0] * l[0], d[1] * l[1], d[2] * l[2]]), e.tri(T[0], T[1], T[2], d);
  }
  return true;
}
const mdlLen = (e) => MDL[e] ? MDL[e].size[2] : 1;
function unitBox(e) {
  new GB().box([0, 0, 0], [0, 0, 1], 1, 1, [1, 1, 1], e);
  const n = new GB(), s = [1, 1, 1], o = (r, c, l, f) => [r * f, c * f, l], a = [];
  for (const [r, c] of [[0, e < 1 ? e : 1], [1, 1]]) for (const [l, f] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]) a.push(o(l, f, r, c));
  n.hexa(a, s);
  const i = [0, 3, 2, 1];
  return n.quad(a[i[0]], a[i[1]], a[i[2]], a[i[3]], s), n.mesh();
}
const BOX = unitBox(1), TAPER = unitBox(0.55), BOARD_DES = [{ n: "NEON ’86", era: "OLD SCHOOL", deck: ["#1b0c33", "#1b0c33", "#f6f2ff", "#ff2a8a", "#18e0ff", "#18e0ff"], side: "#ffe600", bot: "#ff2a8a", fin: "#18e0ff" }, { n: "NIGHT RIDER", era: "OLD SCHOOL", deck: ["#ff2a8a", "#ff2a8a", "#101028", "#b31dff", "#ffe600", "#ffe600"], side: "#18e0ff", bot: "#b31dff", fin: "#ffe600" }, { n: "TIKI SUNSET", era: "OLD SCHOOL", deck: ["#12303a", "#12303a", "#fff4d6", "#ff2a3a", "#ff7b00", "#ffe600"], side: "#12d6a0", bot: "#ff2a3a", fin: "#ff7b00" }, { n: "ULTRAVIOLET", era: "OLD SCHOOL", deck: ["#2a0a4a", "#2a0a4a", "#b31dff", "#ff2a8a", "#b31dff", "#f0e8ff"], side: "#101028", bot: "#ff2a8a", fin: "#f0e8ff" }, { n: "OR MASSIF", era: "COLLECTOR", deck: ["#3a2a00", "#3a2a00", "#ffe9a8", "#ffc400", "#ffe9a8", "#fff7d0"], side: "#ffc400", bot: "#ff9a00", fin: "#fff7d0" }, { n: "CHROME", era: "COLLECTOR", deck: ["#0a2a4a", "#0a2a4a", "#e8f6ff", "#9be8ff", "#e8f6ff", "#c0c8d8"], side: "#c0c8d8", bot: "#6a7a9a", fin: "#9be8ff" }, { n: "RAINBOW ’84", era: "OLD SCHOOL", deck: ["#ff2a3a", "#ff7b00", "#ffe600", "#35ff9a", "#18e0ff", "#b31dff"], side: "#f6f2ff", bot: "#18e0ff", fin: "#ff2a3a" }, { n: "CARBON PRO", era: "MODERNE", deck: ["#18181e", "#18181e", "#26262e", "#18181e", "#26262e", "#c8ff1a"], side: "#c8ff1a", bot: "#101014", fin: "#c8ff1a" }];
let BOARD = null;
function buildBoard(e) {
  freeMesh(BOARD);
  const t = new GB(), n = BOARD_DES[e] || BOARD_DES[0], s = [[-1.12, 0.2, 0.03], [-0.85, 0.285, 0.01], [-0.3, 0.31, 0], [0.3, 0.3, 0], [0.72, 0.25, 0.03], [1, 0.17, 0.08], [1.2, 0.055, 0.15]], o = n.deck.map(hx), a = hx(n.side), i = hx(n.bot), r = hx(n.fin);
  for (let p = 0; p < s.length - 1; p++) {
    const [b, h, T] = s[p], [d, g, y] = s[p + 1], v = 0.11 + T, m = 0.11 + y;
    t.quad([-h, v, b], [h, v, b], [g, m, d], [-g, m, d], o[p]), t.quad([-h, T, b], [h, T, b], [g, y, d], [-g, y, d], i), t.quad([-h, T, b], [-h, v, b], [-g, m, d], [-g, y, d], a), t.quad([h, T, b], [h, v, b], [g, m, d], [g, y, d], a);
  }
  const [c, l, f] = s[0];
  t.quad([-l, f, c], [l, f, c], [l, 0.11 + f, c], [-l, 0.11 + f, c], a), t.quad([-0.012, 0, -0.98], [0.012, 0, -0.98], [0.012, -0.3, -1.1], [-0.012, -0.3, -1.1], r), t.quad([-0.012, 0, -0.82], [0.012, 0, -0.82], [0.012, -0.3, -1.1], [-0.012, -0.3, -1.1], r);
  for (const p of [-1, 1]) t.tri([p * 0.2, 0, -0.72], [p * 0.2, 0, -0.86], [p * 0.21, -0.13, -0.9], r);
  const u = hx("#120424");
  for (const [p, b] of [[-0.11, -0.3], [0.11, -0.3], [0, -0.86]]) {
    const T = [p - 0.085, 0.115, b], d = [p - 0.06, 0.115 + 0.075, b], g = [p + 0.06, 0.115 + 0.075, b], y = [p + 0.085, 0.115, b];
    t.box(T, d, 0.06, 0.02, u), t.box(d, g, 0.06, 0.02, u), t.box(g, y, 0.06, 0.02, u);
  }
  BOARD = t.mesh();
}
buildBoard(0);
const BUOY = (() => {
  const e = new GB(), t = hx("#ffe600"), n = hx("#ff2a8a");
  return e.cyl(0, -0.6, 0, 0.75, 0.6, 2, 7, t, t), e.cyl(0, 1.4, 0, 0.6, 0.01, 1.2, 7, n, n), e.mesh();
})(), BUOY2 = (() => {
  const e = new GB(), t = hx("#ff7b00"), n = hx("#ffffff");
  return e.cyl(0, -0.6, 0, 1.1, 0.9, 2.4, 8, t, t), e.cyl(0, 1.8, 0, 0.9, 0.9, 0.5, 8, n, n), e.box([0, 2.3, 0], [0, 5.2, 0], 0.1, 0.1, n), e.quad([0, 5.2, 0], [1.6, 4.8, 0], [1.6, 4, 0], [0, 4.2, 0], hx("#ff2a8a")), e.mesh();
})(), MARK = (() => {
  const e = new GB();
  return e.cyl(0, -0.4, 0, 0.5, 0.4, 1.1, 6, hx("#ff2a3a"), hx("#ffe600")), e.cyl(0, 0.7, 0, 0.12, 0.12, 0.9, 5, hx("#ffe600")), e.mesh();
})(), CARGO_M = (() => {
  const e = new GB();
  return addModel(e, "cargo", 0, -2.2, 0, 0, 29 / mdlLen("cargo")) ? e.mesh() : null;
})(), FERRY = (() => {
  const e = new GB();
  return e.obox(0, 0, 0, 5, 4, 16, 0, hx("#ffffff")), e.mesh();
})(), ARROW3 = (() => {
  const e = new GB();
  e.obox(0, 0, 0, 0.6, 0.2, 1.6, 0, hx("#18e0ff"));
  for (let t = 0; t < e.c.length; t += 3) e.c[t] = 0.09, e.c[t + 1] = 0.88, e.c[t + 2] = 1;
  return e.mesh();
})(), CARGO = CARGO_M || (() => {
  const e = new GB(), t = hx("#2a2f44"), n = hx("#b0202a"), s = hx("#e8e8f0"), o = ["#ff7b00", "#18a0ff", "#35c46a", "#ffe600", "#ff2a8a"].map(hx), a = [[-14, 4.2], [-6, 4.6], [8, 4.6], [12, 3.4], [15, 0.4]];
  for (let i = 0; i < a.length - 1; i++) {
    const [r, c] = a[i], [l, f] = a[i + 1];
    e.quad([-c, 4, r], [c, 4, r], [f, 4.4, l], [-f, 4.4, l], hx("#4a4f64"));
    for (const u of [-1, 1]) e.quad([u * c * 0.8, -2, r], [u * c, 1, r], [u * f, 1, l], [u * f * 0.8, -2, l], n), e.quad([u * c, 1, r], [u * c, 4, r], [u * f, 4.4, l], [u * f, 1, l], t);
  }
  e.quad([-4.2, -2, -14], [4.2, -2, -14], [4.2, 4, -14], [-4.2, 4, -14], t);
  for (let i = 0; i < 5; i++) for (let r = 0; r < 2; r++) e.obox(0, 4 + r * 2.4, -3 + i * 3.1, 7.6, 2.4, 2.8, 0, o[(i * 2 + r) % 5]);
  e.obox(0, 4, -11.5, 8, 7, 4, 0, s, s), e.obox(0, 11, -11.5, 9, 1.2, 3, 0, hx("#22263a")), e.box([0, 12, -12], [0, 15, -12], 0.5, 0.5, n);
  for (const i of [-1, 1]) e.obox(i * 4.6, 10.5, -10, 0.6, 0.6, 0.6, 0, hx("#ffffaa"));
  return e.mesh();
})(), RAMP = (() => {
  const e = new GB(), t = 2.6, n = 7, s = 1.9, o = hx("#ff2a8a"), a = hx("#18e0ff"), i = hx("#1b0c33"), r = hx("#ffe600");
  for (let c = 0; c < 6; c++) {
    const l = -n / 2 + c * n / 6, f = l + n / 6, u = -0.4 + (s + 0.4) * c / 6, p = -0.4 + (s + 0.4) * (c + 1) / 6;
    e.quad([-t, u, l], [t, u, l], [t, p, f], [-t, p, f], c % 2 ? o : r);
  }
  for (const c of [-1, 1]) e.quad([c * t, -0.6, -n / 2], [c * t, -0.6, n / 2], [c * t, s, n / 2], [c * t, -0.4, -n / 2], a);
  e.quad([-t, -0.6, n / 2], [t, -0.6, n / 2], [t, s, n / 2], [-t, s, n / 2], i);
  for (const c of [-1, 1]) e.box([c * t, -0.6, n / 2 - 0.3], [c * t, s + 1.2, n / 2 - 0.3], 0.3, 0.3, a);
  return e.box([-t, s + 1.2, n / 2 - 0.3], [t, s + 1.2, n / 2 - 0.3], 0.3, 0.3, o), e.mesh();
})(), JET = (() => {
  const e = new GB(), t = hx("#18e0ff"), n = hx("#120424"), s = hx("#e09a62");
  return e.box([0, 0.1, -1.3], [0, 0.25, 1.5], 1, 0.5, t, 0.4, hx("#ff2a8a")), e.box([0, 0.5, -0.6], [0, 0.6, 0.2], 0.5, 0.3, n), e.box([0, 0.6, -0.2], [0, 1.25, -0.1], 0.4, 0.3, hx("#ffe600")), e.box([0, 1.25, -0.1], [0, 1.5, -0.08], 0.24, 0.24, s), e.box([0, 0.95, 0.1], [0, 0.85, 0.6], 0.5, 0.08, n), e.mesh();
})(), SAIL_ST = [[0.22, 1.18, 1.72], [1.25, 1.95, 1.6], [2.2, 2.75, 1.3], [3.1, 3.5, 0.92], [4.05, 4.1, 0.42]], SW = [1, 1, 1], SAIL_DES = [{ n: "WIND RIDER ’86", era: "OLD SCHOOL", f: (e, t) => [["#ff2a8a", "#dff6ff", "#ffe600", "#18e0ff"][Math.min(3, Math.floor(e * 4))], e >= 0.25 && e < 0.5] }, { n: "MIAMI VICE ’85", era: "OLD SCHOOL", f: (e, t) => {
  const n = e + 0.35 * t;
  return [n < 0.45 ? "#ff2a8a" : n < 0.53 ? "#ffffff" : n < 0.6 ? "#ffe600" : "#18e0ff", 0];
} }, { n: "RAINBOW ’84", era: "OLD SCHOOL", f: (e, t) => [t < 0.12 ? "#f6f2ff" : ["#ff2a3a", "#ff7b00", "#ffe600", "#35ff9a", "#18e0ff", "#b31dff"][Math.min(5, Math.floor(e * 6))], 0] }, { n: "SUNSET ’86", era: "OLD SCHOOL", f: (e, t) => t < 0.16 ? ["#1b0c55", 0] : [["#ffe600", "#ffb000", "#ff7b00", "#ff2a8a", "#b31dff"][Math.min(4, Math.floor((e * 0.75 + t * 0.45) * 4.2))], 0] }, { n: "LIGHTNING ’87", era: "OLD SCHOOL", f: (e, t) => {
  const n = 0.5 + 0.13 * (Math.abs(t * 4 % 2 - 1) * 2 - 1);
  return [t < 0.14 ? "#ff2a8a" : Math.abs(e - n) < 0.07 ? "#ffe600" : "#120424", 0];
} }, { n: "MONOFILM CLEAR", era: "MODERNE", f: (e, t) => t < 0.18 ? ["#1b1b2a", 0] : e > 0.66 ? ["#ff2a3a", 0] : e > 0.18 && t < 0.86 ? ["#dff6ff", 1] : ["#f4f4f8", 0] }, { n: "X-PLY CARBONE", era: "MODERNE", f: (e, t) => t > 0.86 ? ["#18e0ff", 0] : [(Math.floor(e * 10) + Math.floor(t * 6)) % 2 ? "#2a2a33" : "#3d3d48", 0] }, { n: "WAVE PRO ROUGE", era: "MODERNE", f: (e, t) => t < 0.15 ? ["#111118", 0] : e > 0.6 ? ["#e01a2a", 0] : e < 0.32 ? ["#dff6ff", 1] : ["#f4f4f4", 0] }, { n: "RACE NOIR & JAUNE", era: "MODERNE", f: (e, t) => t < 0.15 ? ["#111111", 0] : e > 0.15 && e < 0.4 && t > 0.3 && t < 0.65 ? ["#dff6ff", 1] : t > 0.7 && e > 0.2 ? ["#ffe600", 0] : ["#141418", 0] }], SNI = 8, SNJ = 4, SAIL_N = SNI * SNJ * 6, SAIL = mkMesh(new Float32Array(SAIL_N * 3), new Float32Array(SAIL_N * 3), null, true);
let SAIL_ORD = [], SAIL_OPQ = 0;
function buildSailCols(e) {
  const t = SAIL_DES[e] || SAIL_DES[0], n = [];
  for (let o = 0; o < SNI; o++) for (let a = 0; a < SNJ; a++) {
    const [i, r] = t.f((o + 0.5) / SNI, (a + 0.5) / SNJ);
    n.push({ i: o, j: a, col: V.mul(hx(i), a % 2 ? 1 : 0.86), tr: !!r });
  }
  n.sort((o, a) => o.tr - a.tr), SAIL_ORD = n, SAIL_OPQ = n.filter((o) => !o.tr).length;
  const s = [];
  for (const o of n) for (let a = 0; a < 6; a++) s.push(...o.col);
  gl.bindBuffer(gl.ARRAY_BUFFER, SAIL.cb), gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(s), gl.STATIC_DRAW);
}
const sailBuf = new Float32Array(SAIL_N * 3);
buildSailCols(0);
let WATER = null;
function buildWater(e) {
  freeMesh(WATER);
  const t = 4, n = [], s = e / 2 * t;
  for (let b = 0; b <= e; b++) n.push(-s + b * t);
  let o = 4.6, a = s;
  const i = [];
  for (; a < 1500; ) a += o, i.push(a), o *= 1.27;
  const r = [...i.slice().reverse().map((b) => -b), ...n, ...i], c = r.length, l = new Float32Array(c * c * 3), f = new Float32Array(c * c * 3).fill(1);
  for (let b = 0; b < c; b++) for (let h = 0; h < c; h++) {
    const T = (b * c + h) * 3;
    l[T] = r[h], l[T + 2] = r[b];
  }
  const u = new Uint32Array((c - 1) * (c - 1) * 6);
  let p = 0;
  for (let b = 0; b < c - 1; b++) for (let h = 0; h < c - 1; h++) {
    const T = b * c + h, d = T + 1, g = T + c, y = g + 1;
    (h + b) % 2 ? u.set([T, d, y, T, y, g], p) : u.set([T, d, g, d, y, g], p), p += 6;
  }
  WATER = mkMesh(l, f, u);
}
const SKYQ = (() => {
  const e = gl.createVertexArray();
  gl.bindVertexArray(e);
  const t = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, t), gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const n = gl.getAttribLocation(SKYP.p, "aP");
  return gl.enableVertexAttribArray(n), gl.vertexAttribPointer(n, 2, gl.FLOAT, false, 0, 0), gl.bindVertexArray(null), e;
})(), PB = { cap: 15e3, n: 0, arr: null, vao: null, buf: null };
(() => {
  PB.arr = new Float32Array(PB.cap * 4), PB.vao = gl.createVertexArray(), gl.bindVertexArray(PB.vao), PB.buf = gl.createBuffer(), gl.bindBuffer(gl.ARRAY_BUFFER, PB.buf), gl.bufferData(gl.ARRAY_BUFFER, PB.arr.byteLength, gl.DYNAMIC_DRAW);
  const e = gl.getAttribLocation(PTP.p, "aPos"), t = gl.getAttribLocation(PTP.p, "aA");
  gl.enableVertexAttribArray(e), gl.vertexAttribPointer(e, 3, gl.FLOAT, false, 16, 0), gl.enableVertexAttribArray(t), gl.vertexAttribPointer(t, 1, gl.FLOAT, false, 16, 12), gl.bindVertexArray(null);
})();
function pbV(e, t) {
  if (PB.n >= PB.cap) return;
  const n = PB.n * 4;
  PB.arr[n] = e[0], PB.arr[n + 1] = e[1], PB.arr[n + 2] = e[2], PB.arr[n + 3] = t, PB.n++;
}
function pbQuad(e, t, n, s, o) {
  pbV(e, o), pbV(t, o), pbV(n, o), pbV(e, o), pbV(n, o), pbV(s, o);
}
let SEGEM = 0;
function draw(e, t, n, s = 1, o = 0, a = 0, i, r) {
  gl.uniformMatrix4fv(U.uM, false, t), gl.uniform3fv(U.uTint, n || [1, 1, 1]), gl.uniform1f(U.uAlpha, s), gl.uniform1f(U.uEmis, o), gl.uniform1f(U.uWater, a), gl.bindVertexArray(e.vao), e.ib ? gl.drawElements(gl.TRIANGLES, e.n, gl.UNSIGNED_INT, 0) : e.ch ? dcCh(e, t) : gl.drawArrays(gl.TRIANGLES, i || 0, r ?? e.n);
}
const seg = (e, t, n, s, o, a, i) => draw(BOX, segM(e, t, n, s), o, a, i ?? SEGEM), sego = (e, t, n, s, o, a, i) => draw(i ? TAPER : BOX, segMo(e, t, n, s, o), a, 1, SEGEM), WINDS = [{ s: 6.2, wf: 0.7, n: "LÉGER 12 nds" }, { s: 8.7, wf: 1.15, n: "MOYEN 17 nds" }, { s: 11.4, wf: 1.9, n: "FORT 22 nds" }];
const QUIET = () => S.game === "tuto" || S.game === "tsu";
const BIGW = { on: 0, x: 0, z: 0, a: 0, c: 0, vp: 0 };
let LVL = null, WAVES = [], WB = [0, 0, -8.7], WBm = 8.7;
const GUSTS = [];
let GR = null, BUILD_ID = "";
function mPalm(e, t, n, s, o, a) {
  if (MDL.palm_b) {
    const f = Math.abs(Math.round(t * 3 + s * 7)) % 3 ? "palm_b" : "palm_s", u = o / 4.1 * 1.05;
    if (addModel(e, f, t, n - 0.2, s, (t * 12.9 + s * 7.3) % 6.28, u, u, u, [0.82, 0.78, 0.9])) return;
  }
  let i = [t, n, s];
  const r = hx("#2a0d33");
  for (let f = 1; f <= 4; f++) {
    const u = [t + a * f * f * 0.18, n + o * f / 4, s + a * f * 0.3];
    e.box(i, u, 0.5 - f * 0.05, 0.5 - f * 0.05, r), i = u;
  }
  const c = hx("#22073a"), l = hx("#3a0d55");
  for (let f = 0; f < 8; f++) {
    const u = f / 8 * 6.283 + 0.3, p = [Math.cos(u), 0, Math.sin(u)], b = [-p[2], 0, p[0]], h = V.add(i, [p[0] * 2, 0.7, p[2] * 2]), T = V.add(i, [p[0] * 4.1, -1.4, p[2] * 4.1]), d = V.madd(h, b, 0.55), g = V.madd(h, b, -0.55);
    e.tri(i, d, g, f % 2 ? c : l), e.tri(d, T, g, f % 2 ? l : c);
  }
}
const ISTY = { moor: { s: ["#4a4a52", "#3a3a44"], t: ["#4f6b45", "#3f5a3a"], k: 0.78, hk: 0.85 }, isle: { s: ["#ffb067", "#ff8f5a"], t: ["#13b59a", "#0d8f86"], k: 0.6, hk: 0.45 }, rock: { s: ["#3b2a52", "#2a1d40"], t: ["#5a4478", "#46335f"], k: 0.72, hk: 0.8 }, cliff: { s: ["#f3e9ff", "#d6c4ee"], t: ["#1aa58a", "#128a78"], k: 0.86, hk: 0.95 } };
function mIsle(e, t, n, s, o, a, i) {
  if (i === "rock" && MDL.rocks_a) {
    const g = ["rocks_a", "rocks_b", "rocks_c"][a % 3], y = MDL[g].size;
    if (addModel(e, g, t, -1.8, n, a * 1.7, 2.15 * s / y[0], (o + 1.8) / y[1], 2.15 * s / y[2])) return;
  }
  const r = rng(a), c = ISTY[i || "isle"], l = 10, f = hx(c.s[0]), u = hx(c.s[1]), p = hx(c.t[0]), b = hx(c.t[1]), h = [], T = [];
  for (let g = 0; g < l; g++) {
    const y = g / l * Math.PI * 2, v = 0.9 + r() * 0.25;
    h.push([t + Math.cos(y) * s * v, -1.6, n + Math.sin(y) * s * v]);
    const m = c.k + r() * 0.12;
    T.push([t + Math.cos(y + 0.2) * s * m, o * c.hk + r() * o * 0.12, n + Math.sin(y + 0.2) * s * m]);
  }
  const d = [t, o, n];
  for (let g = 0; g < l; g++) {
    const y = (g + 1) % l;
    e.quad(h[g], h[y], T[y], T[g], g % 2 ? f : u), e.tri(T[g], T[y], d, g % 2 ? p : b);
  }
}
function mBoat(e, t, n, s, o, a) {
  const i = Math.cos(s), r = Math.sin(s), c = (T, d, g) => [t + T * i + g * r, d, n - T * r + g * i], l = [...c(0, 0, -3.8).filter((T, d) => d !== 1), ...c(0, 0, 4.2).filter((T, d) => d !== 1), 3.3, 3, o];
  if (MDL.sail_a) {
    const T = Math.abs(Math.round(t * 7 + n * 3));
    let d = { yacht: ["sail_a", "sail_b"], speed: ["speed_a", "speed_c", "speed_e"], fish: ["fishing", "speed_e"] }[o] || ["sail_a"];
    d = d[T % d.length];
    let g = o === "speed" ? 10 : 12.6, y = -0.45;
    BUILD_ID === "goulet" && (d = ["pirate_s", "pirate_m", "wreck"][T % 3], g = 13, y = -1.2);
    const v = g / mdlLen(d);
    if (addModel(e, d, t, y * v * 0.5, n, s, v)) return l;
  }
  const f = hx("#f6f2ff"), u = hx(o === "yacht" ? "#ff2a8a" : o === "fish" ? "#18a0ff" : "#18e0ff"), p = hx("#d9c8f0"), b = hx(o === "fish" ? "#ffe600" : "#2a0d44"), h = [[-6, 1.7], [-3, 2.2], [2, 2], [5, 1.1], [6.6, 0.12]];
  for (let T = 0; T < h.length - 1; T++) {
    const [d, g] = h[T], [y, v] = h[T + 1];
    e.quad(c(-g, 1.5, d), c(g, 1.5, d), c(v, 1.5 + (T > 2 ? 0.3 : 0), y), c(-v, 1.5 + (T > 2 ? 0.3 : 0), y), p);
    for (const m of [-1, 1]) e.quad(c(m * g * 0.7, -1.3, d), c(m * g, 0.7, d), c(m * v, 0.7, y), c(m * v * 0.7, -1.3, y), f), e.quad(c(m * g, 0.7, d), c(m * g, 1.5, d), c(m * v, 1.5 + (T > 2 ? 0.3 : 0), y), c(m * v, 0.7, y), u);
  }
  return e.quad(c(-1.2, -1.3, -6), c(1.2, -1.3, -6), c(1.7, 1.5, -6), c(-1.7, 1.5, -6), f), e.obox(...c(0, 1.5, -0.5), 2.6, 1.3, 4.5, s, b, f), o === "yacht" && (e.box(c(0, 1.5, 1.2), c(0, 15, 1.2), 0.22, 0.22, hx("#2a0d44")), e.box(c(0, 3.4, 1), c(0, 3.6, -4.5), 0.3, 0.35, f)), o === "fish" && (e.box(c(0, 2.8, 1.5), c(0, 7, 1.5), 0.18, 0.18, hx("#2a0d44")), e.obox(...c(0, 2.8, -1), 1.6, 1.4, 1.6, s, f, u)), [...c(0, 0, -3.8).filter((T, d) => d !== 1), ...c(0, 0, 4.2).filter((T, d) => d !== 1), 3.3, 3];
}
function mBeach(e, t, n) {
  const s = rng(n.seed), o = t.n, a = [-o[1], o[0]], i = n.rows, r = n.len || 1500, c = n.step || 70, l = [];
  for (let f = -r; f <= r + 1; f += c) {
    const u = [];
    for (const [p, b, h] of i) {
      const T = t.off + p + (s() - 0.5) * (h || 0), d = f + (s() - 0.5) * c * 0.5;
      u.push([o[0] * T + a[0] * d, b + (s() - 0.5) * (h || 0) * 0.5 * (b > 2 ? 1 : 0) + (b > 4 ? s() * b * 0.5 : 0), o[1] * T + a[1] * d]);
    }
    l.push(u);
  }
  for (let f = 0; f < l.length - 1; f++) for (let u = 0; u < i.length - 1; u++) {
    const p = hx(n.cols[u][(f + u) % 2]);
    e.quad(l[f][u], l[f + 1][u], l[f + 1][u + 1], l[f][u + 1], p);
  }
}
function beachP(e, t, n) {
  const s = e.n, o = [-s[1], s[0]];
  return [s[0] * (e.off + n) + o[0] * t, s[1] * (e.off + n) + o[1] * t];
}
function mHouse(e, t, n, s, o, a, i, r, c, l) {
  e.obox(t, n, s, o, a, i, r, c, c);
  const f = Math.cos(r), u = Math.sin(r), p = (v, m, E) => [t + v * f + E * u, n + m, s - v * u + E * f], b = p(-o / 2, a, -i / 2), h = p(o / 2, a, -i / 2), T = p(o / 2, a, i / 2), d = p(-o / 2, a, i / 2), g = p(0, a + o * 0.45, -i / 2), y = p(0, a + o * 0.45, i / 2);
  e.quad(b, g, y, d, l), e.quad(h, g, y, T, V.mul(l, 0.8)), e.tri(b, h, g, c), e.tri(d, T, y, c);
}
function mWall(e, t, n, s, o, a, i, r, c) {
  e.box([t, (i - 2) / 2, n], [s, (i - 2) / 2, o], a, i + 2, r, 1, c);
}
function lakeRho(e, t) {
  const n = Math.cos(t), s = Math.sin(t);
  return 1 / Math.sqrt(n * n / (e.a * e.a) + s * s / (e.b * e.b)) * (1 + 0.07 * Math.sin(3 * t + 0.5) + 0.045 * Math.sin(5 * t + 2));
}
function mtnBase(e) {
  let t = 70 + 210 * (0.5 + 0.5 * Math.sin(2 * e + 1)) * (0.65 + 0.35 * Math.sin(7 * e + 0.3));
  return t *= 1 - 0.86 * Math.exp(-((wrapA(e) / 0.6) ** 2)), t *= 1 - 0.8 * Math.exp(-((wrapA(e - 1.9) / 0.15) ** 2)), t;
}
function mtnH(e, t) {
  if (t <= 0) return 0;
  if (t < 25) return t * 0.14;
  const n = mtnBase(e);
  return t < 350 ? 3.5 + (n - 3.5) * ease((t - 25) / 325) : n * lerp(1, 0.4, clamp((t - 350) / 450, 0, 1));
}
function mLake(e, t) {
  const n = rng(77), s = 72, o = [-14, 0, 22, 70, 150, 260, 360, 520, 820], a = [];
  for (let r = 0; r < s; r++) {
    const c = r / s * 6.2832, l = lakeRho(t, c), f = [];
    for (let u = 0; u < o.length; u++) {
      const p = o[u] + (u > 1 ? (n() - 0.5) * 30 : 0), b = c + (u > 2 ? (n() - 0.5) * 0.04 : 0);
      let h = p <= 0 ? u == 0 ? -2.2 : 0.15 : mtnH(b, p) * (u > 2 ? 0.75 + n() * 0.5 : 1);
      f.push([Math.cos(b) * (l + p), h, Math.sin(b) * (l + p)]);
    }
    a.push(f);
  }
  const i = (r) => r < 1 ? hx("#caa77a") : r < 7 ? hx("#0f6b63") : r < 55 ? hx("#2b1d55") : r < 125 ? hx("#5a3a8a") : hx("#ffe6f5");
  for (let r = 0; r < s; r++) {
    const c = (r + 1) % s;
    for (let l = 0; l < o.length - 1; l++) {
      const f = (a[r][l][1] + a[c][l + 1][1] + a[r][l + 1][1] + a[c][l][1]) / 4, u = i(f);
      e.tri(a[r][l], a[c][l], a[c][l + 1], u), e.tri(a[r][l], a[c][l + 1], a[r][l + 1], V.mul(i((a[r][l][1] + a[r][l + 1][1] + a[c][l + 1][1]) / 3), 0.93));
    }
  }
  for (let r = 0; r < 34; r++) {
    const c = n() * 6.2832;
    if (Math.abs(wrapA(c)) < 0.25) continue;
    const l = 8 + n() * 26, f = lakeRho(t, c) + l, u = Math.cos(c) * f, p = Math.sin(c) * f, b = mtnH(c, l);
    mHouse(e, u, b - 0.3, p, 4 + n() * 3, 3 + n() * 2, 5 + n() * 3, n() * 3, hx(n() < 0.5 ? "#ffe9b0" : "#ffd0f0"), hx("#3a1030"));
  }
}
function mTent(e, t, n, s, o, a) {
  e.obox(t, n, s, o, o * 0.5, o, 0.3, hx("#fff4f8"), a), e.cyl(t, n + o * 0.5, s, o * 0.78, 0.05, o * 0.5, 4, a, a);
}
function mFlag(e, t, n, s, o, a) {
  e.box([t, n, s], [t, n + o, s], 0.16, 0.16, hx("#f0f0ff")), e.quad([t, n + o, s], [t + 2.6, n + o - 0.5, s], [t + 2.6, n + o - 1.7, s], [t, n + o - 1.5, s], a);
}
const FCOL = ["#ff2a8a", "#18e0ff", "#ffe600", "#35ff9a", "#b31dff", "#ff7b00"].map(hx);
function festBuild(e) {
  const t = new GB(), n = rng(e.seed + 5);
  if (e.beach) {
    const o = e.beach, a = (b, h) => beachP(o, b, h), i = (b) => b < -30 ? 5 : 1.6;
    for (let b = -150; b <= 150; b += 30) {
      if (Math.abs(b) < 20) continue;
      const [h, T] = a(b, -17 - n() * 5);
      mTent(t, h, 1.6, T, 7 + n() * 2, FCOL[Math.floor(n() * 6)]);
    }
    for (let b = -170; b <= 170; b += 17) {
      const [h, T] = a(b, -5);
      mFlag(t, h, 0.8, T, 6 + n() * 2, FCOL[Math.floor(n() * 6)]);
    }
    const [r, c] = [a(-9, -6), a(9, -6)];
    t.box([r[0], 0.5, r[1]], [r[0], 9, r[1]], 0.7, 0.7, FCOL[0]), t.box([c[0], 0.5, c[1]], [c[0], 9, c[1]], 0.7, 0.7, FCOL[0]), t.box([r[0], 8.2, r[1]], [c[0], 8.2, c[1]], 0.5, 2.2, FCOL[2]);
    const [l, f] = a(60, -34);
    t.obox(l, 1.5, f, 26, 2.5, 9, 0, hx("#2a0d44"), FCOL[1]), t.obox(l, 4, f - 3, 26, 5, 2, 0, FCOL[4], FCOL[0]);
    const [u, p] = a(-70, -30);
    for (let b = 0; b < 4; b++) t.obox(u, 1.5 + b * 1.3, p - b * 1.6, 30, 1.3, 1.8, 0, b % 2 ? FCOL[3] : FCOL[5]);
  }
  const s = e.start.pos;
  for (let o = 0; o < 14; o++) {
    const a = o / 14 * 6.283, i = 95 + o % 2 * 14, r = s[0] + Math.cos(a) * i, c = s[2] + Math.sin(a) * i;
    if (landD0(e, r, c) < 8) continue;
    const l = FCOL[o % 6];
    t.cyl(r, -1, c, 0.9, 0.7, 2.3, 7, l, l), t.cyl(r, 1.3, c, 0.7, 0.02, 0.9, 7, hx("#ffffff")), t.box([r, 2, c], [r, 5, c], 0.07, 0.07, hx("#ffffff")), t.cyl(r, 5, c, 0.02, 0.75, 0.9, 6, l, l), t.cyl(r, 5.9, c, 0.75, 0.02, 0.8, 6, l, l);
  }
  return t.mesh();
}
function skyLevel(e) {
  return { magicWind: false, id: e.id, name: e.name, only: "sky", laps: e.laps || 1, night: e.night, seed: e.seed, wf: e.wf, sun: e.sun, zone: 1e6, sky: e.sky, water: e.night ? ["#060a2a", "#12226a", "#ff2a8a"] : ["#0d3a5a", "#1a7aa0", "#18e0ff"], fog: e.fog, fogR: [90, 520], waves: [[0, 30, 0.02, 0, 0], [1, 12, 0.01, 1, 0]], caps: [], var: { a: 0.05, b: 0.05 }, vents: [], marks: [], mobs: [], chan: { cl: e.pts, hw: e.pts.map(() => e.hw), v: 0 }, start: { pos: [e.pts[0][0], 0, e.pts[0][1]], yaw: 0 }, course: [e.pts[e.pts.length - 1]], build() {
    const n = new GB(), s = this, o = rng(e.seed), a = s.chan, i = a.cl, r = i.length;
    chanPrep(s);
    const c = Math.atan2(a.tan[0][0], a.tan[0][1]);
    s.start.yaw = c;
    const l = e.night, f = hx(l ? "#14205a" : "#1a6f96"), u = hx(l ? "#1a2a72" : "#1f82ab"), p = hx(l ? "#ff7ad0" : "#bfefff"), b = hx(l ? "#c94aa8" : "#8fd8f0"), h = hx(l ? "#2a2240" : "#6a5a62"), T = hx(l ? "#1a1530" : "#4a3e48"), d = hx(l ? "#2a2a5a" : "#7a8f52"), g = (m) => Math.hypot(i[m + 1][0] - i[m][0], i[m + 1][1] - i[m][1]) || 40;
    s.gaps = (e.gaps || []).map(([m, E, R]) => {
      const x = (E + R) / 2, L = 4 / g(m);
      return { i: m, a: x - L, b: x + L };
    });
    const y = (m, E) => s.gaps.some((R) => R.i === m && E >= R.a && E <= R.b), v = (m, E, R) => [m[0] + (E[0] - m[0]) * R, m[1] + (E[1] - m[1]) * R];
    for (let m = 0; m < a.edge[1].length - 1; m++) {
      const E = Math.floor(m / 4), R = m % 4 / 4, x = (m % 4 + 0.5) / 4, L = s.gaps.find((N) => N.i === E && N.b > R && N.a < R + 0.25);
      if (L) {
        const N = a.edge[-1][m], P = a.edge[-1][m + 1], z = a.edge[1][m], I = a.edge[1][m + 1], _ = 12;
        for (let B = 0; B < _; B++) {
          const F = B / _, j = (B + 1) / _, q = R + 0.25 * (F + j) / 2;
          if (q >= L.a && q <= L.b) continue;
          const G = v(N, P, F), Y = v(N, P, j), K = v(z, I, F), J = v(z, I, j);
          n.quad([G[0], 0, G[1]], [K[0], 0, K[1]], [J[0], 0, J[1]], [Y[0], 0, Y[1]], m % 2 ? f : u);
          for (const [X, Z] of [[G, Y], [K, J]]) n.quad([X[0], 0.02, X[1]], [Z[0], 0.02, Z[1]], [Z[0], -24, Z[1]], [X[0], -24, X[1]], m % 2 ? p : b);
          const Q = R + 0.25 * j + 1e-4, ee = R + 0.25 * F - 1e-4;
          Q >= L.a && Q <= L.b && n.quad([Y[0], 0.03, Y[1]], [J[0], 0.03, J[1]], [J[0], -24, J[1]], [Y[0], -24, Y[1]], p), ee >= L.a && ee <= L.b && n.quad([G[0], 0.03, G[1]], [K[0], 0.03, K[1]], [K[0], -24, K[1]], [G[0], -24, G[1]], p);
        }
        continue;
      }
      const D = a.edge[-1][m], w = a.edge[-1][m + 1], A = a.edge[1][m], M = a.edge[1][m + 1];
      n.quad([D[0], 0, D[1]], [A[0], 0, A[1]], [M[0], 0, M[1]], [w[0], 0, w[1]], m % 2 ? f : u);
      for (const [N, P] of [[D, w], [A, M]]) n.quad([N[0], 0.02, N[1]], [P[0], 0.02, P[1]], [P[0], -24, P[1]], [N[0], -24, N[1]], m % 2 ? p : b);
      const k = [(D[0] + A[0]) / 2, (D[1] + A[1]) / 2], O = [(w[0] + M[0]) / 2, (w[1] + M[1]) / 2];
      n.quad([D[0], -1.5, D[1]], [A[0], -1.5, A[1]], [O[0], -16 - o() * 8, O[1]], [k[0], -16 - o() * 8, k[1]], m % 2 ? h : T);
    }
    s.ramps = [];
    for (const m of s.gaps) {
      const E = chanAt(s, m.i, Math.max(0, m.a - 7 / g(m.i)));
      s.ramps.push({ x: E.x, z: E.z, dx: E.T[0], dz: E.T[1], boost: 1 });
    }
    if (s.pads = [], s.shorts = [], e.shortcut) {
      const m = chanAt(s, e.shortcut.from[0], e.shortcut.from[1]), E = chanAt(s, e.shortcut.to[0], e.shortcut.to[1]), R = (m.x + E.x) / 2, x = (m.z + E.z) / 2, L = E.x - m.x, D = E.z - m.z, w = Math.hypot(L, D);
      s.pads.push([R, x, 9]), s.ramps.push({ x: m.x + L / w * (m.hw - 5), z: m.z + D / w * (m.hw - 5), dx: L / w, dz: D / w }), s.ramps.push({ x: R + L / w * 5, z: x + D / w * 5, dx: L / w, dz: D / w }), s.shorts.push({ x: m.x, z0: m.z, x1: E.x, z1: E.z, pt: [m.x, m.z] });
      for (let A = 0; A < 12; A++) {
        const M = A / 12 * 6.283, k = (A + 1) / 12 * 6.283, O = [R + Math.cos(M) * 9, x + Math.sin(M) * 9], N = [R + Math.cos(k) * 9, x + Math.sin(k) * 9];
        n.tri([R, 0, x], [O[0], 0, O[1]], [N[0], 0, N[1]], u), n.quad([O[0], 0.02, O[1]], [N[0], 0.02, N[1]], [N[0], -20, N[1]], [O[0], -20, O[1]], A % 2 ? p : b);
      }
    }
    for (let m = 1; m < r - 2; m += 3) {
      const E = chanAt(s, m, 0.5);
      y(m, 0.5) || s.ramps.push({ x: E.x + E.N[0] * E.hw * 0.45, z: E.z + E.N[1] * E.hw * 0.45, dx: E.T[0], dz: E.T[1], boost: 1 });
    }
    s.boxes = [];
    for (const m of e.boxes || []) {
      const E = chanAt(s, m, 0.5);
      for (const R of [-0.5, 0, 0.5]) s.boxes.push({ x: E.x + E.N[0] * E.hw * R, z: E.z + E.N[1] * E.hw * R, t: 0 });
    }
    s.geysers = (e.geysers || []).map(([m, E, R], x) => {
      const L = chanAt(s, m, E);
      return { x: L.x + L.N[0] * L.hw * R, z: L.z + L.N[1] * L.hw * R, ph: x * 1.3 };
    }), s.currents = (e.currents || []).map(([m, E, R], x) => {
      const L = chanAt(s, m, E), D = R < 0, w = x % 2 ? 1 : -1, A = D ? L.hw * 0.5 : L.hw * 0.3, M = D ? L.hw * 0.42 : L.hw * 0.55;
      return { x: L.x + L.N[0] * A * w, z: L.z + L.N[1] * A * w, r: M, dx: L.T[0] * Math.sign(R), dz: L.T[1] * Math.sign(R), s: Math.abs(R), slow: D };
    }), s.flyrocks = (e.rocks || []).map(([m, E, R], x) => {
      const L = chanAt(s, m, E);
      return { cx: L.x, cz: L.z, nx: L.N[0], nz: L.N[1], amp: L.hw + 4, ph: x * 2.1, r: 3 };
    });
    {
      const m = i[0], E = a.tan[0], R = [E[1], -E[0]], x = e.hw + 1;
      for (const L of [-1, 1]) n.box([m[0] + R[0] * L * x, -2, m[1] + R[1] * L * x], [m[0] + R[0] * L * x, 10, m[1] + R[1] * L * x], 1.3, 1.3, hx("#ff2a8a"));
      n.box([m[0] - R[0] * x, 10, m[1] - R[1] * x], [m[0] + R[0] * x, 10, m[1] + R[1] * x], 1.4, 1.3, hx("#18e0ff"));
    }
    if (e.decor === "temple") {
      const m = hx("#efe0c0"), E = hx("#d8b060");
      for (let R = 0; R < 14; R++) {
        const x = R / 14 * 6.283, L = Math.cos(x) * 90, D = 140 + Math.sin(x) * 45;
        skyOnL(s, L, D, 8) || (n.cyl(L, -30, D, 2.4, 2.2, 46 + o() * 14, 8, m), n.cyl(L, 16 + o() * 8, D, 3.4, 3.4, 1.5, 8, E));
      }
      for (let R = 0; R < 5; R++) {
        const x = -60 + R * 30, L = 140;
        skyOnL(s, x, L, 10) || n.obox(x, -10, L, 18, 8, 10, 0, m);
      }
    }
    if (e.decor === "neon") for (let m = 0; m < 40; m++) {
      const E = -260 + o() * 520, R = -80 + o() * 400;
      if (skyOnL(s, E, R, 16)) continue;
      const x = 20 + o() * 90, L = -70;
      n.obox(E, L, R, 8 + o() * 10, x, 8 + o() * 10, o() * 3, hx(m % 3 ? "#16103a" : "#221650")), n.box([E, L + x, R], [E, L + x + 1.2, R], 6, 6, hx(m % 2 ? "#ff2a8a" : "#18e0ff"));
    }
    for (let m = 0; m < 14; m++) {
      const E = m / 14 * 6.283 + o(), R = 260 + o() * 200, x = Math.cos(E) * R, L = 140 + Math.sin(E) * R * 0.8, D = -30 + o() * 70, w = 14 + o() * 24;
      for (let A = 0; A < 8; A++) {
        const M = A / 8 * 6.283, k = (A + 1) / 8 * 6.283, O = [x + Math.cos(M) * w, D, L + Math.sin(M) * w], N = [x + Math.cos(k) * w, D, L + Math.sin(k) * w];
        n.tri([x, D + w * 0.25, L], O, N, d), n.tri(O, [x, D - w * 1.4, L], N, A % 2 ? h : T);
      }
    }
    for (let m = 0; m < 22; m++) {
      const E = (o() - 0.5) * 900, R = 140 + (o() - 0.5) * 900, x = -70 - o() * 40;
      n.obox(E, x, R, 30 + o() * 50, 5, 18 + o() * 30, o() * 3, hx(l ? "#2a2050" : "#efe6f2"));
    }
    return n.mesh();
  } };
}
function skyOnL(e, t, n, s) {
  const o = e.chan;
  for (let a = 0; a < o.cl.length - 1; a++) {
    const i = o.cl[a], r = o.cl[a + 1], c = r[0] - i[0], l = r[1] - i[1], f = c * c + l * l, u = clamp(((t - i[0]) * c + (n - i[1]) * l) / f, 0, 1);
    if (Math.hypot(t - i[0] - c * u, n - i[1] - l * u) < o.hw[a] + (s || 0)) return true;
  }
  return false;
}
const LEVELS = [{ id: "miami", name: "MIAMI", seed: 3, wf: [0, 1], sun: [0.25, 0.09, -1], zone: 300, sky: ["#0f0526", "#57126f", "#ff408f", "#ff8c52"], water: ["#170a3d", "#422185", "#ff29b3"], fog: [1, 0.55, 0.34], fogR: [70, 340], waves: [[0, 46, 0.26, 0, 1], [0.35, 27, 0.14, 1.3, 1], [-0.5, 15, 0.09, 2.1, 0], [1.2, 8, 0.04, 4, 0]], beach: { n: [0, 1], off: -250, gain: 1.3, D: [100, 35, 12] }, caps: [], var: { a: 0.1, b: 0.14 }, vents: [], marks: [[50, 78], [-60, 0], [60, -80], [-120, 120], [150, 40], [-200, -30]], mobs: [{ cx: 110, cz: 95, r: 34, w: 0.3, ph: 0 }, { cx: -110, cz: -185, r: 26, w: -0.36, ph: 2 }], start: { pos: [20, 0, -10], yaw: Math.PI / 2 }, course: [[-40, 150], [-170, 60], [-150, -120], [40, -150], [20, -10]], build() {
  const e = new GB(), t = this, n = rng(5);
  (t.open ? [] : [[-200, 150, 26, 9], [150, 170, 22, 8], [-250, -90, 26, 9], [215, -60, 22, 7]]).forEach(([s, o, a, i], r) => {
    mIsle(e, s, o, a, i, 3 + r * 8, "isle"), t.caps.push([s, o, s, o, a * 0.93, i]);
    for (let c = 0; c < 2 + r % 3; c++) {
      const l = c * 2.1 + r;
      mPalm(e, s + Math.cos(l) * a * 0.25, i * 0.7, o + Math.sin(l) * a * 0.25, 7 + (r * 7 + c * 3) % 5, c % 2 ? 0.25 : -0.2);
    }
  }), (t.open ? [] : [[-90, 95, 0.4, "yacht"], [95, 55, 1.2, "yacht"], [-60, -40, 2.2, "speed"], [125, -125, 0.2, "yacht"], [60, 150, 2.8, "speed"], [-235, 10, 1.7, "yacht"], [-30, -205, 1.57, "speed"], [200, 100, 0.8, "yacht"]]).forEach((s) => t.caps.push(mBoat(e, ...s))), (t.open ? [] : [[-100, -30, 5, 3], [100, -20, 6, 3.5], [-20, 205, 6, 3], [240, 60, 7, 4], [-10, -95, 4, 2.5]]).forEach(([s, o, a, i], r) => {
    mIsle(e, s, o, a, i, 90 + r, "rock"), t.caps.push([s, o, s, o, a * 0.95, i]);
  }), mBeach(e, t.beach, { seed: 9, len: 1300, step: 70, rows: [[26, -3.2], [2, -0.4], [-16, 1.3, 6], [-55, 2.6, 10], [-120, 5, 20], [-320, 9, 60], [-900, 14, 80]], cols: [["#c98a5e", "#c08157"], ["#ffc98a", "#ffbb7a"], ["#ffb067", "#ffa25e"], ["#2a0d44", "#22093a"], ["#1b0730", "#220a38"], ["#160528", "#1b0730"]] });
  for (let s = -850; s <= 850; s += 30 + n() * 26) {
    const o = -70 - n() * 150, [a, i] = beachP(t.beach, s, o), r = 14 + n() * n() * 85, c = 14 + n() * 14;
    e.obox(a, 2, i, c, r, c, 0, hx("#1c0736"), hx("#2a0d55"));
    const l = hx(["#ff2a8a", "#18e0ff", "#ffe600", "#b31dff"][Math.floor(n() * 4)]);
    for (let f = 7; f < r; f += 7 + n() * 5) e.obox(a, f, i + c * 0.5 + 0.3, c * 0.82, 0.9, 0.5, 0, l);
    e.obox(a, r + 2, i, c * 0.5, 1.2, c * 0.5, 0, l);
  }
  for (let s = -700; s <= 700; s += 30 + n() * 34) {
    const [o, a] = beachP(t.beach, s, -22 - n() * 14);
    mPalm(e, o, 1.6, a, 8 + n() * 4, n() - 0.5);
  }
  for (let s = -300; s <= 300; s += 60) {
    const [o, a] = beachP(t.beach, s + n() * 20, -9);
    e.obox(o, 0.9, a, 2, 2.6, 2, n(), hx("#ffe600"), hx("#ff2a8a"));
  }
  return e.mesh();
} }, { id: "wissant", name: "WISSANT", seed: 11, wf: [1, 0], sun: [-0.35, 0.1, 1], zone: 300, sky: ["#06122e", "#11557a", "#ff6a3d", "#ffd070"], water: ["#062238", "#157f96", "#30ffe0"], fog: [1, 0.72, 0.42], fogR: [90, 460], waves: [[0, 60, 0.5, 0, 1], [0.18, 38, 0.26, 1.7, 1], [-1.57, 15, 0.13, 2.1, 0], [-1.2, 8, 0.06, 4, 0]], beach: { n: [0, 1], off: -230, gain: 2.3, D: [130, 40, 14] }, caps: [], var: { a: 0.12, b: 0.12 }, vents: [], marks: [[20, 60], [-90, 20], [125, -40], [-185, -95], [200, 120]], mobs: [{ cx: 195, cz: 95, r: 30, w: 0.33, ph: 1 }], start: { pos: [0, 0, -20], yaw: 0 }, course: [[40, 150], [-150, 110], [-120, -118], [80, -108], [0, -20]], build() {
  const e = new GB(), t = this, n = rng(21);
  mBeach(e, t.beach, { seed: 4, len: 1300, step: 65, rows: [[30, -3.4], [2, -0.4], [-30, 1.2, 8], [-90, 2.2, 10], [-140, 9, 26], [-260, 13, 50], [-800, 18, 90]], cols: [["#b99a78", "#b0906e"], ["#ffe2b0", "#ffd9a0"], ["#ffd49a", "#ffcb8c"], ["#1aa58a", "#128a78"], ["#0f6b63", "#0c5a55"], ["#0a3d4a", "#0c4650"]] }), [[-345, -215, 62, 42], [-400, -150, 52, 46], [350, -225, 56, 36], [410, -180, 48, 30]].forEach(([s, o, a, i], r) => {
    mIsle(e, s, o, a, i, 40 + r, "cliff"), t.caps.push([s, o, s, o, a * 0.9, i]);
  }), [[150, 30, 6, 3.5], [-60, 60, 5, 3], [205, -80, 6, 3], [-225, -40, 6, 3.5], [-20, 215, 7, 4]].forEach(([s, o, a, i], r) => {
    mIsle(e, s, o, a, i, 70 + r, "rock"), t.caps.push([s, o, s, o, a * 0.95, i]);
  }), [[-30, -70, 0.5, "fish"], [110, 90, 2.4, "yacht"], [-230, 150, 1, "fish"]].forEach((s) => t.caps.push(mBoat(e, ...s)));
  for (let s = 0; s < 16; s++) {
    const [o, a] = beachP(t.beach, (n() - 0.5) * 1100, -150 - n() * 90);
    mHouse(e, o, 10, a, 7 + n() * 4, 4 + n() * 2, 9 + n() * 4, n() * 3, hx("#fff4e0"), hx("#b3323a"));
  }
  for (let s = 0; s < 12; s++) {
    const [o, a] = beachP(t.beach, -330 + s * 60 + n() * 20, -12 - n() * 10);
    e.obox(o, 0.8, a, 2.2, 2.4, 2.2, n(), hx(["#ff2a8a", "#18e0ff", "#ffe600"][s % 3]), hx("#fff4e0"));
  }
  for (let s = 0; s < 5; s++) {
    const [o, a] = beachP(t.beach, -260 + s * 130, -70);
    e.obox(o, 2, a, 9, 3.5, 7, 0.1 * s, hx("#6d6a78"), hx("#55525f"));
  }
  return e.mesh();
} }, { id: "concarneau", name: "CONCARNEAU", seed: 23, wf: [1, 0], sun: [0.55, 0.085, -1], zone: 300, sky: ["#0a0628", "#3b1a7a", "#ff4f9a", "#ffb37a"], water: ["#0a1140", "#2a3f9a", "#35ff9a"], fog: [1, 0.62, 0.5], fogR: [80, 400], waves: [[Math.PI - 0.4, 54, 0.5, 0, 1], [Math.PI + 0.3, 31, 0.24, 1.3, 1], [-1.4, 14, 0.13, 2.1, 0], [-1.9, 8, 0.06, 4, 0]], beach: { n: [0, -1], off: -250, gain: 1, D: [100, 40, 12] }, caps: [], var: { a: 0.12, b: 0.14 }, vents: [], current: { x: 0, z: 154, dx: 0, dz: -1, len: 240, w: 26, v: 2.4 }, marks: [[45, 45], [-45, -35], [60, -100], [-130, 60], [110, -180]], mobs: [{ cx: 185, cz: -95, r: 27, w: 0.36, ph: 0.5 }], start: { pos: [-110, 0, -40], yaw: 0.6 }, course: [[0, 115], [0, -150], [150, -50], [-90, 80], [-110, -40]], build() {
  const e = new GB(), t = this, n = rng(31), s = hx("#8d7a9a"), o = hx("#a593b3"), a = hx("#2b2140");
  mBeach(e, t.beach, { seed: 6, len: 1200, step: 55, rows: [[18, -3.2], [1, -0.4], [-10, 2.5, 6], [-45, 6, 12], [-130, 10, 30], [-700, 16, 80]], cols: [["#4a3a66", "#40325a"], ["#6d5a88", "#62507c"], ["#3b2a52", "#33244a"], ["#1d4a44", "#18403c"], ["#12303a", "#0f2a34"]] }), [[70, 256, 70, 170], [70, 170, 26, 150], [-70, 256, -70, 160], [-70, 160, -28, 150]].forEach(([l, f, u, p]) => {
    mWall(e, l, f, u, p, 7, 3.4, s, o), t.caps.push([l, f, u, p, 4.2, 3.4]);
  }), e.cyl(26, 3.4, 150, 1.9, 1.5, 5, 8, hx("#ffffff")), e.cyl(26, 8.4, 150, 1.5, 1.3, 4, 8, hx("#ff2a3a")), e.cyl(26, 12.4, 150, 1.6, 1.6, 1.6, 8, hx("#ffe600")), e.cyl(26, 14, 150, 1.8, 0.1, 1.5, 8, a), e.cyl(-28, 3.4, 150, 1.4, 1.1, 4, 8, hx("#1fd07a"));
  const i = 0, r = 214, c = 21;
  for (let l = 0; l < 8; l++) {
    const f = l / 8 * 6.2832 + 0.39, u = (l + 1) / 8 * 6.2832 + 0.39, p = [i + Math.cos(f) * c, r + Math.sin(f) * c], b = [i + Math.cos(u) * c, r + Math.sin(u) * c];
    mWall(e, p[0], p[1], b[0], b[1], 3, 6.5, s, o), e.cyl(p[0], -2, p[1], 3.2, 2.9, 10.5, 8, s, o), e.cyl(p[0], 8.5, p[1], 3.4, 0.2, 3, 8, a);
  }
  e.obox(i, -1, r, 34, 3, 34, 0.39, hx("#6d5a88"));
  for (let l = 0; l < 8; l++) {
    const f = n() * 6.28, u = n() * 12;
    mHouse(e, i + Math.cos(f) * u, 2, r + Math.sin(f) * u, 5 + n() * 2, 5 + n() * 3, 6 + n() * 3, n() * 3, hx("#f4ecff"), a);
  }
  e.obox(i + 4, 2, r - 3, 4, 15, 4, 0.2, o, s), e.cyl(i + 4, 17, r - 3, 3, 0.1, 5, 4, a), t.caps.push([i, r, i, r, c + 3.5, 8]), [[-48, 185, 1.5, "fish"], [48, 190, 1.7, "fish"], [-45, 238, 0.2, "fish"], [48, 236, 2.9, "yacht"], [-125, 135, 0.3, "fish"], [130, 145, 2, "fish"], [-215, -135, 1.2, "fish"]].forEach((l) => t.caps.push(mBoat(e, ...l)));
  for (let l = -650; l <= 650; l += 20 + n() * 24) {
    const [f, u] = beachP(t.beach, l, -30 - n() * 70);
    mHouse(e, f, 5, u, 7 + n() * 4, 5 + n() * 4, 8 + n() * 4, n() * 0.4, hx("#f4ecff"), a);
  }
  return [[95, 50, 9, 5], [125, -15, 7, 4], [-50, -95, 10, 6], [-170, 30, 8, 5], [55, -200, 10, 5], [-150, -150, 7, 4], [200, 70, 11, 7], [-225, -60, 8, 5], [170, -165, 8, 5], [-200, 150, 9, 5], [245, -30, 7, 4]].forEach(([l, f, u, p], b) => {
    mIsle(e, l, f, u, p, 60 + b, "rock"), t.caps.push([l, f, l, f, u * 0.95, p]);
  }), e.mesh();
} }, { id: "leman", name: "LAC LÉMAN", seed: 41, wf: [0, 1], sun: [1, 0.11, 0.12], zone: 1e6, sky: ["#080726", "#2c2177", "#ff5fa2", "#ffc48a"], water: ["#0a0f3a", "#24368f", "#18e0ff"], fog: [0.98, 0.66, 0.62], fogR: [220, 2100], waves: [[0, 14, 0.1, 0, 0], [0.5, 9, 0.06, 1.3, 0], [-0.6, 6, 0.035, 2.1, 0], [1.1, 4.2, 0.02, 4, 0]], lake: { a: 330, b: 230 }, caps: [], var: { a: 0.32, b: 0.45 }, vents: [{ x: -80, z: 236, dx: 0.2, dz: -0.98, len: 330, w: 60, k: 1.32 }], marks: [[60, 60], [-100, 10], [30, -55], [120, -150], [-150, -150]], mobs: [], start: { pos: [0, 0, 0], yaw: Math.PI / 2 }, course: [[-170, 90], [-200, -70], [140, -100], [180, 80], [0, 0]], build() {
  const e = new GB(), t = this;
  mLake(e, t.lake), [[90, -30, 1.1, "yacht"], [-60, -112, 0.3, "yacht"], [232, 10, 2, "speed"], [-90, 150, 0.7, "yacht"], [60, -170, 2.6, "speed"]].forEach((i) => t.caps.push(mBoat(e, ...i)));
  const n = 40, s = 150;
  mIsle(e, n, s, 15, 3.5, 5, "rock"), t.caps.push([n, s, n, s, 14, 10]);
  const o = hx("#e9dcc8"), a = hx("#7a2030");
  e.obox(n, 2.5, s, 13, 6, 9, 0.3, o, o);
  for (const [i, r] of [[-6, -4], [6, -4], [6, 4], [-6, 4]]) e.cyl(n + i, 2.5, s + r, 2, 1.8, 9, 7, o, o), e.cyl(n + i, 11.5, s + r, 2.4, 0.1, 3.5, 7, a, a);
  return e.cyl(n, 2.5, s, 2.6, 2.4, 13, 7, o, o), e.cyl(n, 15.5, s, 3, 0.1, 4.5, 7, a, a), [[-250, -10, 5, 3], [150, 165, 5, 3], [250, -90, 5, 3]].forEach(([i, r, c, l], f) => {
    mIsle(e, i, r, c, l, 30 + f, "rock"), t.caps.push([i, r, i, r, c * 0.95, l]);
  }), e.mesh();
} }, { id: "gauntlet", name: "CAP DES TEMPÊTES", only: "surv", seed: 71, wf: [1, 0.15], sun: [0.3, 0.16, 1], zone: 330, storm: true, gk: 1.6, sky: ["#010106", "#070a24", "#2a1260", "#123a66"], water: ["#03040f", "#0f1a52", "#ff29b3"], fog: [0.07, 0.1, 0.24], fogR: [70, 360], waves: [[Math.PI, 58, 0.55, 0, 1], [Math.PI + 0.35, 34, 0.28, 1, 1], [1.2, 16, 0.14, 2, 0], [-0.4, 9, 0.06, 3, 0]], beach: { n: [0, -1], off: -265, gain: 1.7, D: [110, 38, 12] }, caps: [], var: { a: 0.25, b: 0.25 }, vents: [], marks: [], mobs: [{ cx: -80, cz: 40, r: 30, w: 0.4, ph: 0 }, { cx: 100, cz: -60, r: 26, w: -0.45, ph: 2 }], cargo: 7, start: { pos: [0, 0, -235], yaw: 0 }, course: [[0, 250]], build() {
  const e = new GB(), t = this, n = rng(91);
  mBeach(e, t.beach, { seed: 12, len: 1200, step: 60, rows: [[22, -3.2], [1, -0.4], [-25, 1.4, 6], [-70, 3, 10], [-140, 8, 30], [-700, 15, 80]], cols: [["#3a2a52", "#33244a"], ["#e8d6b8", "#dccaa8"], ["#d6c09c", "#ccb690"], ["#1b2a3a", "#16232f"], ["#0f1a26", "#0c1520"]] });
  for (let o = -220; o <= 220; o += 36) {
    const [a, i] = beachP(t.beach, o, -14);
    e.cyl(a, 1.2, i, 1, 0.8, 1.6, 6, hx("#ff7b00")), e.box([a, 2.8, i], [a, 9, i], 0.2, 0.2, hx("#f0f0ff")), e.cyl(a, 9, i, 0.9, 0.9, 0.8, 6, hx("#ffe600"), hx("#ffe600"));
  }
  {
    const [o, a] = beachP(t.beach, 0, -10);
    e.box([o - 9, 0.5, a], [o - 9, 10, a], 0.8, 0.8, hx("#35ff9a")), e.box([o + 9, 0.5, a], [o + 9, 10, a], 0.8, 0.8, hx("#35ff9a")), e.box([o - 9, 9.4, a], [o + 9, 9.4, a], 0.6, 2.4, hx("#ffe600"));
  }
  const s = [];
  for (let o = 0; o < 300 && s.length < 58; o++) {
    const a = (n() - 0.5) * 560, i = -185 + n() * 390, r = 4 + n() * 7;
    Math.hypot(a, i) > t.zone - 25 || Math.abs(a) < 14 && i < -150 || s.some((c) => Math.hypot(c[0] - a, c[1] - i) < c[2] + r + 14) || s.push([a, i, r]);
  }
  return s.forEach(([o, a, i], r) => {
    const c = 2.5 + i * 0.5;
    mIsle(e, o, a, i, c, 200 + r, "rock"), t.caps.push([o, a, o, a, i * 0.95, c]);
  }), t.caps.push(mBoat(e, -150, 120, 0.4, "fish")), t.caps.push(mBoat(e, 170, 30, 2.6, "fish")), e.mesh();
} }, { id: "goulet", name: "LE GOULET DES CORSAIRES", only: "parc", seed: 83, wf: [1, 0], sun: [0.15, 0.1, 1], zone: 1e6, sky: ["#12052e", "#6a1470", "#ff5a7a", "#ffb347"], water: ["#140a3a", "#3c2a8a", "#ff8a00"], fog: [1, 0.58, 0.4], fogR: [60, 330], waves: [[Math.PI, 30, 0.16, 0, 1], [Math.PI + 0.4, 18, 0.08, 1, 1], [1.3, 9, 0.05, 2, 0], [-0.7, 6, 0.03, 3, 0]], caps: [], var: { a: 0.12, b: 0.08 }, vents: [], marks: [], mobs: [], chan: { cl: [[0, -300], [38, -225], [-28, -150], [34, -75], [-36, 0], [30, 75], [-24, 150], [22, 220], [0, 292]], hw: [38, 35, 32, 36, 30, 34, 31, 33, 38], v: 1.4 }, start: { pos: [0, 0, -290], yaw: 0 }, course: [[0, 292]], build() {
  const e = new GB(), t = this, n = rng(13), s = t.chan, o = s.cl, a = o.length;
  chanPrep(t);
  const i = hx("#5a4a72"), r = hx("#7a6898"), c = [hx("#ff2a8a"), hx("#18e0ff")], l = hx("#3b2a52");
  for (const d of [-1, 1]) {
    const g = s.edge[d];
    for (let y = 0; y < g.length - 1; y++) {
      const v = g[y], m = g[y + 1];
      mWall(e, v[0], v[1], m[0], m[1], 5, 3.2, i, r), e.box([v[0], 3.25, v[1]], [m[0], 3.25, m[1]], 1.2, 0.18, c[(y + (d > 0 ? 1 : 0)) % 2]), t.caps.push([v[0], v[1], m[0], m[1], 2.6, 3.2]);
    }
  }
  for (const d of [0, a - 1]) {
    const g = s.edge[-1][d * 4], y = s.edge[1][d * 4], v = s.tan[d], m = d ? 14 : -12;
    mWall(e, g[0] + v[0] * m, g[1] + v[1] * m, y[0] + v[0] * m, y[1] + v[1] * m, 5, 3.2, i, r), t.caps.push([g[0] + v[0] * m, g[1] + v[1] * m, y[0] + v[0] * m, y[1] + v[1] * m, 2.6, 3.2]);
  }
  for (const d of [-1, 1]) {
    const g = s.edge[d];
    for (let y = 0; y < g.length; y += 2) {
      const v = g[y], m = s.enrm[d][y], E = 11 + n() * 9, R = E + 6 + n() * 10;
      mIsle(e, v[0] + m[0] * R, v[1] + m[1] * R, E, 9 + n() * 16, 300 + y + (d > 0 ? 99 : 0), "rock");
    }
  }
  const f = [[1, 0.5, 1, 0.42], [2, 0.5, -1, 0.4], [3, 0.45, 1, 0.44], [4, 0.55, -1, 0.4], [5, 0.5, 1, 0.42], [6, 0.5, -1, 0.42], [7, 0.45, 1, 0.4]];
  t.spur = [];
  for (const [d, g, y, v] of f) {
    const m = chanAt(t, d, g), E = m.hw, R = [m.x + m.N[0] * y * (E + 1), m.z + m.N[1] * y * (E + 1)], x = [m.x + m.N[0] * y * E * (1 - 2 * v), m.z + m.N[1] * y * E * (1 - 2 * v)];
    mWall(e, R[0], R[1], x[0], x[1], 4.2, 2.8, i, r), e.cyl(x[0], -1, x[1], 2.3, 2, 5.2, 8, hx("#ffffff"), hx("#ff2a3a")), e.cyl(x[0], 4.2, x[1], 1.3, 1.3, 1, 8, hx("#ffe600"), hx("#ffe600")), t.caps.push([R[0], R[1], x[0], x[1], 2.3, 3]), t.spur.push([d, g, y]);
  }
  const u = [[0, 0.6, -0.5, 3.2], [1, 0.15, 0.55, 2.6], [1, 0.8, 0.2, 2.4], [2, 0.2, 0.45, 2.8], [2, 0.8, -0.1, 2.2], [3, 0.15, -0.55, 2.6], [3, 0.8, 0.35, 2.4], [4, 0.2, 0.5, 2.2], [4, 0.8, -0.2, 2.6], [5, 0.2, -0.5, 2.4], [5, 0.8, 0.25, 2.2], [6, 0.2, 0.5, 2.6], [6, 0.8, -0.35, 2.4], [7, 0.15, -0.5, 2.6], [7, 0.75, 0.3, 2.2]];
  for (const [d, g, y, v] of u) {
    const m = chanAt(t, d, g), E = m.x + m.N[0] * m.hw * y, R = m.z + m.N[1] * m.hw * y;
    mIsle(e, E, R, v, 2 + v * 0.4, 500 + d * 7 + Math.round(g * 10), "rock"), t.caps.push([E, R, E, R, v * 0.95, 2.5]);
  }
  for (const [d, g, y, v] of [[0, 0.25, 0.62, 0.3], [3, 0.5, -0.55, 2.9], [5, 0.6, 0.6, 0.2], [7, 0.6, -0.58, 3]]) {
    const m = chanAt(t, d, g);
    t.caps.push(mBoat(e, m.x + m.N[0] * m.hw * y, m.z + m.N[1] * m.hw * y, Math.atan2(m.T[0], m.T[1]) + v, d % 2 ? "fish" : "yacht"));
  }
  t.ramps = [];
  for (const [d, g, y] of [[1, 0.35, -0.15], [3, 0.35, -0.2], [4, 0.45, 0], [6, 0.35, -0.2]]) {
    const v = chanAt(t, d, g);
    t.ramps.push({ x: v.x + v.N[0] * v.hw * y, z: v.z + v.N[1] * v.hw * y, dx: v.T[0], dz: v.T[1] });
  }
  t.ferry = [[2, 0.7, 1], [4, 0.62, 0], [5, 0.08, -1], [7, 0.25, 1]].map(([d, g, y]) => {
    const v = chanAt(t, d, g), m = y * (v.hw - 5.5), E = v.x + v.N[0] * m, R = v.z + v.N[1] * m, x = y === 0 ? v.N : v.T;
    return t.caps.push([E - x[0] * 8.5, R - x[1] * 8.5, E + x[0] * 8.5, R + x[1] * 8.5, 3.4, 4.5]), { x: E, z: R, T: x, N: y === 0 ? v.T : v.N };
  });
  const p = o[a - 1], b = s.tan[a - 1], h = [b[1], -b[0]], T = s.hw[a - 1];
  for (const d of [-1, 1]) {
    const g = [p[0] + h[0] * d * (T + 8), p[1] + h[1] * d * (T + 8)];
    for (let y = 0; y < 4; y++) e.obox(g[0] - b[0] * (6 + y * 1.6), 1.5 + y * 1.3, g[1] - b[1] * (6 + y * 1.6), 2, 1.3, 22, Math.atan2(b[0], b[1]), y % 2 ? hx("#ff2a8a") : hx("#18e0ff"));
    for (let y = 0; y < 5; y++) mFlag(e, g[0] + b[0] * (y * 6 - 12), 3, g[1] + b[1] * (y * 6 - 12), 6, FCOL[y % 6]);
  }
  {
    const d = [p[0] - h[0] * (T + 20) + b[0] * 20, p[1] - h[1] * (T + 20) + b[1] * 20];
    e.cyl(d[0], 0, d[1], 2.6, 1.9, 12, 8, hx("#ffffff")), e.cyl(d[0], 12, d[1], 1.9, 1.7, 5, 8, hx("#ff2a3a")), e.cyl(d[0], 17, d[1], 2, 2, 2, 8, hx("#fff7a0")), e.cyl(d[0], 19, d[1], 2.3, 0.1, 2, 8, hx("#2b2140"));
  }
  return e.mesh();
} }, { id: "storm", name: "ORAGE DE NUIT", seed: 57, wf: [0.6, 0.8], sun: [-0.5, 0.2, -1], zone: 300, storm: true, gk: 1.7, sky: ["#010106", "#070a24", "#2a1260", "#123a66"], water: ["#03040f", "#0f1a52", "#ff29b3"], fog: [0.07, 0.1, 0.24], fogR: [60, 330], waves: [[0.64, 64, 0.8, 0, 1], [0.3, 40, 0.42, 1, 1], [1, 17, 0.16, 2, 0], [-0.2, 9, 0.07, 3, 0]], caps: [], var: { a: 0.3, b: 0.3 }, vents: [], marks: [[30, -40], [-80, -60], [100, 120], [-170, 40], [150, -170]], mobs: [], start: { pos: [0, 0, 0], yaw: 2.2 }, course: [[-120, 130], [-190, -40], [-40, -170], [160, -90], [0, 0]], build() {
  const e = new GB(), t = this;
  return [[60, 150, 16, 7], [-60, 40, 7, 4], [110, 30, 8, 5], [-130, -120, 9, 5], [60, -80, 6, 4], [200, 60, 8, 5], [-230, 90, 8, 5], [-20, 235, 9, 5], [230, -150, 9, 5], [-240, -150, 8, 5]].forEach(([n, s, o, a], i) => {
    mIsle(e, n, s, o, a, 80 + i, "rock"), t.caps.push([n, s, n, s, o * 0.95, a]);
  }), e.cyl(60, 6, 150, 2.4, 1.8, 9, 8, hx("#ffffff")), e.cyl(60, 15, 150, 1.8, 1.6, 6, 8, hx("#ff2a3a")), e.cyl(60, 21, 150, 2, 2, 2, 8, hx("#fff7a0")), e.cyl(60, 23, 150, 2.3, 0.1, 2, 8, hx("#2b2140")), t.caps.push(mBoat(e, -150, 150, 0.7, "fish")), t.caps.push(mBoat(e, 150, -30, 2.2, "fish")), e.mesh();
} }, { id: "fjord", name: "LES FJORDS", only: "parc", seed: 61, wf: [1, 0], sun: [-0.3, 0.25, 1], zone: 1e6, storm: true, gk: 1.4, sky: ["#0b0f1a", "#24324a", "#5a6a80", "#8a96a6"], water: ["#06121c", "#16313f", "#18e0ff"], fog: [0.3, 0.36, 0.44], fogR: [50, 300], waves: [[Math.PI * 0.5, 26, 0.14, 0, 1], [Math.PI * 0.5 + 0.4, 15, 0.07, 1, 1], [1.2, 8, 0.05, 2, 0], [-0.8, 5, 0.03, 3, 0]], caps: [], var: { a: 0.25, b: 0.22 }, vents: [], marks: [], mobs: [], chan: { cl: [[0, -320], [44, -250], [-30, -180], [40, -110], [-38, -40], [34, 30], [-30, 100], [36, 170], [-20, 240], [0, 310]], hw: [40, 32, 24, 34, 22, 30, 24, 32, 26, 44], v: 0.9 }, start: { pos: [0, 0, -310], yaw: 0 }, course: [[0, 310]], build() {
  const e = new GB(), t = this, n = rng(29), s = t.chan, o = s.cl, a = o.length;
  chanPrep(t);
  const i = hx("#3f3f48"), r = hx("#55555e"), c = hx("#4f6b45");
  for (const f of [-1, 1]) {
    const u = s.edge[f];
    for (let p = 0; p < u.length - 1; p++) {
      const b = u[p], h = u[p + 1], T = s.enrm[f][p], d = 5 + n() * 7;
      mWall(e, b[0] + T[0] * 4, b[1] + T[1] * 4, h[0] + T[0] * 4, h[1] + T[1] * 4, 9, d, p % 2 ? i : r, c), t.caps.push([b[0], b[1], h[0], h[1], 2.6, d]), p % 2 === 0 && mIsle(e, b[0] + T[0] * (22 + n() * 25), b[1] + T[1] * (22 + n() * 25), 16 + n() * 18, 14 + n() * 22, 900 + p * 3 + (f > 0 ? 1 : 0), "moor");
    }
  }
  for (const f of [0, a - 1]) {
    const u = s.edge[-1][f * 4], p = s.edge[1][f * 4], b = s.tan[f], h = f ? 30 : -12;
    mWall(e, u[0] + b[0] * h, u[1] + b[1] * h, p[0] + b[0] * h, p[1] + b[1] * h, 8, 6, i, c), t.caps.push([u[0] + b[0] * h, u[1] + b[1] * h, p[0] + b[0] * h, p[1] + b[1] * h, 2.6, 6]);
  }
  const l = [[0, 0.55, -0.45, 3], [1, 0.3, 0.4, 2.6], [1, 0.75, -0.5, 2.4], [2, 0.25, -0.35, 2.2], [2, 0.7, 0.45, 2.6], [3, 0.2, 0.5, 2.4], [3, 0.55, 0, 1.6], [3, 0.85, -0.45, 2.2], [4, 0.35, 0.4, 2.2], [4, 0.75, -0.4, 2.4], [5, 0.25, -0.45, 2.6], [5, 0.6, 0, 1.6], [5, 0.85, 0.45, 2.2], [6, 0.3, 0.4, 2.4], [6, 0.7, -0.45, 2.6], [7, 0.35, -0.4, 2.2], [7, 0.65, 0, 1.6], [8, 0.3, 0.45, 2.4], [8, 0.6, -0.35, 2.2]];
  for (const [f, u, p, b] of l) {
    const h = chanAt(t, f, u), T = h.x + h.N[0] * h.hw * p, d = h.z + h.N[1] * h.hw * p;
    mIsle(e, T, d, b, 2 + b * 0.35, 700 + f * 11 + Math.round(u * 10), "rock"), t.caps.push([T, d, T, d, b * 0.95, 2.4]);
  }
  t.ramps = [];
  for (const [f, u] of [[3, 0.55], [5, 0.6], [7, 0.65]]) {
    const p = chanAt(t, f, u - 0.3);
    t.ramps.push({ x: p.x, z: p.z, dx: p.T[0], dz: p.T[1] });
  }
  for (const [f, u, p, b] of [[1, 0.5, 0.58, 0.9], [2, 0.5, -0.56, 2.2], [4, 0.55, 0.6, 1.2], [6, 0.5, -0.58, 2.6], [8, 0.45, 0.55, 0.4]]) {
    const h = chanAt(t, f, u);
    t.caps.push(mBoat(e, h.x + h.N[0] * h.hw * p, h.z + h.N[1] * h.hw * p, Math.atan2(h.T[0], h.T[1]) + b, "fish"));
  }
  {
    const f = o[a - 1], u = s.tan[a - 1], p = [u[1], -u[0]], b = s.hw[a - 1] + 10, h = hx("#c9b48a"), T = hx("#b9a47a"), d = hx("#6f7a52");
    for (let g = 0; g < 6; g++) {
      const y = 4 + g * 5, v = -0.6 + g * 0.45;
      e.quad([f[0] + u[0] * y - p[0] * b, v, f[1] + u[1] * y - p[1] * b], [f[0] + u[0] * y + p[0] * b, v, f[1] + u[1] * y + p[1] * b], [f[0] + u[0] * (y + 5) + p[0] * b, v + 0.45, f[1] + u[1] * (y + 5) + p[1] * b], [f[0] + u[0] * (y + 5) - p[0] * b, v + 0.45, f[1] + u[1] * (y + 5) - p[1] * b], g % 2 ? h : T);
    }
    for (let g = -3; g <= 3; g++) mIsle(e, f[0] + u[0] * 40 + p[0] * g * 14, f[1] + u[1] * 40 + p[1] * g * 14, 9, 4 + n() * 3, 980 + g, "moor");
    for (let g = 0; g < 5; g++) mFlag(e, f[0] + u[0] * 12 + p[0] * (g * 8 - 16), 1.6, f[1] + u[1] * 12 + p[1] * (g * 8 - 16), 5, FCOL[g % 6]);
  }
  return e.mesh();
} }, { id: "sky", name: "LES ÎLES DU CIEL", only: "sky", seed: 44, wf: [0, -1], sun: [0.4, 0.35, 1], zone: 1e6, sky: ["#1b2f6a", "#3f6fc0", "#f0a8c8", "#ffe2c0"], water: ["#0d3a5a", "#1a7aa0", "#18e0ff"], fog: [0.72, 0.66, 0.82], fogR: [90, 520], waves: [[0, 30, 0.02, 0, 0], [1, 12, 0.01, 1, 0]], caps: [], var: { a: 0.05, b: 0.05 }, vents: [], marks: [], mobs: [], chan: (() => {
  const e = [], t = [];
  for (let n = 0; n < 4; n++) {
    const s = n * 70, o = n % 2 ? -1 : 1;
    for (const a of [-110, -37, 37, 110]) e.push([a * o, s]), t.push(14);
    if (n < 3) for (let a = 1; a < 5; a++) {
      const i = -Math.PI / 2 + a * Math.PI / 5;
      e.push([o * (110 + 35 * Math.cos(i)), s + 35 + 35 * Math.sin(i)]), t.push(15);
    }
  }
  return { cl: e, hw: t, v: 0 };
})(), start: { pos: [-104, 0, 0], yaw: Math.PI / 2 }, course: [[-110, 210]], build() {
  const e = new GB(), t = this, n = rng(5), s = t.chan, o = s.cl, a = o.length;
  chanPrep(t);
  const i = hx("#1a6f96"), r = hx("#1f82ab"), c = hx("#dff6ff"), l = hx("#bfefff"), f = hx("#8fd8f0"), u = hx("#5a4a62"), p = hx("#3e3248"), b = hx("#5f8f52");
  for (let h = 0; h < s.edge[1].length - 1; h++) {
    const T = s.edge[-1][h], d = s.edge[-1][h + 1], g = s.edge[1][h], y = s.edge[1][h + 1];
    e.quad([T[0], 0, T[1]], [g[0], 0, g[1]], [y[0], 0, y[1]], [d[0], 0, d[1]], h % 2 ? i : r);
    for (const [E, R] of [[T, d], [g, y]]) e.quad([E[0], 0.02, E[1]], [R[0], 0.02, R[1]], [R[0], -26, R[1]], [E[0], -26, E[1]], h % 2 ? l : f);
    const v = [(T[0] + g[0]) / 2, (T[1] + g[1]) / 2], m = [(d[0] + y[0]) / 2, (d[1] + y[1]) / 2];
    e.quad([T[0], -1.5, T[1]], [g[0], -1.5, g[1]], [m[0], -18 - n() * 8, m[1]], [v[0], -18 - n() * 8, v[1]], h % 2 ? u : p);
  }
  t.pads = [], t.ramps = [], t.shorts = [];
  for (const h of [0, 2, 1, 3]) {
    const T = h % 2 ? -1 : 1, d = 40 * T, g = h * 70;
    t.pads.push([d, g + 35, 8.5]), t.ramps.push({ x: d, z: g + 8, dx: 0, dz: 1, sc: 1 }), t.ramps.push({ x: d, z: g + 39, dx: 0, dz: 1, sc: 1 }), t.shorts.push({ x: d, z0: g, z1: g + 70 });
    const y = 12;
    for (let v = 0; v < y; v++) {
      const m = v / y * 6.283, E = (v + 1) / y * 6.283, R = [d + Math.cos(m) * 8.5, g + 35 + Math.sin(m) * 8.5], x = [d + Math.cos(E) * 8.5, g + 35 + Math.sin(E) * 8.5];
      e.tri([d, 0, g + 35], [R[0], 0, R[1]], [x[0], 0, x[1]], r), e.quad([R[0], 0.02, R[1]], [x[0], 0.02, x[1]], [x[0], -20, x[1]], [R[0], -20, R[1]], v % 2 ? l : f), e.tri([R[0], -1, R[1]], [x[0], -1, x[1]], [d, -14, g + 35], p);
    }
  }
  for (let h = 0; h < 4; h++) {
    const T = h % 2 ? -1 : 1;
    t.ramps.push({ x: -20 * T, z: h * 70 - 5, dx: T, dz: 0, boost: 1 });
  }
  t.boxes = [];
  for (let h = 0; h < 4; h++) {
    const T = h % 2 ? -1 : 1;
    for (const d of [-8, 0, 8]) t.boxes.push({ x: -75 * T, z: h * 70 + d, t: 0 });
    if (h < 3) for (const d of [-6, 6]) t.boxes.push({ x: T * 145, z: h * 70 + 35 + d, t: 0 });
  }
  for (const [h, T] of [[o[0], s.tan[0]], [o[a - 1], s.tan[a - 1]]]) {
    const d = [T[1], -T[0]];
    for (const g of [-1, 1]) e.box([h[0] + d[0] * g * 15, -2, h[1] + d[1] * g * 15], [h[0] + d[0] * g * 15, 9, h[1] + d[1] * g * 15], 1.2, 1.2, hx("#ff2a8a"));
    e.box([h[0] - d[0] * 15, 9, h[1] - d[1] * 15], [h[0] + d[0] * 15, 9, h[1] + d[1] * 15], 1.4, 1.2, hx("#18e0ff"));
  }
  for (let h = 0; h < 16; h++) {
    const T = h / 16 * 6.283 + n(), d = 230 + n() * 220, g = Math.cos(T) * d, y = 140 + Math.sin(T) * d * 0.8, v = -30 + n() * 70, m = 14 + n() * 26;
    for (let E = 0; E < 8; E++) {
      const R = E / 8 * 6.283, x = (E + 1) / 8 * 6.283, L = [g + Math.cos(R) * m, v, y + Math.sin(R) * m], D = [g + Math.cos(x) * m, v, y + Math.sin(x) * m];
      e.tri([g, v + m * 0.25, y], L, D, b), e.tri(L, [g, v - m * 1.4, y], D, E % 2 ? u : p);
    }
    h % 3 === 0 && mPalm(e, g, v + m * 0.2, y, 6 + n() * 4, 0.2), h % 2 === 0 && e.quad([g + m * 0.9, v, y], [g + m * 0.9 + 0.1, v, y + 5], [g + m * 0.9 + 0.1, v - m * 2, y + 5], [g + m * 0.9, v - m * 2, y], l);
  }
  for (let h = 0; h < 26; h++) {
    const T = (n() - 0.5) * 900, d = 140 + (n() - 0.5) * 900, g = -70 - n() * 40;
    e.obox(T, g, d, 30 + n() * 50, 5, 18 + n() * 30, n() * 3, hx("#efe6f2"));
  }
  return e.mesh();
} }, skyLevel({ id: "sky2", name: "LE TEMPLE DES NUAGES", laps: 2, seed: 71, wf: [0, -1], sun: [-0.6, 0.18, 1], sky: ["#2a1a4a", "#7a4a8a", "#ffb07a", "#ffe0a0"], fog: [0.95, 0.74, 0.6], pts: (() => {
  const e = [];
  for (let t = 0; t < 18; t++) {
    const n = t / 18 * 6.283;
    e.push([Math.cos(n) * 170, 140 + Math.sin(n) * 105 + (t % 6 === 2 ? 18 : 0)]);
  }
  return e.push(e[0].slice()), e;
})(), hw: 16, gaps: [[4, 0.35, 0.75], [13, 0.35, 0.75]], geysers: [[1, 0.5, 0], [7, 0.5, -0.4], [10, 0.5, 0.4], [16, 0.5, 0]], currents: [[2, 0.5, 1.6], [11, 0.5, 1.6]], rocks: [[6, 0.5, 9], [15, 0.5, 9]], decor: "temple", boxes: [0, 5, 9, 14] }), skyLevel({ id: "sky3", name: "LA CITÉ NÉON", laps: 2, seed: 93, night: true, wf: [0, -1], sun: [0.3, 0.1, -1], sky: ["#05040f", "#12093a", "#5a1a6a", "#ff2a8a"], fog: [0.12, 0.08, 0.22], pts: [[-150, 40], [-60, 20], [30, 40], [120, 20], [170, 80], [150, 170], [90, 220], [0, 200], [-60, 240], [-140, 220], [-185, 150], [-185, 90], [-150, 40]], hw: 15, gaps: [[7, 0.3, 0.7]], geysers: [[2, 0.5, 0], [9, 0.5, 0.3]], currents: [[0, 0.5, 1.8], [5, 0.4, -1.4]], rocks: [[3, 0.5, 10], [8, 0.5, 9], [11, 0.5, 9]], decor: "neon", boxes: [1, 4, 8, 10] }), { id: "hawaii", name: "HAWAÏ · NORTH SHORE", seed: 91, wf: [0.35, 1], sun: [0.2, 0.12, -1], zone: 320, sky: ["#0d1a3a", "#2c4f8a", "#ff7a6a", "#ffc27a"], water: ["#06263a", "#0f5a72", "#18e0ff"], fog: [0.95, 0.7, 0.5], fogR: [80, 380], waves: [[0, 72, 0.62, 0, 1], [0.3, 40, 0.3, 1.2, 1], [-0.45, 19, 0.12, 2.1, 0], [1.1, 9, 0.05, 3.3, 0]], beach: { n: [0, 1], off: -250, gain: 1.7, D: [120, 42, 14] }, caps: [], var: { a: 0.1, b: 0.12 }, vents: [], marks: [[70, 60], [-80, -20], [90, -110], [-140, 110]], mobs: [], start: { pos: [0, 0, -40], yaw: Math.PI / 2 }, course: [[-60, 140], [-180, 30], [-120, -130], [60, -120], [0, -40]], build() {
  const e = new GB(), t = this, n = rng(17);
  [[-210, 140, 24, 8], [200, 160, 20, 7]].forEach(([s, o, a, i], r) => {
    mIsle(e, s, o, a, i, 5 + r * 7, "isle"), t.caps.push([s, o, s, o, a * 0.93, i]);
    for (let c = 0; c < 3; c++) {
      const l = c * 2.1 + r;
      mPalm(e, s + Math.cos(l) * a * 0.25, i * 0.7, o + Math.sin(l) * a * 0.25, 7 + c, c % 2 ? 0.25 : -0.2);
    }
  }), [[-100, -40, 5, 3], [110, -10, 6, 3.5], [30, 190, 5, 3]].forEach(([s, o, a, i], r) => {
    mIsle(e, s, o, a, i, 40 + r, "rock"), t.caps.push([s, o, s, o, a * 0.95, i]);
  }), [[150, 60, 0.6, "yacht"], [-160, -80, 2.4, "fish"]].forEach((s) => t.caps.push(mBoat(e, ...s))), mBeach(e, t.beach, { seed: 21, len: 1300, step: 70, rows: [[26, -3.2], [2, -0.4], [-16, 1.3, 6], [-55, 2.4, 10], [-120, 5, 20], [-320, 10, 60], [-900, 16, 80]], cols: [["#c9a67a", "#c09a70"], ["#f2d7a8", "#ead0a0"], ["#e8c690", "#dcb882"], ["#2f5a3a", "#2a5234"], ["#24482e", "#1f4029"], ["#1a3524", "#173020"]] });
  for (let s = -800; s <= 800; s += 22 + n() * 20) {
    const [o, a] = beachP(t.beach, s, -40 - n() * 90);
    mPalm(e, o, 2.2, a, 8 + n() * 6, (n() - 0.5) * 0.5);
  }
  {
    const [s, o] = beachP(t.beach, 120, -520), a = 330, i = 190, r = 28, c = hx("#3a2a33"), l = hx("#4a3540"), f = hx("#ff2a8a");
    for (let u = 0; u < r; u++) {
      const p = u / r * 6.283, b = (u + 1) / r * 6.283, h = [s + Math.cos(p) * a, 0, o + Math.sin(p) * a], T = [s + Math.cos(b) * a, 0, o + Math.sin(b) * a], d = [s + Math.cos(p) * a * 0.16, i, o + Math.sin(p) * a * 0.16], g = [s + Math.cos(b) * a * 0.16, i, o + Math.sin(b) * a * 0.16];
      e.tri(h, T, g, u % 2 ? c : l), e.tri(h, g, d, u % 2 ? l : c), e.tri(d, g, [s, i - 14, o], f);
    }
  }
  return e.mesh();
} }];
function levelPrep(e) {
  e.skyC = e.sky.map((t, n) => mute(hx0(t), n === 2 ? 0.5 : 0.38, n === 3 ? 0.6 : 0.5)), e.watC = e.water.map((t, n) => n === 2 ? e.storm || e.id === "miami" || e.id === "concarneau" || e.id === "goulet" ? hx0("#ff2a8a") : hx0("#18e0ff") : mute(hx0(t), 0.5, 0.4)), e.fog = mute(e.fog, 0.45, 0.6), e.SUN = V.norm(e.sun), e.LIGHT = V.norm([e.sun[0], 0.55, e.sun[2]]), e.wf = ((t) => [e.wf[0] / t, e.wf[1] / t])(Math.hypot(e.wf[0], e.wf[1]));
}
LEVELS.forEach(levelPrep);
const STORMLOOK = (() => {
  const e = LEVELS.find((t) => t.id === "storm");
  return { skyC: e.skyC, watC: e.watC, fog: e.fog, fogR: [70, 380], SUN: e.SUN, LIGHT: e.LIGHT };
})(), stormy = () => LVL.storm || S.stormFx, look = () => S.stormFx && !(LVL && LVL.ownStorm) ? STORMLOOK : window.AMBLOOK || LVL;
function loadLevel(e) {
  LVL = LEVELS[e];
  const t = LVL;
  if (!t.mesh) {
    BUILD_ID = t.id, t.mesh = t.build();
    for (const r of t.marks) t.caps.push([r[0], r[1], r[0], r[1], 0.9, 1]);
    if (!t.chan && !t.ramps) {
      t.ramps = [];
      const r = t.wf, c = Math.hypot(r[0], r[1]) || 1, l = [-r[1] / c, r[0] / c];
      for (const f of t.caps) {
        if (t.ramps.length >= 5) break;
        if (f[4] > 4 || (f[5] || 3) > 4.6 || f[4] < 1.5 || f[6] === "yacht") continue;
        const u = (f[0] + f[2]) / 2, p = (f[1] + f[3]) / 2;
        for (const b of [1, -1]) {
          const h = u + l[0] * b * 24, T = p + l[1] * b * 24;
          if (landD0(t, h, T) > 7 && Math.hypot(h, T) < (t.zone || 300) - 30) {
            t.ramps.push({ x: h, z: T, dx: -l[0] * b, dz: -l[1] * b });
            break;
          }
        }
      }
    }
    if (!t.chan) {
      const r = t.start.pos;
      t.course = t.course.map((c) => {
        for (const k of t.cf ? [t.cf] : [0.54, 0.58, 0.5, 0.63, 0.72]) {
          const l = [r[0] + (c[0] - r[0]) * k, r[2] + (c[1] - r[2]) * k];
          if (landD0(t, l[0], l[1]) > 16) return l;
        }
        return c;
      });
    }
    const n = t.course[0], s = t.start.pos, o = n[0] - s[0], a = n[1] - s[2], i = Math.hypot(o, a);
    t.lineD = [o / i, a / i], t.lineT = [-a / i, o / i], t.line = [[s[0] + t.lineT[0] * 26, s[2] + t.lineT[1] * 26], [s[0] - t.lineT[0] * 26, s[2] - t.lineT[1] * 26]];
  }
  S.fest && !t.fest && (t.fest = festBuild(t)), setupWaves(), cargoInit();
}
const CARGOS = [];
function cargoNew(e) {
  const t = Math.random;
  return { x: (t() - 0.5) * 420, z: e, dx: 0, dz: -1, spd: 5 + t() * 3, horn: 0 };
}
const CARGO_POS = [[-60, -140, 0.35], [70, -90, -0.5], [-20, -30, 1.3], [110, 10, 0.9], [-110, 60, -0.2], [30, 120, 0.6], [-60, 185, 1.6], [140, 170, -0.8]];
function cargoInit() {
  if (CARGOS.length = 0, !(!LVL.cargo || S.game !== "surv")) for (const [e, t, n] of CARGO_POS) CARGOS.push({ x: e, z: t, dx: Math.sin(n), dz: Math.cos(n), spd: 0, horn: 0 });
}
function cargoTick(e) {
}
function chanPrep(e) {
  const t = e.chan, n = t.cl, s = n.length;
  t.tan = [], t.nrm = [], t.len = [];
  for (let o = 0; o < s; o++) {
    const a = n[Math.max(0, o - 1)], i = n[Math.min(s - 1, o + 1)], r = i[0] - a[0], c = i[1] - a[1], l = Math.hypot(r, c);
    t.tan.push([r / l, c / l]), t.nrm.push([c / l, -r / l]);
  }
  t.edge = { "-1": [], 1: [] }, t.enrm = { "-1": [], 1: [] };
  for (let o = 0; o < s - 1; o++) for (let a = 0; a < 4; a++) {
    const i = chanAt(e, o, a / 4);
    for (const r of [-1, 1]) t.edge[r].push([i.x + i.N[0] * r * i.hw, i.z + i.N[1] * r * i.hw]), t.enrm[r].push([i.N[0] * r, i.N[1] * r]);
  }
  for (const o of [-1, 1]) {
    const a = n[s - 1], i = t.nrm[s - 1];
    t.edge[o].push([a[0] + i[0] * o * t.hw[s - 1], a[1] + i[1] * o * t.hw[s - 1]]), t.enrm[o].push([i[0] * o, i[1] * o]);
  }
}
function chanAt(e, t, n) {
  const s = e.chan, o = s.cl[t], a = s.cl[t + 1], i = ease(n), r = lerp(o[0], a[0], n), c = lerp(o[1], a[1], n), l = s.tan[t], f = s.tan[t + 1], u = V.norm([lerp(l[0], f[0], i), 0, lerp(l[1], f[1], i)]);
  return { x: r, z: c, T: [u[0], u[2]], N: [u[2], -u[0]], hw: lerp(s.hw[t], s.hw[t + 1], n) };
}
function chanNear(e, t) {
  const n = LVL.chan;
  let s = null;
  for (let o = 0; o < n.cl.length - 1; o++) {
    const a = n.cl[o], i = n.cl[o + 1], r = i[0] - a[0], c = i[1] - a[1], l = r * r + c * c, f = clamp(((e - a[0]) * r + (t - a[1]) * c) / l, 0, 1), u = a[0] + r * f, p = a[1] + c * f, b = Math.hypot(e - u, t - p);
    (!s || b < s.d) && (s = { d: b, i: o, t: f, hw: lerp(n.hw[o], n.hw[o + 1], f), T: [r / Math.sqrt(l), c / Math.sqrt(l)] });
  }
  return s;
}
function ferryPos(e, t) {
  return [e.x, e.z, 1];
}
function mobPos(e, t) {
  const n = e.ph;
  return [e.cx + Math.cos(n) * e.r, e.cz + Math.sin(n) * e.r, Math.atan2(-Math.sin(n) * e.w, Math.cos(n) * e.w)];
}
function capD(e, t, n) {
  const s = e[0], o = e[1], a = e[2] - s, i = e[3] - o, r = a * a + i * i;
  let c = r > 0 ? ((t - s) * a + (n - o) * i) / r : 0;
  return c = clamp(c, 0, 1), Math.hypot(t - s - a * c, n - o - i * c) - e[4];
}
function landD0(e, t, n, s) {
  let o = 1e9;
  if (e.beach && (o = e.beach.n[0] * t + e.beach.n[1] * n - e.beach.off - 1.5), e.lake) {
    const a = Math.hypot(t, n);
    o = Math.min(o, (lakeRho(e.lake, Math.atan2(n, t)) - a) * 0.85 - 1);
  }
  for (const a of e.caps) if (!(s != null && s > (a[5] == null ? 3 : a[5]) + 0.4)) {
    const i = capD(a, t, n);
    i < o && (o = i);
  }
  return o;
}
function landD(e, t, n) {
  return landD0(LVL, e, t, n);
}
function landH(e, t) {
  const n = LVL;
  let s = 0;
  if (n.beach) {
    const o = n.beach.n[0] * e + n.beach.n[1] * t - n.beach.off;
    o < 0 && (s = Math.min(18, -o * 0.1));
  }
  if (n.lake) {
    const o = Math.atan2(t, e), a = Math.hypot(e, t) - lakeRho(n.lake, o);
    a > 0 && (s = Math.max(s, mtnH(o, a)));
  }
  for (const o of n.caps) o[5] > s && capD(o, e, t) < 0 && (s = o[5]);
  return s;
}
function isFree(e, t, n) {
  if (landD(e, t) < n || Math.hypot(e, t) > LVL.zone - 20) return false;
  for (const s of LVL.course) if (Math.hypot(s[0] - e, s[1] - t) < 13) return false;
  for (const s of LVL.line) if (Math.hypot(s[0] - e, s[1] - t) < 9) return false;
  for (const s of LVL.mobs) if (Math.abs(Math.hypot(s.cx - e, s.cz - t) - s.r) < 9) return false;
  return true;
}
function findFree(e, t, n = 8) {
  for (let s = 0; s < 160; s += 7) for (let o = 0; o < (s ? 10 : 1); o++) {
    const a = o / 10 * 6.283 + s, i = e + Math.cos(a) * s, r = t + Math.sin(a) * s;
    if (isFree(i, r, n)) return [i, 0, r];
  }
  return [e, 0, t];
}
function setupWaves() {
  const e = S.big && !LVL.lake, t = e ? Math.min(WINDS[S.wl].wf, 1.25) : WINDS[S.wl].wf;
  let n = 0;
  WAVES = LVL.waves.map(([s, o, a, i, r]) => {
    e && S.huge && r && (o *= 1.45);
    const c = 2 * Math.PI / o, l = r && n++ === 0, f = (e ? r ? l ? Math.max(a, 0.42) * (S.huge ? 2.5 : 1.45) : Math.max(a, 0.2) * 1.15 : a * 0.8 : a) * t;
    return { dx: Math.sin(s), dz: -Math.cos(s), k: c, A0: f, A: f, om: Math.sqrt(9.81 * c), ph: i, sw: r };
  }), WAMP = 0;
  for (const s of WAVES) s.sw && (WAMP += s.A0);
}
let WAMP = 0;
function waveH(e, t, n) {
  const s = LVL.beach;
  let o = 1, a = 1, i = 0;
  if (s) {
    const c = s.n[0] * e + s.n[1] * t - s.off;
    o = sst(0, s.D[2], c);
    const l = 1 - sst(s.D[1], s.D[0], c);
    a = 1 + (s.gain - 1) * l, s.gain > 1.01 && (i = 0.6 * l);
  }
  let r = 0;
  for (const c of WAVES) {
    const l = Math.sin(c.k * (c.dx * e + c.dz * t) - c.om * n + c.ph);
    r += c.sw ? c.A * a * (l + i * (l * l - 0.5)) : c.A * l;
  }
  return r * o;
}
function waveAt(e, t, n) {
  return [waveH(e, t, n), (waveH(e + 0.6, t, n) - waveH(e - 0.6, t, n)) / (2 * 0.6), (waveH(e, t + 0.6, n) - waveH(e, t - 0.6, n)) / (2 * 0.6), (waveH(e, t, n + 0.02) - waveH(e, t, n - 0.02)) / 0.04];
}
function beachDist(e, t) {
  const n = LVL.beach;
  return n ? n.n[0] * e + n.n[1] * t - n.off : 1e4;
}
function gustsOn() {
  return S.game === "free" || S.game === "race" || S.game === "style" || S.game === "surv";
}
function varOn() {
  return LVL.id === "leman" || stormy() || gustsOn();
}
const SQ = { t: 20, a: 0, m: 1, ta: 0, tm: 1, warn: 0, sgn: 1 };
function squallTick(e) {
  if (!stormy() || S.mode !== "play" || S.count > 0) {
    SQ.a = damp(SQ.a, 0, 0.5, e), SQ.m = damp(SQ.m, 1, 0.5, e);
    return;
  }
  if (SQ.t -= e, SQ.t <= 3 && !SQ.warn) {
    SQ.warn = 1, SQ.sgn = Math.random() < 0.5 ? -SQ.sgn : SQ.sgn, SQ.nta = SQ.sgn * (0.3 + Math.random() * 0.45), SQ.ntm = Math.random() < 0.55 ? 1.25 + Math.random() * 0.3 : 0.7 + Math.random() * 0.12;
    const t = SQ.nta - SQ.ta > 0 ? "À DROITE" : "À GAUCHE";
    pop("⚠ DANS 3 S : LE VENT TOURNE " + t + (SQ.ntm > 1 ? " + RAFALE" : " + MOLLISSE"), true), sfxBeep(660), vib([30, 60, 30]);
  }
  SQ.t <= 0 && (SQ.ta = SQ.nta, SQ.tm = SQ.ntm, SQ.warn = 0, SQ.t = 22 + Math.random() * 20, SQ.tm > 1 && (S.flash = 0.5, sfxThunder())), SQ.a = damp(SQ.a, SQ.ta, 0.9, e), SQ.m = damp(SQ.m, SQ.tm, 1.2, e);
}
function windBase(e) {
  const t = LVL, n = WINDS[S.wl];
  let s = 0, o = 1;
  if (varOn()) {
    const l = t.var, f = t.seed;
    o = 1 + l.a * (0.6 * Math.sin(e * 0.083 + f) + 0.4 * Math.sin(e * 0.031 + 1.7 * f)), s = l.b * (0.65 * Math.sin(e * 0.057 + 2 + f) + 0.35 * Math.sin(e * 0.137 + f * 3));
  }
  if (t.magicWind && t.chan && t.chan.tan && typeof SKY < "u" && SKY.wd) return [SKY.wd[0] * n.s, 0, SKY.wd[1] * n.s];
  stormy() && (s += SQ.a + 0.12 * Math.sin(e * 0.21), o *= SQ.m * (1 + 0.12 * Math.sin(e * 0.43 + 1)));
  const a = Math.cos(s), i = Math.sin(s), r = t.wf[0] * a - t.wf[1] * i, c = t.wf[0] * i + t.wf[1] * a;
  return [-r * n.s * o, 0, -c * n.s * o];
}
function newGust(e, t, n) {
  const s = GR, o = LVL.wf, a = LVL.gk || 1, i = s() < 0.72 ? 1.2 + s() * 0.28 * a : 0.66 + s() * 0.14, r = { x: 0, z: 0, r: 60 + s() * 70, k: i, da: (s() - 0.5) * (i > 1 ? 0.4 : 0.2) };
  if (e) r.x = t + (s() - 0.5) * 700, r.z = n + (s() - 0.5) * 700;
  else {
    const c = 300 + s() * 120, l = (s() - 0.5) * 600;
    r.x = t + o[0] * c - o[1] * l, r.z = n + o[1] * c + o[0] * l;
  }
  return r;
}
function gustInit() {
  if (GR = rng(LVL.seed * 13 + S.wl * 7 + 1), GUSTS.length = 0, gustsOn() || stormy()) for (let e = 0; e < 6; e++) GUSTS.push(newGust(true, S.pos[0], S.pos[2]));
}
function gustUpdate(e) {
  for (let t = 0; t < GUSTS.length; t++) {
    const n = GUSTS[t];
    n.x += WB[0] * 0.85 * e, n.z += WB[2] * 0.85 * e, Math.hypot(n.x - S.pos[0], n.z - S.pos[2]) > 450 && (GUSTS[t] = newGust(false, S.pos[0], S.pos[2]));
  }
}
function gustAt(e, t) {
  let n = 0;
  for (const s of GUSTS) {
    const o = Math.hypot(e - s.x, t - s.z);
    o < s.r && (n += (s.k - 1) * (1 - sst(s.r * 0.45, s.r, o)));
  }
  return n;
}
function windAt(e, t, n) {
  let s = 1, o = 0;
  for (const r of GUSTS) {
    const c = Math.hypot(e - r.x, t - r.z);
    if (c < r.r) {
      const l = 1 - sst(r.r * 0.45, r.r, c);
      s += (r.k - 1) * l, o += r.da * l;
    }
  }
  for (const r of LVL.vents) {
    if ((WB[0] * r.dx + WB[2] * r.dz) / WBm < 0.6) continue;
    const c = e - r.x, l = t - r.z, f = c * r.dx + l * r.dz, u = c * r.dz - l * r.dx;
    f > 0 && f < r.len && (s *= 1 + (r.k - 1) * Math.exp(-(u / r.w) * (u / r.w)) * sst(0, 50, f) * (1 - sst(r.len * 0.6, r.len, f)));
  }
  s *= n ?? 1;
  const a = Math.cos(o), i = Math.sin(o);
  return [(WB[0] * a - WB[2] * i) * s, 0, (WB[0] * i + WB[2] * a) * s];
}
function shelter(e, t) {
  const n = -WB[0] / WBm, s = -WB[2] / WBm;
  let o = 0;
  for (let a = 1; a <= 6; a++) {
    const i = a * 28, r = landH(e + n * i, t + s * i);
    r > 1.5 && (o = Math.max(o, clamp(r / (i * 0.22), 0, 1)));
  }
  return 1 - 0.72 * o;
}
function currentAt(e, t) {
  if (LVL.chan && LVL.chan.tan) {
    const c = chanNear(e, t);
    if (!c || c.d > c.hw) return null;
    const l = LVL.chan.v * (1 - 0.5 * (c.d / c.hw) ** 2);
    return [c.T[0] * l, 0, c.T[1] * l];
  }
  const n = LVL.current;
  if (!n) return null;
  const s = e - n.x, o = t - n.z, a = s * n.dx + o * n.dz, i = s * n.dz - o * n.dx;
  if (a < -12 || a > n.len) return null;
  const r = n.v * Math.exp(-(i / n.w) * (i / n.w)) * sst(-12, 15, a) * (1 - sst(n.len * 0.45, n.len, a));
  return r < 0.03 ? null : [n.dx * r, 0, n.dz * r];
}
function worldTick(e) {
  squallTick(e), WB = windBase(S.wt), WBm = Math.hypot(WB[0], WB[2]) || 1;
  const t = Math.pow(WBm / WINDS[S.wl].s, 1.5);
  for (const n of WAVES) n.sw || (n.A = n.A0 * t);
  gustUpdate(e), S.game === "surv" && S.mode === "play" && S.count <= 0 && void 0, stormy() && S.mode !== "menu" && (S.lightT -= e, S.lightT <= 0 && (S.lightT = 4 + Math.random() * 7, S.flash = 0.9, sfxThunder()));
}
const jget = (e, t) => {
  try {
    return JSON.parse(LS.get(e) || "null") || t;
  } catch {
    return t;
  }
}, CFG = Object.assign({ sens: 5, sensP: 5, inv: false, invP: false, horizon: true, auto: false, cam: 0, hud: 1, info: 1, q: 0, vol: 8, mvol: 5, mus: 7, vib: true }, jget("wr3_cfg", {}));
function saveCfg() {
  LS.set("wr3_cfg", JSON.stringify(CFG));
}
const SAVE = Object.assign({ camp: { race: 0, style: 0 }, sails: [1], boards: [0], sdes: [0, 1, 5, 7], bdes: [0, 1, 2, 7], gear: { sail: 1, board: 0, sdes: 0, bdes: 0 }, look: { skin: 0, hair: 0, style: 0, sp: 0, gl: 1 }, chal: {}, best: {} }, jget("wr3_save", {}));
for (const [e, t] of [["sdes", [0, 1, 5, 7]], ["bdes", [0, 1, 2, 7]]]) SAVE[e] || (SAVE[e] = t);
SAVE.gear.sdes == null && (SAVE.gear.sdes = 0), SAVE.gear.bdes == null && (SAVE.gear.bdes = 0);
function saveGame() {
  LS.set("wr3_save", JSON.stringify(SAVE));
}
const SAILS = [{ n: "NEON THUNDER WAVE 4.7", a: 4.7, loop: 1.15, yaw: 0.85, d: "Voile de vague : maniable, loops rapides, plane tard" }, { n: "SUNSET CRUISER 6.0", a: 6, loop: 1, yaw: 1, d: "Freeride polyvalente" }, { n: "MACH ONE SLALOM 7.5", a: 7.5, loop: 0.85, yaw: 1.25, d: "Slalom : plane tôt, très puissante, dure à tenir par vent fort" }], BOARDS = [{ n: "COASTAL 95 FREEWAVE", pu: 4, cd: 2.05, turn: 1, jump: 1, len: 1, wid: 1, d: "Polyvalente" }, { n: "BULLET 115 SLALOM", pu: 3.4, cd: 1.8, turn: 0.75, jump: 0.85, len: 1.05, wid: 1.2, d: "Rapide, plane tôt, tourne large" }, { n: "PIPELINE 78 WAVE", pu: 4.6, cd: 2.3, turn: 1.3, jump: 1.22, len: 0.93, wid: 0.9, d: "Tourne court, saute haut, plane tard" }], gs = () => SAILS[SAVE.gear.sail] || SAILS[1], gb = () => BOARDS[SAVE.gear.board] || BOARDS[0];
function mkHand() {
  return { lost: 0, endT: 0, cancel: false, touch: false, raw: false, pid: null, tr: 0.5, tl: 0, r: 0.5, l: 0, x: 0, y: 0, held: false, vr: 0, vl: 0, relT: 9, popT: 0, flk: 0, flkT: 0 };
}
const S = { mode: "menu", game: "free", lv: 0, wl: 1, time: 0, wt: 0, camp: null, fest: false, big: false, pos: [0, 0, 0], vel: [0, 0, 0], yaw: 0, omega: 0, air: false, airT: 0, airH: 0, p: 0, u: 0, twa: 1.5, rig: { st: "down", t: 0, th: 0.35, phi: 0, psi: -1.52, psiV: 0, grace: 0, lone: 0, walk: 0, from: 1 }, side: 1, wsRaw: 1, sS: 1, hike: 0, crouch: 0, md: 0, bw: false, bwHold: false, walk: 0, walkA: 0, gsgn: 1, force: [0, 0, 0], sa: 0, fsgn: 1, va: [0, 0, 0], wind: [0, 0, -8], shel: 1, cur: null, wv: [0, 0, 0, 0], loop: { type: 0, ang: 0, done: 0 }, loopReq: 0, aj: null, jumpV0: 0, trim: 0, preload: 0, steerUsed: 0, ovr: 0, fvMax: 0, cp: 0, raceT: 0, count: 0, best: null, msg: "", msgT: 0, jumpCD: 0, prevRate: 0, pops: [], flash: 0, shake: 0, lightT: 5, zoneWarn: false, cam: { eye: [0, 3, -8], tgt: [0, 1, 0], roll: 0, fov: 0 }, streaks: [], spray: [], flow: [], wake: [], wakeT: 0, basis: null, G: null, P: null, handPos: {}, Nsm: null, camYaw: null }, H = { L: mkHand(), R: mkHand() }, PT = /* @__PURE__ */ new Map(), SENS = { ok: false, got: false, gd: [0, 9.8, 0], gl: [0, 9.8, 0], rollDev: 0, roll: 0, a0: 0, half: 0, rel: 0, armed: true, steer: 0, pt: 0.6, p0: 0.6, pitch: 0, viewFlip: false, flipCD: 0 }, KEY = {}, MAN = { on: false, steer: null, pitch: null };
function msg(e, t = 1.6) {
  S.msg = e, S.msgT = t;
}
function pop(e, t) {
  S.pops.push({ t: e, a: 0, big: !!t }), S.pops.length > 4 && S.pops.shift();
}
function vib(e) {
  if (CFG.vib && navigator.vibrate) try {
    navigator.vibrate(e);
  } catch {
  }
}
function viewXY(e) {
  return SENS.viewFlip ? [innerWidth - e.x, innerHeight - e.y] : [e.x, e.y];
}
hud.addEventListener("pointerdown", (e) => {
  if (e.preventDefault(), S.mode !== "play") return;
  const t = { x: e.clientX, y: e.clientY };
  PT.set(e.pointerId, t);
  const n = viewXY(t)[0] < innerWidth / 2 ? "L" : "R", s = n === "L" ? "R" : "L", o = (a) => a.pid == null || !PT.has(a.pid);
  o(H[n]) ? H[n].pid = e.pointerId : o(H[s]) && (H[s].pid = e.pointerId);
  try {
    hud.setPointerCapture(e.pointerId);
  } catch {
  }
}, { passive: false }), hud.addEventListener("pointermove", (e) => {
  e.preventDefault();
  const t = PT.get(e.pointerId);
  t && (t.x = e.clientX, t.y = e.clientY);
}, { passive: false });
const endP = (e, t) => {
  PT.delete(e.pointerId);
  for (const n of ["L", "R"]) {
    const s = H[n];
    s.pid === e.pointerId && (s.endT = performance.now(), s.cancel = t);
  }
};
hud.addEventListener("pointerup", (e) => endP(e, false)), hud.addEventListener("pointercancel", (e) => endP(e, true));
for (const e of ["touchstart", "touchmove", "contextmenu"]) hud.addEventListener(e, (t) => t.preventDefault(), { passive: false });
function scanThumbs(e) {
  if (MAN.on || KEY.lHold || KEY.rHold) return;
  const t = innerWidth, n = innerHeight;
  {
    const a = [...PT.entries()].map(([c, l]) => [c, viewXY(l)[0]]).sort((c, l) => c[1] - l[1]);
    let i = null, r = null;
    a.length >= 2 ? (i = a[0][0], r = a[a.length - 1][0]) : a.length === 1 && (a[0][1] < t / 2 ? i = a[0][0] : r = a[0][0]);
    for (const [c, l] of [["L", i], ["R", r]]) {
      const f = H[c];
      l != null && f.pid !== l ? (f.pid = l, f.swp = 1) : l == null && f.pid != null && PT.has(f.pid) && (f.pid = null);
    }
  }
  for (const a of ["L", "R"]) {
    const i = H[a], r = i.pid != null ? PT.get(i.pid) : null;
    if (r) {
      const [c, l] = viewXY(r), f = clamp(1 - (l - n * 0.12) / (n * 0.76), 0, 1), u = a === "L" ? t * 0.25 : t * 0.75, p = clamp((c - u) / (t * 0.18), -1, 1);
      i.raw && e > 0 && !i.swp ? (i.vr = (f - i.tr) / e, i.vl = (p - i.tl) / e) : i.vr = i.vl = 0, i.swp = 0, i.tr = f, i.tl = p, i.x = c, i.y = l, i.raw = true, i.relT = 0;
    } else i.raw && (i.lost = i.cancel ? 2.5 : 0, i.lost && (S.lostMsg = 1)), i.raw = false, i.pid = null, i.relT += e, i.vr = i.vl = 0;
  }
  const s = H.L, o = H.R;
  !s.raw && !o.raw && !(S.air && typeof FGX < "u" && trkOn()) && s.relT < 0.5 && o.relT < 0.5 && Math.abs(s.endT - o.endT) < 120 && !s.lost && (s.lost = o.lost = 2.5, S.lostMsg = 1), S.lostMsg && S.rig.st === "up" && (S.lostMsg = 0, pop("CONTACT PERDU — REPOSE TES POUCES")), S.lostMsg = 0;
  for (const a of ["L", "R"]) {
    const i = H[a];
    i.touch = i.raw || i.relT < (i.lost || (CFG.assist && S.asT > 0 ? 1.2 : 0.35)), i.raw && (i.lost = 0);
  }
}
addEventListener("keydown", (e) => {
  KEY[e.code] = true, e.code === "Space" && tryJump(), e.code === "KeyC" && cycleCam(), e.code === "KeyF" && manualFlip(), e.code === "KeyE" && (S.loopReq = 1), e.code === "KeyR" && (S.loopReq = -1), e.code === "KeyQ" && (KEY.lHold = !KEY.lHold), e.code === "KeyP" && (KEY.rHold = !KEY.rHold);
}), addEventListener("keyup", (e) => {
  KEY[e.code] = false;
});
function keyboardHands(e) {
  if (KEY.lHold || KEY.rHold) for (const [t, n, s, o, a, i] of [["L", KEY.lHold, "KeyW", "KeyS", "KeyA", "KeyD"], ["R", KEY.rHold, "KeyI", "KeyK", "KeyJ", "KeyL"]]) {
    const r = H[t];
    r.touch = r.raw = !!n, n && (r.tr = clamp(r.tr + ((KEY[s] ? 1 : 0) - (KEY[o] ? 1 : 0)) * e * 1.2, 0, 1), r.tl = clamp(r.tl + ((KEY[i] ? 1 : 0) - (KEY[a] ? 1 : 0)) * e * 2, -1, 1));
  }
}
function scrAngle() {
  return (screen.orientation && typeof screen.orientation.angle == "number" ? screen.orientation.angle : window.orientation || 0) * Math.PI / 180;
}
function onMotion(e) {
  const t = e.accelerationIncludingGravity;
  !t || t.x == null || (SENS.got = true, SENS.ok = true, SENS.gd = [t.x, t.y, t.z]);
}
function setViewFlip(e) {
  SENS.viewFlip !== e && (SENS.viewFlip = e, document.body.classList.toggle("flip", e), H.L.swp = H.R.swp = 1);
}
function sensorsUpdate(e) {
  if (!SENS.ok) return;
  const t = 1 - Math.exp(-e / 0.07), n = SENS.gl;
  for (let f = 0; f < 3; f++) n[f] += (SENS.gd[f] - n[f]) * t;
  const s = Math.hypot(n[0], n[1]);
  s > 2.2 && (SENS.rollDev = Math.atan2(-n[0], n[1]), SENS.roll = wrapA(SENS.rollDev + scrAngle())), SENS.pt = Math.atan2(n[2], s);
  const o = Math.abs(SENS.roll);
  !SENS.viewFlip && o > 1.64 ? setViewFlip(true) : SENS.viewFlip && o < 1.5 && setViewFlip(false);
  let a = wrapA(SENS.rollDev - SENS.a0 - SENS.half * Math.PI);
  SENS.flipCD > 0 && (SENS.flipCD -= e), Math.abs(a) > 1.6 && SENS.flipCD <= 0 && s > 2.2 && (SENS.half ^= 1, a = wrapA(a - Math.PI), SENS.armed = false, SENS.flipCD = 0.45, onPhoneFlip()), !SENS.armed && Math.abs(a) < 0.45 && (SENS.armed = true), SENS.rel = a;
  const i = lerp(0.75, 0.16, (CFG.sens - 1) / 9);
  let r = a / i;
  r = Math.abs(r) < 0.06 ? 0 : r - Math.sign(r) * 0.06, r *= 1 - sst(0.95, 1.35, Math.abs(a)), SENS.steer = SENS.armed ? clamp(r, -1, 1) * (CFG.inv ? -1 : 1) : 0;
  const c = lerp(0.7, 0.16, (CFG.sensP - 1) / 9);
  let l = (SENS.pt - SENS.p0) / c;
  l = Math.abs(l) < 0.08 ? 0 : l - Math.sign(l) * 0.08, SENS.pitch = clamp(l, -1, 1) * (CFG.invP ? -1 : 1);
}
function calibrate(e) {
  if (!SENS.ok) return;
  const t = SENS.gl;
  Math.hypot(t[0], t[1]) > 2.2 && (SENS.a0 = wrapA(Math.atan2(-t[0], t[1]) - SENS.half * Math.PI)), SENS.p0 = SENS.pt, SENS.armed = true, e || msg("GYRO RECALÉ", 1);
}
function onPhoneFlip() {
  S.mode === "play" && !CFG.auto && flipSail();
}
function autoOn() {
  return CFG.auto || !SENS.ok;
}
function manualFlip() {
  S.mode === "play" && flipSail() && (S.bwHold = true);
}
let sensStarted = false;
async function startSensors() {
  if (!sensStarted) {
    sensStarted = true;
    try {
      typeof DeviceMotionEvent < "u" && typeof DeviceMotionEvent.requestPermission == "function" && await DeviceMotionEvent.requestPermission();
    } catch {
    }
    addEventListener("devicemotion", onMotion), setTimeout(() => {
      SENS.got ? (SENS.gl = SENS.gd.slice(), sensorsUpdate(0.016), SENS.half = 0, calibrate(true)) : SENS.ok = false, gameUI();
    }, 1200);
  }
}
function boardBasis() {
  const e = [Math.sin(S.yaw), 0, Math.cos(S.yaw)], t = S.wv;
  let n;
  if (S.air) {
    const h = Math.max(2, Math.hypot(S.vel[0], S.vel[2]));
    n = V.norm(V.madd(UP, e, -clamp(S.vel[1] / h, -0.5, 0.5) * 0.6));
  } else n = V.norm([-t[1], 1, -t[2]]);
  S.Nsm = S.Nsm ? V.norm(V.lerp(S.Nsm, n, 0.25)) : n, n = S.Nsm;
  let s = V.norm(V.madd(e, n, -V.dot(e, n))), o = V.norm(V.cross(s, n)), a = n;
  const i = S.steerUsed * 0.38 * S.p * (S.air ? 0.5 : 1) + S.sS * S.hike * 0.04, r = Math.cos(i), c = Math.sin(i), l = V.sub(V.mul(o, r), V.mul(a, c));
  a = V.add(V.mul(a, r), V.mul(o, c)), o = l;
  const f = S.trim * 0.12 * S.p + S.loop.type * S.loop.ang, u = Math.cos(f), p = Math.sin(f), b = V.sub(V.mul(s, u), V.mul(a, p));
  return a = V.add(V.mul(a, u), V.mul(s, p)), s = b, { F0: e, R0: [-Math.cos(S.yaw), 0, Math.sin(S.yaw)], Fb: s, Rb: o, Ub: a };
}
function rigGeom(e) {
  const t = S.rig, n = S.side, s = Math.sqrt(gs().a / 6), o = V.norm([n * Math.sin(t.psi), Math.cos(t.phi) * Math.cos(t.psi), Math.sin(t.phi)]), a = [-n * Math.sin(t.th), 0, -Math.cos(t.th)], i = V.norm(V.madd(a, o, -V.dot(a, o))), r = (p) => V.add(V.add(V.mul(e.Rb, p[0]), V.mul(e.Ub, p[1])), V.mul(e.Fb, p[2])), c = V.add(S.pos, r([0, 0.13, 0.35])), l = r(o), f = r(i), u = V.norm(V.cross(l, f));
  return { foot: c, m: l, b: f, n: u, toW: r, sc: s, CE: V.add(c, V.add(V.mul(l, 1.75 * s), V.mul(f, 0.45 * s))) };
}
function rigBoom(e, t) {
  const n = e.sc, s = (a, i, r) => V.add(V.add(V.add(e.foot, V.mul(e.m, a * n)), V.mul(e.b, i * n)), V.mul(e.n, r || 0));
  e.pt = s, e.B0 = V.madd(e.foot, e.m, 1.32), e.CL = V.add(V.madd(e.foot, e.m, 1.27), V.mul(e.b, 1.76 * n));
  const o = V.dot(e.n, V.sub(V.add(S.pos, e.toW([S.sS * 0.45, 1.2, -0.35])), e.B0));
  Math.abs(o) > 0.07 && (S.gsgn = o > 0 ? 1 : -1), e.arm = (a, i) => V.madd(V.lerp(e.B0, e.CL, i), e.n, a * 0.205 * Math.pow(Math.sin(Math.PI * clamp(i, 0.006, 0.994)), 0.82)), e.grip = [e.arm(S.gsgn, 0.17), e.arm(S.gsgn, 0.56)];
}
function sheetTh(e, t) {
  const n = Math.abs(luffTheta()), s = S.side, o = 1.76 * (S.G ? S.G.sc : 1), a = e === 1 ? 0.62 : 0.3, i = S.sS * a, r = e === 1 ? 0.1 : lerp(-0.12, -0.58, S.p);
  let c, l;
  e === 1 ? (c = -Math.min(0.95, n + 0.6), l = -0.12) : e === 2 ? (c = Math.PI - 1.6, l = Math.PI - 0.12) : (c = 0.12, l = 1.6);
  const f = (y) => Math.hypot(-s * Math.sin(y) * o - i, 0.35 - Math.cos(y) * o - r);
  let u = 1e9, p = -1e9;
  const b = 28, h = [];
  for (let y = 0; y <= b; y++) {
    const v = c + (l - c) * y / b, m = f(v);
    h.push([v, m]), m < u && (u = m), m > p && (p = m);
  }
  const T = u + (p - u) * t;
  let d = h[0], g = 1e9;
  for (const y of h) {
    const v = Math.abs(y[1] - T) + 0.02 * Math.abs(y[0] - S.rig.th);
    v < g && (g = v, d = y);
  }
  return d[0];
}
function luffTheta() {
  const e = [-Math.cos(S.yaw), 0, Math.sin(S.yaw)], t = [Math.sin(S.yaw), 0, Math.cos(S.yaw)];
  return clamp(Math.atan2(-S.side * V.dot(S.va, e), -V.dot(S.va, t)), -2.9, 2.9);
}
function transTarget() {
  const e = clamp(Math.abs(luffTheta()), 0.42, 1.5);
  return S.md === 1 ? -0.6 : S.md === 2 ? Math.PI - e : e;
}
function calcTwa() {
  const e = Math.hypot(S.wind[0], S.wind[2]) || 1;
  return Math.acos(clamp(-(Math.sin(S.yaw) * S.wind[0] + Math.cos(S.yaw) * S.wind[2]) / e, -1, 1));
}
const HA = (e) => H[S.hmap ? e === "R" ? "L" : "R" : e], thumbOf = (e) => S.hmap ? e === "R" ? "L" : "R" : e;
function hmapUpdate() {
  if (!S.P || !S.cam || !S.cam.eye) return;
  const e = V.norm(V.sub(S.cam.eye, S.cam.tgt)), t = V.norm(V.cross(UP, e)), n = V.dot(S.P.sR, t);
  S.hmap && n > 0.22 ? S.hmap = 0 : !S.hmap && n < -0.22 && (S.hmap = 1);
}
function frontKey() {
  return S.P && S.rig.st === "up" ? S.P.frontH : S.side > 0 ? "R" : "L";
}
function flipSail() {
  S.asT = 2.2;
  const e = S.rig;
  if (e.st !== "up") return false;
  S.twa = calcTwa();
  const t = S.twa < 1.5708, n = S.twa < 2.356, s = S.md === 1;
  e.th = wrapA(-e.th), e.psi = -e.psi, S.side = -S.side, e.st = "trans", e.t = 0, e.from = -S.side;
  const o = S.side !== S.wsRaw;
  if (S.md = o ? n ? 1 : 2 : 0, e.walk = (n || s) && !S.air ? 1 : 0, !e.walk && e.th > 0 && (e.th -= 6.2832), e.walk && S.md !== 1 && e.th > 1.6 && (e.th -= 0), S.air) {
    const a = Math.atan2(S.wind[0], S.wind[2]);
    S.aj = { t: 0, y0: S.yaw, sg: wrapA(a - S.yaw) >= 0 ? 1 : -1 }, S.md = 0, msg("AIR JIBE !", 1);
  } else msg(S.md === 1 ? "VOILE À CONTRE" : S.md === 2 ? "CLEW FIRST" : t ? "VIREMENT !" : "EMPANNAGE !", 1.1);
  return sfxWhoosh(), onSailFlip(S.md, t), true;
}
function dropSail(e, t) {
  const n = S.rig;
  n.st === "falling" || n.st === "down" || (n.st = "falling", n.psiV = t || 0, S.walk = 0, e && pop("VOILE LÂCHÉE — " + e));
}
function updateRig(e) {
  const t = S.rig;
  t.st !== "up" && (S.push = 0), hmapUpdate();
  for (const a of ["L", "R"]) {
    const i = H[a];
    i.r = damp(i.r, i.tr, 9, e), i.l = damp(i.l, i.tl, 9, e), i.popT > 0 && (i.popT -= e), i.flkT > 0 && (i.flkT -= e), i.vr < -3.2 && i.raw && (i.popT = 0.17), Math.abs(i.vl) > (airOn() ? 4 : 3) && i.raw && (i.flk = Math.sign(i.vl), i.flkT = 0.22);
  }
  const n = H.L.touch || H.R.touch, s = S.side !== S.wsRaw;
  S.twa = calcTwa(), s ? S.md === 0 && (S.md = S.twa < 2.356 ? 1 : 2) : (S.md = 0, S.bwHold = false), S.bw = S.md === 1, S.bw || (S.forcing = 0), S.bwStuck = S.md && t.st === "up" && !S.air && Math.hypot(S.vel[0], S.vel[2]) < 1.2 ? (S.bwStuck || 0) + e : 0;
  const o = !(S.count > 0 && S.game === "chrono");
  switch (o || (H.L.held = H.R.held = false), t.st) {
    case "down":
      H.L.held = H.R.held = false, t.psi = damp(t.psi, -1.52, 3, e), t.th = damp(t.th, 0.3, 2, e), n && !S.air && o && (t.st = "uphaul", t.t = 0, S.side = S.wsRaw, S.md = 0, t.th = 0.3, S.bwHold = false);
      break;
    case "uphaul": {
      t.t += e;
      const a = ease(t.t / 1.5);
      t.psi = lerp(-1.52, 0.08, a), t.th = damp(t.th, clamp(luffTheta(), 0.3, 2.9), 3, e), t.phi = damp(t.phi, 0, 3, e), S.crouch = 1 - a, !n && t.t > 0.4 && t.t < 1.1 && (t.st = "falling", t.psiV = 0), t.t >= 1.5 && (t.st = "up", t.grace = 0.8, t.lone = 0, S.crouch = 0);
      break;
    }
    case "falling":
      H.L.held = H.R.held = false, t.psiV -= 4.5 * e, t.psi += t.psiV * e, t.psi <= -1.52 && (t.psi = -1.52, t.st = "down", t.th = wrapA(t.th), sfxSplash(0.5));
      break;
    case "trans": {
      H.L.held = H.R.held = false, t.t += e;
      const a = transTarget();
      t.th = damp(t.th, t.walk ? a : Math.max(a, 1.6) - 6.2832, t.walk ? 4 : 3.6, e), S.walk = t.walk ? Math.sin(Math.PI * clamp(t.t / 0.7, 0, 1)) : 0, S.walkA = Math.PI * ease(t.t / 0.7), t.psi = damp(t.psi, S.md === 1 ? -0.2 : 0.12, 3, e), t.phi = damp(t.phi, 0, 3, e), t.t > 0.7 && (t.st = "up", t.grace = 0.9, t.lone = 0, t.th = wrapA(t.th), S.walk = 0);
      break;
    }
    case "up": {
      if (t.grace > 0 && o && (t.grace -= e), o && (H.L.held = H.L.touch, H.R.held = H.R.touch), autoOn() && (!S.sim || S.simAuto) && s && !S.bwHold && !S.air) {
        flipSail();
        break;
      }
      const a = S.side, i = frontKey(), r = HA(i), c = HA(i === "R" ? "L" : "R"), l = thumbOf(i) === "R" ? 1 : -1, f = S.md;
      H.L.popT > 0 && H.R.popT > 0 && H.L.held && H.R.held && (H.L.popT = H.R.popT = 0, tryJump()), S.air && r.flkT > 0 && c.flkT > 0 && r.flk === c.flk && (S.loopReq = r.flk * l, r.flkT = c.flkT = 0);
      let u, p, b, h = 5;
      if (r.held && c.held) {
        t.lone = 0, b = 0.42 * (0.6 * r.l + 0.4 * c.l) * l;
        const T = clamp((0.5 + (c.r - r.r) + 0.25 * (r.r + c.r - 1) - 0.12) / 1.48, 0, 1);
        u = sheetTh(f, T), CFG.assist && !S.sim && S.asT > 0 && (u = assistTh(f)), S.push = 0, f === 0 && !S.air && !S.sim && (() => { const L = clamp(Math.abs(luffTheta()), 0.5, 1.75), z = S.bwEasy ? [0.5, 0.72] : [0.64, 0.86]; S.bwEasy && (u = Math.max(u, lerp(u, L, clamp((c.r - 0.84) / 0.1, 0, 1)))), S.push = clamp((c.r - r.r - z[0]) / (z[1] - z[0]), 0, 1) * clamp((c.r - 0.7) / 0.12, 0, 1), u = Math.min(2.45, lerp(u, L + 0.75, S.push)); })(), f === 1 ? (S.forcing = clamp((c.r - 0.9) / 0.1, 0, 1), p = -0.12 - 0.28 * r.r) : p = 0.32 * (1 - (r.r + c.r));
      } else if (r.held || t.grace > 0 && !c.held) {
        t.lone = 0;
        const T = r.held ? r : { r: 0.5, l: 0 };
        b = 0.42 * T.l * l, p = f === 1 ? -0.06 - 0.3 * T.r : 0.32 * (1 - 2 * T.r), u = f === 1 ? -0.6 : f === 2 ? 2.1 : clamp(luffTheta(), 0.4, 2.9), h = 2.5;
      } else if (c.held) {
        if (t.lone += e, b = 0.3 * c.l * l, u = f === 1 ? -0.6 : f === 2 ? 2.1 : clamp(luffTheta(), 0.4, 2.9), h = 2, p = (f === 1 ? 0.1 : -0.1) - 0.12 * t.lone * (f === 1 ? -1 : 1), t.lone > 4) {
          dropSail("MAIN ARRIÈRE SEULE TROP LONGTEMPS", -0.4);
          break;
        }
      } else {
        dropSail("LES DEUX POUCES LEVÉS");
        break;
      }
      t.th = damp(t.th, u, h, e), t.phi = damp(t.phi, b, 5, e), t.psi = damp(t.psi, p, 4, e);
      break;
    }
  }
  S.sS = damp(S.sS, S.side, t.st === "trans" ? 4.5 : 6, e);
}
function launch(e, t) {
  S.jsrc = t || "pop", e *= gb().jump, S.vel[1] = e, S.air = true, S.airT = 0, S.airH = 0, S.jumpCD = 0.7, S.pos[1] += 0.05, S.jumpV0 = e, S.loop.type = 0, S.loop.ang = 0, S.loop.done = 0, S.loopReq = 0, S.aj = null, sfxSplash(0.25), vib(20);
}
const jumpV = (e, t) => (e *= t ? 0.84 : 0.92, e > 7.2 ? 7.2 + (e - 7.2) * 0.35 : e);
function tryJump() {
  if (S.mode !== "play" || S.air || S.jumpCD > 0 || S.rig.st !== "up" || S.u < 2) return;
  const e = S.wv, t = e[3] + S.vel[0] * e[1] + S.vel[2] * e[2], n = WAMP > 0.2 && e[0] > 0.3 * WAMP;
  n && pop("CRÊTE !"), launch(jumpV((2.5 + 0.19 * S.u + Math.max(0, t) * 0.9) * (n ? 1.5 : 1) * (1 + 0.25 * Math.max(0, -S.trim) + 0.3 * S.preload), n), "pop");
}
function crash(e, t) {
  dropSail(t || e, -1), S.vel[0] *= 0.35, S.vel[2] *= 0.35, S.loop.type = 0, S.loop.ang = 0, S.loop.done = 0, S.aj = null, msg(e, 1.3), spawnSpray(26, true), sfxCrash(), S.shake = 0.5, vib([60, 40, 80]), trickFail();
}
function respawn(e, t, n) {
  if (S.game === "parc") {
    parcRespawn(n);
    return;
  }
  const s = findFree(e, t, 10);
  S.pos = s, S.vel = [0, 0, 0], S.omega = 0, S.air = false, S.p = 0, S.u = 0, S.loop = { type: 0, ang: 0, done: 0 }, S.aj = null, S.Nsm = null, S.wake = [], S.walk = 0, Object.assign(S.rig, { st: "down", psi: -1.52, th: 0.3, phi: 0, psiV: 0 }), S.flash = 0.8, S.shake = 0.6, vib([80, 50, 120]), sfxCrash(), msg(n, 2), trickFail();
  const o = [Math.sin(S.yaw), 0, Math.cos(S.yaw)];
  S.cam.eye = V.add(s, [-o[0] * 8, 3, -o[2] * 8]), S.cam.tgt = s.slice();
}
function landing(e) {
  const t = S.loop;
  if (spawnSpray(18, true), sfxSplash(clamp(-e / 8, 0.3, 1)), S.shake = clamp(-e / 14, 0.1, 0.5), vib(35), S.aj) {
    const n = S.aj.t > (airOn() ? 0.18 : 0.42);
    if (S.yaw = S.aj.y0 + S.aj.sg * Math.PI, S.aj = null, !n) {
      crash("AIR JIBE RATÉ", "AIR JIBE RATÉ");
      return;
    }
    const s = Math.hypot(S.vel[0], S.vel[2]) * 0.6;
    S.vel[0] = Math.sin(S.yaw) * s, S.vel[2] = Math.cos(S.yaw) * s, trick("AIR JIBE", 900), t.type !== 0 && 6.2832 - t.ang < 1.05 && (t.done = t.type), t.done && (trick(t.done > 0 ? "FRONTLOOP" : "BACKLOOP", t.done > 0 ? 1500 : 1200), trick("COMBO AÉRIEN", 1200), t.done = 0), t.type = 0, t.ang = 0;
    return;
  }
  if (t.type !== 0) if (6.2832 - t.ang < (airOn() ? 1.9 : 1.05)) t.done = t.type;
  else {
    crash("CRASH !", "LOOP RATÉ");
    return;
  }
  t.type = 0, t.ang = 0, t.done ? (trick(t.done > 0 ? "FRONTLOOP" : "BACKLOOP", t.done > 0 ? 1500 : 1200), S.airH > 4.5 && trick("BIG AIR LOOP", 600), t.done = 0) : S.airT > 0.55 && (S.jsrc === "pop" || S.airH > 1.6) ? trick("SAUT " + S.airH.toFixed(1) + " m", Math.round(120 * S.airT + 90 * S.airH)) : S.jsrc === "pop" && S.airT > 0.28 && S.u > 3 && trick("CHOP HOP", 220), e < -7 && (S.vel[0] *= 0.85, S.vel[2] *= 0.85);
}
const MASS = 95, IYAW0 = 55;
function aero(e, t, n) {
  const s = V.len(e);
  if (s < 0.1) return [[0, 0, 0], 0, 1];
  const o = V.dot(e, t), a = Math.abs(o) / s, i = S.sim && a > 0.45 ? Math.max(0.45, 1 - (a - 0.45) * 1.7) : 1, r = (S.sim ? 1.25 * Math.tanh(3.5 * a) : 1.25 * Math.tanh(6 * a) * (a > 0.5 ? Math.max(0.86, 1 - (a - 0.5) * 0.4) : 1)) * i, c = 0.5 * 1.2 * n * s * s, l = o > 0 ? 1 : -1;
  return [V.add(V.mul(t, c * r * l), V.mul(e, c * (0.04 + (S.sim ? 0.3 * Math.max(0, a - 0.45) : 0)) / s)), a, l];
}
function physStep(e) {
  if (S.respHold > 0) {
    S.respHold -= e, S.vel = [0, 0, 0], S.omega = 0, S.u = 0, S.p = 0, S.rig.st !== "up" && Object.assign(S.rig, { st: "up", psi: 0.05, th: 0.9, phi: 0, psiV: 0, grace: 1.2 });
    return;
  }
  const t = S.steerUsed, n = [Math.sin(S.yaw), 0, Math.cos(S.yaw)], s = [-Math.cos(S.yaw), 0, Math.sin(S.yaw)], o = gs(), a = gb(), i = S.cur ? S.cur[0] : 0, r = S.cur ? S.cur[2] : 0, c = [S.vel[0], 0, S.vel[2]];
  let l = (c[0] - i) * n[0] + (c[2] - r) * n[2], f = (c[0] - i) * s[0] + (c[2] - r) * s[2];
  const u = V.sub(S.wind, c);
  S.va = u;
  const p = Math.hypot(S.wind[0], S.wind[2]) || 1, b = -(S.wind[0] * s[0] + S.wind[2] * s[2]) / p;
  b > 0.035 ? S.wsRaw = 1 : b < -0.035 && (S.wsRaw = -1);
  const h = S.wv = waveAt(S.pos[0], S.pos[2], S.time);
  S.basis = boardBasis();
  const T = rigGeom(S.basis);
  let [d, g, y] = aero(u, T.n, o.a);
  const v = S.rig.st, m = v === "up" || v === "trans";
  v === "down" ? d = [0, 0, 0] : v === "uphaul" ? d = V.mul(d, 0.15) : v === "falling" ? d = V.mul(d, 0.4) : S.md === 1 ? d = V.mul(d, 0.8) : S.md === 2 && (d = V.mul(d, 0.7)), S.force = d, S.sa = g, S.fsgn = y;
  let E = V.dot(d, n);
  const R = V.dot(d, s);
  S.md === 1 && S.forcing > 0 && v === "up" && !S.air && (E = lerp(E, -0.7 * V.len(d), S.forcing)), E < 0 && !S.air && (E *= v === "trans" ? 0.15 : S.md === 1 && S.forcing ? 1 : S.push > 0.3 ? 1.25 : 0.6), v === "trans" && (d = V.mul(d, 0.6)), S.fvMax = Math.max(S.fvMax, Math.abs(R));
  const x = l > a.pu && m ? 1 : l < a.pu - 1.4 || !m ? 0 : S.p;
  S.p = damp(S.p, x, 1.8, e), S.preload = Math.max(S.preload - e * 1.3, S.trim > 0 ? S.trim : 0), v === "up" && !S.air && o.a > 7 && Math.abs(R) > 1e3 && H.L.held && H.R.held ? (S.ovr += e, S.ovr > 1 && (S.ovr = 0, crash("CATAPULTE !", "SURPUISSANCE — CHOQUE LA VOILE"))) : S.ovr = Math.max(0, S.ovr - e * 2);
  let L, D;
  if (S.air) airOn() ? (L = (E * 0.12 - 0.1 * l * Math.abs(l)) / MASS, D = -1.8 * f) : (L = (E * 0.6 - 0.25 * l * Math.abs(l)) / MASS, D = (R * 0.4 - 3 * f) / MASS);
  else {
    const _ = (lerp(6, a.cd, S.p) + (m ? 0 : 9) + 1.3 * Math.abs(S.trim) * S.p) * l * Math.abs(l) + (l < 0 ? 90 * l : 0), B = (250 + 180 * Math.abs(l)) * f + 150 * f * Math.abs(f), F = -9.81 * (h[1] * n[0] + h[2] * n[2]), j = -9.81 * (h[1] * s[0] + h[2] * s[2]);
    L = (E - _) / MASS + F * 0.85, D = (R - B) / MASS + j * 0.3;
  }
  l += L * e, f += D * e;
  const w = Math.abs(l);
  if (S.aj) S.aj.t += e, S.yaw = S.aj.y0 + S.aj.sg * Math.PI * ease(S.aj.t / 0.5), S.omega = 0;
  else {
    const I = lerp(-0.05, -0.32, S.p), _ = V.add(S.pos, V.mul(n, I)), B = V.sub(T.CE, _);
    B[1] = 0;
    let F = V.cross(B, [d[0], 0, d[2]])[1] * 0.6, j = 0, q = 0;
    if (!S.air) {
      if (j = -t * 1.05 * a.turn * S.p * Math.min(1, w / 7), q = 120 + 520 * S.p, !SENS.ok && MAN.steer == null && !KEY.ArrowLeft && !KEY.ArrowRight && v === "up") {
        const G = frontKey(), Y = HA(G);
        j += (Y.held ? Y.l : 0) * (thumbOf(G) === "R" ? 1 : -1) * S.side * 0.75 * a.turn * S.p * (S.md === 1 ? -1 : 1);
      }
      if (v === "up") {
        const G = clamp(S.rig.phi / 0.3, -1, 1), Y = Math.abs(b) < 0.45 && V.dot(n, S.wind) < 0 ? 1 : 0;
        F += S.wsRaw * G * (110 * (1 - Math.min(1, w / 6)) + Y * 180 + (S.md === 1 ? 150 : 0));
        const K = clamp(1 - w / 4, 0, 1);
        if (K > 0 && (F += S.wsRaw * G * 260 * K), j += S.wsRaw * G * 0.42 * S.p * a.turn, CFG.tackHelp && !S.sim) {
          const J = calcTwa();
          if (J < 0.55 && Math.abs(S.omega) > 0.2 && w > 0.6) {
            const Q = (1 - J / 0.55) * Math.min(1, w / 1.5);
            F += Math.sign(S.omega) * 260 * Q, S.tackK = Q;
          } else S.tackK = 0;
        }
      }
    }
    F += q * (j - S.omega) - (200 + 35 * w) * S.omega * (S.air ? 0.2 : 1) * (S.tackK ? 1 - 0.5 * S.tackK : 1), S.air && airOn() ? S.omega = damp(S.omega, AIRC.turn, 6, e) : S.omega += F / (IYAW0 * o.yaw) * e, S.yaw += S.omega * e;
  }
  const A = [Math.sin(S.yaw), 0, Math.cos(S.yaw)], M = [-Math.cos(S.yaw), 0, Math.sin(S.yaw)];
  S.aj ? (S.vel[0] *= 1 - 0.6 * e, S.vel[2] *= 1 - 0.6 * e) : (S.vel[0] = A[0] * l + M[0] * f + i, S.vel[2] = A[2] * l + M[2] * f + r), S.u = l, S.vel[1] -= 9.81 * (S.air && airOn() ? AIRC.g : 1) * e, S.pos[0] += S.vel[0] * e, S.pos[2] += S.vel[2] * e, S.pos[1] += S.vel[1] * e;
  const k = waveAt(S.pos[0], S.pos[2], S.time), O = k[3] + S.vel[0] * k[1] + S.vel[2] * k[2];
  if (S.air) {
    S.airT += e, S.airH = Math.max(S.airH, S.pos[1] - k[0]);
    const I = S.loop;
    S.loopReq && I.type === 0 && !I.done && !S.aj && S.airT > 0.04 && S.jumpV0 > 3 && v === "up" && airLoopOk() && (I.type = S.loopReq, S.vel[1] += 1.3, sfxWhoosh()), S.loopReq = 0, I.type !== 0 && (I.ang += (airOn() ? AIRC.loop : 7.6 * o.loop) * e, I.ang >= 6.2832 && (I.done = I.type, I.type = 0, I.ang = 0, msg(I.done > 0 ? "FRONTLOOP !" : "BACKLOOP !", 1.2)));
  } else S.loopReq = 0;
  if (S.pos[1] <= k[0]) {
    const I = S.air;
    S.air = false, S.pos[1] = k[0];
    const _ = S.vel[1] - O;
    if (S.vel[1] = O, I && landing(_), !S.air && S.prevRate > 1.15 && O < S.prevRate - 2e-3 && w > 6 && S.jumpCD <= 0 && v === "up") {
      const F = Math.max(0, -S.trim) + S.preload;
      launch(jumpV(S.prevRate * (1.7 + 1.6 * F)), F > 0.35 ? "pop" : "wave"), S.prevRate > 1.5 && msg("DÉCOLLAGE !", 0.8);
    }
    S.prevRate = O;
    const B = LVL.beach;
    if (B && B.gain > 1.01 && v === "up") {
      const F = beachDist(S.pos[0], S.pos[2]);
      F > 8 && F < B.D[1] + 25 && O > 2.3 && w < 4.5 && Math.abs(n[0] * B.n[0] + n[2] * B.n[1]) < 0.5 && crash("LESSIVÉ !", "PRIS DE TRAVERS DANS LA DÉFERLANTE");
    }
  } else S.pos[1] > k[0] + 0.04 && (!S.air && S.vel[1] - O < 1.8 && S.pos[1] - k[0] < 0.4 ? (S.pos[1] = k[0], S.vel[1] = O) : S.air = true), S.prevRate = 0;
  S.jumpCD > 0 && (S.jumpCD -= e);
  const N = S.pos[0], P = S.pos[2], z = landD(N, P, S.air ? S.pos[1] : null);
  if (S.game === "surv" && beachDist(N, P) < 6 && S.count <= 0) {
    finishGame();
    return;
  }
  if (S.invT > 0 && (S.invT -= e), LVL.ramps && !S.air && S.u > 3.5) for (const I of LVL.ramps) {
    const _ = N - I.x, B = P - I.z, F = _ * I.dx + B * I.dz, j = Math.abs(_ * I.dz - B * I.dx);
    if (F > -3.5 && F < 3.5 && j < 2.8 && S.basis.F0[0] * I.dx + S.basis.F0[2] * I.dz > 0.5) {
      launch(6.6 + S.u * 0.36, "pop"), S.pos[1] += 1.4, msg("TREMPLIN !", 1), sfxWhoosh(), vib(60);
      break;
    }
  }
  for (const I of CARGOS) {
    const _ = N - I.x, B = P - I.z, F = _ * I.dx + B * I.dz, j = Math.abs(_ * I.dz - B * I.dx);
    if (Math.abs(F) < 15 && j < 5.5) {
      S.crashes = (S.crashes || 0) + 1;
      const q = _ * I.dz - B * I.dx >= 0 ? 1 : -1;
      respawn(N + I.dz * q * 24, P - I.dx * q * 24, "ÉCRASÉ PAR UN CARGO !");
      return;
    }
  }
  if (z < 1.2 && window.bumpLand) {
    if (bumpLand(z, N, P)) return;
  } else if (z < 1.2) {
    const I = landD(N + 1, P) - landD(N - 1, P), _ = landD(N, P + 1) - landD(N, P - 1), B = Math.hypot(I, _) || 1;
    S.crashes = (S.crashes || 0) + 1, respawn(N + I / B * 26, P + _ / B * 26, "CRASH !");
    return;
  }
  for (const I of LVL.mobs) {
    const _ = mobPos(I, S.time), B = N - _[0], F = P - _[1], j = Math.hypot(B, F);
    if (j < 2.6) {
      respawn(N + B / (j || 1) * 24, P + F / (j || 1) * 24, "COLLISION JET-SKI !");
      return;
    }
  }
  S.hike = damp(S.hike, clamp(Math.abs(R) / 430, 0, 1) * (H.L.held && H.R.held ? 1 : 0.35) * (S.md === 1 ? -0.45 : 1), 3, e);
}
function kinematics() {
  S.wv = waveAt(S.pos[0], S.pos[2], S.time), !S.air && S.mode !== "play" && (S.pos[1] = S.wv[0]);
  const e = S.basis = boardBasis(), t = S.G = rigGeom(e);
  rigBoom(t, e), S.P = pose(e, t);
}
function pose(e, t) {
  const n = S.sS, s = S.p, o = S.crouch, a = t.toW, i = S.hike, r = S.md === 1 && S.rig.st !== "down";
  let c = V.norm(V.add(V.mul(e.Rb, -n), V.mul(e.Fb, 0.3)));
  const l = S.walk || 0, f = lerp(-0.12, -0.58, s), u = S.rig.st === "trans" && S.rig.walk, p = S.walkA || 0, b = S.rig.from || 1, h = r ? 0.62 : 0.3 + 0.25 * Math.max(0, i);
  let T = n * h, d = r ? 0.1 : f;
  if (u) {
    const L = Math.sin(p);
    T = b * (h + (0.6 - h) * Math.sqrt(L)) * Math.cos(p), d = lerp(lerp(f, 0.35, Math.min(1, p / 1.2)), 0.35 + 0.62, L);
    const D = a([0, 0, 0.35]), w = a([T, 0, d]);
    c = V.norm(V.lerp(c, V.sub(D, w), 0.85 * Math.min(1, L * 1.6)));
  }
  const g = V.norm(V.cross(c, e.Ub));
  let y = V.add(S.pos, a([T, 0.98 - 0.2 * Math.abs(i) - 0.42 * o - 0.2 * l, d]));
  const v = 0.12 + 0.55 * i - 0.5 * o, m = V.norm(V.add(V.mul(e.Ub, Math.cos(v)), V.mul(c, -Math.sin(v))));
  let E = V.madd(y, m, 0.62);
  const R = n * (r ? 0.26 : lerp(0.06, 0.11, s));
  if (S.rig.st === "up" && t.grip) {
    const L = [HA("R").held, HA("L").held];
    let D = null;
    const w = V.dot(g, e.Fb) > 0, A = w ? t.grip[0] : t.grip[1], M = w ? t.grip[1] : t.grip[0];
    if (L[0] && L[1] ? D = V.lerp(A, M, 0.5) : L[0] ? D = A : L[1] && (D = M), D) {
      const k = V.madd(E, m, -0.07), O = V.sub(D, k), N = V.len(O);
      if (N > 0.56) {
        const P = V.mul(O, Math.min(0.5, N - 0.56) / N);
        E = V.add(E, P), y = V.add(y, V.mul(P, 0.45));
      }
    }
  }
  const x = V.norm(V.sub(E, y));
  return { facing: c, sR: g, hip: y, tdir: x, neck: E, head: V.madd(E, x, 0.2), frontH: V.dot(g, e.Fb) > 0 ? "R" : "L", footF: u ? V.add(S.pos, a([T + 0.14 * Math.sin(p), 0.13, d + 0.12])) : V.add(S.pos, a([R, 0.13, r ? 0.32 : lerp(0.05, -0.3, s)])), footB: u ? V.add(S.pos, a([T - 0.14 * Math.sin(p), 0.13, d - 0.12])) : V.add(S.pos, a([r ? R : lerp(R, 0, s), 0.13, r ? -0.14 : lerp(-0.42, -0.86, s)])) };
}
let QP = 1;
function spawnSpray(e, t) {
  const n = S.basis;
  if (!n) return;
  const s = Math.hypot(S.vel[0], S.vel[2]);
  for (let o = 0; o < e; o++) {
    const a = V.add(S.pos, V.add(V.mul(n.Fb, -1 + Math.random() * 0.4), V.mul(n.Rb, (Math.random() - 0.5) * 0.6)));
    S.spray.push({ p: a, v: [S.vel[0] * 0.3 + (Math.random() - 0.5) * 2.6, (t ? 2.8 : 1.2) + Math.random() * 1.9, S.vel[2] * 0.3 + (Math.random() - 0.5) * 2.6], t: 0, life: 0.55 + Math.random() * 0.5, s: 0.04 + Math.random() * 0.06 + s * 2e-3 });
  }
  S.spray.length > 240 && S.spray.splice(0, S.spray.length - 240);
}
function updateFX(e) {
  const t = Math.hypot(S.vel[0], S.vel[2]);
  !S.air && S.mode === "play" && S.p > 0.4 && Math.random() < t * e * 2.4 && spawnSpray(QP > 0.6 ? 2 : 1, false);
  for (const i of S.spray) i.t += e, i.v[1] -= 9.81 * e, i.p = V.madd(i.p, i.v, e);
  S.spray = S.spray.filter((i) => i.t < i.life), S.wakeT -= e, S.wakeT <= 0 && !S.air && t > 2 && S.basis && (S.wakeT = 0.07, S.wake.push({ x: S.pos[0] - S.basis.F0[0], z: S.pos[2] - S.basis.F0[2], t: 0, w: 0.25 + t * 0.03 }), S.wake.length > 40 && S.wake.shift());
  for (const i of S.wake) i.t += e;
  for (; S.wake.length && S.wake[0].t > 2.6; ) S.wake.shift();
  const n = Math.round((22 + 26 * WINDS[S.wl].wf) * QP), s = S.cam.eye;
  let o = 0;
  for (; S.streaks.length < n && o++ < 6; ) {
    const i = Math.random() * 6.2832, r = 7 + Math.random() * 60, c = s[0] + Math.cos(i) * r, l = s[2] + Math.sin(i) * r, f = windAt(c, l), u = Math.hypot(f[0], f[2]) / WINDS[S.wl].s;
    Math.random() > clamp(u * u * 0.75, 0.08, 1) || S.streaks.push({ p: [c, 1 + Math.random() * 7.5, l], w: f, m: u, t: 0, life: 2.2 + Math.random() * 2.5, ph: Math.random() * 6 });
  }
  S.streaks.length > n && (S.streaks.length = n);
  for (const i of S.streaks) i.t += e, i.p = V.madd(i.p, i.w, e * 1.05), Math.hypot(i.p[0] - s[0], i.p[2] - s[2]) > 85 && (i.t = i.life);
  S.streaks = S.streaks.filter((i) => i.t < i.life);
  const a = LVL.current;
  if (a) {
    for (; S.flow.length < 36 * QP; ) {
      const i = Math.random() * a.len * 0.8, r = (Math.random() - 0.5) * a.w * 2.2;
      S.flow.push({ x: a.x + a.dx * i + a.dz * r, z: a.z + a.dz * i - a.dx * r, t: 0, life: 2 + Math.random() * 2 });
    }
    for (const i of S.flow) {
      i.t += e;
      const r = currentAt(i.x, i.z);
      r ? (i.x += r[0] * e, i.z += r[2] * e) : i.t = i.life;
    }
    S.flow = S.flow.filter((i) => i.t < i.life);
  } else S.flow.length = 0;
  S.flash > 0 && (S.flash = Math.max(0, S.flash - e * 2.2)), S.shake > 0 && (S.shake = Math.max(0, S.shake - e * 1.8));
  for (const i of S.pops) i.a += e;
  S.pops = S.pops.filter((i) => i.a < 2.2);
}
const AI = [], AIPROF = [{ n: "SPLASH", sk: 0.5, pl: 8.6, man: 4.6, fall: 0.35, sd: 7, col: [1, 0.3, 0.3] }, { n: "BLADE", sk: 0.6, pl: 8, man: 3.9, fall: 0.2, sd: 4.5, col: [0.3, 1, 0.45] }, { n: "TURBO", sk: 0.68, pl: 7.5, man: 3.3, fall: 0.1, sd: 3, col: [0.45, 0.6, 1] }, { n: "NEON", sk: 0.76, pl: 7, man: 2.8, fall: 0.05, sd: 2, col: [1, 0.85, 0.25] }, { n: "VIPER", sk: 0.83, pl: 6.5, man: 2.4, fall: 0.02, sd: 1, col: [0.95, 0.45, 1] }, { n: "LE BOSS", sk: 0.92, pl: 6, man: 2, fall: 0, sd: 0.4, col: [1, 1, 1] }], POLAR = [[0, 0], [32, 0.1], [42, 0.5], [52, 0.68], [65, 0.88], [90, 1.13], [115, 1.12], [140, 0.9], [160, 0.74], [180, 0.6]];
function aiPolar(e, t, n) {
  const s = Math.abs(e) * 57.2958;
  let o = 0.6;
  for (let a = 0; a < POLAR.length - 1; a++) {
    const i = POLAR[a], r = POLAR[a + 1];
    if (s <= r[0]) {
      o = lerp(i[1], r[1], (s - i[0]) / (r[0] - i[0]));
      break;
    }
  }
  return t >= n.pl && t * o >= 4.8 ? t * o * n.sk : Math.min(3.3, t * 0.47 * Math.min(1, o * 1.5)) * (0.75 + 0.25 * n.sk);
}
const RACE = { order: [], rank: 1, started: false, ocs: false, sPrev: -1, gap: 0, res: [] };
function lineST(e, t) {
  const n = LVL, s = n.start.pos, o = e - s[0], a = t - s[2];
  return [o * n.lineD[0] + a * n.lineD[1], o * n.lineT[0] + a * n.lineT[1]];
}
function aiInit() {
  if (AI.length = 0, S.game !== "race") return;
  const e = LVL, t = e.start.pos, n = rng(e.seed + 99 + (S.camp ? S.camp.i : 0)), s = stage(), o = s ? s.ai : [0, 1, 2, 3, 4], a = s ? s.k : 0.95;
  o.forEach((i, r) => {
    const c = Object.assign({}, AIPROF[i]);
    c.sk *= a * 0.72 * [0.88, 1, 1.16][CFG.diff == null ? 1 : CFG.diff];
    const l = (r - 2) * 10 + (n() - 0.5) * 4, f = 26 + n() * 26, u = findFree(t[0] - e.lineD[0] * (f + 8) + e.lineT[0] * l, t[2] - e.lineD[1] * (f + 8) + e.lineT[1] * l, 6);
    AI.push({ p: c, name: c.n + (o.indexOf(i) !== r ? " II" : ""), col: c.col, pos: u, yaw: Math.atan2(e.lineT[0], e.lineT[1]), spd: 0, cp: 0, tack: r % 2 ? 1 : -1, tackT: 9, st: "pre", m: null, side: 1, sS: 1, tilt: 0, w: [0, 0, -8], wT: r * 0.11, time: 0, prog: -1e5, y: 0, dirPre: r % 2 ? 1 : -1, slot: l, back: f, late: c.sd * (0.5 + n() * 0.5) - (i > 0 && i < 4 && n() < 0.1 ? c.sd + 1.6 : 0), started: false, finT: 0, fallT: 0, vd: 5 });
  });
}
function aiMove(e, t) {
  const n = currentAt(e.pos[0], e.pos[2]);
  e.pos[0] += Math.sin(e.yaw) * e.spd * t + (n ? n[0] * t : 0), e.pos[2] += Math.cos(e.yaw) * e.spd * t + (n ? n[2] * t : 0);
  const s = landD(e.pos[0], e.pos[2]);
  if (s < 1.5) {
    const o = landD(e.pos[0] + 1, e.pos[2]) - landD(e.pos[0] - 1, e.pos[2]), a = landD(e.pos[0], e.pos[2] + 1) - landD(e.pos[0], e.pos[2] - 1), i = Math.hypot(o, a) || 1;
    e.pos[0] += o / i * (1.5 - s), e.pos[2] += a / i * (1.5 - s), e.spd *= 0.9;
  }
  for (const o of AI) {
    if (o === e) continue;
    const a = e.pos[0] - o.pos[0], i = e.pos[2] - o.pos[2], r = Math.hypot(a, i);
    r < 3.5 && r > 0.01 && (e.pos[0] += a / r * t * 2, e.pos[2] += i / r * t * 2);
  }
  e.y = waveH(e.pos[0], e.pos[2], S.time), e.sS = damp(e.sS, e.side, 6, t);
}
function aiUpdate(e, t) {
  const n = LVL;
  e.wT -= t, e.wT <= 0 && (e.wT = 0.45, e.w = windAt(e.pos[0], e.pos[2], shelter(e.pos[0], e.pos[2])));
  const s = e.w, o = Math.hypot(s[0], s[2]) || 1, a = Math.atan2(-s[0], -s[2]), i = S.count;
  if (i <= 0 && e.st !== "fin" && (e.time += t), e.st === "fin") {
    e.finT += t, e.spd = damp(e.spd, 0, 1.3, t), e.tilt = damp(e.tilt, 1, 2.5, t), aiMove(e, t);
    return;
  }
  if (e.st === "fall") {
    e.fallT -= t, e.spd = damp(e.spd, 0, 3, t), e.tilt = e.fallT > 1.6 ? damp(e.tilt, 1, 7, t) : clamp(e.fallT / 1.6, 0, 1), e.fallT <= 0 && (e.st = "race", e.tilt = 0), aiMove(e, t);
    return;
  }
  if (e.st === "man") {
    const g = e.m;
    g.t += t;
    const y = Math.min(1, g.t / g.dur);
    e.yaw = g.y0 + g.dy * ease(y), e.spd = damp(e.spd, g.v0 * lerp(1, g.keep, Math.sin(Math.PI * y)), 3, t), y > 0.5 && !g.sw && (g.sw = 1, e.side = -e.side, Math.random() < e.p.fall && i <= 0 && (e.st = "fall", e.fallT = 3.8 + Math.random() * 2.5)), y >= 1 && e.st === "man" && (e.st = g.next), aiMove(e, t), e.prog = e.cp * 1e4 - Math.hypot(n.course[e.cp][0] - e.pos[0], n.course[e.cp][1] - e.pos[2]);
    return;
  }
  let r, c = 0;
  const [l, f] = lineST(e.pos[0], e.pos[2]);
  if (e.st === "pre" || e.st === "ret") {
    if (e.st === "pre" && (i <= -l / Math.max(2.5, e.vd) - e.late || i <= 0) && (e.st = i <= 0 && l > 0.5 ? "ret" : "race"), e.st === "ret" && l < -5 && (e.st = "race"), e.st === "ret") r = Math.atan2(-n.lineD[0] + n.lineT[0] * clamp((e.slot - f) / 20, -1, 1), -n.lineD[1] + n.lineT[1] * clamp((e.slot - f) / 20, -1, 1));
    else if (e.st === "pre") {
      (f - e.slot) * e.dirPre > 24 && (e.dirPre = -e.dirPre);
      const g = clamp((-e.back - l) / 14, -0.9, 0.9);
      r = Math.atan2(n.lineT[0] * e.dirPre + n.lineD[0] * g, n.lineT[1] * e.dirPre + n.lineD[1] * g), c = 1.6;
    }
  }
  if (e.st === "race") {
    if (!e.started && i <= 0) {
      if (!e.t0 && (e.t0 = 1, l > 0.5)) {
        e.st = "ret", aiMove(e, t);
        return;
      }
      l >= 0 && (e.started = true);
    }
    const g = n.course[e.cp], y = g[0] - e.pos[0], v = g[1] - e.pos[2], m = Math.hypot(y, v), E = Math.atan2(y, v), R = wrapA(E - a);
    if (e.tackT += t, r = E, Math.abs(R) < 0.86 ? ((e.tack * R < -0.66 && e.tackT > 6 || e.tack * R < -0.2 && m < 60 && e.tackT > 3) && (e.tack = -e.tack, e.tackT = 0), r = a + e.tack * 0.88, Math.abs(wrapA(E - r)) < 0.1 && (r = E)) : e.tack = R > 0 ? 1 : -1, m < 16 && e.started && (e.cp++, e.cp >= n.course.length)) {
      e.st = "fin", e.cp = n.course.length - 1, RACE.order.push(e), e.prog = 1e6 - e.time;
      return;
    }
    e.prog = e.cp * 1e4 - m, e.vd = damp(e.vd, Math.max(2.5, e.spd), 1, t);
  }
  const u = (g, y) => landD(e.pos[0] + Math.sin(g) * y, e.pos[2] + Math.cos(g) * y);
  if (u(r, 26) < 7 || u(r, 13) < 6) {
    for (const g of [0.55, -0.55, 1.1, -1.1, 1.7, -1.7]) if (u(r + g, 26) > 7 && u(r + g, 13) > 6) {
      r += g;
      break;
    }
  }
  const p = Math.sin(wrapA(r - a)), b = Math.sin(wrapA(e.yaw - a));
  if (p * b < 0 && Math.abs(p) > 0.25 && Math.abs(b) > 0.1) {
    const g = Math.cos(wrapA(r - a)) + Math.cos(wrapA(e.yaw - a)) > 0, y = g ? a : a + Math.PI, v = wrapA(y - e.yaw) + wrapA(r - y);
    e.m = { t: 0, dur: e.p.man * (g ? 1 : 1.15) * clamp(Math.abs(v) / 1.8, 0.6, 1.4), y0: e.yaw, dy: v, v0: e.spd, keep: g ? 0.2 + 0.2 * e.p.sk : 0.25 + 0.55 * e.p.sk, sw: 0, next: e.st }, e.st = "man", aiMove(e, t);
    return;
  }
  const h = wrapA(r - e.yaw);
  e.yaw += clamp(h, -1.1 * t, 1.1 * t);
  let T = Math.max(c, aiPolar(wrapA(e.yaw - a), o, e.p) * (Math.abs(h) > 0.5 ? 0.6 : 1));
  i > 0 && e.st === "race" && -l < e.spd * i + 2 && (T *= 0.2), e.spd = damp(e.spd, T, T > e.spd ? 0.55 : 1.4, t);
  const d = -(s[0] * -Math.cos(e.yaw) + s[2] * Math.sin(e.yaw));
  Math.abs(d) > 0.6 && (e.side = d >= 0 ? 1 : -1), aiMove(e, t);
}
function raceRank() {
  const e = LVL.course[Math.min(S.cp, LVL.course.length - 1)], t = RACE.started ? S.cp * 1e4 - Math.hypot(e[0] - S.pos[0], e[1] - S.pos[2]) : -1e5 + lineST(S.pos[0], S.pos[2])[0];
  let n = 1;
  for (const s of AI) s.prog > t && n++;
  return n;
}
function raceStartTick(e) {
  const [t, n] = lineST(S.pos[0], S.pos[2]);
  if (S.count > 0) {
    const s = Math.ceil(S.count), o = Math.ceil(S.count + e);
    s !== o && (s === 20 || s === 10 || s <= 5) && s > 0 && sfxBeep(s <= 5 ? 880 : 660), RACE.sPrev = t;
    return;
  }
  RACE.started || (RACE.go || (RACE.go = true, sfxHorn(), vib(200), t > 0 ? (RACE.ocs = true, pop("DÉPART ANTICIPÉ — REPASSE LA LIGNE", true), sfxBeep(220)) : pop("TOP DÉPART !", true)), RACE.ocs ? t < -1.5 && (RACE.ocs = false, pop("OK — REPARS !")) : RACE.sPrev < 0 && t >= 0 && (Math.abs(n) <= 29 ? (RACE.started = true, RACE.gap = S.raceT, pop(S.raceT < 1.5 ? "DÉPART CANON  +" + S.raceT.toFixed(1) + " s" : "LIGNE FRANCHIE  +" + S.raceT.toFixed(1) + " s", true), sfxDing()) : (RACE.ocs = true, pop("PASSE ENTRE LES DEUX BOUÉES", true))), RACE.sPrev = t);
}
const AIGEO = { foot: [0, 0.13, 0.35], m: V.norm([0.1, 1, -0.12]), b: V.norm([-0.42, 0, -0.9]) }, AIPT = (e, t) => V.add(V.add(AIGEO.foot, V.mul(AIGEO.m, e)), V.mul(AIGEO.b, t)), AIBODY_F = (() => {
  const e = new GB(), t = [1, 1, 1], n = hx("#d98a5b"), s = hx("#22103a"), o = hx("#3a2018"), a = [[-1.12, 0.2], [-0.6, 0.3], [0.3, 0.3], [0.9, 0.2], [1.2, 0.05]];
  for (let c = 0; c < a.length - 1; c++) {
    const [l, f] = a[c], [u, p] = a[c + 1];
    e.quad([-f, 0.12, l], [f, 0.12, l], [p, 0.12 + (c > 2 ? 0.08 : 0), u], [-p, 0.12 + (c > 2 ? 0.08 : 0), u], t), e.quad([-f, 0, l], [f, 0, l], [p, 0, u], [-p, 0, u], s);
  }
  const i = [0.42, 0.86, -0.35], r = [0.7, 1.33, -0.33];
  return e.box([0.1, 0.13, -0.15], [0.3, 0.5, -0.2], 0.11, 0.11, n), e.box([0.3, 0.5, -0.2], i, 0.13, 0.13, n), e.box([0.1, 0.13, -0.6], [0.32, 0.5, -0.5], 0.11, 0.11, n), e.box([0.32, 0.5, -0.5], i, 0.13, 0.13, n), e.box(i, V.lerp(i, r, 0.45), 0.3, 0.2, t), e.box(V.lerp(i, r, 0.45), r, 0.27, 0.22, t), e.box(r, V.add(r, [0.09, 0.22, 0]), 0.18, 0.18, n), e.box(V.add(r, [0.02, 0.2, 0]), V.add(r, [-0.12, -0.18, 0]), 0.2, 0.12, o), e.mesh();
})(), AIBODY = (() => {
  const e = new GB(), t = [1, 1, 1], n = hx("#d98a5b"), s = hx("#22103a"), o = [[-1.12, 0.2], [-0.6, 0.3], [0.3, 0.3], [0.9, 0.2], [1.2, 0.05]];
  for (let r = 0; r < o.length - 1; r++) {
    const [c, l] = o[r], [f, u] = o[r + 1];
    e.quad([-l, 0.12, c], [l, 0.12, c], [u, 0.12 + (r > 2 ? 0.08 : 0), f], [-u, 0.12 + (r > 2 ? 0.08 : 0), f], t), e.quad([-l, 0, c], [l, 0, c], [u, 0, f], [-u, 0, f], s);
  }
  const a = [0.42, 0.86, -0.35], i = [0.72, 1.36, -0.33];
  return e.box([0.1, 0.13, -0.15], [0.3, 0.5, -0.2], 0.13, 0.13, n), e.box([0.3, 0.5, -0.2], a, 0.15, 0.15, n), e.box([0.1, 0.13, -0.6], [0.32, 0.5, -0.5], 0.13, 0.13, n), e.box([0.32, 0.5, -0.5], a, 0.15, 0.15, n), e.box(a, i, 0.34, 0.22, t), e.box(i, V.add(i, [0.1, 0.24, 0]), 0.2, 0.2, n), e.mesh();
})(), AIRIG = (() => {
  const e = new GB(), t = [1, 1, 1], n = hx("#22103a");
  e.box(AIGEO.foot, V.madd(AIGEO.foot, AIGEO.m, 4.15), 0.06, 0.06, n);
  for (let s = 0; s < SAIL_ST.length - 1; s++) {
    const o = SAIL_ST[s], a = SAIL_ST[s + 1];
    e.quad(AIPT(o[0], 0), AIPT(o[1], o[2]), AIPT(a[1], a[2]), AIPT(a[0], 0), s % 2 ? [0.55, 0.55, 0.55] : t);
  }
  return e.box(AIPT(1.32, 0), AIPT(1.25, 1.76), 0.05, 0.05, n), e.mesh();
})(), ST = { score: 0, combo: 1, comboT: 0, last: "", lastT: 0, t: 90, cont: "", contT: 0, best: 0, jibeT: 0, log: {}, rep: {} };
function styleReset() {
  Object.assign(ST, { score: 0, combo: 1, comboT: 0, last: "", lastT: 0, t: 90, cont: "", contT: 0, jibeT: 0, log: {}, rep: {} }), ST.best = SAVE.best["s90_" + LVL.id] || 0;
}
function raceCnt() {
  const e = S.camp;
  return e && e.i === 2 ? 18 : e ? 20 : 20;
}
function styleBonus(e, t) {
  !(S.game === "race" && RACE.started || S.game === "chrono" && S.count <= 0) || S.mode !== "play" || (S.raceT = Math.max(0, S.raceT - e), S.bonusT = (S.bonusT || 0) + e, t && pop(t + "  −" + e.toFixed(1) + " s", true));
}
function trick(e, t) {
  if (chalEvent(e), t >= 800 && (sfxFanfare(), vib([30, 30, 60])), S.game === "race" || S.game === "chrono") {
    styleBonus(Math.max(0.1, Math.round(t / 1500 * 3) / 10), e.replace(/ [\d.]+ m$/, ""));
    return;
  }
  if (S.game !== "style" || S.count > 0) {
    t >= 800 && pop(e + " !", true);
    return;
  }
  const n = e.replace(/ [\d.]+ m$/, ""), s = ST.rep[n] || 0;
  ST.rep[n] = s + 1;
  const o = Math.round(t * ST.combo / (1 + 0.6 * s));
  ST.score += o, ST.log[n] = ST.log[n] || [0, 0], ST.log[n][0]++, ST.log[n][1] += o, pop(e + "  +" + o + (ST.combo > 1 ? "  ×" + ST.combo : "") + (s ? "  (répété)" : ""), true), ST.combo = Math.min(4, ST.combo + 0.5), ST.comboT = 7, sfxDing();
}
function trickFail() {
  CH.upT = 0, !(S.game !== "style" || S.count > 0) && (ST.combo = 1, ST.comboT = 0, ST.score = Math.max(0, ST.score - 150), pop("CHUTE  −150"));
}
function onSailFlip(e, t) {
  ST.jibeT = S.p > 0.6 && e !== 1 && !t && !S.air ? 1.8 : 0, ST.duck = ST.jibeT > 0 && calcTwa() < 2.2;
}
function contPts(e, t, n) {
  ST.score += t * n * ST.combo, ST.log[e] = ST.log[e] || [0, 0], ST.log[e][1] += t * n * ST.combo, ST.cont = e, ST.contT = 0.3, ST.comboT = Math.max(ST.comboT, 2);
}
function styleUpdate(e) {
  if (ST.jibeT > 0 && (ST.jibeT -= e, ST.jibeT <= 0 && S.p > 0.6 && S.rig.st === "up" && S.md === 0 && trick(ST.duck ? "DUCK JIBE" : "JIBE AU PLANING", ST.duck ? 750 : 400)), S.rig.st === "up" && S.md === 1 && !S.air && Math.hypot(S.vel[0], S.vel[2]) > 1.8 && styleBonus(0.04 * e), S.game !== "style" || S.count > 0) return;
  ST.contT > 0 && (ST.contT -= e), ST.comboT > 0 && (ST.comboT -= e, ST.comboT <= 0 && (ST.combo = 1));
  const t = S.rig.st === "up", n = Math.hypot(S.vel[0], S.vel[2]);
  if (t && S.md === 1 && n > 1.8 && !S.air && contPts("VOILE À CONTRE", 70, e), t && S.md === 2 && n > 3 && !S.air && contPts("CLEW FIRST", 40, e), t && !S.air && n > 3.5) {
    const a = S.wv, i = S.basis.F0, r = -(a[1] * i[0] + a[2] * i[2]);
    r > 0.08 && contPts("SURF", clamp(r / 0.1, 0, 2.5) * 65, e);
  }
  for (const a in ST.rep) ST.rep[a] = Math.max(0, ST.rep[a] - e / 10);
  const s = Math.ceil(ST.t), o = Math.ceil(ST.t - e);
  s !== o && o <= 15 && o > 0 && sfxBeep(o <= 5 ? 990 : 660), ST.t -= e, ST.t <= 0 && (ST.t = 0, finishGame());
}
const TUT = { i: 0, t: 0, y0: 0, s0: 1, live: false, pr: 0 }, backH = () => HA(frontKey() === "R" ? "L" : "R"), frontH = () => HA(frontKey()), TSTEPS = [{ txt: () => "Pose tes deux pouces sur l'écran, un de chaque côté. Chaque pouce tient un bras du rider.", anim: "two", fz: () => H.L.raw && H.R.raw, txt2: () => "Le rider remonte la voile tout seul…", ok: () => S.rig.st === "up" && S.rig.grace <= 0 }, { pre: () => S.rig.st === "up", preTxt: "Laisse le rider remonter la voile…", txt: () => "Descends le pouce ARRIÈRE (bras plié) pour border la voile.", anim: "back", fz: () => backH().raw && backH().tr < 0.4, txt2: () => "Bien ! Garde la voile bordée pour prendre de la vitesse.", ok: () => S.u > 2.2 }, { txt: () => "Sans les straps, on dirige avec la voile : glisse les deux pouces vers l'AVANT pour abattre, vers l'ARRIÈRE pour lofer.", anim: "slide", fz: () => Math.abs(H.L.tl) > 0.45 || Math.abs(H.R.tl) > 0.45, init: () => {
  TUT.y0 = S.yaw;
}, txt2: () => "Change de cap d'environ 30°.", ok: () => Math.abs(wrapA(S.yaw - TUT.y0)) > 0.5 }, { txt: () => "Mets-toi travers au vent (flèche VENT en haut sur le côté), borde et accélère : au planing, les pieds passent dans les straps.", ok: () => S.p > 0.9 }, { pre: () => S.p > 0.6 && S.rig.st === "up", preTxt: "D'abord : accélère jusqu'au planing (pieds dans les straps). Travers au vent, voile bordée.", txt: () => SENS.ok ? "Dans les straps, la planche suit le téléphone : penche-le à gauche ou à droite pour carver." : "Sans gyroscope : au planing, glisse le pouce AVANT sur le côté pour carver.", anim: "tilt", fz: () => SENS.ok ? Math.abs(SENS.rel) > 0.22 : Math.abs(frontH().tl) > 0.45, init: () => {
  TUT.y0 = S.yaw;
}, txt2: () => "Tourne d'environ 40°.", ok: () => Math.abs(wrapA(S.yaw - TUT.y0)) > 0.7 }, { pre: () => S.rig.st === "up" && S.u > 1, preTxt: "D'abord : remets-toi en route, voile bordée, un peu de vitesse.", txt: () => autoOn() ? "Pour changer la voile de côté, touche le bouton ⇄ (ou passe l'axe du vent : la voile passe toute seule)." : "Retourne le téléphone à 180° SANS lever les pouces : la voile change de côté. Au près le rider fait le tour du mât, au largue c'est la voile qui tourne.", anim: "flip", init: () => {
  TUT.s0 = S.side;
}, fz: () => S.side !== TUT.s0, txt2: () => "Reprends de la vitesse.", ok: () => S.side !== TUT.s0 && S.rig.st === "up" && S.u > 2.5 }, { pre: () => S.rig.st === "up" && S.u > 3.2 && !S.air, preTxt: "D'abord : prends de la vitesse ! Borde la voile (pouce arrière en bas) et vise le travers.", txt: () => "POP ! Ramène VITE les deux pouces vers le bas pour sauter. En haut d'une vague, ça monte beaucoup plus haut.", anim: "pop", fz: () => S.air || H.L.popT > 0 && H.R.popT > 0, txt2: () => S.u < 2 ? "Prends un peu de vitesse puis refais le geste." : "", ok: () => S.air && S.airT > 0.25 }, { txt: () => "Bravo, tu connais les bases ! Les loops et l'air jibe s'apprendront pendant ta première compétition freestyle.", ok: () => TUT.t > 6 }];
function tutReset() {
  TUT.i = 0, TUT.t = 0, TUT.live = false, TUT.pr = 0;
}
function tutStart() {
  const e = TSTEPS[TUT.i];
  TUT.t = 0, TUT.live = false, e.init && e.init(), e.anim ? teach(e.anim, e.txt(), () => e.fz(), () => {
    TUT.live = true;
  }) : TUT.live = true;
}
const TUT_PRACT = 10;
function tutUpdate(e) {
  if (!(S.game !== "tuto" || TUT.i >= TSTEPS.length || S.count > 0)) {
    if (TUT.pr > 0) {
      TUT.pr -= e, TUT.pr <= 0 && (TUT.pr = 0, tutNext(true));
      return;
    }
    if (TUT.t === 0 && !TUT.live && !TEACH.on) {
      const t = TSTEPS[TUT.i];
      if (t.pre && !t.pre()) {
        TUT.wait = true;
        return;
      }
      TUT.wait = false, tutStart();
    }
    TUT.t += e, TUT.live && TSTEPS[TUT.i].ok() && tutDone();
  }
}
function tutDone() {
  if (TEACH.on && teachEnd(false), TUT.i >= TSTEPS.length - 2) {
    tutNext(true);
    return;
  }
  TUT.pr = TUT_PRACT, TUT.live = false, sfxDing(), gameUI();
}
function tutNext(e) {
  if (TEACH.on && teachEnd(false), TUT.pr = 0, TUT.i++, TUT.t = 0, TUT.live = false, e ? sfxUI("ok") : sfxDing(), TUT.i < TSTEPS.length) {
    const t = TSTEPS[TUT.i];
    t.pre && !t.pre() ? TUT.wait = true : tutStart();
  } else chalEvent("TUTO"), S.firstRun ? (S.firstRun = false, campResult(true), saveGame(), pop("TUTO TERMINÉ — BIENVENUE À MIAMI !", true), sfxFanfare(), setTimeout(() => {
    S.mode === "play" && (S.from = "#menu", toMenu());
  }, 3e3)) : S.camp ? finishGame() : pop("TUTORIEL TERMINÉ — FREERIDE", true);
  gameUI();
}
const LVI = (e) => LEVELS.findIndex((t) => t.id === e), CAREER = [{ n: "ÉCOLE DE VOILE", g: "tuto", lv: 0, wl: 1, d: "Tutoriel interactif" }, { n: "MIAMI OPEN", g: "race", lv: 0, wl: 1, ai: [0, 0, 0, 1, 1], k: 0.72, need: 3, d: "Régate · finis sur le podium", rw: ["sails", 2, "VOILE MACH ONE SLALOM 7.5"] }, { n: "CONTRE-LA-MONTRE DE WISSANT", g: "chrono", lv: 1, wl: 1, goal: 230, d: "Chrono · moins de 3:50", rw: ["sdes", 2, "VOILE « RAINBOW ’84 »"] }, { n: "MIAMI JAM", g: "style", lv: 0, wl: 1, goal: 1200, d: "Freestyle · 1 200 pts", rw: ["sails", 0, "VOILE NEON THUNDER WAVE 4.7"] }, { n: "WISSANT CUP", g: "race", lv: 1, wl: 1, ai: [0, 0, 1, 1, 2], k: 0.78, need: 3, d: "Régate · finis sur le podium", rw: ["boards", 1, "PLANCHE BULLET 115 SLALOM"] }, { n: "CHRONO DU PORT", g: "chrono", lv: 2, wl: 1, goal: 220, d: "Chrono à Concarneau · moins de 3:40", rw: ["bdes", 6, "PLANCHE « RAINBOW ’84 »"] }, { n: "COMBINÉ DE WISSANT", g: "chrono", lv: 1, wl: 1, goal: 245, pts: 800, d: "Épreuve combinée · chrono en moins de 4:05 ET 800 pts de figures pendant le parcours" }, { n: "RETOUR PAR LES FJORDS", g: "parc", lv: LVI("fjord"), wl: 1, storm: 1, d: "Tempête · rentre sur la plage à travers les fjords · 5 vies, checkpoint toutes les 2 portes", rw: ["bdes", 4, "PLANCHE « OR MASSIF »"] }, { n: "BOSS : VIPER SUR LE NORTH SHORE", g: "style", lv: LVI("hawaii"), wl: 2, boss: 1, rival: 2600, rname: "VIPER", rfem: 1, ram: 1, d: "Battle freestyle dans les vagues d'Hawaï · bats Viper (elle va essayer de te percuter)", rw: ["bdes", 3, "PLANCHE « ULTRAVIOLET »"] }, { n: "LÉMAN FLAT SESSION", g: "style", lv: 3, wl: 2, goal: 2e3, flat: 1, d: "Freestyle sur du plat · 2 000 pts", rw: ["sdes", 3, "VOILE « SUNSET ’86 »"] }, { n: "TROPHÉE DU LÉMAN", g: "race", lv: 3, wl: 1, ai: [0, 1, 1, 2, 2], k: 0.84, need: 2, d: "Régate · top 2", rw: ["sdes", 4, "VOILE « LIGHTNING ’87 »"] }, { n: "WISSANT WAVE CLASSIC", g: "style", lv: 1, wl: 2, goal: 3e3, d: "Freestyle dans les vagues · 3 000 pts", rw: ["boards", 2, "PLANCHE PIPELINE 78 WAVE"] }, { n: "CHRONO DU LÉMAN", g: "chrono", lv: 3, wl: 1, goal: 250, d: "Chrono · moins de 4:10", rw: ["sdes", 8, "VOILE « RACE NOIR & JAUNE »"] }, { n: "COMBINÉ DE CONCARNEAU", g: "chrono", lv: 2, wl: 2, goal: 235, pts: 1800, d: "Épreuve combinée, vent fort · moins de 3:55 ET 1 800 pts de figures" }, { n: "LA GRANDE RÉGATE", g: "race", lv: 2, wl: 2, ai: [1, 2, 2, 3, 4], k: 0.9, need: 1, d: "Régate à Concarneau, vent fort · victoire", rw: ["sdes", 6, "VOILE « X-PLY CARBONE »"] }, { n: "BOSS FINAL : DUEL CONTRE VEX", g: "style", lv: 2, wl: 2, storm: 1, huge: 1, boss: 1, rival: 4200, d: "Battle freestyle sous l'orage · bats le score de Vex", rw: ["bdes", 5, "PLANCHE « CHROME »"] }], STORY = [[["NARRATEUR", "Miami, été 1986. Finale de la Neon Cup. Ton meilleur pote, Danny, a la victoire au bout de la voile…"], ["NARRATEUR", "Au dernier bord, Victor « VEX » Vargas lui coupe la route et le percute. Exprès. Danny finit à l'hôpital, la jambe en miettes. Vex lève le trophée."], ["DANNY", "(depuis son lit d'hôpital) Reprends ma place sur le circuit. Mais d'abord… révise les bases, champion."]], [["DANNY", "La Miami Open, c'est pour te faire la main. Vex n'y sera pas. Fais un podium et tout le monde saura ton nom."]], [["DANNY", "Le circuit part en France, à Wissant. Un chrono, c'est toi contre toi. Pas d'excuse."], ["RADIO", "Flash info : Vex remporte la Coupe de Floride. Deux concurrents tombés à l'eau dans des circonstances « troubles »…"]], [["DANNY", "Le Miami Jam, c'est du freestyle. Sauts, loops, surf. Les juges aiment le spectacle. Lâche-toi !"]], [["DANNY", "(lettre) Je sors dans un mois. Fais gaffe : on dit que les sponsors de Vex arrosent les juges. Gagne assez large pour que ça ne se discute pas."]], [["VEX", "(à la télé) Le gamin de Miami ? Il finira comme son copain. Sur un brancard."], ["DANNY", "Ne réponds pas. Réponds sur l'eau. Le chrono du port de Concarneau t'attend."]], [["DANNY", "Nouveau sur le circuit : les épreuves COMBINÉES. Il faut faire le chrono… et en même temps marquer des points de figures."], ["DANNY", "Un saut ici, un jibe là, sans trop perdre de temps. Les juges notent tout. Trouve le bon équilibre !"]], [["NARRATEUR", "Côte ouest de l'Écosse. La compétition devait commencer… mais la tempête tombe d'un coup. Épreuve annulée."], ["DANNY", "(à la radio) Ne reste pas au large ! Rentre sur la plage par les fjords, par tous les moyens : rochers partout, bateaux de pêche, passages étroits."], ["DANNY", "Le vent va tourner et souffler par rafales, écoute les alertes. Tu as 5 vies et un checkpoint toutes les 2 portes. Les rochers plats au milieu, tu peux les sauter avec les tremplins."]], [["NARRATEUR", "Après la tempête, le circuit s'envole pour Hawaï. Grand soleil, grosses vagues : battle freestyle sur le North Shore."], ["VEX", "M'affronter, toi ? Commence par battre ma copine. Vanessa « VIPER » Valentine. Elle ne fait pas de cadeaux."], ["VIPER", "Vic m'a parlé de toi, le gamin de Miami. Je vais te couler. Surveille tes arrières."], ["DANNY", "Viper joue aussi sale que Vex : quand elle fonce sur toi, esquive ! Si elle te touche, tu lâches la voile, mais il lui faut du temps pour revenir. Marque plus de points qu'elle."]], [["NARRATEUR", "Viper est battue ! Vex a balancé sa voile de rage devant les caméras."], ["DANNY", "JE SORS ! Je viens te voir au Léman, en béquilles. Montre-moi ce freestyle sur le plat."]], [["DANNY", "(sur le ponton) J'ai vu Vex traîner près du bateau des juges. Gagne ce Trophée du Léman, et que ça se voie."]], [["DANNY", "Wissant, les vraies vagues. Vex est bon dans les vagues. Montre-lui que tu l'es plus."]], [["RADIO", "Vex disqualifié d'une régate pour obstruction ! Il jure de se venger sur « le gamin de Miami »."], ["DANNY", "Concentre-toi. Le chrono du Léman, et ensuite c'est la Grande Régate."]], [["RADIO", "Vex a raté le combiné de Floride : trop lent, disent les juges. Il paraît qu'il déteste les figures."], ["DANNY", "Combiné de Concarneau, vent fort. Montre que tu sais aller vite ET voler."]], [["DANNY", "La Grande Régate de Concarneau. Le vainqueur gagne le droit d'affronter Vex en finale de la Neon Cup. Il n'y a qu'une place : la première."]], [["NARRATEUR", "Finale de la Neon Cup. Un orage s'abat sur Concarneau. La houle est énorme."], ["VEX", "Trois minutes, gamin. Les juges, les vagues, tout est à moi. Tu vas rejoindre ton copain à l'hôpital."], ["DANNY", "Fais-le pour moi. Plus haut, plus fort, plus fou que lui. Bats son score."]]], ENDING = [["NARRATEUR", "Le score tombe : tu as battu Vex ! Le public envahit la plage sous la pluie."], ["DANNY", "Tu l'as fait, champion ! Ce trophée, on le soulève à deux."], ["NARRATEUR", "Vex quitte le circuit sous les huées. Ton nom est sur toutes les lèvres : la nouvelle légende du windsurf."]], RIV = { on: false, score: 0, target: 0, x: 0, z: 0, y: 0, yaw: 0, side: 1, sS: 1, tilt: 0, next: 6, trick: null, a: 0, last: "", lastT: 0 }, RTRICKS = [["SAUT", 300], ["FRONTLOOP", 1400], ["BACKLOOP", 1150], ["AIR JIBE", 800], ["SURF", 450]];
function rivalReset() {
  const e = stage();
  RIV.on = !!(e && e.rival && S.game === "style"), RIV.on && Object.assign(RIV, { name: e.rname || "VEX", fem: !!e.rfem, ram: !!e.ram, ramCD: 22, chase: 0, score: 0, target: Math.round(e.rival * [0.7, 1, 1.5][CFG.diff == null ? 1 : CFG.diff]), next: 7, trick: null, a: 0, last: "", lastT: 0, y: 0, tilt: 0, x: S.pos[0] + 20, z: S.pos[2], yaw: S.yaw });
}
function rivalTick(e) {
  if (!RIV.on || S.count > 0) return;
  const t = [Math.sin(S.yaw), 0, Math.cos(S.yaw)], n = [-Math.cos(S.yaw), 0, Math.sin(S.yaw)];
  RIV.a += e * 0.35;
  let s = S.pos[0] + n[0] * 24 * Math.cos(RIV.a * 0.4) + t[0] * (14 + 10 * Math.sin(RIV.a)), o = S.pos[2] + n[2] * 24 * Math.cos(RIV.a * 0.4) + t[2] * (14 + 10 * Math.sin(RIV.a));
  if (RIV.ram) if (RIV.chase > 0) {
    if (RIV.chase -= e, s = S.pos[0], o = S.pos[2], Math.hypot(RIV.x - S.pos[0], RIV.z - S.pos[2]) < 2.6 && S.rig.st === "up" && !S.air && !(S.invT > 0)) dropSail(RIV.name + " T'A PERCUTÉ !", 1), S.vel[0] *= 0.4, S.vel[2] *= 0.4, sfxCrash(), S.shake = 0.6, vib([80, 40, 80]), RIV.chase = 0, RIV.ramCD = 12 + Math.random() * 4, RIV.last = "PERCUTE LE GAMIN", RIV.lastT = 2.4;
    else if (RIV.chase <= 0 || S.rig.st !== "up") {
      const l = RIV.chase <= 0;
      RIV.chase = 0, RIV.ramCD = l ? 9 : 7, l && pop(RIV.name + " A RATÉ SON COUP");
    }
  } else RIV.ramCD -= e, RIV.ramCD <= 0 && !RIV.trick && (RIV.chase = 10, pop("⚠ " + RIV.name + " FONCE SUR TOI !", true), sfxHorn());
  if (RIV.ram && RIV.chase > 0) {
    const c = s - RIV.x, l = o - RIV.z, f = Math.hypot(c, l) || 1, u = Math.min(f, 10 * e);
    RIV.x += c / f * u, RIV.z += l / f * u, RIV.yaw += wrapA(Math.atan2(c, l) - RIV.yaw) * (1 - Math.exp(-4 * e));
  } else RIV.x = damp(RIV.x, s, 1.2, e), RIV.z = damp(RIV.z, o, 1.2, e);
  RIV.ram && RIV.chase > 0 || (RIV.yaw += wrapA(S.yaw + 0.25 * Math.sin(RIV.a * 0.7) - RIV.yaw) * (1 - Math.exp(-1.5 * e)));
  const a = S.wind, i = -(a[0] * -Math.cos(RIV.yaw) + a[2] * Math.sin(RIV.yaw));
  Math.abs(i) > 0.6 && (RIV.side = i >= 0 ? 1 : -1), RIV.sS = damp(RIV.sS, RIV.side, 5, e);
  const r = waveH(RIV.x, RIV.z, S.time);
  if (RIV.trick) {
    const c = RIV.trick;
    c.t += e;
    const l = c.t / c.d;
    RIV.y = r + Math.max(0, Math.sin(Math.PI * Math.min(1, l))) * c.h, c.rot = c.n === "FRONTLOOP" ? l * 6.2832 : c.n === "BACKLOOP" ? -l * 6.2832 : 0, c.spin = c.n === "AIR JIBE" ? l * 6.2832 : 0, l >= 1 && (RIV.score += c.p, RIV.last = c.n + "  +" + c.p, RIV.lastT = 2.4, RIV.trick = null, RIV.y = r, c.p >= 1e3 && sfxBeep(330));
  } else if (RIV.y = r, RIV.next -= e, RIV.next <= 0 && !(RIV.ram && RIV.chase > 0)) {
    const c = Math.max(1, ST.t), l = Math.max(0, RIV.target - RIV.score), f = RTRICKS[Math.floor(Math.random() * RTRICKS.length)], u = Math.max(1, c / 9), p = Math.round(clamp(l / u, 200, 1800) / 50) * 50;
    RIV.trick = { n: f[0], p, t: 0, d: f[0] === "SURF" ? 2 : 1.5, h: f[0] === "SURF" ? 0 : 3 + Math.random() * 1.5, rot: 0, spin: 0 }, RIV.next = 6 + Math.random() * 5;
  }
  RIV.lastT > 0 && (RIV.lastT -= e);
}
const GICON = { tuto: "🎓", race: "🏁", chrono: "⏱", style: "🤸", surv: "⚠", parc: "💀", sky: "☁", tsu: "🌊" }, stage = () => S.camp ? CAREER[S.camp.i] : null;
SAVE.career == null && (SAVE.career = 0), SAVE.taught || (SAVE.taught = {});
function campResult(e) {
  const t = S.camp;
  if (!t || !e) return null;
  const n = CAREER[t.i];
  let s = null;
  return SAVE.career <= t.i && (SAVE.career = t.i + 1), n.rw && !SAVE[n.rw[0]].includes(n.rw[1]) && !avail(n.rw[0]).includes(n.rw[1]) && (avail(n.rw[0]).push(n.rw[1]), s = n.rw[2]), saveGame(), s;
}
const unlocked = () => CFG.all ? CAREER.length : Math.max(SAVE.career, SAVE.cmax || 0);
function spotOpen(e) {
  const t = LEVELS[e];
  return e === 0 || CFG.all || S.dev ? true : t.id === "storm" ? unlocked() > 9 : CAREER.some((n, s) => s < unlocked() && n.lv === e);
}
function modeOpen(e) {
  return e === "free" || e === "tuto" || CFG.all || S.dev ? true : CAREER.some((t, n) => n < unlocked() && t.g === e);
}
const PARC = { gate: 1, prev: 0, lives: 5, cpi: 0, over: false }, parcCP = (e) => e >= 2 && e % 2 === 0;
function parcReset() {
  Object.assign(PARC, { gate: 1, prev: 0, lives: 5, cpi: 0, over: false });
}
function gateS(e, t, n) {
  const s = LVL.chan, o = s.cl[e], a = s.tan[e];
  return [(t - o[0]) * a[0] + (n - o[1]) * a[1], Math.abs((t - o[0]) * a[1] - (n - o[1]) * a[0])];
}
function parcTick(e) {
  if (S.game !== "parc" || S.count > 0 || !LVL.chan) return;
  const t = LVL.chan, n = t.cl.length, s = S.pos[0], o = S.pos[2], [a, i] = gateS(PARC.gate, s, o);
  if (a >= 0 && i < t.hw[PARC.gate] + 4) {
    const c = PARC.gate;
    if (PARC.gate++, sfxDing(), vib(40), PARC.gate >= n) {
      finishGame();
      return;
    }
    parcCP(c) && c < n - 1 ? (PARC.cpi = c, pop("✚ CHECKPOINT (porte " + c + ") — TU REPARTIRAS D'ICI", true), sfxFanfare()) : pop("PORTE " + c + "/" + (n - 2) + "  " + fmt(S.raceT), true);
  }
  const r = chanNear(s, o);
  r && r.d > r.hw + 6 && (S.crashes = (S.crashes || 0) + 1, parcRespawn("SORTIE DE PISTE !"));
}
function parcRespawn(e) {
  if (PARC.over || !LVL.chan) return;
  if (PARC.lives--, PARC.lives <= 0) {
    PARC.over = true, S.flash = 0.9, sfxCrash(), finishGame();
    return;
  }
  e += "  —  " + PARC.lives + (PARC.lives > 1 ? " VIES" : " VIE") + " RESTANTE" + (PARC.lives > 1 ? "S" : ""), PARC.gate = PARC.cpi + 1;
  const t = LVL.chan, n = PARC.cpi, s = t.cl[n], o = t.tan[n], a = findFree(s[0] + o[0] * 6, s[1] + o[1] * 6, 6);
  S.pos = a, S.yaw = Math.atan2(o[0], o[1]), S.vel = [o[0] * 6, 0, o[1] * 6], S.omega = 0, S.air = false, S.p = 0, S.u = 6, S.loop = { type: 0, ang: 0, done: 0 }, S.aj = null, S.Nsm = null, S.wake = [], S.walk = 0, S.camYaw = S.yaw;
  const i = LVL.wf[0] * -Math.cos(S.yaw) + LVL.wf[1] * Math.sin(S.yaw);
  S.side = S.wsRaw = i >= 0 ? 1 : -1, S.sS = S.side, S.md = 0, Object.assign(S.rig, { st: "up", psi: 0.05, th: 0.9, phi: 0, psiV: 0, grace: 1.2, lone: 0 }), S.invT = 6.5, S.respHold = 4, S.vel = [0, 0, 0], S.u = 0, S.flash = 0.7, S.shake = 0.5, vib([80, 50, 120]), sfxCrash(), msg(e, 1.6);
  const r = [o[0], 0, o[1]];
  S.cam.eye = V.add(a, [-r[0] * 8, 3, -r[2] * 8]), S.cam.tgt = a.slice();
}
const TEACH = { on: false, type: "", txt: "", t: 0, until: null, done: null };
function teach(e, t, n, s) {
  Object.assign(TEACH, { on: true, type: e, txt: t, t: 0, until: n, done: s }), S.freeze = true, sfxBeep(520), vib(30), gameUI();
}
function teachTick(e) {
  TEACH.on && (TEACH.t += e, TEACH.until() && teachEnd(true));
}
function teachEnd(e) {
  TEACH.on = false, S.freeze = false, TEACH.done && TEACH.done(e), e && sfxDing(), gameUI();
}
function teachCheck() {
  if (!(TEACH.on || !S.camp || S.game !== "style" || S.count > 0 || !S.air || S.rig.st !== "up")) {
    if (!SAVE.taught.loop && S.jumpV0 > 3.2 && S.airT > 0.12 && S.vel[1] > 0.3 && !S.loop.type) {
      teach("flick", "PREMIER LOOP ! Balaie vite les deux pouces du même côté : vers l'avant = FRONTLOOP, vers l'arrière = BACKLOOP.", () => S.loopReq !== 0, (e) => {
        SAVE.taught.loop = 1, saveGame();
      });
      return;
    }
    SAVE.taught.loop && !SAVE.taught.aj && S.airT > 0.12 && S.vel[1] > 0.2 && !S.loop.type && !S.aj && teach("flip", autoOn() ? "PREMIER AIR JIBE ! Touche le bouton ⇄ pour retourner la voile en l'air." : "PREMIER AIR JIBE ! Retourne le téléphone à 180° sans lever les pouces.", () => !!S.aj, (e) => {
      SAVE.taught.aj = 1, saveGame();
    });
  }
}
const CH = { bwT: 0, upT: 0, t: 0 }, kn = () => Math.hypot(S.vel[0], S.vel[2]) * 1.944, CHAL = [{ id: "m1", lv: 0, t: "Atteins 20 nœuds", c: () => kn() >= 20 }, { id: "m2", lv: 0, t: "Réussis un frontloop", ev: "FRONTLOOP" }, { id: "m3", lv: 0, t: "Termine un chrono", ev: "CHRONO" }, { id: "w1", lv: 1, t: "Saute à 3 m de haut", c: () => S.air && S.airH >= 3 }, { id: "w2", lv: 1, t: "Réussis un backloop", ev: "BACKLOOP" }, { id: "w3", lv: 1, t: "Marque 4 000 pts en freestyle", c: () => S.game === "style" && ST.score >= 4e3 }, { id: "c1", lv: 2, t: "File à 18 nœuds dans le courant du port", c: () => S.cur && V.len(S.cur) > 0.8 && kn() >= 18 }, { id: "c2", lv: 2, t: "Gagne une régate", ev: "WIN" }, { id: "c3", lv: 2, t: "Passe un jibe au planing", ev: "JIBE AU PLANING" }, { id: "l1", lv: 3, t: "Atteins 25 nœuds", c: () => kn() >= 25 }, { id: "l2", lv: 3, t: "Navigue 10 s voile à contre", c: () => CH.bwT >= 10 }, { id: "l3", lv: 3, t: "Termine un chrono", ev: "CHRONO" }, { id: "g1", lv: 4, t: "Atteins la plage en mode survie", ev: "SURVIE" }, { id: "g2", lv: 4, t: "Survie sans aucun crash", ev: "SURVIE0" }, { id: "g3", lv: 4, t: "Survie en moins de 2 min 30", ev: "SURVIE150" }, { id: "s1", lv: 5, t: "Tiens 60 s sans lâcher la voile", c: () => CH.upT >= 60 }, { id: "s2", lv: 5, t: "Saute à 4 m de haut", c: () => S.air && S.airH >= 4 }, { id: "s3", lv: 5, t: "Réussis un air jibe", ev: "AIR JIBE" }], MILE = [[4, "sdes", 4, "VOILE « LIGHTNING ’87 »"], [8, "sdes", 8, "VOILE « RACE NOIR & JAUNE »"], [12, "bdes", 6, "PLANCHE « RAINBOW ’84 »"], [16, "sdes", 6, "VOILE « X-PLY CARBONE »"]];
function chalDone(e) {
  if (SAVE.chal[e.id]) return;
  SAVE.chal[e.id] = 1, pop("★ DÉFI RÉUSSI — " + e.t, true), sfxFanfare(), vib([40, 40, 40, 40, 90]);
  const t = Object.keys(SAVE.chal).length;
  for (const [n, s, o, a] of MILE) t >= n && !SAVE[s].includes(o) && !avail(s).includes(o) && (avail(s).push(o), pop("🔓 " + n + " DÉFIS : " + a + " à la boutique", true));
  saveGame();
}
function chalEvent(e) {
  for (const t of CHAL) t.ev && t.lv === S.lv && e.indexOf(t.ev) === 0 && chalDone(t);
}
function chalTick(e) {
  if (CH.bwT = S.md === 1 && S.rig.st === "up" && S.u > 1 ? CH.bwT + e : 0, CH.upT = S.rig.st === "up" ? CH.upT + e : 0, CH.t -= e, !(CH.t > 0)) {
    CH.t = 0.3;
    for (const t of CHAL) t.c && t.lv === S.lv && !SAVE.chal[t.id] && t.c() && chalDone(t);
  }
}
const GH = { rec: [], play: null, t: 0 };
function ghostReset() {
  GH.rec = [], GH.t = 0, GH.play = S.game === "chrono" || S.game === "race" ? jget((S.game === "race" ? "wr3_ghr_" : "wr3_gh_") + LVL.id + "_" + S.wl, null) : null;
}
function ghostTick(e) {
  GH.t -= e, GH.t <= 0 && (GH.t = 0.25, GH.rec.push([Math.round(S.pos[0] * 10), Math.round(S.pos[2] * 10), Math.round(S.yaw * 100), S.side]));
}
function ghostSave() {
  GH.rec.length < 2400 && LS.set((S.game === "race" ? "wr3_ghr_" : "wr3_gh_") + LVL.id + "_" + S.wl, JSON.stringify(GH.rec));
}
function ghostAt(e) {
  const t = GH.play;
  if (!t) return null;
  const n = e / 0.25, s = Math.floor(n);
  if (s >= t.length - 1) return null;
  const o = t[s], a = t[s + 1], i = n - s;
  return { x: lerp(o[0], a[0], i) / 10, z: lerp(o[1], a[1], i) / 10, yaw: o[2] / 100 + wrapA(a[2] / 100 - o[2] / 100) * i, side: o[3] };
}
const CAMN = ["ÉPAULE", "POURSUITE", "HAUTE", "FPS"];
function cycleCam() {
  CFG.cam = (CFG.cam + 1) % 4, saveCfg(), msg("CAMÉRA " + CAMN[CFG.cam], 0.9), window.syncOpt && syncOpt();
}
function arrowTgt() {
  const e = LVL;
  if (S.game === "race") {
    if (!RACE.started) {
      const t = e.line[0], n = e.line[1];
      return [(t[0] + n[0]) / 2, (t[1] + n[1]) / 2];
    }
    return S.cp < e.course.length ? e.course[S.cp] : null;
  }
  if (S.game === "chrono") return S.cp < e.course.length ? e.course[S.cp] : null;
  if (S.game === "parc" && e.chan) {
    const t = Math.min(PARC.gate, e.chan.cl.length - 1);
    return e.chan.cl[t];
  }
  return null;
}
function updateCam(e) {
  if (PH.on) {
    photoCam();
    return;
  }
  if (S.showcase) {
    showcaseCam(e || 1 / 60);
    return;
  }
  if (CINE.on && CINE.cam) {
    S.cam.eye = CINE.cam[0], S.cam.tgt = CINE.cam[1], S.cam.roll = 0, S.cam.fov = damp(S.cam.fov, 0, 2, e);
    return;
  }
  S.camYaw = S.camYaw == null ? S.yaw : S.camYaw, S.camYaw += wrapA(S.yaw - S.camYaw) * (1 - Math.exp(-3 * e));
  const t = [Math.sin(S.camYaw), 0, Math.cos(S.camYaw)], n = [-Math.cos(S.camYaw), 0, Math.sin(S.camYaw)], s = V.mul(n, -S.sS);
  let o, a, i = 1 - Math.exp(-5 * e);
  const aC = S.mode === "play" ? S.camAir || 0 : 0, r = [S.pos[0] - t[0] * aC * 1.2, Math.max(S.pos[1], 0) * (0.5 + 0.38 * aC), S.pos[2] - t[2] * aC * 1.2];
  if (S.mode === "menu" && (S.editCam === 1 || S.editCam === 2) && !S.showcase) {
    const l = S.editCam, f = S.time * (l === 1 ? 0.18 : 0.07) + 1.2, u = l === 1 ? 3.4 : 6.8, p = l === 1 ? [r[0], BEACH.y + 1.15, r[2]] : [r[0] + 1.6, BEACH.y + 0.5, r[2] - 0.8];
    o = V.add(p, [Math.cos(f) * u, l === 1 ? 0.4 : 3.2, Math.sin(f) * u]);
    {
      const b = V.norm(V.sub(p, o)), h = V.norm(V.cross(b, UP));
      a = V.madd(p, h, l === 1 ? 0.95 : 2.3), o = V.madd(o, h, l === 1 ? 0.95 : 2.3);
    }
    if (l === 2 && window.gearCam) { const q = gearCam(); o = q[0], a = q[1]; }
    i = 1;
  } else if (S.mode === "menu") {
    const l = S.editCam, f = S.time * (l === 1 ? 0.22 : 0.08), u = l === 1 ? 3.3 : l === 2 ? 8.5 : 11;
    if (o = V.add(r, [Math.cos(f) * u, l === 1 ? 1.6 : l === 2 ? 2.6 : 3.2, Math.sin(f) * u]), a = V.add(r, [0, l === 1 ? 1.25 : l === 2 ? 2.3 : 1.8, 0]), i = 1, l === 2 && S.G) {
      const p = V.add(S.G.CE, [0, 0.2, 0]), b = V.norm([S.G.n[0], 0.12, S.G.n[2]]), h = Math.sin(S.time * 0.25) * 0.35, T = V.norm(V.add(b, V.mul(V.cross(b, UP), h)));
      o = V.madd(p, T, 7.2), a = p;
    }
    if (l) {
      const p = V.mul(V.norm(V.cross(V.sub(a, o), UP)), l === 2 ? 2.6 : 0.9);
      o = V.add(o, p), a = V.add(a, p);
    } else if (window.menuCam && !CINE.on) { const q = menuCam(r); q && (o = q[0], a = q[1]); }
  } else if (CFG.cam === 3 && S.P) {
    const l = S.P, f = S.basis;
    o = V.add(V.madd(l.head, l.facing, 0.2), V.mul(l.tdir, 0.1));
    const u = V.norm(V.add(V.mul(f.F0, 0.8), V.mul(l.facing, 0.6)));
    a = V.add(V.madd(o, u, 6), [0, -1.5, 0]), S.cam.eye = o, S.cam.tgt = V.lerp(S.cam.tgt, a, 1 - Math.exp(-14 * e));
  } else if (CFG.cam === 0) {
    const l = V.norm(V.add(V.mul(s, 0.55), V.mul(t, 0.85)));
    o = V.add(V.madd(r, l, -6.2), [0, 2.7, 0]), a = V.add(V.madd(r, l, 7), [0, 1.1, 0]);
  } else CFG.cam === 1 ? (o = V.add(V.add(V.madd(r, t, -7.5), V.mul(s, -1.2)), [0, 2.6, 0]), a = V.add(V.madd(r, t, 6), [0, 1.2, 0])) : (o = V.add(V.madd(r, t, -11), [0, 7.5, 0]), a = V.add(V.madd(r, t, 7), [0, 0, 0]));
  if (!(CFG.cam === 3 && S.mode !== "menu")) {
    S.cam.eye = V.lerp(S.cam.eye, o, i), S.cam.tgt = V.lerp(S.cam.tgt, a, i);
    const l = waveH(S.cam.eye[0], S.cam.eye[2], S.time);
    S.cam.eye[1] < l + 1 && (S.cam.eye[1] = l + 1);
  }
  const c = SENS.ok && S.mode !== "menu" ? CFG.horizon ? SENS.roll : SENS.viewFlip ? Math.PI : 0 : 0;
  S.cam.roll += wrapA(c - S.cam.roll) * (1 - Math.exp(-16 * e)), S.cam.fov = damp(S.cam.fov, S.mode === "play" ? clamp((Math.hypot(S.vel[0], S.vel[2]) - 7) / 7, 0, 1) * 9 : 0, 2.5, e);
}
let W = 1, Hh = 1, DPR = 1, DCAP = 1.5, HDPR = 1;
function resize() {
  DPR = Math.min(devicePixelRatio || 1, DCAP), HDPR = Math.min(devicePixelRatio || 1, CFG.q === 3 ? 2 : 1.3), W = innerWidth, Hh = innerHeight;
  {
    const e = Math.round(W * DPR), t = Math.round(Hh * DPR), n = Math.round(W * HDPR), s = Math.round(Hh * HDPR);
    cv.width !== e && (cv.width = e), cv.height !== t && (cv.height = t), hud.width !== n && (hud.width = n), hud.height !== s && (hud.height = s);
  }
}
addEventListener("resize", resize);
function ikArm(e, t, n, s, o) {
  const a = V.sub(t, e);
  let i = V.len(a);
  const r = V.mul(a, 1 / (i || 1));
  i = clamp(i, 0.02, n + s - 2e-3);
  const c = V.madd(e, r, i), l = (n * n - s * s + i * i) / (2 * i), f = Math.sqrt(Math.max(0, n * n - l * l));
  let u = V.madd(o, r, -V.dot(o, r));
  return V.len(u) < 0.05 && (u = V.cross(r, [0.3, 0.2, 0.9])), u = V.norm(u), [V.add(V.madd(e, r, l), V.mul(u, f)), c];
}
const SKINS = ["#e09a62", "#f2c29a", "#b9713f", "#7a4a2a"], HAIRS = ["#e8d39a", "#f4f0e6", "#b5651d", "#201018", "#ff2a8a", "#18e0ff"], SPEEDOS = ["#ff2a8a", "#18e0ff", "#efe2c4", "#8fcfae", "#f4f0ff", "#120424", "#b9825f"], HSTY = ["LONGS", "MULET", "COURTS", "CRÊTE"], C = { dark: hx("#120424"), mast: hx("#20123a"), boom: hx("#f0f0ff"), beam: hx("#18e0ff"), beam2: hx("#efe2c4"), white: [1, 1, 1] }, OC = {};
function applyLook() {
  const e = SAVE.look;
  C.skin = mute(hx0(SKINS[e.skin % SKINS.length]), 0.85, 0.7), C.skin2 = V.mul(C.skin, 0.88), C.hair = mute(hx0(HAIRS[e.hair % HAIRS.length]), 0.8, 0.8), C.hair2 = V.mul(C.hair, 0.86), C.sp = hx(SPEEDOS[e.sp % SPEEDOS.length]), C.band = hx(SPEEDOS[(e.sp + 1) % SPEEDOS.length]), buildSailCols(SAVE.gear.sdes), buildBoard(SAVE.gear.bdes);
}
function drawRig(e, t) {
  const n = S.rig, s = S.time, o = t.pt, a = t.sc, i = n.st === "up" || n.st === "trans" ? clamp(1 - S.sa * 5, 0, 1) : n.st === "down" ? 0 : 0.5;
  S.flut = i;
  const r = clamp(V.len(S.force) / 350, 0, 1), c = SAIL_ST.length - 1, l = [];
  for (let u = 0; u <= SNI; u++) {
    const p = u / SNI * c, b = Math.min(c - 1, Math.floor(p)), h = p - b, T = SAIL_ST[b], d = SAIL_ST[b + 1], g = lerp(T[0], d[0], h), y = lerp(T[1], d[1], h), v = lerp(T[2], d[2], h), m = Math.hypot(y - g, v), E = (S.fsgn * (0.035 + 0.09 * r) * m + i * 0.12 * m * Math.sin(s * 22 + u * 0.85)) * (u === SNI ? 0.3 : 1), R = [];
    for (let x = 0; x <= SNJ; x++) {
      const L = x / SNJ;
      R.push(o(lerp(g, y, L), v * L, E * 4 * L * (1 - L) * 1.1 + i * 0.08 * L * L * Math.sin(s * 25 + u * 0.5)));
    }
    l.push(R);
  }
  let f = 0;
  for (const u of SAIL_ORD) {
    const p = l[u.i][u.j], b = l[u.i][u.j + 1], h = l[u.i + 1][u.j + 1], T = l[u.i + 1][u.j];
    for (const d of [p, b, h, p, h, T]) sailBuf[f++] = d[0], sailBuf[f++] = d[1], sailBuf[f++] = d[2];
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, SAIL.pb), gl.bufferSubData(gl.ARRAY_BUFFER, 0, sailBuf), draw(SAIL, IDM, [1, 1, 1], 1, 0.14, 0, 0, SAIL_OPQ * 6), drawStickers(l);
  for (let u = 2; u <= SNI; u += 2) {
    const p = l[u];
    seg(p[0], p[2], 0.025, 0.025, C.mast), seg(p[2], p[SNJ], 0.025, 0.025, C.mast);
  }
  seg(t.foot, V.madd(t.foot, t.m, 4.15 * a), 0.055, 0.055, C.mast), seg(V.madd(t.foot, t.m, -0.05), V.madd(t.foot, t.m, 0.22), 0.11, 0.11, C.sp);
  for (const u of [-1, 1]) {
    let p = t.arm(u, 0);
    for (let b = 1; b <= 4; b++) {
      const h = t.arm(u, b / 4);
      seg(p, h, 0.045, 0.045, C.boom), p = h;
    }
  }
}
function drawSailor(e, t, n) {
  const s = S.rig, o = S.P, a = o.facing, i = o.sR, r = o.tdir, c = o.hip, l = o.neck, f = SAVE.look, u = f.g === 1;
  SEGEM = 0.22;
  const p = u ? 0.17 : 0.2, b = u ? 0.125 : 0.14, h = u ? 0.12 : 0.15, T = u ? 0.1 : 0.115, d = u ? 0.24 : 0.29, g = V.madd(c, e.Fb, 0.11), y = V.madd(c, e.Fb, -0.11);
  for (const [E, R] of [[g, o.footF], [y, o.footB]]) {
    const [x, L] = ikArm(E, R, 0.48, 0.48, V.add(a, V.mul(e.Fb, 0.2)));
    draw(TAPER, segM(x, E, p, p), OC.th || C.skin, 1, SEGEM), draw(TAPER, segM(R, x, b, b), OC.sh || C.skin2, 1, SEGEM), seg(R, V.madd(R, a, u ? 0.19 : 0.22), 0.1, 0.06, C.skin2);
  }
  sego(V.madd(c, r, -0.13), V.madd(c, r, 0.05), i, u ? 0.4 : 0.36, 0.25, C.sp);
  const v = V.madd(V.madd(l, r, -0.07), i, d), m = V.madd(V.madd(l, r, -0.07), i, -d);
  if (!n) {
    u ? (sego(V.madd(c, r, 0.04), V.madd(c, r, 0.2), i, 0.36, 0.22, OC.to || C.skin, 1), sego(V.madd(c, r, 0.2), V.madd(l, r, -0.04), i, 0.46, 0.24, OC.to || C.skin, 1), sego(V.madd(V.madd(l, r, -0.27), a, 0.09), V.madd(V.madd(l, r, -0.13), a, 0.13), i, 0.42, 0.14, C.sp)) : (sego(V.madd(c, r, 0.04), V.madd(l, r, -0.04), i, 0.6, 0.27, OC.to || C.skin, 1), sego(V.madd(V.madd(l, r, -0.2), a, 0.1), V.madd(V.madd(l, r, -0.06), a, 0.12), i, 0.44, 0.1, OC.to2 || C.skin2)), sego(V.madd(l, r, -0.05), V.madd(l, r, 0.06), i, u ? 0.13 : 0.16, u ? 0.13 : 0.16, C.skin2);
    for (const w of [v, m]) sego(V.madd(w, r, -0.09), V.madd(w, r, 0.08), i, u ? 0.15 : 0.19, u ? 0.16 : 0.2, OC.ar || C.skin);
    const E = u ? 0.19 : 0.21, R = V.madd(l, r, 0.05);
    sego(R, V.madd(R, r, 0.26), i, E, E + 0.02, C.skin), sego(V.madd(R, r, 0.19), V.madd(R, r, 0.245), i, E + 0.025, E + 0.04, C.band), f.gl && sego(V.madd(V.madd(R, r, 0.15), a, 0.11), V.madd(V.madd(R, r, 0.2), a, 0.11), i, 0.2, 0.04, C.dark);
    const x = V.mul(V.norm(V.add(S.va, [0, 0.01, 0])), 0.02 * Math.min(12, V.len(S.va))), L = V.madd(V.madd(R, r, 0.29), a, -0.03), D = f.style;
    if (D === 3 ? sego(V.madd(V.madd(R, r, 0.24), a, 0.08), V.madd(V.madd(R, r, 0.36), a, -0.14), i, 0.06, 0.16, C.hair) : sego(V.madd(L, r, -0.06), V.madd(L, r, 0.03), i, E + 0.04, E + 0.04, C.hair), D < 2) {
      const w = V.add(V.madd(V.madd(l, r, D ? -0.12 : u ? -0.42 : -0.3), a, -0.2), x);
      sego(V.madd(L, a, -0.1), w, i, D ? 0.2 : u ? 0.24 : 0.27, 0.07, C.hair2);
    }
    if (D === 0) for (const w of [-1, 1]) {
      const A = V.madd(V.madd(R, r, 0.22), i, w * 0.115), M = V.add(V.madd(V.madd(l, r, u ? -0.3 : -0.16), i, w * 0.15), V.mul(x, 0.7));
      sego(A, M, a, 0.06, 0.07, C.hair);
    }
  }
  for (const [E, R] of [["R", v], ["L", m]]) {
    let x, L = false;
    const D = HA(E);
    s.st === "up" && D.held && !(S.mode === "play" && typeof FGX < "u" && trkFree(D)) ? (x = E === o.frontH ? t.grip[0] : t.grip[1], L = true) : s.st === "uphaul" ? x = V.madd(t.foot, t.m, lerp(0.6, 1.3, ease(s.t / 1.5)) + (E === o.frontH ? 0.05 : -0.15)) : s.st === "trans" ? x = V.madd(t.foot, t.m, 1.25 + (E === o.frontH ? 0.08 : -0.1)) : x = S.mode === "play" && typeof FGX < "u" && trkFree(D) ? V.add(V.madd(R, e.Ub, 0.42), V.mul(i, E === "R" ? 0.46 : -0.46)) : V.add(V.madd(R, e.Ub, -0.55), V.mul(a, 0.12)), S.handPos[E] && (x = V.lerp(V.add(S.handPos[E], S.pos), x, L && S.handHeld && S.handHeld[E] ? 0.85 : 0.3)), S.handPos[E] = V.sub(x, S.pos), (S.handHeld = S.handHeld || {})[E] = L;
    const w = ikArm(R, x, 0.33, 0.33, V.norm(V.add(V.mul(e.Ub, -1), V.mul(i, E === "R" ? 0.55 : -0.55))))[0];
    n || draw(TAPER, segM(w, R, h, h), OC.ar || C.skin, 1, SEGEM), draw(TAPER, segM(x, w, T, T), OC.fa || C.skin2, 1, SEGEM), seg(x, V.madd(x, V.norm(V.sub(x, w)), 0.07), 0.09, 0.07, C.skin);
  }
  SEGEM = 0;
}
function aiMats(e, t, n, s, o, a, i) {
  let r = [Math.sin(s), 0, Math.cos(s)], c = UP;
  const l = [-Math.cos(s), 0, Math.sin(s)];
  if (i) {
    const m = Math.cos(i), E = Math.sin(i);
    r = [r[0] * m, E, r[2] * m], c = [-Math.sin(s) * E, m, -Math.cos(s) * E];
  }
  const f = c, u = o >= 0 ? 1 : -1, p = Math.abs(o) < 0.2 ? u * 0.2 : o, b = -a * 1.45 * u, h = Math.cos(b), T = Math.sin(b), d = V.add(V.mul(l, h), V.mul(f, T)), g = V.sub(V.mul(f, h), V.mul(l, T)), y = [e, t, n];
  return { body: basisM(V.mul(l, u), f, r, y).slice(), rig: basisM(V.mul(d, p), g, r, y).slice(), F: r, R: l, sg: u, X: V.mul(d, p), Y: g, p: y, U: f };
}
function drawRider(e, t, n, s) {
  const o = aiMats(e.pos ? e.pos[0] : e.x, (e.y || 0) + (s ? Math.abs(Math.sin(e.finT * 7)) * 0.2 : 0), e.pos ? e.pos[2] : e.z, e.yaw + (e.spin || 0), e.sS == null ? e.side : e.sS, e.tilt || 0, e.rot || 0);
  draw(e.fem ? AIBODY_F : AIBODY, o.body, t, n, 0.15), draw(AIRIG, o.rig, t, n, 0.15);
  const a = (r, c) => V.add(V.add(V.add(o.p, V.mul(c ? o.X : V.mul(o.R, o.sg), r[0])), V.mul(c ? o.Y : o.U, r[1])), V.mul(o.F, r[2])), i = hx("#d98a5b");
  [[0.6, 1.28, -0.2, AIPT(1.33, 0.35)], [0.6, 1.28, -0.45, AIPT(1.3, 0.95)]].forEach(([r, c, l, f], u) => {
    const p = a([r, c, l]);
    let b;
    s ? b = V.add(p, [Math.sin(e.finT * 9 + u * 2) * 0.15, 0.6, 0]) : (e.tilt || 0) > 0.3 ? b = V.add(p, [0, -0.55, 0]) : b = a(f, 1), draw(BOX, segM(p, b, 0.09, 0.09), i, n, 0.15);
  });
}
const _g6 = new Float32Array(24), _wv = new Float32Array(16), _wp = new Float32Array(8);
function render() {
  gl.viewport(0, 0, cv.width, cv.height);
  const e = LVL, t = look(), n = CFG.cam === 3 && S.mode !== "menu", s = W / Hh, o = ((n ? 80 : s > 1 ? 52 : 70) + S.cam.fov) * Math.PI / 180, a = S.time, i = S.shake * S.shake * 1.2, r = V.add(S.cam.eye, [(Math.random() - 0.5) * i, (Math.random() - 0.5) * i, (Math.random() - 0.5) * i]), c = persp(o, s, n ? 0.12 : 0.28, 2800);
  let l = lookAt(r, S.cam.tgt, UP);
  const f = S.cam.roll;
  Math.abs(f) > 1e-4 && (l = mmul(rotZM(f), l));
  const u = mmul(c, l);
  window.LASTVP = u;
  const p = V.norm(V.sub(S.cam.tgt, r)), b = V.norm(V.cross(p, UP)), h = V.cross(b, p), T = Math.cos(f), d = Math.sin(f), g = V.sub(V.mul(b, T), V.mul(h, d)), y = V.add(V.mul(b, d), V.mul(h, T));
  gl.depthMask(true), gl.clearColor(0, 0, 0, 1), gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT), gl.disable(gl.BLEND), gl.enable(gl.DEPTH_TEST), gl.depthFunc(gl.LESS), gl.disable(gl.CULL_FACE), gl.useProgram(PR), gl.uniformMatrix4fv(U.uVP, false, u), gl.uniform1f(U.uTime, a);
  let v = 0;
  WAVES.forEach((M, k) => {
    _wv.set([M.dx, M.dz, M.k, M.A], k * 4), _wp[k * 2] = M.ph, _wp[k * 2 + 1] = M.sw, v += M.A;
  }), gl.uniform4fv(U.uWv, _wv), gl.uniform2fv(U.uWp, _wp), gl.uniform1f(U.uAmp, v), gl.uniform4f(U.uBig, BIGW.x, BIGW.z, BIGW.on ? BIGW.a : 0, BIGW.on ? 1 : 0);
  const m = e.beach;
  m ? (gl.uniform4f(U.uBeach, m.n[0], m.n[1], m.off, m.gain), gl.uniform3f(U.uBD, m.D[0], m.D[1], m.D[2])) : gl.uniform4f(U.uBeach, 0, 0, 0, 0), _g6.fill(0);
  for (let M = 0; M < 6; M++) {
    const k = GUSTS[M];
    k ? _g6.set([k.x, k.z, k.r, k.k - 1], M * 4) : _g6[M * 4 + 2] = 1;
  }
  gl.uniform4fv(U.uGust, _g6), gl.uniform2f(U.uWd, WB[0] / WBm, WB[2] / WBm), gl.uniform1f(U.uCap, clamp((WBm - 6.5) / 8, 0, 0.7)), gl.uniform3fv(U.uWc0, t.watC[0]), gl.uniform3fv(U.uWc1, t.watC[1]), gl.uniform3fv(U.uGrid, t.watC[2]), gl.uniform3fv(U.uCam, r), gl.uniform3fv(U.uLight, t.LIGHT), gl.uniform3fv(U.uSun, t.SUN), gl.uniform3fv(U.uFog, t.fog), gl.uniform2f(U.uFogR, t.fogR[0], t.fogR[1]), gl.uniform1f(U.uLum, t.lum || 1), gl.uniform3fv(U.uRefl, t.skyC[1]), window.envPR ? envPR() : (gl.uniform3f(U.uAmbS, 0.42, 0.3, 0.62), gl.uniform3f(U.uAmbG, 0.42, 0.3, 0.62), gl.uniform3f(U.uSunL, 0.9, 0.65, 0.5)), (!window.DBG || !DBG.level) && draw(e.mesh, IDM, [1, 1, 1]), S.fest && e.fest && draw(e.fest, IDM, [1, 1, 1], 1, 0.2);
  const E = S.mode !== "menu", R = (S.game === "chrono" || S.game === "race") && E;
  if (S.game === "surv" && E) {
    const M = e.course[0];
    window.glowBeam ? glowBeam(M[0], M[1], 2.4, [1, 0.85, 0.45], 1) : seg([M[0], -1, M[1]], [M[0], 80, M[1]], 3, 3, C.beam2, 0.25, 1);
  }
  if (e.chan && e.chan.tan) {
    const M = e.chan, k = M.cl.length;
    SEGEM = 1;
    for (let O = 1; O < k; O++) {
      if (window.gate3) { gate3(O, k, S.game === "parc" ? PARC.gate : 1, a, e); continue; }
      const N = M.cl[O], P = M.nrm[O], z = M.hw[O] + 1, I = [N[0] + P[0] * z, 0, N[1] + P[1] * z], _ = [N[0] - P[0] * z, 0, N[1] - P[1] * z], B = S.game === "parc" ? PARC.gate : 1, F = O === k - 1 ? Math.floor(a * 4) % 2 ? C.beam2 : hx("#ff2a8a") : O < B ? hx("#4a3f5c") : O === B ? Math.sin(a * 8) > 0 ? C.beam : C.white : C.beam, j = O === k - 1 ? 13 : 9.5;
      seg(I, V.add(I, [0, j, 0]), 1.1, 1.1, F), seg(_, V.add(_, [0, j, 0]), 1.1, 1.1, F), seg(V.add(I, [0, j, 0]), V.add(_, [0, j, 0]), 0.9, 1.6, F);
    }
    SEGEM = 0;
  }
  for (const M of e.marks) draw(MARK, trM([M[0], waveH(M[0], M[1], a), M[1]], 1.2), [1, 1, 1], 1, 0.2);
  for (const M of e.mobs) {
    const k = mobPos(M, a), O = [Math.sin(k[2]), 0, Math.cos(k[2])];
    draw(JET, basisM(V.cross(O, UP), UP, O, [k[0], waveH(k[0], k[1], a) + 0.1, k[1]]), [1, 1, 1], 1, 0.2);
  }
  if (R && e.course.forEach((M, k) => draw(BUOY, trM([M[0], waveH(M[0], M[1], a), M[1]], 1.3), k < S.cp ? [0.35, 0.3, 0.45] : [1, 1, 1])), S.game === "race" && E) for (const M of e.line) draw(BUOY2, trM([M[0], waveH(M[0], M[1], a), M[1]], 1), [1, 1, 1], 1, 0.25);
  for (const M of AI) drawRider(M, M.col, 1, M.st === "fin");
  if (mpDraw(a), skyDraw(a), RIV.on && E) {
    const M = RIV.trick;
    drawRider({ x: RIV.x, z: RIV.z, y: RIV.y, yaw: RIV.yaw, sS: RIV.sS, rot: M ? M.rot : 0, spin: M ? M.spin : 0, fem: RIV.fem, def: RIV.fem ? ROLES.viper : ROLES.vex }, RIV.fem ? [1, 0.2, 0.6] : [1, 0.12, 0.15], 1, false), SEGEM = 1, seg([RIV.x, RIV.y + 5.2, RIV.z], [RIV.x, RIV.y + 5.7, RIV.z], 0.5, 0.5, hx("#d9576a")), SEGEM = 0;
  }
  if (e.ramps) for (const M of e.ramps) {
    const k = [M.dx, 0, M.dz];
    draw(RAMP, basisM(V.cross(k, UP), UP, k, [M.x, 0, M.z]), [1, 1, 1], 1, 0.35);
  }
  if (e.ferry) for (const M of e.ferry) {
    const k = ferryPos(M, a), O = [M.T[0], 0, M.T[1]], N = 0.62;
    FERRY ? draw(FERRY, basisM(V.cross(O, UP), UP, O, [k[0], waveH(k[0], k[1], a) * 0.4, k[1]]), [1, 1, 1], 1, 0.1) : draw(CARGO, basisM(V.mul(V.cross(O, UP), N), V.mul(UP, N), V.mul(O, N), [k[0], waveH(k[0], k[1], a) * 0.4, k[1]]), [1, 1, 1], 1, 0.12);
  }
  for (const M of CARGOS) {
    const k = [M.dx, 0, M.dz];
    draw(CARGO, basisM(V.cross(k, UP), UP, k, [M.x, waveH(M.x, M.z, a) * 0.4, M.z]), [1, 1, 1], 1, 0.12);
  }
  if (window.vieDraw) vieDraw(a, e);
  else if (!stormy()) {
    SEGEM = 0.3;
    for (let M = 0; M < 4; M++) {
      const k = a * 0.22 * (M % 2 ? 1 : -1) + M * 1.1, O = 45 + M * 14, N = [Math.cos(k) * O + (M % 3 - 1) * 60, 13 + M * 2.2 + Math.sin(a * 0.7 + M) * 1.5, Math.sin(k) * O + (M % 2 ? 40 : -50)], P = [-Math.sin(k) * (M % 2 ? 1 : -1), 0, Math.cos(k) * (M % 2 ? 1 : -1)], z = V.cross(P, UP), I = Math.sin(a * 8 + M * 2) * 0.5;
      seg(V.madd(N, P, -0.3), V.madd(N, P, 0.35), 0.12, 0.12, C.white);
      for (const _ of [-1, 1]) seg(N, V.add(V.madd(N, z, _ * 0.75), [0, I, 0]), 0.22, 0.03, C.white);
    }
    if (!e.lake) for (let M = 0; M < 3; M++) {
      const k = 9 + M * 2.3, O = (a + M * 3.1) / k, N = Math.floor(O), P = (O - N) * k / 1.5;
      if (P > 1) continue;
      const z = Math.sin(N * 12.9898 + M * 78.2) * 43758.5, I = (z - Math.floor(z)) * 6.283, _ = S.pos[0] + Math.cos(I) * 28, B = S.pos[2] + Math.sin(I) * 28, F = -Math.sin(I), j = Math.cos(I);
      if (landD(_, B) < 10) continue;
      const q = (Q) => [_ + F * Q * 6, waveH(_, B, a) - 0.5 + 4 * Q * (1 - Q) * 2.6, B + j * Q * 6], G = q(P), Y = q(Math.min(1, P + 0.08)), K = q(Math.max(0, P - 0.08)), J = hx("#8fa6c8");
      draw(TAPER, segM(Y, G, 0.34, 0.34), J, 1, 0.25), draw(TAPER, segM(K, G, 0.3, 0.3), J, 1, 0.25), seg(G, V.add(G, [0, 0.35, 0]), 0.05, 0.22, J);
    }
    SEGEM = 0;
  }
  const x = S.basis, L = S.G, D = gb();
  if (window.SCENE3 && SCENE3() || S.mode === "menu" && (S.editCam || S.showcase)) beachScene(n);
  else {
    const M = S.mode === "menu" ? S.editCam : S.showcase ? 2 : 0;
    M !== 1 && (draw(BOARD, basisM(V.mul(x.Rb, D.wid), x.Ub, V.mul(x.Fb, D.len), S.pos), [1, 1, 1]), drawRig(x, L)), M !== 2 && drawSailor(x, L, n);
  }
  if ((!window.DBG || !DBG.water) && LVL.only !== "sky" && draw(WATER, trM([Math.round(r[0] / 8) * 8, 0, Math.round(r[2] / 8) * 8]), [1, 1, 1], 1, 0, 1), !window.DBG || !DBG.sky) {
    gl.depthFunc(gl.LEQUAL), gl.depthMask(false);
    const sky2 = Math.tan(o / 2);
    if (window.skyPass && skyPass(g, y, p, sky2 * s, sky2, t, a)) gl.depthFunc(gl.LESS), gl.depthMask(true), gl.useProgram(PR);
    else {
    gl.useProgram(SKYP.p), gl.bindVertexArray(SKYQ), gl.uniform3fv(SU.uR, g), gl.uniform3fv(SU.uU, y), gl.uniform3fv(SU.uF, p), gl.uniform3fv(SU.uSun, t.SUN), gl.uniform3fv(SU.uZ, t.skyC[0]), gl.uniform3fv(SU.uMd, t.skyC[1]), gl.uniform3fv(SU.uPk, t.skyC[2]), gl.uniform3fv(SU.uHz, t.skyC[3]), gl.uniform1f(SU.uT, a % 3600), gl.uniform1f(SU.uNt, t.aur || 0), gl.uniform1f(SU.uCl, CFG.q === 1 ? 0 : 1);
    const M = Math.tan(o / 2);
    gl.uniform2f(SU.uTan, M * s, M), gl.drawArrays(gl.TRIANGLES, 0, 3), gl.depthFunc(gl.LESS), gl.depthMask(true), gl.useProgram(PR); }
  }
  if (gl.enable(gl.BLEND), gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA), gl.depthMask(false), window.FXP = 1, typeof fxDraw < "u" && fxDraw(), typeof filmDraw < "u" && filmDraw(), DAN.on && drawRider({ x: DAN.x, z: DAN.z, y: DAN.y, yaw: DAN.yaw, sS: DAN.sS, side: DAN.side, def: ROLES.danny }, [0.25, 0.85, 1], 1, false), CFG.trail && E && drawTrail(a), (S.game === "chrono" || S.game === "race") && E && S.count <= 0) {
    const M = ghostAt(S.raceT);
    M && drawRider({ x: M.x, z: M.z, y: waveH(M.x, M.z, a), yaw: M.yaw, side: M.side, def: playerDef() }, [1, 1, 1], 0.3, false);
  }
  if (R && S.cp < e.course.length && (S.game !== "race" || RACE.started)) {
    const M = e.course[S.cp];
    window.glowBeam ? glowBeam(M[0], M[1], 1.5, S.cp === e.course.length - 1 ? [1, 0.82, 0.35] : [0.25, 0.9, 1], 1) : seg([M[0], -1, M[1]], [M[0], 70, M[1]], 2.2, 2.2, C.beam, 0.28, 1);
  }
  if (S.game === "race" && E && !RACE.started) {
    const M = e.line[0], k = e.line[1], O = RACE.ocs ? hx("#d9576a") : S.count > 10 ? C.beam : S.count > 0 ? hx("#ff2a8a") : C.beam2, N = 0.7 + 0.3 * Math.sin(a * (S.count > 0 && S.count <= 10 ? 10 : 4));
    let P = null;
    for (let z = 0; z <= 18; z++) {
      const I = z / 18, _ = M[0] + (k[0] - M[0]) * I, B = M[1] + (k[1] - M[1]) * I, F = [_, waveH(_, B, a) + 0.7, B];
      P && seg(P, F, 0.9, 0.3, O, N, 1), P = F;
    }
    for (const z of e.line) window.glowBeam ? glowBeam(z[0], z[1], 1.1, O, 0.8) : seg([z[0], 0, z[1]], [z[0], 45, z[1]], 1.6, 1.6, O, 0.3, 1);
  }
  {
    const M = arrowTgt();
    if (ARROW3 && !window.NOARROW3 && M && E && S.count <= 25) {
      const k = M[0] - S.pos[0], O = M[1] - S.pos[2], N = Math.hypot(k, O);
      if (N > 10) {
        const P = [k / N, 0, O / N], z = V.norm([S.cam.tgt[0] - S.cam.eye[0], 1e-4, S.cam.tgt[2] - S.cam.eye[2]]), I = 0.9, _ = [S.pos[0] + z[0] * 7, Math.max(S.pos[1], 0) + 2.6 + Math.sin(a * 3) * 0.12, S.pos[2] + z[2] * 7];
        draw(ARROW3, basisM(V.mul(V.cross(P, UP), I), V.mul(UP, I), V.mul(P, -I), _), [1, 1, 1], 1, 0.85);
      }
    }
  }
  PB.n = 0, window.sprayDraw && sprayDraw();
  const w = WINDS[S.wl].wf;
  for (const M of S.streaks) {
    const k = Math.sin(Math.PI * M.t / M.life) * 0.5 * clamp(M.m, 0.5, 1.25), O = V.norm(M.w), N = (2.4 + 2.2 * w) * M.m, P = (0.022 + 0.014 * w) * clamp(M.m, 0.6, 1.5), z = Math.hypot(M.p[0] - r[0], M.p[1] - r[1], M.p[2] - r[2]);
    if (z < 4) continue;
    const I = sst(4, 11, z), _ = V.mul(V.norm(V.cross(O, V.sub(M.p, r))), P);
    let B = M.p;
    for (let F = 1; F <= 3; F++) {
      const j = V.madd(M.p, O, -N * F / 3);
      j[1] += Math.cos(M.ph + F + a * 2) * 0.14, pbQuad(V.add(B, _), V.sub(B, _), V.sub(j, _), V.add(j, _), k * I * (1 - (F - 1) * 0.25)), B = j;
    }
  }
  if (!window.sprayDraw) for (const M of S.spray) {
    const k = (1 - M.t / M.life) * 0.8, sp = V.len(M.v) || 1, dr = V.mul(M.v, 1 / sp), O = V.mul(V.norm(V.cross(dr, V.sub(M.p, r))), M.s * 0.55), N = V.mul(dr, M.s * (0.9 + sp * 0.16));
    pbQuad(V.sub(M.p, N), V.add(M.p, O), V.add(M.p, N), V.sub(M.p, O), k);
  }
  for (let M = 1; (typeof MER > "u" || !MER.ok) && M < S.wake.length; M++) {
    const k = S.wake[M - 1], O = S.wake[M], N = O.x - k.x, P = O.z - k.z, z = Math.hypot(N, P) || 1, I = -P / z, _ = N / z, B = k.w + k.t * 0.28, F = O.w + O.t * 0.28, j = waveH(k.x, k.z, a) + 0.05, q = waveH(O.x, O.z, a) + 0.05;
    z > 6 || pbQuad([k.x + I * B, j, k.z + _ * B], [k.x - I * B, j, k.z - _ * B], [O.x - I * F, q, O.z - _ * F], [O.x + I * F, q, O.z + _ * F], 0.2 * (1 - O.t / 2.6) * (1 - O.t / 2.6));
  }
  const A = e.current;
  if (A) for (const M of S.flow) {
    const k = waveH(M.x, M.z, a) + 0.06, O = Math.sin(Math.PI * M.t / M.life) * 0.5, N = A.dx * 1.6, P = A.dz * 1.6, z = A.dz * 0.12, I = -A.dx * 0.12;
    pbQuad([M.x - N - z, k, M.z - P - I], [M.x - N + z, k, M.z - P + I], [M.x + N + z, k, M.z + P + I], [M.x + N - z, k, M.z + P - I], O);
  }
  if (stormy()) {
    const M = WB[0] * 0.05, k = WB[2] * 0.05, O = Math.round(150 * QP);
    for (let N = 0; N < O; N++) {
      const P = Math.sin(N * 12.9898) * 43758.5453, z = Math.sin(N * 78.233) * 43758.5453, I = P - Math.floor(P), _ = z - Math.floor(z), B = ((I * 31 + _ * 17 - a * 1.6) % 1 + 1) % 1 * 13 - 1, F = [r[0] + (I - 0.5) * 34 + M * B * 2, r[1] - 3 + B, r[2] + (_ - 0.5) * 34 + k * B * 2], j = [F[0] + M, F[1] + 0.9, F[2] + k], q = V.mul(g, 0.012);
      pbQuad(V.add(F, q), V.sub(F, q), V.sub(j, q), V.add(j, q), 0.35);
    }
  }
  window.DBG && DBG.part && (PB.n = 0), PB.n && (gl.useProgram(PTP.p), gl.uniformMatrix4fv(PU.uVP, false, u), gl.uniform3fv(PU.uCam, r), gl.uniform3fv(PU.uFog, t.fog), gl.uniform2f(PU.uFogR, t.fogR[0], t.fogR[1]), gl.bindVertexArray(PB.vao), gl.bindBuffer(gl.ARRAY_BUFFER, PB.buf), gl.bufferSubData(gl.ARRAY_BUFFER, 0, PB.arr.subarray(0, PB.n * 4)), gl.drawArrays(gl.TRIANGLES, 0, PB.n)), gl.depthMask(true), gl.disable(gl.BLEND);
}
const fmt = (e) => {
  const t = Math.floor(e / 60), n = e - t * 60;
  return t + ":" + (n < 10 ? "0" : "") + n.toFixed(2);
}, CARD = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"];
let FPSV = 60;
const GLOW_ = () => CFG.q === 3 ? 1 : 0;
let GLOW = 0;
const CONF = [];
function confetti(e) {
  for (let t = 0; t < e; t++) CONF.push({ x: Math.random(), y: -0.1 - Math.random() * 0.4, vx: (Math.random() - 0.5) * 0.2, vy: 0.25 + Math.random() * 0.4, r: Math.random() * 6, c: ["#ff2a8a", "#18e0ff", "#efe2c4", "#8fcfae", "#8c74b0"][t % 5], t: 0 });
}
function wrapText(e, t, n, s, o) {
  const a = e.split(" ");
  let i = "";
  for (const r of a) {
    const c = i ? i + " " + r : r;
    ctx.measureText(c).width > s && i ? (ctx.fillText(i, t, n), n += o, i = r) : i = c;
  }
  return i && ctx.fillText(i, t, n), n;
}
function drawHUD(e) {
  GLOW = GLOW_();
  const t = [0.72, 0.86, 1.05][CFG.hud], n = W / t, s = Hh / t, o = CFG.info, a = "Orbitron,sans-serif";
  if (ctx.setTransform(HDPR * t, 0, 0, HDPR * t, 0, 0), ctx.clearRect(0, 0, n, s), ctx.textBaseline = "middle", CONF.length) {
    for (const w of CONF) w.t += e, w.x += w.vx * e, w.y += w.vy * e, w.r += e * 6, ctx.save(), ctx.translate(w.x * n, w.y * s), ctx.rotate(w.r), ctx.fillStyle = w.c, ctx.fillRect(-4, -2, 8, 4), ctx.restore();
    for (let w = CONF.length - 1; w >= 0; w--) CONF[w].y > 1.1 && CONF.splice(w, 1);
  }
  if (S.mode === "menu") return;
  const i = [Math.sin(S.yaw), 0, Math.cos(S.yaw)], r = [-Math.cos(S.yaw), 0, Math.sin(S.yaw)], c = (Math.atan2(-i[0], i[2]) * 180 / Math.PI + 360) % 360, l = Math.hypot(S.vel[0], S.vel[2]) * 1.944, f = n / 2, u = S.pos[0], p = S.pos[2];
  if (l > 17 && S.mode === "play") {
    const w = clamp((l - 17) / 10, 0, 1) * 0.35;
    ctx.strokeStyle = "rgba(255,255,255," + w + ")", ctx.lineWidth = 1.5;
    for (let A = 0; A < 14; A++) {
      const M = A / 14 * 6.283 + S.time * 0.3, k = s * (0.62 + 0.1 * Math.sin(S.time * 9 + A * 3)), O = k + s * 0.14;
      ctx.beginPath(), ctx.moveTo(f + Math.cos(M) * k * 1.6, s / 2 + Math.sin(M) * k), ctx.lineTo(f + Math.cos(M) * O * 1.6, s / 2 + Math.sin(M) * O), ctx.stroke();
    }
    ctx.lineWidth = 1;
  }
  const b = thumbOf(frontKey());
  (o >= 2 && !QUIET()) && (ctx.strokeStyle = "rgba(255,255,255,.08)", ctx.lineWidth = 1, ctx.beginPath(), ctx.moveTo(n / 2, s * 0.24), ctx.lineTo(n / 2, s * 0.95), ctx.stroke());
  for (const w of ["L", "R"]) {
    const A = w === "L" ? n * 0.25 : n * 0.75, M = H[w];
    (o >= 2 && !QUIET()) && (ctx.strokeStyle = "rgba(24,224,255,.12)", ctx.beginPath(), ctx.moveTo(A, s * 0.14), ctx.lineTo(A, s * 0.88), ctx.moveTo(A - n * 0.18, s * 0.5), ctx.lineTo(A + n * 0.18, s * 0.5), ctx.stroke(), ctx.font = "700 9px " + a, ctx.textAlign = "center", ctx.fillStyle = "rgba(255,255,255,.42)", ctx.fillText("TENDRE ▲", A, s * 0.11)), o >= 1 && !QUIET() && S.rig.st === "up" && (ctx.font = "700 8px " + a, ctx.textAlign = "center", ctx.fillStyle = w === b ? "rgba(24,224,255,.55)" : "rgba(255,42,138,.55)", ctx.fillText(w === b ? "◀ BRAS AVANT · MÂT ▶" : "◀ BRAS ARRIÈRE · ÉCOUTE ▶", A, s * 0.95)), M.raw && (ctx.beginPath(), ctx.arc(M.x / t, M.y / t, 28, 0, 7), ctx.strokeStyle = M.held ? "rgba(255,42,138,.9)" : "rgba(239,226,196,.8)", ctx.lineWidth = 3, ctx.stroke(), ctx.fillStyle = M.held ? "rgba(255,42,138,.16)" : "rgba(239,226,196,.14)", ctx.fill());
  }
  ctx.textAlign = "left", ctx.font = "900 25px " + a, ctx.fillStyle = "#fff", ctx.shadowColor = "#ff2a8a", ctx.shadowBlur = GLOW * 8, S.game !== "tuto" && ctx.fillText(l.toFixed(1), 58, 26), ctx.shadowBlur = GLOW * 0, ctx.font = "700 8px " + a, ctx.fillStyle = "rgba(24,224,255,.8)", S.game !== "tuto" && ctx.fillText("NŒUDS", 60, 44);
  const h = S.rig.st === "up", T = S.air ? "AIR !" : h && (S.md === 1 || S.push > 0.4) ? "À CONTRE" : h && S.md === 2 ? "CLEW FIRST" : S.p > 0.6 ? "STRAPS" : "";
  if (T && T !== "STRAPS" && S.game !== "tuto" && (ctx.fillStyle = "#efe2c4", ctx.fillText(T, 104, 44)), ctx.font = "700 8px " + a, ctx.fillStyle = "rgba(143,207,174,.75)", o >= 1 && !QUIET() && ctx.fillText("💰 " + Math.round(SAVE.cash || 0), 60, 56), S.ovr > 0.15) ctx.fillStyle = "#d9576a", ctx.font = "900 11px " + a, ctx.fillText("SURPUISSANCE — CHOQUE !", 60, 66);
  else if (o >= 2) {
    const w = Math.hypot(S.wind[0], S.wind[2]) * 1.944, A = V.len(S.va) * 1.944;
    ctx.fillStyle = "rgba(255,255,255,.8)", ctx.font = "700 9px " + a, ctx.fillText("VENT " + w.toFixed(0) + " · APPARENT " + A.toFixed(0) + " nds", 60, 66), ctx.fillText("VOILE " + Math.round(S.rig.th * 57.3) + "° · " + Math.round(FPSV) + " IPS", 60, 79);
  }
  if (o >= 1 && !QUIET()) {
    const w = Math.min(210, n * 0.26);
    ctx.fillStyle = "rgba(18,16,30,.35)", ctx.fillRect(f - w / 2, 6, w, 26), ctx.save(), ctx.beginPath(), ctx.rect(f - w / 2, 6, w, 26), ctx.clip();
    for (let N = -90; N <= 450; N += 15) {
      const P = (N - c + 540) % 360 - 180, z = f + P * w / 120;
      if (z < f - w / 2 - 20 || z > f + w / 2 + 20) continue;
      const I = N % 45 === 0;
      ctx.strokeStyle = "rgba(255,255,255,.6)", ctx.lineWidth = 1, ctx.beginPath(), ctx.moveTo(z, I ? 23 : 27), ctx.lineTo(z, 32), ctx.stroke(), I && (ctx.textAlign = "center", ctx.font = "700 10px " + a, ctx.fillStyle = N % 360 === 0 ? "#ff2a8a" : "#fff", ctx.fillText(CARD[(N % 360 + 360) % 360 / 45], z, 15));
    }
    ctx.restore();
    const A = (Math.atan2(S.wind[0], -S.wind[2]) * 180 / Math.PI + 360) % 360, M = (A - c + 540) % 360 - 180, k = f + clamp(M, -58, 58) * w / 120;
    ctx.fillStyle = "#18e0ff", ctx.beginPath(), ctx.moveTo(k, 34), ctx.lineTo(k - 6, 43), ctx.lineTo(k + 6, 43), ctx.fill(), ctx.font = "700 8px " + a, ctx.textAlign = "center", ctx.fillText("VENT", k, 50), ctx.strokeStyle = "#efe2c4", ctx.lineWidth = 2, ctx.beginPath(), ctx.moveTo(f, 6), ctx.lineTo(f, 32), ctx.stroke(), ctx.lineWidth = 1;
    const O = S.twa * 57.3;
    ctx.font = "700 8px " + a, ctx.fillStyle = "rgba(255,255,255," + (o >= 2 ? 0.7 : 0.45) + ")", ctx.fillText((O < 40 ? "FACE AU VENT" : O < 70 ? "PRÈS" : O < 110 ? "TRAVERS" : O < 150 ? "LARGUE" : "VENT ARRIÈRE") + " · " + Math.round(O) + "°", f, 62);
  }
  const d = Math.min(52, s * 0.15), g = QUIET() ? -999 : n - d - 12, y = d + 12, v = d / 210, m = (w, A) => {
    const M = w - u, k = A - p;
    return [g + (M * r[0] + k * r[2]) * v, y - (M * i[0] + k * i[2]) * v];
  };
  ctx.save(), ctx.beginPath(), ctx.arc(g, y, d, 0, 7), ctx.clip();
  const E = LVL.storm ? "#6d5a88" : "#ffb067";
  if (ctx.fillStyle = LVL.lake ? E : "rgba(18,16,30,.7)", ctx.fillRect(g - d, y - d, d * 2, d * 2), LVL.lake) {
    ctx.fillStyle = "rgba(20,5,60,.95)", ctx.beginPath();
    for (let w = 0; w <= 40; w++) {
      const A = w / 40 * 6.2832, M = lakeRho(LVL.lake, A), k = m(Math.cos(A) * M, Math.sin(A) * M);
      w ? ctx.lineTo(k[0], k[1]) : ctx.moveTo(k[0], k[1]);
    }
    ctx.fill();
  }
  if (LVL.beach) {
    const w = LVL.beach, A = w.n[0] * u + w.n[1] * p - w.off;
    if (A < 300) {
      const M = [-w.n[1], w.n[0]], k = u - w.n[0] * A, O = p - w.n[1] * A, N = m(k + M[0] * 500, O + M[1] * 500), P = m(k - M[0] * 500, O - M[1] * 500), z = m(k - M[0] * 500 - w.n[0] * 600, O - M[1] * 500 - w.n[1] * 600), I = m(k + M[0] * 500 - w.n[0] * 600, O + M[1] * 500 - w.n[1] * 600);
      ctx.fillStyle = E, ctx.beginPath(), ctx.moveTo(N[0], N[1]), ctx.lineTo(P[0], P[1]), ctx.lineTo(z[0], z[1]), ctx.lineTo(I[0], I[1]), ctx.fill();
    }
  }
  ctx.strokeStyle = E, ctx.lineCap = "round";
  for (const w of LVL.caps) {
    const A = m(w[0], w[1]), M = m(w[2], w[3]);
    ctx.lineWidth = Math.max(2.5, w[4] * 2 * v), ctx.beginPath(), ctx.moveTo(A[0], A[1]), ctx.lineTo(M[0] + 0.01, M[1]), ctx.stroke();
  }
  for (const w of GUSTS) {
    const A = m(w.x, w.z);
    ctx.fillStyle = w.k > 1 ? "rgba(24,224,255,.3)" : "rgba(0,0,0,.35)", ctx.beginPath(), ctx.arc(A[0], A[1], w.r * 0.8 * v, 0, 7), ctx.fill();
  }
  if (LVL.zone < 1e5) {
    const w = m(0, 0);
    ctx.strokeStyle = "rgba(217,87,106,.7)", ctx.lineWidth = 1.5, ctx.setLineDash([4, 3]), ctx.beginPath(), ctx.arc(w[0], w[1], LVL.zone * v, 0, 7), ctx.stroke(), ctx.setLineDash([]);
  }
  const R = LVL.current;
  if (R) {
    ctx.strokeStyle = "#8fcfae", ctx.lineWidth = 1.6;
    for (let w = 0; w < 4; w++) {
      const A = (S.time * 0.25 + w / 4) % 1 * R.len * 0.8 + 8, M = m(R.x + R.dx * A, R.z + R.dz * A), k = m(R.x + R.dx * (A + 26), R.z + R.dz * (A + 26)), O = k[0] - M[0], N = k[1] - M[1], P = Math.hypot(O, N) || 1, z = O / P, I = N / P;
      ctx.beginPath(), ctx.moveTo(M[0], M[1]), ctx.lineTo(k[0], k[1]), ctx.moveTo(k[0] - z * 4 - I * 3, k[1] - I * 4 + z * 3), ctx.lineTo(k[0], k[1]), ctx.lineTo(k[0] - z * 4 + I * 3, k[1] - I * 4 - z * 3), ctx.stroke();
    }
  }
  for (const w of LVL.mobs) {
    const A = m(...mobPos(w, S.time));
    ctx.fillStyle = "#d9576a", ctx.fillRect(A[0] - 2, A[1] - 2, 4, 4);
  }
  for (const w of CARGOS) {
    const A = m(w.x, w.z);
    ctx.fillStyle = "#d9576a", ctx.beginPath(), ctx.arc(A[0], A[1], 5, 0, 7), ctx.fill();
  }
  if (LVL.chan && S.game === "parc") {
    const w = LVL.chan.cl[Math.min(PARC.gate, LVL.chan.cl.length - 1)], A = m(w[0], w[1]);
    ctx.fillStyle = "#18e0ff", ctx.beginPath(), ctx.arc(A[0], A[1], 4.5, 0, 7), ctx.fill();
  }
  if (S.game === "race" && !RACE.started) {
    const w = m(...LVL.line[0]), A = m(...LVL.line[1]);
    ctx.strokeStyle = "#efe2c4", ctx.lineWidth = 2, ctx.beginPath(), ctx.moveTo(w[0], w[1]), ctx.lineTo(A[0], A[1]), ctx.stroke();
  }
  ctx.restore(), ctx.lineWidth = 1;
  const x = S.game === "chrono" || S.game === "race";
  if (x && LVL.course.forEach((w, A) => {
    let [M, k] = m(w[0], w[1]);
    const O = M - g, N = k - y, P = Math.hypot(O, N);
    P > d - 5 && (M = g + O / P * (d - 5), k = y + N / P * (d - 5)), ctx.fillStyle = A < S.cp ? "#665577" : A === S.cp ? "#18e0ff" : "#efe2c4", ctx.beginPath(), ctx.arc(M, k, A === S.cp ? 5 : 3.2, 0, 7), ctx.fill();
  }), RIV.on) {
    const w = m(RIV.x, RIV.z);
    ctx.fillStyle = "#d9576a", ctx.beginPath(), ctx.arc(w[0], w[1], 4, 0, 7), ctx.fill();
  }
  if (MP.on) for (const w in MP.peers) {
    const A = MP.peers[w];
    if (w === MP.me || !A.cur) continue;
    const M = m(A.cur.x, A.cur.z);
    Math.hypot(M[0] - g, M[1] - y) < d - 2 && (ctx.fillStyle = A.col, ctx.beginPath(), ctx.arc(M[0], M[1], 3.4, 0, 7), ctx.fill());
  }
  for (const w of AI) {
    const A = m(w.pos[0], w.pos[2]);
    Math.hypot(A[0] - g, A[1] - y) < d - 2 && (ctx.fillStyle = "rgb(" + w.col.map((M) => Math.round(M * 255)).join(",") + ")", ctx.beginPath(), ctx.arc(A[0], A[1], 2.8, 0, 7), ctx.fill());
  }
  ctx.strokeStyle = "#ff2a8a", ctx.lineWidth = 2, ctx.beginPath(), ctx.arc(g, y, d, 0, 7), ctx.stroke(), ctx.lineWidth = 1, ctx.fillStyle = "#fff", ctx.beginPath(), ctx.moveTo(g, y - 8), ctx.lineTo(g + 5, y + 6), ctx.lineTo(g, y + 3), ctx.lineTo(g - 5, y + 6), ctx.fill();
  {
    ctx.font = "700 9px " + a, ctx.textAlign = "center", ctx.fillStyle = "#ff2a8a", ctx.fillText("N", g + r[2] * (d - 8), y - i[2] * (d - 8));
    const w = Math.hypot(S.wind[0], S.wind[2]) || 1, A = -S.wind[0] / w, M = -S.wind[2] / w, k = A * r[0] + M * r[2], O = -(A * i[0] + M * i[2]);
    ctx.save(), ctx.translate(g + k * (d + 2), y + O * (d + 2)), ctx.rotate(Math.atan2(-O, -k) - Math.PI / 2), ctx.fillStyle = "#18e0ff", ctx.beginPath(), ctx.moveTo(0, 9), ctx.lineTo(-6, -3), ctx.lineTo(6, -3), ctx.fill(), ctx.restore();
    const N = gustAt(u, p);
    ctx.fillStyle = N > 0.08 ? "#efe2c4" : N < -0.08 ? "#b9a6d6" : "#18e0ff", ctx.fillText((w * 1.944).toFixed(0) + " NDS" + (N > 0.08 ? " · RISÉE" : N < -0.08 ? " · MOLLE" : S.shel < 0.8 ? " · ABRI" : ""), g, y + d + 12), S.cur && o >= 1 && (ctx.fillStyle = "#8fcfae", ctx.fillText("COURANT " + (V.len(S.cur) * 1.944).toFixed(1) + " NDS", g, y + d + 24));
  }
  if (SENS.ok && o >= 2) {
    const w = f, A = s - 22;
    ctx.strokeStyle = "rgba(255,255,255,.35)", ctx.strokeRect(w - 34, A - 9, 68, 18), ctx.fillStyle = S.p > 0.5 ? "#efe2c4" : "rgba(255,255,255,.4)", ctx.beginPath(), ctx.arc(w + S.steerUsed * 30, A + S.trim * 6, 4, 0, 7), ctx.fill();
  }
  ctx.textAlign = "center";
  const L = (w, A) => {
    ctx.font = "900 46px " + a, ctx.fillStyle = "#efe2c4", ctx.shadowColor = "#ff2a8a", ctx.shadowBlur = GLOW * 18, ctx.fillText(w, f, s * 0.42), ctx.shadowBlur = GLOW * 0, A && (ctx.font = "700 11px " + a, ctx.fillStyle = "#fff", ctx.fillText(A, f, s * 0.42 + 44));
  };
  if (x) {
    if (ctx.font = "900 20px " + a, ctx.fillStyle = "#fff", ctx.fillText(S.count > 0 ? "" : fmt(S.raceT), f, 84), S.game === "race" && S.count > 0) {
      const w = lineST(u, p)[0], A = Math.ceil(S.count);
      ctx.font = "900 26px " + a, ctx.fillStyle = S.count <= 10 ? "#ff2a8a" : "#efe2c4", ctx.shadowColor = "#ff2a8a", ctx.shadowBlur = GLOW * 8, ctx.fillText("DÉPART DANS " + Math.floor(A / 60) + ":" + String(A % 60).padStart(2, "0"), f, 84), ctx.shadowBlur = GLOW * 0, ctx.font = "700 10px " + a, ctx.fillStyle = w > 0 ? "#d9576a" : "#18e0ff", ctx.fillText(w > 0 ? "⚠ TU ES DU MAUVAIS CÔTÉ — REVIENS DERRIÈRE LA LIGNE" : S.count > 10 ? "RESTE DERRIÈRE LA LIGNE LUMINEUSE (à " + Math.round(-w) + " m) — ON NE LA PASSE QU'APRÈS 0:00" : "PRÉPARE-TOI ! FONCE SUR LA LIGNE ET PASSE-LA JUSTE APRÈS 0:00", f, 104);
    } else if (S.game === "race" && !RACE.started) ctx.font = "900 13px " + a, ctx.fillStyle = RACE.ocs ? "#d9576a" : "#efe2c4", ctx.fillText(RACE.ocs ? "DÉPART ANTICIPÉ — REPASSE DERRIÈRE LA LIGNE" : "GO ! FRANCHIS LA LIGNE ENTRE LES DEUX MÂTS LUMINEUX", f, 104);
    else if (S.cp < LVL.course.length && S.count <= 0) {
      const w = LVL.course[S.cp], A = LVL.course.length, M = Math.hypot(w[0] - u, w[1] - p);
      if (ctx.font = "700 10px " + a, ctx.fillStyle = "#18e0ff", ctx.fillText((S.cp === A - 1 ? "ARRIVÉE" : "BOUÉE " + (S.cp + 1) + "/" + (A - 1)) + " · " + Math.round(M) + " m" + (S.game === "race" ? "   ·   " + RACE.rank + (RACE.rank === 1 ? "er / " : "e / ") + (AI.length + 1) : ""), f, 104), !ARROW3) {
        const k = Math.atan2(w[0] - u, w[1] - p) - Math.atan2(i[0], i[2]);
        ctx.save(), ctx.translate(f, 126), ctx.rotate(-k), ctx.fillStyle = "rgba(24,224,255,.85)", ctx.beginPath(), ctx.moveTo(0, -10), ctx.lineTo(7, 6), ctx.lineTo(0, 2), ctx.lineTo(-7, 6), ctx.fill(), ctx.restore();
      }
    }
    S.game === "chrono" && S.count > 0 && L(S.count > 0.2 ? Math.ceil(S.count - 0.2) : "GO !", "POSE TES DEUX POUCES");
  }
  if (S.game === "surv") {
    const w = Math.max(0, beachDist(u, p));
    ctx.font = "900 20px " + a, ctx.fillStyle = "#fff", ctx.fillText(S.count > 0 ? "" : fmt(S.raceT), f, 84), ctx.font = "700 10px " + a, ctx.fillStyle = "#efe2c4", ctx.fillText("PLAGE À " + Math.round(w) + " m   ·   CRASHS " + (S.crashes || 0), f, 104);
    const A = -Math.atan2(i[0], i[2]);
    ctx.save(), ctx.translate(f, 126), ctx.rotate(-A), ctx.fillStyle = "rgba(239,226,196,.85)", ctx.beginPath(), ctx.moveTo(0, -10), ctx.lineTo(7, 6), ctx.lineTo(0, 2), ctx.lineTo(-7, 6), ctx.fill(), ctx.restore();
    let M = 1e9;
    for (const k of CARGOS) {
      const O = Math.hypot(k.x - u, k.z - p);
      O < M && (M = O);
    }
    M < 45 && (ctx.font = "900 13px " + a, ctx.fillStyle = Math.sin(S.time * 12) > 0 ? "#d9576a" : "#fff", ctx.fillText("⚠ CARGO À " + Math.round(M) + " m", f, 150)), S.count > 0 && L(Math.ceil(S.count), "ATTEINS LA PLAGE PAR TOUS LES MOYENS");
  }
  if (S.game === "parc" && LVL.chan) {
    const w = LVL.chan, A = w.cl.length, M = Math.min(PARC.gate, A - 1), k = w.cl[M];
    if (ctx.font = "900 20px " + a, ctx.fillStyle = "#fff", ctx.fillText(S.count > 0 ? "" : fmt(S.raceT), f, 84), ctx.font = "700 10px " + a, ctx.fillStyle = "#efe2c4", ctx.fillText((M === A - 1 ? "ARRIVÉE" : "PORTE " + M + "/" + (A - 2)) + " · " + Math.round(Math.hypot(k[0] - u, k[1] - p)) + " m", f, 104), ctx.font = "900 18px " + a, ctx.fillStyle = "#d9576a", ctx.textAlign = "left", ctx.fillText("♥".repeat(Math.max(0, PARC.lives)) + "♡".repeat(Math.max(0, 5 - PARC.lives)), 62, 96), ctx.textAlign = "center", !ARROW3) {
      const O = Math.atan2(k[0] - u, k[1] - p) - Math.atan2(i[0], i[2]);
      ctx.save(), ctx.translate(f, 126), ctx.rotate(-O), ctx.fillStyle = "rgba(24,224,255,.85)", ctx.beginPath(), ctx.moveTo(0, -10), ctx.lineTo(7, 6), ctx.lineTo(0, 2), ctx.lineTo(-7, 6), ctx.fill(), ctx.restore();
    }
    S.count > 0 && L(Math.ceil(S.count), "PASSE TOUTES LES PORTES — TREMPLINS : FONCE DROIT DESSUS");
  }
  if (S.game === "chrono" && stage() && S.count <= 0 && (ctx.font = "700 9px " + a, ctx.fillStyle = S.raceT > stage().goal ? "#d9576a" : "#8fcfae", ctx.fillText("À BATTRE : " + fmt(stage().goal), f, 117)), o >= 2 && S.rig.st === "up" && (ctx.textAlign = "left", ctx.font = "700 8px " + a, ctx.fillStyle = "rgba(255,255,255,.55)", ctx.fillText("DEBUG · " + ["NORMAL", "À CONTRE", "VOILE RETOURNÉE"][S.md || 0] + " · BRAS AVANT = " + (thumbOf(frontKey()) === "R" ? "DROITE" : "GAUCHE") + " · ÉCRAN " + (SENS.viewFlip ? "RETOURNÉ" : "NORMAL") + " · ROULIS " + Math.round((SENS.roll || 0) * 57.3) + "°", 12, s - 8), ctx.textAlign = "center"), ghostThumbs(ctx, n, s, a), mpHUD(ctx, n, s, a), skyHUD(ctx, n, s, a), S.respHold > 0 && (ctx.font = "900 30px " + a, ctx.fillStyle = "#efe2c4", ctx.shadowColor = "#ff2a8a", ctx.shadowBlur = GLOW * 8, ctx.fillText("REPARS DANS " + Math.ceil(S.respHold), f, s * 0.36), ctx.shadowBlur = 0, ctx.font = "700 10px " + a, ctx.fillStyle = "rgba(255,255,255,.75)", ctx.fillText("PRÉPARE TA VOILE ET VISE LA PROCHAINE PORTE", f, s * 0.36 + 20)), RIV.on && S.count <= 0) {
    ctx.textAlign = "right", ctx.font = "900 16px " + a, ctx.fillStyle = "#d9576a", ctx.fillText(RIV.name + "  " + Math.round(RIV.score), n - 160, 84), ctx.font = "700 9px " + a, ctx.fillStyle = ST.score >= RIV.score ? "#8fcfae" : "#d9576a", ctx.fillText(ST.score >= RIV.score ? "TU MÈNES !" : RIV.name + " MÈNE", n - 160, 102), RIV.lastT > 0 && (ctx.font = "700 11px " + a, ctx.fillStyle = "#ff8a8a", ctx.fillText(RIV.name + " : " + RIV.last, n - 160, 118)), ctx.textAlign = "center";
    const w = [RIV.x - u, RIV.z - p], A = w[0] * r[0] + w[1] * r[2], M = w[0] * i[0] + w[1] * i[2];
  }
  if (S.game === "style") {
    const w = stage() ? stage().goal : 0;
    S.count > 0 ? (typeof SZ < "u" && SZ.on || L(Math.ceil(S.count), "ÉCHAUFFEMENT — LE CHRONO DÉMARRE À ZÉRO")) : ST.t <= 15 ? (ctx.globalAlpha = 0.85, L(Math.ceil(ST.t), ""), ctx.globalAlpha = 1) : (ctx.font = "900 22px " + a, ctx.fillStyle = "#efe2c4", ctx.shadowColor = "#ff2a8a", ctx.shadowBlur = GLOW * 10, ctx.fillText(Math.round(ST.score) + " PTS", f, 84), ctx.shadowBlur = GLOW * 0, ctx.font = "700 10px " + a, ctx.fillStyle = ST.t < 10 ? "#d9576a" : "#18e0ff", ctx.fillText("TEMPS " + fmt(ST.t).slice(0, 4) + (RIV.on ? "   ·   BATS " + RIV.name : w ? "   ·   OBJECTIF " + w : "") + (ST.combo > 1 ? "   ·   COMBO ×" + ST.combo : ""), f, 104), ST.combo > 1 && (ctx.fillStyle = "rgba(239,226,196,.8)", ctx.fillRect(f - 50, 112, 100 * clamp(ST.comboT / 7, 0, 1), 3)), ST.contT > 0 && (ctx.font = "700 13px " + a, ctx.fillStyle = "#efe2c4", ctx.fillText(ST.cont + " …", f, 128)));
  }
  if (S.game === "tuto" && TUT.i < TSTEPS.length && !TEACH.on && !window.T2HIDE) {
    const w = TSTEPS[TUT.i];
    if (TUT.pr > 0) ctx.font = "700 10px " + a, ctx.fillStyle = "rgba(255,255,255,.75)", ctx.fillText("ÉTAPE SUIVANTE · " + Math.ceil(TUT.pr), f, 118), ctx.fillStyle = "rgba(24,224,255,.7)", ctx.fillRect(f - 40, 126, 80 * (1 - TUT.pr / TUT_PRACT), 2);
    else {
      const A = Math.min(380, n * 0.5), M = f - A / 2, k = 110, O = TUT.wait && w.preTxt ? w.preTxt : TUT.live && w.txt2 && w.txt2() ? w.txt2() : w.txt();
      ctx.fillStyle = "rgba(18,16,30,.6)", ctx.fillRect(M, k, A, 46), ctx.fillStyle = TUT.wait ? "#ff2a8a" : "rgba(24,224,255,.8)", ctx.fillRect(M, k, 2, 46), ctx.textAlign = "left", ctx.fillStyle = "rgba(239,226,196,.8)", ctx.font = "700 8px " + a, ctx.fillText((TUT.wait ? "AVANT ÇA · " : "") + "TUTO " + (TUT.i + 1) + "/" + TSTEPS.length, M + 8, k + 9), ctx.fillStyle = "#fff", ctx.font = '11px "Trebuchet MS",sans-serif', wrapText(O, M + 8, k + 22, A - 14, 12), ctx.textAlign = "center";
    }
  }
  let D = s * 0.36;
  for (let w = S.pops.length - 1; w >= 0; w--) {
    const A = S.pops[w], M = Math.min(1, A.a * 7), k = A.a > 1.7 ? clamp((2.2 - A.a) * 2, 0, 1) : 1, O = (A.big ? 15 : 11) * (1 + 0.4 * (1 - M));
    ctx.globalAlpha = k, ctx.font = "900 " + O.toFixed(1) + "px " + a, ctx.fillStyle = A.big ? "#efe2c4" : "#fff", ctx.shadowColor = "#ff2a8a", ctx.shadowBlur = A.big ? GLOW * 8 : 0, ctx.fillText(A.t, f, D), ctx.shadowBlur = GLOW * 0, D += A.big ? 24 : 18;
  }
  ctx.globalAlpha = 1, S.zoneWarn && (ctx.font = "900 15px " + a, ctx.fillStyle = Math.sin(S.time * 10) > 0 ? "#d9576a" : "#efe2c4", ctx.fillText("⚠ TU SORS DE LA ZONE — FAIS DEMI-TOUR", f, s * 0.72)), S.msgT > 0 ? (ctx.globalAlpha = Math.min(1, S.msgT * 2), ctx.font = "900 15px " + a, ctx.fillStyle = "#efe2c4", ctx.shadowColor = "#ff2a8a", ctx.shadowBlur = GLOW * 6, ctx.fillText(S.msg, f, s * 0.66), ctx.shadowBlur = GLOW * 0, ctx.globalAlpha = 1) : S.bwStuck > 2.5 ? (ctx.font = "700 10px " + a, ctx.fillStyle = "rgba(239,226,196,.85)", ctx.fillText(autoOn() ? "VOILE À L'ENVERS : TOUCHE ⇄ POUR LA REMETTRE DU BON CÔTÉ" : "VOILE À L'ENVERS : RETOURNE LE TÉLÉPHONE POUR LA REMETTRE DU BON CÔTÉ", f, s * 0.66)) : S.rig.st === "down" && !(S.count > 0 && S.game === "chrono") && (ctx.font = "700 10px " + a, ctx.fillStyle = "rgba(255,255,255,.7)", ctx.fillText("POSE UN POUCE POUR REMONTER LA VOILE", f, s * 0.66)), TEACH.on && drawTeach(n, s), S.flash > 0 && (ctx.fillStyle = "rgba(255,255,255," + (S.flash * 0.8).toFixed(2) + ")", ctx.fillRect(0, 0, n, s));
}
function ghostThumb(e, t, n, s) {
  ctx.save(), ctx.globalAlpha = s ?? 1, ctx.beginPath(), ctx.arc(e, t, 26, 0, 7), ctx.fillStyle = "rgba(239,226,196,.25)", ctx.fill(), ctx.lineWidth = 3, ctx.strokeStyle = "#efe2c4", ctx.stroke(), ctx.beginPath(), ctx.ellipse(e, t + 4, 11, 15, 0, 0, 7), ctx.fillStyle = "rgba(255,220,180,.85)", ctx.fill(), n && (ctx.font = "700 9px Orbitron,sans-serif", ctx.fillStyle = "#efe2c4", ctx.textAlign = "center", ctx.fillText(n, e, t - 36)), ctx.restore();
}
function arrow(e, t, n, s, o) {
  ctx.save(), ctx.strokeStyle = o || "#18e0ff", ctx.fillStyle = o || "#18e0ff", ctx.lineWidth = 4, ctx.beginPath(), ctx.moveTo(e, t), ctx.lineTo(n, s), ctx.stroke();
  const a = Math.atan2(s - t, n - e);
  ctx.beginPath(), ctx.moveTo(n, s), ctx.lineTo(n - 12 * Math.cos(a - 0.5), s - 12 * Math.sin(a - 0.5)), ctx.lineTo(n - 12 * Math.cos(a + 0.5), s - 12 * Math.sin(a + 0.5)), ctx.fill(), ctx.restore();
}
function phone(e, t, n, s) {
  ctx.save(), ctx.translate(e, t), ctx.rotate(n), ctx.lineWidth = 3, ctx.strokeStyle = "#fff", ctx.fillStyle = "rgba(18,16,30,.85)";
  const o = 96 * s, a = 50 * s;
  ctx.beginPath(), ctx.roundRect ? ctx.roundRect(-o / 2, -a / 2, o, a, 8) : ctx.rect(-o / 2, -a / 2, o, a), ctx.fill(), ctx.stroke(), ctx.fillStyle = "rgba(255,42,138,.6)", ctx.fillRect(-o / 2 + 6, -a / 2 + 6, o - 12, a - 12), ctx.fillStyle = "#efe2c4", ctx.beginPath(), ctx.arc(-o / 2 + 18, 6, 7, 0, 7), ctx.arc(o / 2 - 18, 6, 7, 0, 7), ctx.fill(), ctx.restore();
}
function drawTeach(e, t) {
  const n = TEACH.t, s = TEACH.type, o = e / 2, a = [e * 0.25, t * 0.55], i = [e * 0.75, t * 0.55], r = thumbOf(frontKey()), c = r === "R" ? a : i, l = r === "R" ? i : a, f = r === "R" ? 1 : -1;
  ctx.fillStyle = "rgba(10,2,25,.45)", ctx.fillRect(0, 0, e, t);
  const u = (T) => n % T / T;
  if (s === "two") {
    const T = 0.8 + 0.2 * Math.sin(n * 6);
    ghostThumb(a[0], a[1], "POUCE GAUCHE", T), ghostThumb(i[0], i[1], "POUCE DROIT", T);
  } else if (s === "back") {
    const T = ease(Math.min(1, u(1.6) * 1.4));
    ghostThumb(l[0], l[1], "AVANT", 0.6), ghostThumb(c[0], t * (0.42 + 0.28 * T), "ARRIÈRE"), arrow(c[0] + 44, t * 0.42, c[0] + 44, t * 0.72);
  } else if (s === "slide") {
    const T = Math.sin(n * 3) * e * 0.08;
    for (const d of [a, i]) ghostThumb(d[0] + T, d[1]);
    for (const d of [a, i]) arrow(d[0], t * 0.72, d[0] + f * 48, t * 0.72, "#8fcfae"), arrow(d[0], t * 0.72, d[0] - f * 48, t * 0.72, "#ff2a8a"), ctx.font = "700 9px Orbitron,sans-serif", ctx.textAlign = "center", ctx.fillStyle = "#8fcfae", ctx.fillText("AVANT", d[0] + f * 70, t * 0.8), ctx.fillStyle = "#ff2a8a", ctx.fillText("ARRIÈRE", d[0] - f * 70, t * 0.8);
  } else if (s === "tilt") phone(o, t * 0.56, Math.sin(n * 2.6) * 0.45, 1.3), arrow(o - 90, t * 0.38, o - 60, t * 0.33, "#efe2c4"), arrow(o + 90, t * 0.38, o + 60, t * 0.33, "#efe2c4");
  else if (s === "flip") {
    const T = ease(Math.min(1, u(2.4) * 1.5));
    phone(o, t * 0.56, T * Math.PI, 1.3), ctx.save(), ctx.strokeStyle = "#efe2c4", ctx.lineWidth = 3, ctx.beginPath(), ctx.arc(o, t * 0.56, 95, -2.6, -0.5), ctx.stroke(), ctx.restore(), arrow(o + 80, t * 0.56 - 55, o + 92, t * 0.56 - 32, "#efe2c4");
  } else if (s === "pop") {
    const T = u(1.1), d = T < 0.35 ? ease(T / 0.35) : 1;
    for (const g of [a, i]) ghostThumb(g[0], t * (0.4 + 0.3 * d), null, T < 0.6 ? 1 : 0.4);
    arrow(a[0] + 44, t * 0.4, a[0] + 44, t * 0.72, "#ff2a8a"), arrow(i[0] - 44, t * 0.4, i[0] - 44, t * 0.72, "#ff2a8a");
  } else if (s === "flick") {
    const T = u(1.1), d = T < 0.3 ? ease(T / 0.3) : 1;
    for (const g of [a, i]) ghostThumb(g[0] - f * e * 0.07 + f * e * 0.14 * d, g[1], null, T < 0.6 ? 1 : 0.4);
    for (const g of [a, i]) arrow(g[0] - f * e * 0.08, t * 0.74, g[0] + f * e * 0.09, t * 0.74, "#ff2a8a");
  }
  const p = Math.min(520, e * 0.7), b = o - p / 2, h = t * 0.12;
  ctx.fillStyle = "rgba(18,16,30,.92)", ctx.fillRect(b, h, p, 58), ctx.strokeStyle = "#efe2c4", ctx.lineWidth = 2, ctx.strokeRect(b, h, p, 58), ctx.textAlign = "left", ctx.font = "700 9px Orbitron,sans-serif", ctx.fillStyle = "#ff2a8a", ctx.fillText("❚❚ LE JEU ATTEND TON GESTE", b + 8, h + 10), ctx.fillStyle = "#fff", ctx.font = '13px "Trebuchet MS",sans-serif', wrapText(TEACH.txt, b + 8, h + 27, p - 16, 15), ctx.textAlign = "center";
}
let AU = null;
const MUS = { el: null, list: [], i: 0, src: null, want: null, since: 0, ctxK: "", urls: {}, ri: 0, fade: 1, pendT: 0 }, SND = {};
function b64ab(e) {
  const t = document.getElementById("snd-" + e);
  if (!t) return null;
  const n = atob(t.textContent.replace(/\s+/g, "")), s = new Uint8Array(n.length);
  for (let o = 0; o < n.length; o++) s[o] = n.charCodeAt(o);
  return s.buffer;
}
function loadSamples() {
  for (const e of document.querySelectorAll('script[id^="snd-"]')) {
    const t = e.id.slice(4);
    if (t.startsWith("komiku_")) continue;
    const n = b64ab(t);
    if (n) try {
      const s = AU.ac.decodeAudioData(n, (o) => {
        SND[t] = o, sampleReady(t);
      }, () => {
      });
      s && s.catch && s.catch(() => {
      });
    } catch {
    }
  }
}
function startAudio() {
  if (!AU) try {
    const e = window.AudioContext || window.webkitAudioContext;
    let t;
    try {
      t = new e({ latencyHint: "playback" });
    } catch {
      t = new e();
    }
    const n = t.sampleRate * 2, s = t.createGain();
    s.gain.value = 0.55;
    const o = t.createDynamicsCompressor();
    o.threshold.value = -16, o.knee.value = 10, o.ratio.value = 3, o.attack.value = 0.01, o.release.value = 0.25;
    const a = t.createDynamicsCompressor();
    a.threshold.value = -3, a.knee.value = 0, a.ratio.value = 20, a.attack.value = 2e-3, a.release.value = 0.12, s.connect(o), o.connect(a), a.connect(t.destination);
    const i = t.createGain(), r = t.createGain(), c = t.createGain();
    i.connect(s), r.connect(s), c.connect(s);
    const l = t.createBuffer(1, n, t.sampleRate), f = l.getChannelData(0);
    let u = 0;
    for (let g = 0; g < n; g++) u = u * 0.97 + (Math.random() * 2 - 1) * 0.03, f[g] = u * 6;
    const p = t.createBuffer(1, n, t.sampleRate), b = p.getChannelData(0);
    for (let g = 0; g < n; g++) b[g] = Math.random() * 2 - 1;
    const h = (g, y, v, m) => {
      const E = t.createBufferSource();
      E.buffer = g, E.loop = true;
      const R = t.createBiquadFilter();
      R.type = y, R.frequency.value = v, R.Q.value = m;
      const x = t.createGain();
      return x.gain.value = 0, E.connect(R), R.connect(x), x.connect(i), E.start(0, Math.random()), { g: x, fl: R, s: E };
    }, T = (g, y, v) => {
      const m = t.createOscillator(), E = t.createGain();
      m.frequency.value = g, E.gain.value = y, m.connect(E), E.connect(v), m.start();
    }, d = { ac: t, master: s, sfx: i, mus: r, ui: c, white: p, brown: l, bub: 0, pr: 0, gull: 3, step: 0, next: 0, mk: h, lp: {} };
    d.wind = h(l, "lowpass", 500, 0.7), d.whis = h(p, "bandpass", 1100, 7), T(0.23, 260, d.whis.fl.frequency), d.flut = h(p, "bandpass", 420, 1.2);
    {
      const g = t.createGain();
      g.gain.value = 0, d.flut.g.disconnect(), d.flut.g.connect(g), g.connect(i), T(17, 0.5, g.gain), g.gain.value = 0.5;
    }
    d.wat = h(p, "bandpass", 700, 1.1), T(2.7, 260, d.wat.fl.frequency), d.body = h(l, "lowpass", 220, 0.5), d.hiss = h(p, "highpass", 3600, 0.5), d.surf = h(l, "lowpass", 520, 0.4), d.rain = h(p, "highpass", 2400, 0.4), AU = d, loadSamples();
  } catch {
    AU = null;
  }
}
function sampleReady(e) {
  const t = AU;
  if (!t) return;
  const n = (s, o, a, i, r, c) => {
    const l = t.ac.createBufferSource();
    l.buffer = SND[o], l.loop = true, l.playbackRate.value = c;
    const f = t.ac.createBiquadFilter();
    f.type = a, f.frequency.value = i, f.Q.value = r;
    const u = t.ac.createGain();
    u.gain.value = 0, l.connect(f), f.connect(u), u.connect(t.sfx), l.start(0, Math.random() * SND[o].duration * 0.8), t.lp[s] = { s: l, fl: f, g: u };
  };
  e === "beach" && (n("shore", "beach", "lowpass", 5e3, 0.5, 1), n("wash", "beach", "lowpass", 900, 0.6, 0.72)), e === "rain" && (n("rain", "rain", "highpass", 700, 0.5, 1), n("spray", "rain", "bandpass", 3200, 0.55, 1.5), n("rush", "rain", "lowpass", 1500, 0.5, 0.62));
}
function smp(e, t, n, s, o) {
  if (!AU || !SND[e]) return false;
  const a = AU.ac, i = a.createBufferSource();
  i.buffer = SND[e], i.playbackRate.value = n || 1;
  const r = a.currentTime + (s || 0), c = a.createGain();
  return c.gain.setValueAtTime(0, r), c.gain.linearRampToValueAtTime(t, r + 6e-3), i.connect(c), c.connect(o || AU.sfx), i.start(r), true;
}
const rnd = (e, t) => e + Math.random() * (t - e);
function tone(e, t, n, s, o, a, i) {
  if (!AU) return;
  const r = AU.ac, c = r.currentTime + (a || 0), l = r.createOscillator(), f = r.createGain();
  l.type = o || "sine", l.frequency.setValueAtTime(e, c), t !== e && l.frequency.exponentialRampToValueAtTime(t, c + n), f.gain.setValueAtTime(0, c), f.gain.linearRampToValueAtTime(s, c + 8e-3), f.gain.exponentialRampToValueAtTime(8e-4, c + n), l.connect(f), f.connect(i || AU.sfx), l.start(c), l.stop(c + n + 0.03);
}
function noise(e, t, n, s, o, a, i, r) {
  if (!AU) return;
  const c = AU.ac, l = c.currentTime + (a || 0), f = c.createBufferSource();
  f.buffer = AU.white;
  const u = c.createBiquadFilter();
  u.type = i || "bandpass", u.Q.value = o || 0.7, u.frequency.setValueAtTime(e, l), u.frequency.exponentialRampToValueAtTime(t, l + n);
  const p = c.createGain();
  p.gain.setValueAtTime(0, l), p.gain.linearRampToValueAtTime(s, l + 0.015), p.gain.exponentialRampToValueAtTime(8e-4, l + n), f.connect(u), u.connect(p), p.connect(r || AU.sfx), f.start(l, Math.random()), f.stop(l + n + 0.05);
}
function note(e, t, n, s, o, a, i, r) {
  if (!AU) return;
  const c = AU.ac, l = c.currentTime + Math.max(0, o || 0), f = c.createOscillator(), u = c.createGain();
  f.type = s || "sine", f.frequency.setValueAtTime(e, l), i && f.frequency.exponentialRampToValueAtTime(i, l + Math.min(0.25, t * 0.5)), u.gain.setValueAtTime(0, l), u.gain.linearRampToValueAtTime(n, l + 0.012), u.gain.setValueAtTime(n, l + t * 0.7), u.gain.linearRampToValueAtTime(0, l + t);
  let p = f;
  if (a) {
    const b = c.createBiquadFilter();
    b.type = "lowpass", b.frequency.value = a, b.Q.value = 1.5, f.connect(b), p = b;
  }
  p.connect(u), u.connect(r || AU.mus), f.start(l), f.stop(l + t + 0.03);
}
function pluck(e, t, n, s, o) {
  tone(e, e, o || 0.45, t, "triangle", n, s), tone(e * 2, e * 2, (o || 0.45) * 0.4, t * 0.35, "sine", n, s);
}
function sfxUI(e) {
  if (!AU) return;
  const t = { move: ["ui_move", 0.5], ok: ["ui_ok", 0.5], back: ["ui_back", 0.55], open: ["ui_open", 0.4], sw: ["ui_switch", 0.45], tick: ["ui_tick", 0.5], drop: ["ui_drop", 0.5] }[e] || ["ui_ok", 0.5];
  smp(t[0], t[1], 1, 0, AU.ui) || tone(880, 660, 0.06, 0.08, "square", 0, AU.ui);
}
function sfxBubble(e, t) {
  const n = 380 + Math.random() * 950;
  tone(n, n * (1.5 + Math.random() * 0.6), 0.05 + Math.random() * 0.06, t || 0.04, "sine", e);
}
function sfxSplash(e) {
  if (smp("splash", Math.min(1, 0.55 * e), rnd(0.85, 1.15))) {
    tone(110, 45, 0.2, 0.22 * e);
    for (let t = 0; t < 3; t++) sfxBubble(0.15 + t * 0.08, 0.05 * e);
    return;
  }
  noise(2400, 320, 0.55, 0.5 * e, 0.7), noise(5200, 1800, 0.3, 0.22 * e, 0.5, 0.02, "highpass"), tone(120, 45, 0.2, 0.35 * e);
  for (let t = 0; t < 5; t++) sfxBubble(0.06 + t * 0.07 + Math.random() * 0.05, 0.07 * e);
}
function sfxCrash() {
  noise(900, 120, 0.5, 0.6, 0.6), tone(90, 35, 0.4, 0.6), sfxSplash(1.3);
}
function sfxWhoosh() {
  smp("woosh" + (1 + Math.floor(Math.random() * 3)), 0.55, rnd(0.85, 1.15)) || noise(500, 2600, 0.28, 0.22, 2.5);
}
function sfxDing() {
  smp("coin", 0.45, rnd(0.95, 1.12)) || (tone(1320, 1320, 0.35, 0.12, "triangle"), tone(1980, 1980, 0.3, 0.07, "sine", 0.05));
}
function sfxBlip() {
  smp("ui_tick", 0.6, 1, 0, AU && AU.ui) || tone(1320, 1320, 0.12, 0.06, "triangle");
}
function sfxClick() {
  sfxUI("ok");
}
function sfxBeep(e) {
  tone(e, e, 0.16, 0.16, "square");
}
function sfxHorn() {
  if (!smp("whistle", 0.6, 1)) for (const e of [220, 277, 330]) tone(e, e, 1.1, 0.16, "sawtooth");
}
function sfxFanfare() {
  [523, 659, 784, 1047].forEach((e, t) => tone(e, e, 0.28, 0.11, "triangle", t * 0.09)), tone(1568, 1568, 0.5, 0.07, "sine", 0.36);
}
function sfxVictory() {
  [523, 523, 523, 659, 784, 1047, 988, 1047].forEach((e, t) => tone(e, e, 0.3, 0.12, "square", t * 0.13)), smp("fireworks", 0.5, 1, 0.6), smp("fireworks", 0.35, 1.2, 1.9);
}
function sfxShipHorn() {
  for (const e of [58, 87]) tone(e, e, 2.2, 0.3, "sawtooth");
}
function sfxThunder() {
  if (AU) {
    if (smp(Math.random() < 0.5 ? "thunder1" : "thunder2", 0.85, rnd(0.8, 1.05), 0.2)) {
      noise(160, 40, 2.4, 0.5, 0.3, 0.2, "lowpass");
      return;
    }
    noise(180, 40, 2.6, 0.9, 0.3, 0.25, "lowpass"), noise(2600, 300, 0.3, 0.4, 0.6, 0.2);
  }
}
function sfxGull(e) {
  const t = Math.random(), n = t < 0.4 ? "gull1" : t < 0.75 ? "gulls" : "gull2";
  if (smp(n, (e || 1) * rnd(0.18, 0.4), rnd(0.9, 1.15))) return;
  const s = 2 + Math.floor(Math.random() * 3);
  for (let o = 0; o < s; o++) tone(2100 + Math.random() * 300, 1300, 0.22, 0.035, "sawtooth", o * 0.27);
}
function kick(e, t, n) {
  tone(150, 42, 0.24, n, "sine", e, t);
}
function snare(e, t, n) {
  noise(1900, 900, 0.17, n, 0.8, e, "bandpass", t), tone(210, 160, 0.07, n * 0.4, "triangle", e, t);
}
function hat(e, t, n, s) {
  noise(9e3, 7800, s || 0.035, n, 0.6, e, "highpass", t);
}
function stepSynth(e, t, n, s) {
  const o = Math.floor(t / 16) % 4, a = t % 16, i = [55, 43.65, 65.41, 49][o], r = o > 0, c = [1, r ? 1.26 : 1.189, 1.498, 2];
  a % 2 === 0 && tone(i * 2, i * 2, 0.2, 0.16, "sawtooth", n, s);
  const l = i * 4 * c[(a * 3 + o) % 4] * (a % 8 >= 4 ? 2 : 1);
  if (tone(l, l, 0.13, 0.035, "square", n, s), a % 4 === 0 && kick(n, s, 0.5), a % 8 === 4 && snare(n, s, 0.2), a % 2 === 1 && hat(n, s, 0.05), a === 0) for (const f of [1, c[1], 1.498]) note(i * 4 * f, 2.3, 0.03, "sawtooth", n, 1600, 0, s);
}
function stepDnb(e, t, n, s) {
  const o = t % 16, a = Math.floor(t / 16) % 8, i = [41.2, 41.2, 49, 36.71, 41.2, 41.2, 55, 49][a];
  if ((o === 0 || o === 10 || o === 7 && a % 2) && kick(n, s, 0.6), (o === 4 || o === 12) && snare(n, s, 0.34), (o === 14 && a % 4 === 3 || o === 9 && a % 2 === 0) && snare(n, s, 0.09), hat(n, s, o % 2 ? 0.028 : 0.05), (o === 6 || o === 14) && hat(n, s, 0.03, 0.12), o === 0 || o === 8) {
    const r = i * (o === 8 && a % 2 ? 1.335 : 1);
    note(r * 2 * 0.995, 0.66, 0.07, "sawtooth", n, 420 + a * 40, 0, s), note(r * 2 * 1.006, 0.66, 0.07, "sawtooth", n, 420, 0, s), note(r, 0.66, 0.22, "sine", n, 0, 0, s);
  }
  if (o === 0 && a % 2 === 0) for (const r of [4, 4 * 1.189, 4 * 1.498]) note(i * r * 2, 2.6, 0.02, "triangle", n, 2200, 0, s);
  if (a >= 4 && (o === 3 || o === 6 || o === 11)) {
    const r = i * 8 * [1, 1.189, 1.498][o % 3];
    tone(r, r, 0.12, 0.03, "square", n, s);
  }
}
function stepChill(e, t, n, s) {
  const o = t % 16, a = Math.floor(t / 16) % 4, i = [87.31, 82.41, 73.42, 65.41][a], r = a === 0 || a === 3 ? [1, 1.26, 1.498, 1.888] : [1, 1.189, 1.498, 1.782];
  if ((o === 0 || o === 7 || o === 10 && a % 2) && tone(110, 45, 0.25, 0.34, "sine", n, s), (o === 4 || o === 12) && (noise(2600, 1500, 0.12, 0.07, 0.9, n, "bandpass", s), tone(330, 300, 0.05, 0.03, "triangle", n, s)), o % 2 === 0 && hat(n, s, 0.022), (o === 0 || o === 10 && a % 2 === 0) && r.forEach((c, l) => {
    note(i * 4 * c, o === 0 ? 1.9 : 0.8, 0.026, "triangle", n + l * 0.014, 1900, 0, s), note(i * 2 * c, o === 0 ? 1.9 : 0.8, 0.012, "sine", n + l * 0.014, 0, 0, s);
  }), (o === 0 || o === 6 || o === 8 && a % 2) && note(i * (o === 6 ? 1.498 : 1), 0.5, 0.17, "sine", n, 0, 0, s), (o === 2 || o === 9 || o === 13) && Math.random() < 0.45) {
    const c = [1, 1.125, 1.26, 1.498, 1.68, 2];
    note(i * 8 * c[Math.floor(Math.random() * 6)], 0.4, 0.024, "sine", n, 0, 0, s);
  }
  Math.random() < 0.3 && noise(5200, 4400, 0.012, 0.02, 1, n + Math.random() * 0.1, "bandpass", s);
}
function stepHawai(e, t, n, s) {
  const o = t % 16, a = Math.floor(t / 16) % 4, i = [130.81, 110, 87.31, 98][a], r = a === 1 || a === 3 ? [1, 1.26, 1.498, 1.782] : [1, 1.26, 1.498, 2];
  if ([0, 3, 6, 8, 10, 13].includes(o) && (o === 3 || o === 13 || o === 10 ? r.slice().reverse() : r).forEach((f, u) => pluck(i * 2 * f, o === 0 || o === 8 ? 0.045 : 0.03, n + u * 0.011, s, 0.38)), (o === 0 || o === 8) && note(i / 2 * (o === 8 ? 1.498 : 1), 0.55, 0.2, "sine", n, 0, 0, s), hat(n, s, o % 2 ? 0.03 : 0.015, 0.05), (o === 4 || o === 12) && noise(3e3, 2e3, 0.08, 0.04, 1, n, "bandpass", s), o === 0 && Math.random() < 0.8 || o === 8 && Math.random() < 0.5 || o === 12 && Math.random() < 0.3) {
    const c = [1, 1.125, 1.26, 1.498, 1.68, 2, 2.25], l = i * 4 * c[Math.floor(Math.random() * 7)];
    note(l * 0.89, o === 12 ? 0.45 : 0.9, 0.045, "sine", n, 0, l, s), note(l * 0.89 * 2, o === 12 ? 0.45 : 0.9, 0.012, "triangle", n, 0, l * 2, s);
  }
}
const STY = { synth: { bpm: 104, fn: stepSynth, sw: 0, n: "SYNTHWAVE · Wind Rider" }, dnb: { bpm: 172, fn: stepDnb, sw: 0, n: "DRUM & BASS · Night Rush" }, chill: { bpm: 78, fn: stepChill, sw: 0.2, n: "CHILL · Sunset Lofi" }, hawai: { bpm: 94, fn: stepHawai, sw: 0.12, n: "HAWAÏ · Coconut Breeze" } }, LG = { synth: 1.38, dnb: 0.62, chill: 1.29, hawai: 1.22, miao_louche: 0.68, miao_psytrance: 0.37, miao_oried: 0.36, miao_icecream: 0.48, miao_jaimebien: 0.5, miao_disciple: 0.39, miao_getbetter: 0.76, miao_asia: 0.88, miao_tag33: 0.65, miao_pretre: 0.5, miao_huitre: 0.95, miao_tatiana: 0.74, miao_onion: 0.73, miao_samewave: 0.81, miao_trai: 0.68, miao_epopee: 1.08, miao_expedition: 1.2, miao_wowwow: 1.19 }, TRK = { miao_louche: "Miao — Louche", miao_psytrance: "Miao — Rigolo Psytrance", miao_oried: "Miao — Oried", miao_icecream: "Miao — Ice Cream Chan", miao_jaimebien: "Miao — J'aime Bien", miao_disciple: "Miao — Disciple", miao_getbetter: "Miao — Get Better", miao_asia: "Miao — Asia Stuff", miao_tag33: "Miao — Tag 33", miao_pretre: "Miao — Prêtre qui pleure", miao_huitre: "Miao — Huître", miao_tatiana: "Miao — Tatiana", miao_onion: "Miao — Onion", miao_samewave: "Miao — Same Wave", miao_trai: "Miao — Trai", miao_epopee: "Miao — Épopée (Maximus × The Artist × Miao)", miao_expedition: "Miao — 26ème Expédition", miao_wowwow: "Miao — Wow Wow" }, MPOOL = { menu: ["t:miao_epopee"], cruise: ["t:miao_louche", "t:miao_getbetter", "t:miao_asia", "t:miao_tag33", "t:miao_tatiana", "t:miao_onion", "t:miao_samewave", "t:miao_trai", "t:miao_expedition", "t:miao_wowwow"], action: ["t:miao_psytrance", "t:miao_oried", "t:miao_icecream", "t:miao_jaimebien", "t:miao_disciple", "t:miao_pretre"], boss: ["t:miao_oried", "t:miao_psytrance", "t:miao_disciple", "t:miao_pretre"] };
function musCtx() {
  return S.mode !== "play" && S.mode !== "pause" ? "menu" : S.game === "style" && stormy() ? "boss" : ["race", "chrono", "parc", "surv"].includes(S.game) ? "action" : "cruise";
}
function trkURL(e) {
  if (MUS.urls[e]) return MUS.urls[e];
  const t = b64ab(e);
  return t ? MUS.urls[e] = URL.createObjectURL(new Blob([t], { type: "audio/ogg" })) : MUS.urls[e] = "music/" + e + ".ogg";
}
function musEl() {
  return MUS.el || (MUS.el = new Audio(), MUS.el.onended = () => {
    if (CFG.mus === 2) {
      musicNext();
      return;
    }
    MUS.src === "t:miao_tag33" && (MUS.opening = false), MUS.ri++, MUS.played = MUS.src, MUS.src = null;
  }), MUS.el;
}
function musSet(e) {
  if (e === MUS.src) return;
  MUS.src = e, MUS.since = 0;
  const t = MUS.el;
  if ((!e || e[0] !== "t" && e[0] !== "m") && t && t.pause(), e && e[0] === "g") AU && (AU.step = 0, AU.next = 0);
  else if (e && e[0] === "t") {
    const n = trkURL(e.slice(2));
    if (!n) {
      MUS.src = "g:synth";
      return;
    }
    const s = musEl();
    s.onerror = () => {
      MUS.bad = MUS.bad || {}, MUS.bad[e.slice(2)] = 1, MUS.src = null;
    }, s.src = n, s.loop = false, MUS.fade = 0, s.volume = 0, s.play().catch(() => {
    });
  } else e === "m:" && musicNext(true);
  if (e && S.mode === "play") {
    const n = e[0] === "g" ? STY[e.slice(2)].n : e[0] === "t" ? TRK[e.slice(2)] : "";
    n && pop("♪ " + n);
  }
}
function musicApply() {
  musSet(musWant()), MUS.el && MUS.src && MUS.src[0] !== "g" && MUS.el.paused && CFG.mvol > 0 && MUS.el.play().catch(() => {
  });
}
function musicPick(e) {
  for (const t of MUS.list) URL.revokeObjectURL(t.u);
  MUS.list = [...e].map((t) => ({ u: URL.createObjectURL(t), n: t.name })), MUS.list.length && (MUS.i = -1, CFG.mus = 2, saveCfg(), MUS.src = null, musSet("m:"));
}
function musicNext(e) {
  if (CFG.mus === 2 || e === true) {
    if (!MUS.list.length) return;
    const t = musEl();
    MUS.i = (MUS.i + 1) % MUS.list.length, t.loop = false, t.src = MUS.list[MUS.i].u, MUS.fade = 0, t.volume = 0, t.play().catch(() => {
    }), MUS.src = "m:", S.mode === "play" && pop("♪ " + MUS.list[MUS.i].n.replace(/\.[^.]+$/, ""));
    return;
  }
  MUS.src = null, musSet(musWant(true));
}
function updateAudio(e) {
  if (!AU) return;
  const t = AU, n = t.ac.currentTime, s = V.len(S.va), o = Math.hypot(S.vel[0], S.vel[2]), a = S.mode === "play", i = typeof CINE < "u" && CINE.on, r = a ? 1 : i ? 0.6 : 0.25, c = S.air ? 0 : 1, l = (y, v, m) => y.gain.setTargetAtTime(v, n, m || 0.15), f = t.lp;
  l(t.sfx, CFG.vol / 10 * 0.8, 0.05), l(t.ui, CFG.vol / 10 * 0.8, 0.05), MUS.since += e;
  const u = musWant();
  u !== MUS.src && (MUS.pendT += e) > 0.4 ? (MUS.pendT = 0, musSet(u)) : u === MUS.src && (MUS.pendT = 0), CFG.mus === 1 && MUS.src && MUS.src[0] === "g" && MUS.since > 150 && musSet(musWant(true));
  const p = MUS.src && MUS.src[0] === "g" && CFG.mvol > 0;
  if (l(t.mus, p ? CFG.mvol / 10 * 0.85 * (LG[MUS.src.slice(2)] || 1) : 0, 0.3), p) {
    const y = STY[MUS.src.slice(2)], v = 60 / y.bpm / 4;
    for (t.next < n && (t.next = n + 0.05); t.next < n + 0.25; ) {
      const m = t.step++;
      y.fn(t, m, t.next + (m % 2 ? y.sw * v : 0) - n, t.mus), t.next += v;
    }
  }
  MUS.el && MUS.src && MUS.src[0] !== "g" && (MUS.fade = Math.min(1, (MUS.fade == null ? 1 : MUS.fade) + e / 1.2), MUS.el.volume = clamp(CFG.mvol / 10 * (MUS.src === "m:" ? 0.85 : 0.85 * (LG[MUS.src.slice(2)] || 1)) * MUS.fade, 0, 1)), l(t.wind.g, Math.min(0.42, s * s * 3e-3) * r), t.wind.fl.frequency.setTargetAtTime(260 + s * 50, n, 0.2), l(t.whis.g, clamp((s - 9) / 12, 0, 1) * 0.07 * r), l(t.flut.g, (S.flut || 0) * Math.min(0.3, s * 0.02) * r * (S.rig.st === "down" ? 0 : 1), 0.08);
  const b = clamp((o - 4) / 6, 0, 1), h = !!f.spray;
  l(t.wat.g, Math.min(0.2, o * 0.016) * r * c * (h ? 0.35 : 1), 0.07), t.wat.fl.frequency.setTargetAtTime(520 + o * 85, n, 0.15), l(t.body.g, (0.05 + Math.min(0.16, o * 0.012)) * r * c, 0.1), l(t.hiss.g, S.p * Math.min(0.09, o * 7e-3) * r * c * (h ? 0.3 : 1), 0.1), f.spray && (l(f.spray.g, (b * 0.34 + Math.min(0.08, o * 8e-3)) * r * c * (S.mode === "menu" && !i ? 0 : 1), 0.08), f.spray.s.playbackRate.setTargetAtTime(1.2 + Math.min(1, o * 0.04), n, 0.2), f.spray.fl.frequency.setTargetAtTime(2200 + o * 120, n, 0.2), l(f.rush.g, Math.min(0.22, o * 0.02) * r * c * (S.mode === "menu" && !i ? 0 : 1), 0.1)), f.wash && l(f.wash.g, clamp(1 - o / 7, 0, 1) * (o > 0.5 ? 0.25 : 0.12) * r * c, 0.2);
  const T = LVL.beach ? beachDist(S.pos[0], S.pos[2]) : 1e4, d = clamp(1 - T / 180, 0, 1) * (LVL.beach && LVL.beach.gain > 1 ? 1.4 : 1);
  f.shore ? (l(f.shore.g, S.mode === "menu" && !i ? 0.32 : (0.06 + d * 0.4) * r, 0.4), l(t.surf.g, d * 0.05 * r, 0.3)) : l(t.surf.g, d * (0.1 + 0.12 * (0.5 + 0.5 * Math.sin(S.time * 0.7))) * r, 0.3);
  const g = stormy() ? 1 : 0;
  if (f.rain ? (l(f.rain.g, g * 0.32 * (a ? 1 : 0.6), 0.6), l(t.rain.g, g * 0.015 * r, 0.5)) : l(t.rain.g, g * 0.06 * r, 0.5), a && c) {
    for (t.bub += Math.min(4, 1 + o * 0.5) * e; t.bub > 1; ) t.bub -= 1, sfxBubble(Math.random() * 0.05, 0.018 + Math.min(0.03, o * 3e-3));
    const y = S.prevRate;
    t.pr > 0.25 && y < t.pr - 1e-3 && o > 3 && t.slap <= 0 && (t.slap = 0.25, tone(95, 48, 0.12, Math.min(0.3, o * 0.02)), noise(1800, 500, 0.18, Math.min(0.2, o * 0.014), 0.8)), t.pr = y;
  }
  t.slap = (t.slap || 0) - e, !stormy() && LVL.id !== "leman" && (t.gull -= e, t.gull <= 0 && (t.gull = a ? 6 + Math.random() * 12 : 4 + Math.random() * 7, sfxGull(a ? 1 : 0.8)));
}
const MODES = [["free", "FREERIDE", "Balade libre, vent vivant avec risées."], ["chrono", "CHRONO", "Parcours de bouées, vent fixe, cours contre ton fantôme."], ["race", "RÉGATE", "Départ d'1 min entre deux bouées, 5 concurrents de niveaux variés."], ["style", "FREESTYLE", "Entre dans la zone pour démarrer, puis 1 min 30 : sauts, loops, air jibe, surf, voile à contre."], ["surv", "SURVIE", "Orage, rochers et cargos : atteins la plage par tous les moyens."], ["parc", "PARCOURS", "Le Goulet des Corsaires : canal étroit, digues, tremplins. Arrive au bout."], ["tuto", "TUTORIEL", "Apprends les commandes pas à pas (Miami)."]], FORCE_LV = { tuto: 0, surv: LVI("gauntlet"), parc: LVI("goulet") };
function resetRun() {
  const e = stage(), t = !!e && S.game === "style";
  S.fest = t, S.big = t && !e.flat || S.game === "style" && !e && !LEVELS[S.lv].lake, S.huge = !!(e && e.huge), S.stormFx = !!(e && e.storm), S.crashes = 0, S.respHold = 0, typeof SQ < "u" && Object.assign(SQ, { t: 18, a: 0, m: 1, ta: 0, tm: 1, warn: 0 }), S.freeze = false, TEACH.on && (TEACH.on = false), loadLevel(S.lv);
  const n = LVL, s = n.start, o = s.pos, a = S.game === "race" ? 26 : 14;
  if (S.pos = findFree(o[0] - n.lineD[0] * a, o[2] - n.lineD[1] * a, 9), S.vel = [0, 0, 0], S.omega = 0, S.air = false, S.airT = 0, S.p = 0, S.u = 0, S.yaw = S.game === "race" ? Math.atan2(n.lineT[0] * 0.55 + n.lineD[0] * 0.83, n.lineT[1] * 0.55 + n.lineD[1] * 0.83) : s.yaw, S.game === "race") {
    const l = n.line, f = [(l[0][0] + l[1][0]) / 2, (l[0][1] + l[1][1]) / 2], u = windBase(S.wt || 0), p = Math.atan2(-u[0], -u[2]);
    let b = null, h = -9;
    for (const g of [1.31, -1.31, 1.6, -1.6, 1.9, -1.9]) {
      const y = p + g, v = [Math.sin(y), Math.cos(y)], m = v[0] * n.lineD[0] + v[1] * n.lineD[1] - (Math.abs(g) > 1.5 ? 0.15 : 0);
      m > h && (h = m, b = v);
    }
    const T = b, d = (raceCnt() - 2.5) * 5.4 / Math.max(0.35, T[0] * n.lineD[0] + T[1] * n.lineD[1]) * Math.max(0.35, T[0] * n.lineD[0] + T[1] * n.lineD[1]);
    S.pos = findFree(f[0] - T[0] * d, f[1] - T[1] * d, 9), S.yaw = Math.atan2(T[0], T[1]);
  }
  S.game === "surv" && (S.pos = s.pos.slice()), n.chan && (S.pos = [n.chan.cl[0][0], 0, n.chan.cl[0][1]], S.yaw = Math.atan2(n.chan.tan[0][0], n.chan.tan[0][1])), S.wt = 0, S.trim = 0, S.steerUsed = 0, S.preload = 0, S.prevRate = 0, S.jumpCD = 0, S.loop = { type: 0, ang: 0, done: 0 }, S.aj = null, S.loopReq = 0, S.walk = 0, S.hike = 0, S.crouch = 0, S.bwHold = false, S.md = 0, S.Nsm = null, S.camYaw = null, S.handPos = {}, S.cur = null, S.shel = 1, S.ovr = 0, S.fvMax = 0, S.pops = [], S.flash = 0, S.shake = 0, S.zoneWarn = false, S.lightT = 4, worldTick(0), S.wind = WB.slice(), S.va = WB.slice();
  const i = n.wf[0] * -Math.cos(S.yaw) + n.wf[1] * Math.sin(S.yaw);
  S.side = S.wsRaw = i >= 0 ? 1 : -1, S.sS = S.side;
  const r = S.game === "chrono" || S.game === "surv" || S.game === "parc";
  Object.assign(S.rig, { st: r ? "up" : "down", t: 0, th: S.game === "parc" ? 0.9 : 0.6, phi: 0, psi: r ? 0.05 : -1.52, psiV: 0, grace: r ? 999 : 0, lone: 0, walk: 0 }), S.cp = 0, S.raceT = 0, S.count = r ? 3.2 : S.game === "race" ? raceCnt() : S.game === "style" ? 60 : 0, S.bonusT = 0, S.msgT = 0, S.streaks = [], S.spray = [], S.flow = [], S.wake = [], Object.assign(RACE, { order: [], rank: 1, started: false, ocs: false, go: false, sPrev: -1, gap: 0 }), gustInit(), aiInit(), styleReset(), tutReset(), ghostReset(), parcReset(), rivalReset(), CH.bwT = CH.upT = 0, CONF.length = 0, S.best = SAVE.best["ch_" + n.id + "_" + S.wl] || null;
  for (const l of ["L", "R"]) Object.assign(H[l], mkHand());
  PT.clear(), kinematics();
  const c = [Math.sin(S.yaw), 0, Math.cos(S.yaw)];
  S.cam.eye = V.add(S.pos, [-c[0] * 8, 3, -c[2] * 8]), S.cam.tgt = S.pos.slice(), S.game === "race" && (pop("⚠ NE PASSE PAS LA LIGNE AVANT 0:00", true), setTimeout(() => {
    S.mode === "play" && S.game === "race" && S.count > 0 && !(S.camp && S.camp.i < 3) && pop("STYLE = BONUS : sauts, loops, à contre font gagner du temps");
  }, 2600)), S.game === "chrono" && setTimeout(() => {
    S.mode === "play" && S.game === "chrono" && !(S.camp && S.camp.i < 3) && pop("STYLE = BONUS : sauts, loops, à contre font gagner du temps");
  }, 3600), S.game === "parc" && pop(PARC.lives + " VIES · CHECKPOINT TOUTES LES 2 PORTES · ARRIVE AU BOUT", true);
}
function inputs(e) {
  sensorsUpdate(e), scanThumbs(e), keyboardHands(e);
  let t = SENS.ok ? SENS.steer : 0, n = SENS.ok ? SENS.pitch : 0;
  KEY.ArrowLeft && (t = -1), KEY.ArrowRight && (t = 1), KEY.ArrowUp && (n = 1), KEY.ArrowDown && (n = -1), MAN.steer != null && (t = MAN.steer), MAN.pitch != null && (n = MAN.pitch), S.steerUsed = damp(S.steerUsed, t, 8, e), S.trim = damp(S.trim, n, 4, e);
}
function update(e) {
  if (S.mode === "play" && S.freeze) {
    inputs(e), updateRig(e), teachTick(e), S.game === "tuto" && tutUpdate(0), kinematics(), updateCam(e), updateAudio(e);
    for (const t of S.pops) t.a += e;
    S.pops = S.pops.filter((t) => t.a < 2.2);
    return;
  }
  if (S.time += e, S.mode === "play") {
    const t = (S.game === "chrono" || S.game === "surv" || S.game === "parc") && S.count > 0;
    if (t || (S.wt += e), worldTick(e), inputs(e), S.game === "race" && raceStartTick(e), S.count > 0) {
      const a = S.count;
      S.count -= e, t && Math.ceil(a) !== Math.ceil(S.count) && S.count > 0 && sfxBeep(660), S.game === "style" && Math.ceil(a) !== Math.ceil(S.count) && S.count > 0 && S.count <= 5 && sfxBeep(880), S.count <= 0 && (S.count = 0, gameUI(), t && (S.rig.grace = 1, sfxHorn()), S.game === "style" && (pop("C'EST PARTI !", true), sfxHorn()));
    }
    const n = gustAt(S.pos[0], S.pos[2]);
    if (n > 0.12 && !S.inGust && vib(25), S.inGust = n > 0.12, S.shel = damp(S.shel, shelter(S.pos[0], S.pos[2]), 3, e), S.wind = windAt(S.pos[0], S.pos[2], S.shel), S.cur = currentAt(S.pos[0], S.pos[2]), updateRig(e), t) S.pos[1] = waveH(S.pos[0], S.pos[2], S.time), S.va = S.wind.slice();
    else {
      const a = Math.max(1, Math.ceil(e / 0.008333333333333333)), i = e / a;
      for (let r = 0; r < a && S.mode === "play"; r++) physStep(i);
    }
    const s = Math.hypot(S.pos[0], S.pos[2]);
    if (S.zoneWarn = s > LVL.zone - 25, s > LVL.zone + 55) {
      const a = (LVL.zone - 80) / s;
      S.yaw = Math.atan2(-S.pos[0], -S.pos[2]), respawn(S.pos[0] * a, S.pos[2] * a, "HORS ZONE — RETOUR AU SPOT");
    }
    const o = S.game === "chrono" || S.game === "race";
    if (S.game === "race") for (const a of AI) aiUpdate(a, e);
    if ((S.game === "surv" || S.game === "parc") && S.count <= 0 && S.mode === "play" && (S.raceT += e, parcTick(e)), o && S.count <= 0 && S.mode === "play") {
      if (S.cp < LVL.course.length) {
        S.raceT += e, ghostTick(e);
        const a = LVL.course[S.cp];
        (S.game === "chrono" || RACE.started) && Math.hypot(a[0] - S.pos[0], a[1] - S.pos[2]) < 16 && (S.cp++, sfxDing(), vib(40), S.cp >= LVL.course.length ? finishGame() : pop(S.cp === LVL.course.length - 1 ? "CAP SUR L'ARRIVÉE !" : "BOUÉE " + S.cp + " ✓  " + fmt(S.raceT), true));
      }
      RACE.rank = raceRank();
    }
    S.mode === "play" && (rivalTick(e), styleUpdate(e), tutUpdate(e), chalTick(e), teachCheck()), S.msgT > 0 && (S.msgT -= e);
  } else S.mode === "menu" && (worldTick(e), S.wind = WB.slice(), S.va = WB.slice(), S.cur = null);
  CINE.on && cineTick(e), kinematics(), updateFX(e), updateCam(e), updateAudio(e);
}
function finishGame() {
  TEACH.on && teachEnd(false), S.mode = "finish", PT.clear();
  const e = LVL, t = stage();
  let n = "ARRIVÉE !", s = "", o = "", a = [], i = true, r = false, c = "";
  if (S.game === "chrono") {
    const u = S.raceT;
    let p = false;
    if (S.bonusT > 0.05 && a.push(["BONUS STYLE", "−" + S.bonusT.toFixed(1) + " s"]), !S.best || u < S.best ? (a.push(["ANCIEN RECORD", S.best ? fmt(S.best) : "—"]), S.best = u, SAVE.best["ch_" + e.id + "_" + S.wl] = u, p = true, ghostSave()) : a.push(["RECORD", fmt(S.best)], ["ÉCART", "+" + (u - S.best).toFixed(2) + " s"]), s = fmt(u), o = p ? "NOUVEAU RECORD — FANTÔME ENREGISTRÉ" : "", r = p, chalEvent("CHRONO"), t && (i = u <= t.goal, a.unshift(["TEMPS À BATTRE", fmt(t.goal), 1]), c = "IL FAUT FINIR EN MOINS DE " + fmt(t.goal), t.pts)) {
      const b = Math.round(S.cbPts || 0);
      a.unshift(["FIGURES EN ROUTE", b + " / " + t.pts, 1]), b < t.pts && (c = i ? "IL MANQUE DES POINTS DE FIGURES (" + b + " / " + t.pts + ")" : c + " ET MARQUER " + t.pts + " PTS DE FIGURES", i = false);
    }
  } else if (S.game === "race") {
    const u = 1 + RACE.order.filter((p) => p.time < S.raceT).length;
    S.rRank = u;
    {
      const p = "rc_" + e.id + "_" + S.wl;
      (!SAVE.best[p] || S.raceT < SAVE.best[p]) && (SAVE.best[p] = S.raceT, ghostSave());
    }
    n = u === 1 ? "VICTOIRE !" : u <= 3 ? "PODIUM !" : "ARRIVÉE", s = u + (u === 1 ? "er" : "e") + " / " + (AI.length + 1), [...RACE.order.map((p) => [p.name, p.time, 0]), ["TOI", S.raceT, 1]].sort((p, b) => p[1] - b[1]).forEach((p, b) => a.push([b + 1 + ".  " + p[0], fmt(p[1]), p[2]])), S.bonusT > 0.05 && a.push(["BONUS STYLE", "−" + S.bonusT.toFixed(1) + " s"]), AI.filter((p) => p.st !== "fin").sort((p, b) => b.prog - p.prog).forEach((p, b) => a.push([u + 1 + b + ".  " + p.name, "en course"])), o = "DÉPART +" + RACE.gap.toFixed(1) + " s APRÈS LE TOP", r = u <= 3, u === 1 && chalEvent("WIN"), t && (i = u <= t.need, c = "IL FAUT FINIR DANS LES " + t.need + " PREMIERS");
  } else if (S.game === "style") {
    const u = Math.round(ST.score);
    n = "TEMPS ÉCOULÉ", s = u + " PTS";
    const p = u > ST.best;
    if (p && (SAVE.best["s90_" + e.id] = u), o = p ? "NOUVEAU RECORD !" : "RECORD : " + Math.round(ST.best) + " PTS", Object.entries(ST.log).sort((b, h) => h[1][1] - b[1][1]).slice(0, 6).forEach(([b, h]) => a.push([b + (h[0] ? "  ×" + h[0] : ""), Math.round(h[1]) + " pts"])), r = p, t && t.rival) {
      const b = Math.round(RIV.score);
      i = u > b, n = i ? RIV.name + " EST BATTU !" : RIV.name + " GAGNE…", a.unshift([RIV.name, b + " pts", 1]), c = "IL FAUT BATTRE LE SCORE DE " + RIV.name;
    } else t && (i = u >= t.goal, a.unshift(["OBJECTIF", t.goal + " pts", 1]), c = "IL FAUT " + t.goal + " POINTS");
  } else if (S.game === "parc" && PARC.over) n = "GAME OVER", s = "PLUS DE VIES", i = false, c = "ARRIVE AU BOUT AVEC AU MOINS UNE VIE", a.push(["PORTE ATTEINTE", String(PARC.gate - 1)], ["TEMPS", fmt(S.raceT)]);
  else if (S.game === "surv" || S.game === "parc") {
    const u = S.raceT, p = S.crashes || 0, b = (S.game === "surv" ? "sv_" : "pc_") + S.wl, h = SAVE.best[b];
    n = S.game === "surv" ? "TERRE EN VUE !" : "LE GOULET EST VAINCU !", s = fmt(u), r = true, S.game === "parc" && a.push(["VIES RESTANTES", "♥".repeat(PARC.lives)]), !h || u < h ? (SAVE.best[b] = u, o = "NOUVEAU RECORD !") : o = "RECORD : " + fmt(h), a.push(["CRASHS", String(p)], ["VENT", WINDS[S.wl].n]), S.game === "surv" && (chalEvent("SURVIE"), p || chalEvent("SURVIE0"), u < 150 && chalEvent("SURVIE150"));
  } else n = "TUTORIEL TERMINÉ", s = "BRAVO !", r = true;
  saveGame();
  let l = null, f = false;
  if (S.camp) {
    const u = S.camp;
    l = campResult(i), n = i ? t.boss ? t.rname ? t.rname + " EST BATTUE !" : "CHAMPION DU MONDE !" : "ÉTAPE RÉUSSIE !" : "ÉTAPE MANQUÉE", r = i, f = i && u.i + 1 < CAREER.length, i ? f ? o = "ÉTAPE SUIVANTE DÉBLOQUÉE : " + CAREER[u.i + 1].n : o = "CARRIÈRE TERMINÉE — TU ES UNE LÉGENDE DU WINDSURF !" : o = c;
  }
  S.res = { ok: r, rank: S.game === "race" && i !== void 0 ? S.rRank : 0 }, S.bestTrick && S.bestTrick.p > 0 && a.push(["MEILLEURE FIGURE", S.bestTrick.n + " · " + S.bestTrick.p]), $("#fT").textContent = n, $("#ftime").textContent = s, $("#fbest").textContent = o, $("#fTab").innerHTML = a.map((u) => '<div class="trow' + (u[2] ? " me" : "") + '"><span>' + u[0] + "</span><b>" + u[1] + "</b></div>").join(""), $("#fRw").textContent = l ? "🔓 NOUVEAU À LA BOUTIQUE : " + l : "", $("#bNext").style.display = f ? "" : "none", show("#finish", 1), gameUI(), r ? (confetti(120), sfxVictory(), vib([60, 60, 60, 60, 200])) : sfxDing(), S.camp && i && t && t.rival && !t.rname && setTimeout(() => cineEnding(() => show("#finish", 1)), 1800);
}
let gridN = 0, perfT = 0, perfN = 0, autoQ = true, portT = 0;
function applyQuality() {
  const e = CFG.q;
  autoQ = e === 0;
  const t = [[1.2, 0.8, 36], [0.8, 0.5, 28], [1.3, 0.9, 40], [1.9, 1.2, 56]][e];
  DCAP = t[0], QP = t[1], gridN !== t[2] && (gridN = t[2], buildWater(gridN)), resize();
}
function perfTick(e) {
  if (perfT += e, perfN++, perfT < 1.5) return;
  const t = perfT / perfN;
  FPSV = 1 / t, perfT = 0, perfN = 0, autoQ && (t > 0.0215 ? (perfGood = 0, DCAP > 0.72 ? (perfCeil = Math.min(perfCeil, DCAP * 0.97), DCAP = Math.max(0.7, DCAP * 0.86), resize()) : QP > 0.5 && (QP = 0.5)) : t < 0.0155 ? (perfGood++, perfGood >= 4 && (perfGood = 0, QP < 0.8 && DCAP >= 0.95 ? QP = 0.8 : DCAP < Math.min(1.75, perfCeil) && (devicePixelRatio || 1) > DCAP && (DCAP = Math.min(1.75, perfCeil, DCAP * 1.06), resize()))) : perfGood = 0);
}
let perfGood = 0, perfCeil = 9, last = performance.now();
function frameErr(e) { frameErr.n = (frameErr.n || 0) + 1, frameErr.n < 6 && console.error("image " + e.message + " " + (e.stack || "").split("\n")[1]); try { gl.depthMask(true), gl.disable(gl.BLEND); } catch {} }
function frame(e) {
  const t = Math.min(0.05, (e - last) / 1e3);
  try { if (last = e, S.mode !== "pause" && S.mode !== "finish") update(t * slowFactor(t));
  else if (sensorsUpdate(t), updateCam(0), updateAudio(t), S.mode === "finish") {
    S.time += t;
    for (const n of AI) n.st === "fin" && (n.finT += t);
  }
  (S.mode === "finish" || S.mode === "pause") && MP.on && m2Idle(t), render(), drawHUD(t), perfTick(t), Hh > W && S.mode === "play" && matchMedia("(pointer:coarse)").matches ? portT += t : portT = 0, $("#rotate").style.display = portT > 1.5 ? "flex" : "none"; } catch (n) { frameErr(n); }
  requestAnimationFrame(frame);
}
function show(e, t) {
  $(e).style.display = t ? "flex" : "none";
}
const PANELS = ["#title", "#menu", "#multi", "#custom", "#shop", "#career", "#free", "#opt", "#help", "#edit", "#gear", "#chal", "#pause", "#finish", "#story"];
function go(e) {
  for (const t of PANELS) show(t, t === e);
  e === "#career" && careerUI(), e === "#free" && freeUI(), S.editCam = e === "#edit" ? 1 : e === "#gear" ? 2 : 0, sfxUI("open");
}
function gameUI() {
  const e = S.mode === "play";
  $("#pauseBtn").style.display = e ? "block" : "none", $("#calBtn").style.display = e && SENS.ok ? "block" : "none", $("#flipBtn").style.display = e && (autoOn() || TEACH.on && TEACH.type === "flip") ? "block" : "none";
  const t = e && S.count > 0 && !["chrono", "surv", "parc"].includes(S.game), n = e && S.game === "tuto" && TUT.i < TSTEPS.length, s = e && TEACH.on && S.game !== "tuto";
  $("#skipBtn").textContent = t ? "PRÊT — LANCER ▸" : s ? "PASSER ▸" : "ÉTAPE SUIVANTE ▸", $("#skipBtn").style.display = t || n || s ? "block" : "none", $("#sensInfo").textContent = SENS.ok ? "GYROSCOPE ACTIF" : "GYROSCOPE NON DISPONIBLE ICI — VIREMENT AUTO, CARVE AU POUCE AVANT";
}
function preview() {
  const e = S.game, t = S.camp;
  S.camp = null, S.mode = "menu", S.game = "free", resetRun(), S.game = e, S.camp = t, S.rig.st = "up", S.rig.psi = 0.05, S.rig.th = 0.5, S.rig.grace = 999, H.L.held = H.R.held = true, S.count = 0, AI.length = 0, S.pops = [], kinematics();
}
const el = (e, t, n) => {
  const s = document.createElement(e);
  return t && (s.className = t), n != null && (s.innerHTML = n), s;
};
let titled = false;
const ALWAYS_INTRO = false;
async function titleGo() {
  if (!titled) {
    titled = true, startAudio();
    try {
      AU && AU.ac.resume();
    } catch {
    }
    musicApply();
    try {
      !document.fullscreenElement && document.documentElement.requestFullscreen && await document.documentElement.requestFullscreen({ navigationUI: "hide" });
    } catch {
    }
    try {
      const e = screen.orientation;
      e && e.lock && await e.lock(e.type && e.type.startsWith("landscape") ? e.type : "landscape-primary");
    } catch {
    }
    startSensors(), show("#title", 0), (ALWAYS_INTRO || !SAVE.intro) && !(MP.pendJoin || MP.pendGhost) ? cineIntro(() => {
      SAVE.career > 0 && !ALWAYS_INTRO ? go("#menu") : (S.firstRun = true, S.from = "#menu", S.camp = { i: 0 }, S.lv = 0, S.wl = 1, S.game = "tuto", start());
    }) : (sfxFanfare(), go("#menu"));
  }
}
$("#title").addEventListener("pointerdown", (e) => {
  e.preventDefault(), titleGo();
}), $("#mCareer").onclick = () => go("#career"), $("#mFree").onclick = () => {
  S.dev = false, go("#free");
}, $("#mDev").onclick = () => {
  S.dev = true, go("#free");
}, $("#mOpt").onclick = () => openOpt("#menu");
function careerUI() {
  const e = $("#stageList");
  e.innerHTML = "";
  const t = unlocked();
  $("#cProg").style.width = 100 * Math.min(SAVE.career, CAREER.length) / CAREER.length + "%", $("#cTxt").textContent = "ÉTAPE " + Math.min(SAVE.career + 1, CAREER.length) + " / " + CAREER.length + (SAVE.career >= CAREER.length ? " — TERMINÉE" : "");
  let n = null;
  const tc = CFG.all ? t : SAVE.career;
  CAREER.forEach((s, o) => {
    const a = o < SAVE.career || (SAVE.stars || {})[o] > 0, i = o > t, r = el("button", "stage" + (a ? " done" : "") + (i ? " lock" : "") + (o === tc ? " cur" : "") + (s.boss ? " boss" : ""));
    r.innerHTML = '<span class="ic">' + (i ? "🔒" : GICON[s.g]) + '</span><span class="tx"><b>' + (o + 1) + ". " + s.n + "</b><small>" + LEVELS[s.lv].name + " · " + s.d + (s.rw ? "  ·  🎁 " + s.rw[2] : "") + '</small></span><span class="st">' + (a ? "✓" : o === tc ? "▶" : "") + "</span>", r.onclick = () => {
      i || (S.from = "#career", launchStage(o));
    }, e.appendChild(r), o === Math.min(tc, CAREER.length - 1) && (n = r);
  }), n && setTimeout(() => n.scrollIntoView({ block: "center" }), 30);
}
$("#cBack").onclick = () => go("#menu"), $("#bEdit").onclick = () => {
  S.edFrom = "#career", go("#edit"), riderText();
}, $("#bGear").onclick = () => {
  S.edFrom = "#career", go("#gear"), gearText();
}, $("#mCustom").onclick = () => go("#custom"), $("#cuBack").onclick = () => go("#menu"), $("#cuRider").onclick = () => {
  S.edFrom = "#custom", go("#edit"), riderText();
}, $("#cuGear").onclick = () => {
  S.edFrom = "#custom", go("#gear"), gearText();
}, $("#bChal").onclick = () => {
  $("#chalList").innerHTML = LEVELS.map((e, t) => '<div class="trow me"><span>' + e.name + "</span><b></b></div>" + CHAL.filter((n) => n.lv === t).map((n) => '<div class="trow"><span>' + (SAVE.chal[n.id] ? "★" : "☆") + "  " + n.t + "</span><b>" + (SAVE.chal[n.id] ? "RÉUSSI" : "") + "</b></div>").join("")).join(""), go("#chal");
}, $("#bChalClose").onclick = () => go("#career"), $("#bEditClose").onclick = () => go(S.edFrom || "#career"), $("#bGearClose").onclick = () => go(S.edFrom || "#career");
function freeUI() {
  modeOpen(S.game) || (S.game = "free"), S.dev || (FORCE_LV[S.game] != null ? S.lv = FORCE_LV[S.game] : (LEVELS[S.lv].only || !spotOpen(S.lv)) && (S.lv = 0)), $("#fTitle").textContent = S.dev ? "🛠 DÉVELOPPEMENT" : "MODE LIBRE";
  const e = $("#devStages");
  e.innerHTML = "", S.dev && (e.appendChild(el("span", "lbl", "ÉTAPES DE CARRIÈRE :")), CAREER.forEach((l, f) => {
    const u = el("button", "small alt" + (l.boss ? " sel" : ""), f + 1 + ". " + GICON[l.g] + " " + l.n);
    u.onclick = () => {
      S.camp = { i: f }, S.lv = l.lv, S.wl = l.wl, S.game = l.g, S.from = "#free", start();
    }, e.appendChild(u);
  }));
  const t = $("#spotList");
  t.innerHTML = "", LEVELS.forEach((l, f) => {
    if (l.only && !S.dev) return;
    const u = spotOpen(f), p = el("button", "small spot" + (f === S.lv && FORCE_LV[S.game] == null ? " sel" : "") + (u ? "" : " lock"), (u ? "" : "🔒 ") + l.name);
    p.onclick = () => {
      if (!u) {
        $("#mdDesc").textContent = "Spot débloqué en avançant dans la carrière.";
        return;
      }
      FORCE_LV[S.game] != null && !S.dev && (S.game = "free"), S.lv = f, preview(), freeUI();
    }, t.appendChild(p);
  });
  const n = $("#mdRow");
  n.innerHTML = "", MODES.forEach(([l, f]) => {
    const u = modeOpen(l), p = el("button", "small alt" + (l === S.game ? " sel" : "") + (u ? "" : " lock"), (u ? "" : "🔒 ") + f);
    p.onclick = () => {
      if (!u) {
        $("#mdDesc").textContent = "Mode débloqué en avançant dans la carrière.";
        return;
      }
      const b = S.lv;
      S.game = l, S.dev || (FORCE_LV[l] != null ? S.lv = FORCE_LV[l] : LEVELS[S.lv].only && (S.lv = 0)), S.lv !== b && preview(), freeUI();
    }, n.appendChild(p);
  });
  const s = $("#windRow");
  s.innerHTML = "", WINDS.forEach((l, f) => {
    const u = el("button", "small" + (f === S.wl ? " sel" : ""), l.n);
    u.onclick = () => {
      S.wl = f, preview(), freeUI();
    }, s.appendChild(u);
  }), $("#mdDesc").textContent = (FORCE_LV[S.game] != null ? LEVELS[S.lv].name + " — " : "") + MODES.find((l) => l[0] === S.game)[2];
  const o = LEVELS[S.lv].id, a = SAVE.best["ch_" + o + "_" + S.wl], i = SAVE.best["s90_" + o], r = SAVE.best["sv_" + S.wl], c = SAVE.best["pc_" + S.wl];
  $("#best").textContent = S.game === "surv" ? r ? "RECORD SURVIE : " + fmt(r) : "" : S.game === "parc" ? c ? "RECORD PARCOURS : " + fmt(c) : "" : S.game === "chrono" ? a ? "RECORD CHRONO : " + fmt(a) : "" : S.game === "style" && i ? "RECORD FREESTYLE : " + Math.round(i) + " PTS" : "";
}
$("#fBack").onclick = () => {
  S.dev = false, go("#menu");
}, $("#bPlay").onclick = () => {
  S.camp = null, S.from = "#free", start();
};
function rowsUI(e, t, n, s) {
  const o = () => {
    for (const [a, , i] of t) {
      const r = $("#" + e.slice(1) + "_" + a);
      r && (i === "range" || i === "vol" ? (r.value = n[a], r.nextSibling.textContent = n[a]) : i === "bool" ? r.textContent = n[a] ? "OUI" : "NON" : Array.isArray(i) && (r.textContent = i[n[a]]));
    }
  };
  return t.forEach(([a, i, r, c]) => {
    const l = document.createElement("div");
    l.className = "orow";
    const f = document.createElement("span");
    if (f.textContent = i, l.appendChild(f), r === "range" || r === "vol") {
      const u = document.createElement("b"), p = document.createElement("input");
      p.type = "range", p.min = r === "vol" ? 0 : 1, p.max = 10, p.step = 1, p.id = e.slice(1) + "_" + a, p.oninput = () => {
        n[a] = +p.value, s(a), o();
      }, l.appendChild(p), l.appendChild(u);
    } else {
      const u = document.createElement("button");
      u.className = "small alt", u.id = e.slice(1) + "_" + a, r === "act" && (u.textContent = c[0]), u.onclick = () => {
        r === "bool" ? n[a] = !n[a] : r === "act" ? c[1]() : n[a] = (n[a] + 1) % r.length, s(a), o();
      }, l.appendChild(u);
    }
    $(e).appendChild(l);
  }), o;
}
const OPTS = [["vol", "VOLUME DES EFFETS", "vol"], ["mvol", "VOLUME DE LA MUSIQUE", "vol"], ["mus", "MUSIQUE", ["AUCUNE", "SYNTHWAVE", "MA MUSIQUE", "DRUM & BASS", "CHILL / LOFI", "HAWAÏ", "RADIO (morceaux libres)", "MIX AUTO (selon le moment)"]], ["pick", "MA MUSIQUE (fichiers du téléphone)", "act", ["CHOISIR…", () => $("#musFile").click()]], ["nextm", "MORCEAU SUIVANT", "act", ["▶▶", () => musicNext()]], ["sens", "SENSIBILITÉ GYRO — VIRAGE", "range"], ["sensP", "SENSIBILITÉ GYRO — ASSIETTE", "range"], ["inv", "INVERSER LE VIRAGE", "bool"], ["invP", "INVERSER L'ASSIETTE", "bool"], ["horizon", "HORIZON STABILISÉ (l'image reste droite)", "bool"], ["auto", "VIREMENT AUTOMATIQUE (sans retourner le téléphone)", "bool"], ["vib", "VIBRATIONS", "bool"], ["cam", "CAMÉRA", CAMN], ["hud", "TAILLE DE L'ATH", ["PETIT", "NORMAL", "GRAND"]], ["info", "INFOS À L'ÉCRAN", ["MINIMUM", "NORMAL", "COMPLET"]], ["q", "QUALITÉ GRAPHIQUE", ["AUTO", "BASSE", "MOYENNE", "HAUTE"]], ["help", "AIDE — COMMENT JOUER", "act", ["LIRE", () => go("#help")]], ["intro", "REVOIR L'INTRO", "act", ["▶", () => {
  for (const e of PANELS) show(e, 0);
  cineIntro(() => go("#menu"));
}]], ["credits", "CRÉDITS SONS & MUSIQUES", "act", ["LIRE", () => go("#help")]], ["all", "TOUT DÉBLOQUER (pour tester)", "bool"]], syncOpt = rowsUI("#optList", OPTS, CFG, (e) => {
  saveCfg(), e === "q" && applyQuality(), e === "mus" && CFG.mus === 2 && !MUS.list.length && $("#musFile").click(), musicApply(), gameUI();
});
window.syncOpt = syncOpt, $("#musFile").onchange = (e) => {
  musicPick(e.target.files), syncOpt();
};
let optFrom = "#menu";
function openOpt(e) {
  optFrom = e, go("#opt"), syncOpt();
}
$("#bOpt2").onclick = () => openOpt("#pause"), $("#bOptClose").onclick = () => {
  go(optFrom === "#pause" ? "#pause" : "#menu");
}, $("#bHelpClose").onclick = () => go("#opt");
function riderText() {
  const e = SAVE.look, t = (n, s) => {
    $("#" + n).textContent = s;
  };
  t("e_g", e.g ? "FEMME" : "HOMME"), t("e_skin", "TEINT " + (e.skin + 1)), t("e_hair", "COULEUR " + (e.hair + 1)), t("e_style", HSTY[e.style]), t("e_sp", "COULEUR " + (e.sp + 1)), t("e_gl", ["RIEN", "LUNETTES", "BANDEAU", "CASQUETTE"][(e.gl | 0) % 4]);
}
const cycN = (e, t, n) => (e + n + t) % t;
[["g", "SILHOUETTE", (e) => {
  SAVE.look.g = SAVE.look.g ? 0 : 1, SAVE.look.g && SAVE.look.style > 1 && (SAVE.look.style = 0);
}], ["skin", "PEAU", (e) => {
  SAVE.look.skin = cycN(SAVE.look.skin, SKINS.length, e);
}], ["hair", "CHEVEUX", (e) => {
  SAVE.look.hair = cycN(SAVE.look.hair, HAIRS.length, e);
}], ["style", "COUPE", (e) => {
  SAVE.look.style = cycN(SAVE.look.style, 4, e);
}], ["sp", "MAILLOT", (e) => {
  SAVE.look.sp = cycN(SAVE.look.sp, SPEEDOS.length, e);
}], ["gl", "ACCESSOIRE", (e) => {
  SAVE.look.gl = cycN(SAVE.look.gl | 0, 4, e);
}]].forEach(([e, t, n], s) => edRow("#editList", "e_" + e, t, n, () => {
  saveGame(), applyLook(), riderText();
}, s));
const cyc = (e, t, n) => {
  const s = e.slice().sort((o, a) => o - a);
  return s[(s.indexOf(t) + (n || 1) + s.length) % s.length];
}, ED = { "#editList": 0, "#gearList": 0 };
function edRow(e, t, n, s, o, a) {
  const i = document.createElement("div");
  i.className = "orow" + (a === 0 ? " sel" : ""), i.dataset.i = a;
  const r = document.createElement("span");
  r.textContent = n, i.appendChild(r);
  const c = (p) => {
    s(p), o();
    const b = $("#" + t);
    b.classList.add(p > 0 ? "go-l" : "go-r"), setTimeout(() => {
      b.classList.remove("go-l", "go-r");
    }, 180), sfxUI("sw");
  }, l = document.createElement("button");
  l.className = "small alt arr", l.textContent = "◀", l.onclick = (p) => {
    p.stopPropagation(), selRow(e, a), c(-1);
  };
  const f = document.createElement("span");
  f.className = "val", f.id = t;
  const u = document.createElement("button");
  u.className = "small alt arr", u.textContent = "▶", u.onclick = (p) => {
    p.stopPropagation(), selRow(e, a), c(1);
  }, i.append(l, f, u), i.onclick = () => selRow(e, a), i._go = c, $(e).appendChild(i);
}
function selRow(e, t) {
  ED[e] = t, $(e).querySelectorAll(".orow").forEach((n) => n.classList.toggle("sel", +n.dataset.i === t));
}
for (const [e, t] of [["#edit", "#editList"], ["#gear", "#gearList"]]) {
  let n = null, s = 0;
  const o = $(e);
  o.addEventListener("pointerdown", (a) => {
    a.target.closest("button") || (n = a.clientX, s = a.clientY);
  }), o.addEventListener("pointerup", (a) => {
    if (n == null) return;
    const i = a.clientX - n, r = a.clientY - s;
    if (n = null, Math.abs(i) > 45 && Math.abs(i) > Math.abs(r) * 1.3) {
      const c = [...$(t).querySelectorAll(".orow")].find((i) => +i.dataset.i === ED[t]);
      c && c._go(i < 0 ? 1 : -1);
    }
  });
}
function gearText() {
  const e = SAVE.gear, t = SAIL_DES[e.sdes], n = BOARD_DES[e.bdes], s = (i, r) => {
    $("#" + i).textContent = r;
  };
  s("g_gs", gs().n), s("g_sd", t.n), s("g_gb", gb().n), s("g_bd", n.n);
  const o = SAIL_DES.length - SAVE.sdes.length, a = BOARD_DES.length - SAVE.bdes.length;
  $("#gInfo").innerHTML = "<b>" + gs().n + "</b> — " + gs().d + "<br><b>" + gb().n + "</b> — " + gb().d + "<br>Design voile : <b>" + t.n + "</b> <i>" + t.era + "</i> · planche : <b>" + n.n + "</b> <i>" + n.era + "</i><br>Débloqué : " + SAVE.sails.length + "/3 voiles · " + SAVE.boards.length + "/3 planches · " + SAVE.sdes.length + "/" + SAIL_DES.length + " designs de voile · " + SAVE.bdes.length + "/" + BOARD_DES.length + " designs de planche." + (o + a ? "<br>🔒 Le reste se gagne en carrière et avec les défis (4, 8, 12 et 16 ★)." : "");
}
[["gs", "VOILE (modèle)", (e) => {
  SAVE.gear.sail = cyc(SAVE.sails, SAVE.gear.sail, e);
}], ["sd", "DESIGN DE LA VOILE", (e) => {
  SAVE.gear.sdes = cyc(SAVE.sdes, SAVE.gear.sdes, e);
}], ["gb", "PLANCHE (modèle)", (e) => {
  SAVE.gear.board = cyc(SAVE.boards, SAVE.gear.board, e);
}], ["bd", "DESIGN DE LA PLANCHE", (e) => {
  SAVE.gear.bdes = cyc(SAVE.bdes, SAVE.gear.bdes, e);
}]].forEach(([e, t, n], s) => edRow("#gearList", "g_" + e, t, n, () => {
  saveGame(), applyLook(), gearText();
}, s));
let storyQ = [], storyDone = null, storyTyped = 0, storyFull = "";
function story(e, t) {
  storyQ = e.slice(), storyDone = t, go("#story"), storyNext();
}
function storyNext() {
  if (!storyQ.length) {
    show("#story", 0);
    const n = storyDone;
    storyDone = null, n && n();
    return;
  }
  const [e, t] = storyQ.shift();
  $("#stWho").textContent = e, $("#stWho").className = "who " + (e === "VEX" || e === "VIPER" ? "vex" : e === "DANNY" ? "danny" : e === "RADIO" ? "radio" : "nar"), $("#stPic").textContent = e === "VIPER" ? "🐍" : e === "VEX" ? "😈" : e === "DANNY" ? "🤕" : e === "RADIO" ? "📻" : "🌴", storyFull = t, storyTyped = 0, $("#stTxt").textContent = "", sfxBlip();
}
setInterval(() => {
  storyTyped < storyFull.length && $("#story").style.display !== "none" && (storyTyped = Math.min(storyFull.length, storyTyped + 1), $("#stTxt").textContent = storyFull.slice(0, storyTyped));
}, 22), $("#story").addEventListener("pointerdown", (e) => {
  if (e.preventDefault(), e.target.id === "stSkip") {
    storyQ = [], storyNext();
    return;
  }
  storyTyped < storyFull.length ? (storyTyped = storyFull.length, $("#stTxt").textContent = storyFull) : storyNext();
});
function launchStage(e) {
  const t = CAREER[e];
  S.camp = { i: e }, S.lv = t.lv, S.wl = t.wl, S.game = t.g, cineStage(e, () => start());
}
async function start() {
  cineEnd(), startAudio();
  try {
    AU && AU.ac.resume();
  } catch {
  }
  musicApply(), startSensors(), resetRun(), S.mode = "play";
  for (const e of PANELS) show(e, 0);
  gameUI(), resize(), setTimeout(() => {
    SENS.ok && (SENS.half = 0, calibrate(true));
  }, 350);
}
function pause() {
  S.mode === "play" && (S.mode = "pause", PT.clear(), go("#pause"), gameUI());
}
$("#pauseBtn").onclick = pause, $("#bResume").onclick = () => {
  S.mode = "play", show("#pause", 0), last = performance.now(), gameUI();
};
function toMenu() {
  const e = S.from || "#menu";
  S.camp = null, S.freeze = false, TEACH.on = false, MODES.some((t) => t[0] === S.game) || (S.game = "free"), preview(), go(e), gameUI(), setViewFlip(false);
}
$("#bMenu").onclick = toMenu, $("#bMenu2").onclick = toMenu, $("#bRestart").onclick = () => {
  show("#pause", 0), start();
}, $("#bAgain").onclick = () => {
  show("#finish", 0), start();
}, $("#bNext").onclick = () => {
  show("#finish", 0);
  const e = S.camp.i + 1;
  launchStage(e < SAVE.career && (SAVE.stars || {})[e] > 0 && SAVE.career < CAREER.length ? SAVE.career : e);
}, $("#calBtn").onclick = () => calibrate();
function skipCount() {
  S.game === "race" ? S.count = Math.min(S.count, 10) : S.count = Math.min(S.count, 0.01), gameUI();
}
for (const [e, t] of [["#flipBtn", () => {
  S.freeze && S.air && S.rig.st === "up" ? flipSail() : manualFlip();
}], ["#skipBtn", () => TEACH.on && S.game !== "tuto" ? teachEnd(false) : S.count > 0 && !["chrono", "surv", "parc"].includes(S.game) ? skipCount() : tutNext()]]) $(e).addEventListener("pointerdown", (n) => {
  n.preventDefault(), n.stopPropagation(), t();
});
document.addEventListener("click", (e) => {
  const t = e.target.closest("button");
  t && (startAudio(), sfxUI(/back|close|menu/i.test(t.id) ? "back" : t.classList.contains("alt") ? "sw" : "ok"));
}), document.addEventListener("visibilitychange", () => {
  document.hidden ? (pause(), MUS.el && MUS.el.pause()) : musicApply();
}), applyLook(), applyQuality(), syncOpt(), preview();
for (const e of PANELS) show(e, e === "#title");
gameUI(), requestAnimationFrame(frame), window.G = { RIV, CAREER_: CAREER, story, launchStage, S, H, SENS, KEY, MAN, CFG, SAVE, AI, ST, TUT, RACE, GUSTS, LEVELS, CAREER, CHAL, GH, TEACH, PARC, go, titleGo, teachEnd, tutNext, update, resetRun, start, waveAt, waveH, landD, windAt, shelter, currentAt, flipSail, manualFlip, tryJump, onMotion, preview, sensorsUpdate, kinematics, finishGame, lineST, findFree, get LVL() {
  return LVL;
}, get WB() {
  return WB;
} };
const CINE = { on: false, t: 0, i: 0, shots: [], loop: null, done: null, sail: 6, cam: null, tt: 0 };
function cineCamAt(e, t) {
  const n = [S.pos[0], Math.max(0, S.pos[1]) * 0.5, S.pos[2]], s = [Math.sin(S.yaw), 0, Math.cos(S.yaw)], o = [Math.cos(S.yaw), 0, -Math.sin(S.yaw)], a = (f, u, p) => [n[0] + s[0] * p + o[0] * f, n[1] + u, n[2] + s[2] * p + o[2] * f], i = t * t * (3 - 2 * t);
  let r, c;
  switch (e.k) {
    case "wide":
      r = a(60 - 25 * i, 24 - 8 * i, 40 - 10 * i), c = a(0, 2, 10);
      break;
    case "crane":
      r = a(-9 + 4 * i, 22 - 18 * i, 24 - 14 * i), c = a(0, 1.7, 3);
      break;
    case "skim":
      r = a(4.2, 1.05, 18 - 34 * t), c = a(0, 1.7, 0);
      break;
    case "chase":
      r = a(2.4 + Math.sin(t * 3) * 0.6, 3, -9.5), c = a(0, 1.3, 10);
      break;
    case "front":
      r = a(-1.6, 2.1, 10 - 3 * i), c = a(0, 1.9, 0);
      break;
    case "sky":
      r = a(-14 + 22 * i, 9 - 5 * i, -26 + 8 * i), c = a(0, 5, 60);
      break;
    default: {
      const f = (e.a0 || 0) + (e.dir || 1) * i * 1.5, u = e.r || 8.5;
      r = [n[0] + Math.cos(f) * u, n[1] + (e.h || 2.4), n[2] + Math.sin(f) * u], c = [n[0], n[1] + 1.7, n[2]];
    }
  }
  const l = waveH(r[0], r[2], S.time);
  return r[1] < l + 0.8 && (r[1] = l + 0.8), [r, c];
}
function cineCap(e) {
  const t = $("#cineCap");
  e && e.cap ? (t.innerHTML = e.cap + (e.sub ? "<small>" + e.sub + "</small>" : ""), t.style.opacity = 1) : t.style.opacity = 0;
}
function cineCard(e, t, n, s) {
  const o = $("#cineCard");
  o.querySelector(".k").textContent = e, o.querySelector(".n").textContent = t, o.querySelector(".d").textContent = n || "", o.classList.toggle("boss", !!s), o.classList.remove("on"), o.offsetWidth, o.classList.add("on"), s ? sfxThunder() : sfxFanfare();
}
function cineStart(e) {
  const t = CINE;
  t.on = true, t.t = 0, t.tt = 0, t.i = 0, t.shots = e.shots, t.loop = e.loop || null, t.done = e.done || null, t.sail = e.sail == null ? 6 : e.sail, t.skip = e.skip || null, t.cam = null;
  const n = $("#cine");
  n.style.display = "block", n.offsetWidth, n.classList.add("on"), $("#cineSkip").style.display = e.skip ? "block" : "none", $("#cineCard").classList.remove("on"), cineCap(t.shots[0]), t.shots[0].fn && t.shots[0].fn();
}
function cineEnd() {
  const e = CINE;
  if (!e.on) return;
  DAN.on = false, e.on = false, e.cam = null, e.loop = null, e.done = null;
  const t = $("#cine");
  t.classList.remove("on"), $("#cineCap").style.opacity = 0, $("#cineCard").classList.remove("on"), setTimeout(() => {
    CINE.on || (t.style.display = "none");
  }, 600), S.vel = [0, 0, 0];
}
function cineTick(e) {
  const t = CINE;
  if (t.t += e, t.tt += e, t.sail > 0 && S.mode !== "play") {
    const s = t.sail, o = S.pos[0] + Math.sin(S.yaw) * s * e, a = S.pos[2] + Math.cos(S.yaw) * s * e;
    (landD(o + Math.sin(S.yaw) * 25, a + Math.cos(S.yaw) * 25) < 4 || Math.hypot(o, a) > LVL.zone - 30) && (S.yaw += 0.35 * e), S.vel = [Math.sin(S.yaw) * s, 0, Math.cos(S.yaw) * s], S.pos[0] = o, S.pos[2] = a, S.u = s;
  }
  let n = t.shots[t.i];
  if (t.t >= n.dur) {
    if (t.t -= n.dur, t.i++, t.i >= t.shots.length) if (t.loop) t.shots = t.loop, t.i = 0;
    else {
      const s = t.done;
      cineEnd(), s && s();
      return;
    }
    n = t.shots[t.i], cineCap(n), n.fn && n.fn();
  }
  n.cap && t.t > n.dur - 0.8 && ($("#cineCap").style.opacity = 0), t.cam = cineCamAt(n, clamp(t.t / n.dur, 0, 1));
}
$("#cineSkip").addEventListener("pointerdown", (e) => {
  e.preventDefault(), e.stopPropagation();
  const t = CINE.skip;
  t && t();
}), $("#cine").addEventListener("pointerdown", (e) => {
  e.preventDefault();
  const t = CINE.skip;
  t && CINE.tt > 1 && t();
});
function cineIntro(e) {
  preview(), S.yaw = LVL.start.yaw;
  const t = () => {
    SAVE.intro = 1, saveGame(), cineEnd(), preview(), e();
  };
  cineStart({ sail: 7, skip: t, done: t, shots: [{ k: "sky", dur: 4.6, cap: "MIAMI BEACH · ÉTÉ 1986", sub: "Le soleil plonge dans l'Atlantique…", fn: () => sfxGull(1.3) }, { k: "skim", dur: 3.6, cap: "UNE PLANCHE. UNE VOILE. LE VENT." }, { k: "chase", dur: 3.8, cap: "Ton pote Danny est à l'hôpital.", sub: "Et celui qui l'a envoyé là-bas court toujours : VEX." }, { k: "orbit", a0: 1, dur: 4.6, fn: () => cineCard("PRÉSENTE", "WIND RIDER '86", "Le vent n'attend personne.") }] });
}
function cineStage(e, t) {
  const n = CAREER[e], s = LEVELS[n.lv], o = STORY[e];
  S.camp = { i: e }, S.lv = n.lv, S.wl = n.wl, S.game = n.g;
  const a = S.game;
  S.mode = "menu", resetRun(), S.game = a, S.rig.st = "up", S.rig.psi = 0.05, S.rig.th = 0.5, S.rig.grace = 999, H.L.held = H.R.held = true, S.count = 0, AI.length = 0, S.pops = [], kinematics();
  for (const c of PANELS) show(c, 0);
  const i = () => {
    CINE.shots !== CINE.loop && (CINE.shots = CINE.loop, CINE.i = 0, CINE.t = 0, cineCap(null)), $("#cineCard").classList.remove("on"), CINE.skip = null, $("#cineSkip").style.display = "none", o && o.length ? story(o, () => {
      cineEnd(), t();
    }) : (cineEnd(), t());
  }, r = s.id === "goulet" ? 3 : 6;
  DAN.on = e >= 9, DAN.on && (DAN.x = 0, DAN.z = 0), cineStart({ sail: r, skip: i, done: i, shots: [{ k: n.boss ? "crane" : "wide", dur: 3.8, fn: () => cineCard(n.boss ? "⚠  BOSS  ⚠" : "CARRIÈRE · ÉTAPE " + (e + 1) + " / " + CAREER.length, n.n, s.name + " — " + n.d, n.boss) }], loop: [{ k: "chase", dur: 5.5 }, { k: "orbit", a0: 2, dur: 6.5 }, { k: "skim", dur: 4.5 }, { k: "front", dur: 4.5 }, { k: "orbit", a0: -1, dir: -1, r: 12, h: 4, dur: 6 }] }), setTimeout(() => {
    CINE.on && CINE.skip === i && i();
  }, 3600);
}
let SCN = 0;
function scLater(e, t) { const n = SCN; return setTimeout(() => n === SCN && e(), t); }
function cineEnding(e) {
  DAN.x = 0, DAN.z = 0, cineStart({ sail: 2, done: null, shots: [{ k: "crane", dur: 4, fn: () => {
    cineCard("CHAMPION", "ÉTÉ 1986", "Danny peut être fier de toi."), sfxVictory();
  } }], loop: [{ k: "orbit", a0: 0, dur: 7 }, { k: "front", dur: 5 }, { k: "orbit", a0: 3, dir: -1, r: 11, h: 3.5, dur: 7 }] }), scLater(() => {
    DAN.on = true, $("#cineCard").classList.remove("on"), story(ENDING.concat([["DANNY", "(il remonte sur sa planche) Allez, un tour d'honneur, tous les deux !"]]), () => {
      cineCard("", "TOUR D'HONNEUR", ""), scLater(() => {
        $("#cineCard").classList.remove("on"), S.stormFx = true, story([["VEX", "(dans l'ombre, trempé) Profite, gamin… La saison prochaine, c'est moi qui viens te chercher."], ["NARRATEUR", "À SUIVRE… WIND RIDER '87"]], () => {
          cineEnd(), e();
        });
      }, 4500);
    });
  }, 3500);
}
for (const [e, t] of [["tackHelp", 1], ["botLv", 1], ["assist", 0], ["ghostT", 1], ["slowmo", 1], ["trail", 1], ["replay", 1]]) CFG[e] == null && (CFG[e] = t);
OPTS.splice(3, 0, ["tackHelp", "AIDE AU VIREMENT (élan face au vent)", ["NON", "OUI"]], ["botLv", "NIVEAU DES BOTS (Sky Race)", ["FACILE", "NORMAL", "DIFFICILE"]], ["assist", "ASSISTANT DE MANŒUVRE", ["NON", "OUI"]], ["ghostT", "FANTÔMES DE POUCES", ["NON", "OUI"]], ["slowmo", "RALENTI SUR LES FIGURES", ["NON", "OUI"]], ["trail", "TRAÎNÉE LUMINEUSE", ["NON", "OUI"]], ["replay", "REPLAY APRÈS UNE CHUTE", ["NON", "OUI"]]);
const KTS = 1.944;
function optTh(e) {
  const t = Math.abs(luffTheta());
  return e === 0 ? clamp(t - (S.sim ? 0.22 : 0.11 + 0.12 * Math.min(1.6, t)), 0.12, 1.5) : sheetTh(e, 0.5);
}
function assistTh(e) {
  return optTh(e);
}
function ghostThumbs(e, t, n, s) {
  if (!CFG.ghostT || QUIET() || S.push > 0.2 || S.mode !== "play" || S.rig.st !== "up" || S.air || S.count > 0 || S.freeze) return;
  const o = S.md || 0, a = optTh(o);
  let i = 0.5, r = 9;
  for (let E = 0; E <= 1.001; E += 0.05) {
    const R = sheetTh(o, E), x = Math.abs(R - a);
    x < r && (r = x, i = E);
  }
  const c = frontKey(), l = HA(c), f = c === "R" ? "L" : "R", u = thumbOf(f), p = HA(f), b = l.raw ? l.tr : 0.5, h = clamp((i * 1.48 + 0.12 - 0.25 + 0.75 * b) / 1.25, 0, 1), T = e.getTransform().a || 1, d = t, g = n, y = (u === "L" ? 0.25 : 0.75) * d, v = g * 0.12 + (1 - h) * g * 0.76, m = p.raw && Math.abs(p.tr - h) < 0.08;
  e.save(), e.setLineDash([4, 4]), e.lineWidth = 2, e.strokeStyle = m ? "rgba(143,207,174,.7)" : "rgba(24,224,255,.45)", e.beginPath(), e.arc(y, v, 20, 0, 7), e.stroke(), e.setLineDash([]), e.font = "700 7px " + s, e.fillStyle = m ? "rgba(143,207,174,.8)" : "rgba(24,224,255,.6)", e.textAlign = "center", e.fillText(m ? "✓ RÉGLÉ" : "IDÉAL", y, v + 32), e.restore();
}
const FX = { vy: 0, slowT: 0, rumT: 0, trail: [], trT: 0, jh: 0, airT: 0 };
function slowFactor(e) {
  return !CFG.slowmo || S.mode !== "play" ? (S.ts = 1, 1) : (FX.slowT > 0 && (FX.slowT -= e), S.ts = damp(S.ts || 1, FX.slowT > 0 ? 0.35 : 1, FX.slowT > 0 ? 10 : 5, e), S.ts);
}
function fxTick(e) {
  const t = Math.hypot(S.vel[0], S.vel[2]);
  if (S.air) {
    FX.airT += e;
    const n = S.pos[1] - waveH(S.pos[0], S.pos[2], S.time);
    FX.jh = Math.max(FX.jh, n), FX.vy > 0 && S.vel[1] <= 0 && n > 3.2 && FX.slowT <= 0 && (FX.slowT = 0.55);
  } else FX.airT > 0.4 && (vib(Math.round(clamp(20 + FX.jh * 8, 20, 90))), objJump(FX.jh)), FX.airT = 0, FX.jh = 0;
  if (FX.vy = S.vel[1], CFG.vib && S.mode === "play" && !S.air && t > 9 && (FX.rumT -= e, FX.rumT <= 0 && (FX.rumT = 0.5 - Math.min(0.3, (t - 9) * 0.03), vib(6))), CFG.trail && S.mode === "play" && !S.air && t > 4.5 && S.basis && (FX.trT -= e, FX.trT <= 0)) {
    FX.trT = 0.05;
    const n = S.basis;
    FX.trail.push({ p: V.add(S.pos, V.add(V.mul(n.Fb, -1.3), [0, 0.12, 0])), t: 0 });
  }
  for (const n of FX.trail) n.t += e;
  for (; FX.trail.length && FX.trail[0].t > 1.4; ) FX.trail.shift();
  FX.trail.length > 40 && FX.trail.shift();
}
function drawTrail(e) {
  if (!FX.trail.length) return;
  let t = null;
  const n = FX.trail.length;
  for (let s = 0; s < n; s++) {
    const o = FX.trail[s], a = Math.max(0, 1 - o.t / 1.4) * 0.55, i = [o.p[0], waveH(o.p[0], o.p[2], e) + 0.1, o.p[2]];
    t && V.len(V.sub(i, t)) < 4 && seg(t, i, 0.32 * (1 - o.t / 1.4) + 0.05, 0.06, s % 2 ? hx("#ff2a8a") : hx("#18e0ff"), a, 1), t = i;
  }
}
const OBJ_DEF = (e) => {
  const t = e === "leman" ? 20 : e === "hawaii" ? 28 : 25, n = e === "hawaii" ? 7 : e === "leman" ? 3 : 4;
  return [["VITESSE : " + t + " NŒUDS", (s) => s.kts >= t], ["SAUT DE " + n + " M", (s) => s.jump >= n], ["UN LOOP RÉUSSI", (s) => s.loop], ["20 S À CONTRE", (s) => s.contre >= 20], ["RASE-MOTTE : FRÔLE UN OBSTACLE À 15 NŒUDS", (s) => s.frole]];
}, OBJ = { kts: 0, jump: 0, loop: false, contre: 0, frole: false };
function objReset() {
  Object.assign(OBJ, { kts: 0, jump: 0, loop: false, contre: 0, frole: false });
}
function objJump(e) {
  OBJ.jump = Math.max(OBJ.jump, e), S.daily && (S.dJumps = (S.dJumps || 0) + 1);
}
function objTick(e) {
  const t = Math.hypot(S.vel[0], S.vel[2]) * KTS;
  if (OBJ.kts = Math.max(OBJ.kts, t), S.md === 1 && S.rig.st === "up" && !S.air && t > 3 && (OBJ.contre += e, S.daily && (S.dContre = (S.dContre || 0) + e)), t > 15 && !S.air && landD(S.pos[0], S.pos[2]) < 5 && (OBJ.frole = true), S.game !== "free" || S.mode !== "play") return;
  const n = LVL.id, s = OBJ_DEF(n);
  SAVE.obj = SAVE.obj || {};
  let o = SAVE.obj[n] || 0;
  s.forEach((a, i) => {
    !(o & 1 << i) && a[1](OBJ) && (o |= 1 << i, SAVE.obj[n] = o, saveGame(), pop("🎯 OBJECTIF CACHÉ : " + a[0], true), sfxFanfare(), vib([40, 40, 80]));
  });
}
function objText(e) {
  const t = OBJ_DEF(e), n = (SAVE.obj || {})[e] || 0;
  let s = 0;
  const o = t.map((a, i) => {
    const r = n & 1 << i;
    return r && s++, r ? "✓ " + a[0] : "??? objectif caché";
  });
  return "🎯 OBJECTIFS CACHÉS · " + s + "/" + t.length + "<br><small>" + o.join(" · ") + "</small>";
}
const DAILY = [[0, "chrono", "nofall"], [1, "chrono", "jumps"], [2, "style", "contre"], [3, "chrono", "nofall"], [0, "style", "loops"], [1, "style", "nofall"], [2, "chrono", "jumps"], [3, "style", "contre"], [LVI("hawaii"), "style", "jumps"]], DCON = { nofall: ["sans tomber", () => !S.crashes], jumps: ["avec au moins 5 sauts", () => (S.dJumps || 0) >= 5], contre: ["en naviguant 30 s à contre", () => (S.dContre || 0) >= 30], loops: ["avec au moins 2 loops", () => (S.dLoops || 0) >= 2] };
function dayKey() {
  const e = /* @__PURE__ */ new Date();
  return e.getFullYear() * 1e4 + (e.getMonth() + 1) * 100 + e.getDate();
}
function daily() {
  const e = dayKey(), t = DAILY[Math.floor(Date.now() / 864e5) % DAILY.length];
  return { key: e, lv: t[0], g: t[1], c: t[2], txt: (t[1] === "chrono" ? "Chrono" : "Freestyle (800 pts)") + " à " + LEVELS[t[0]].name + " — " + DCON[t[2]][0] };
}
function dailyStart() {
  const e = daily();
  S.camp = null, S.lv = e.lv, S.wl = 1, S.game = e.g, S.from = "#free", S.daily = e, start(), S.daily = e, S.dJumps = 0, S.dContre = 0, S.dLoops = 0;
}
function dailyCheck() {
  const e = S.daily;
  if (!e) return;
  S.daily = null;
  const t = e.g === "chrono" ? true : ST.score >= 800, n = t && DCON[e.c][1](), s = $("#fT");
  n ? (SAVE.dailyDone = e.key, SAVE.dailyN = (SAVE.dailyN || 0) + 1, saveGame(), s.textContent = "⭐ DÉFI DU JOUR RÉUSSI !") : s.textContent = "DÉFI DU JOUR RATÉ", $("#fbest").textContent = e.txt + (n ? " — reviens demain pour un nouveau défi !" : "");
}
const _trick = trick;
trick = function(e, t) {
  return SAVE.sponsor === "sty" && S.game === "style" && (t = Math.round(t * 1.15)), /LOOP/.test(e) && (OBJ.loop = true, S.daily && (S.dLoops = (S.dLoops || 0) + 1), CFG.slowmo && (FX.slowT = Math.max(FX.slowT, 0.4))), (!S.bestTrick || t > S.bestTrick.p) && (S.bestTrick = { n: e.replace(/ [\d.]+ m$/, ""), p: t }), _trick(e, t);
};
const SPONSORS = [{ k: "spd", n: "NEON SURF CO.", d: "+4 % de vitesse au planing" }, { k: "sty", n: "RADICAL WAX", d: "+15 % de points en freestyle" }, { k: "grip", n: "MIAMI GRIP", d: "+1 vie au parcours, la voile t'échappe moins" }];
function sponsorPick() {
  const e = $("#sponsor"), t = $("#spList");
  t.innerHTML = "";
  for (const n of SPONSORS) {
    const s = el("button", "mbig alt", "");
    s.innerHTML = "<span>🤝</span>" + n.n + "<small>" + n.d + "</small>", s.onclick = () => {
      SAVE.sponsor = n.k, saveGame(), show("#sponsor", 0), sfxFanfare(), careerUI();
    }, t.appendChild(s);
  }
  show("#sponsor", 1);
}
const _careerUI = careerUI;
careerUI = function() {
  _careerUI();
  const e = SPONSORS.find((t) => t.k === SAVE.sponsor);
  $("#cTxt").textContent = ($("#cTxt").textContent || "") + (e ? "  ·  SPONSOR : " + e.n : ""), !SAVE.sponsor && SAVE.career >= 1 && setTimeout(sponsorPick, 300);
};
function sponsorTick(e) {
  if (SAVE.sponsor === "spd" && S.mode === "play" && !S.air && S.p > 0.5) {
    const t = 1 + 0.02 * e;
    S.vel[0] *= t, S.vel[2] *= t;
  }
}
const DAN = { on: false, x: 0, z: 0, y: 0, yaw: 0, side: 1, sS: 1 };
function danTick(e) {
  if (!DAN.on) return;
  const t = [Math.sin(S.yaw), 0, Math.cos(S.yaw)], n = [-Math.cos(S.yaw), 0, Math.sin(S.yaw)], s = S.pos[0] + n[0] * 11 + t[0] * 3, o = S.pos[2] + n[2] * 11 + t[2] * 3;
  DAN.x = damp(DAN.x || s, s, 2, e), DAN.z = damp(DAN.z || o, o, 2, e), DAN.yaw = S.yaw, DAN.side = S.side, DAN.sS = S.sS, DAN.y = waveH(DAN.x, DAN.z, S.time);
}
function animateFinish() {
  const e = S.res && S.res.ok, t = $("#fMedal");
  let n = e ? "🏆" : "💥";
  S.res && S.res.rank && (n = ["🥇", "🥈", "🥉"][S.res.rank - 1] || "🏁"), t.textContent = n, t.classList.remove("drop"), t.offsetWidth, t.classList.add("drop");
  for (const s of document.querySelectorAll("#fTab b")) {
    const o = s.textContent, a = o.match(/\d[\d\s]*(?:[.,]\d+)?/);
    if (!a || /:/.test(o)) continue;
    const i = parseFloat(a[0].replace(/\s/g, "").replace(",", "."));
    if (!isFinite(i) || i < 10) continue;
    const r = performance.now(), c = (a[0].split(/[.,]/)[1] || "").length, l = () => {
      const f = Math.min(1, (performance.now() - r) / 900), u = 1 - Math.pow(1 - f, 3);
      s.textContent = o.replace(a[0], (i * u).toFixed(c)), f < 1 ? requestAnimationFrame(l) : s.textContent = o;
    };
    l();
  }
}
const _finish = finishGame;
finishGame = function() {
  const e = S.mode;
  _finish.apply(this, arguments), !(S.mode !== "finish" && e === S.mode) && (dailyCheck(), setTimeout(animateFinish, 60));
};
const PH = { on: false, a: 0, h: 2.4, r: 9, f: 0, x0: null }, PFILT = [["NORMAL", "none", 0], ["VHS", "saturate(1.35) contrast(1.12) blur(.4px)", 1], ["CASSETTE", "sepia(.55) contrast(1.1) saturate(1.2)", 1], ["NOIR & BLANC", "grayscale(1) contrast(1.25)", 0], ["NÉON", "saturate(1.8) hue-rotate(-12deg) brightness(1.05)", 0]];
function photoOn() {
  PH.on = true, PH.a = S.yaw + Math.PI, show("#pause", 0), $("#photo").style.display = "block", photoFilt(0);
}
function photoOff() {
  PH.on = false, $("#photo").style.display = "none", $("#gl").style.filter = "none", $("#scan").style.display = "none", show("#pause", 1);
}
function photoFilt(e) {
  PH.f = (PH.f + e + PFILT.length) % PFILT.length;
  const t = PFILT[PH.f];
  $("#gl").style.filter = t[1], $("#scan").style.display = t[2] ? "block" : "none", $("#phF").textContent = "FILTRE : " + t[0];
}
function photoCam() {
  const e = S.pos;
  S.cam.eye = [e[0] + Math.cos(PH.a) * PH.r, Math.max(waveH(e[0], e[2], S.time) + 0.6, e[1] + PH.h), e[2] + Math.sin(PH.a) * PH.r], S.cam.tgt = [e[0], e[1] + 1.5, e[2]], S.cam.roll = 0;
}
const REP = { on: false, buf: [], i: 0, pend: 0, after: null, acc: 0 }, snapKeys = ["yaw", "side", "sS", "md", "air", "p", "u", "omega", "walk", "walkA", "crouch", "hike", "trim", "steerUsed", "time", "flut"];
function snap() {
  const e = { pos: S.pos.slice(), vel: S.vel.slice(), rig: Object.assign({}, S.rig), loop: Object.assign({}, S.loop), aj: S.aj ? Object.assign({}, S.aj) : null };
  for (const t of snapKeys) e[t] = S[t];
  return e;
}
function unsnap(e) {
  S.pos = e.pos.slice(), S.vel = e.vel.slice(), Object.assign(S.rig, e.rig), S.loop = Object.assign({}, e.loop), S.aj = e.aj ? Object.assign({}, e.aj) : null;
  for (const t of snapKeys) S[t] = e[t];
}
function recTick(e) {
  S.mode !== "play" || REP.on || (REP.acc += e, !(REP.acc < 1 / 30) && (REP.acc = 0, REP.buf.push(snap()), REP.buf.length > 150 && REP.buf.shift()));
}
function repStart() {
  if (REP.buf.length < 30) {
    REP.pend = 0;
    return;
  }
  REP.on = true, REP.after = snap(), REP.i = 0, REP.play = REP.buf.slice(), REP.buf = [], cineStart({ sail: 0, skip: repEnd, done: null, shots: [{ k: "orbit", a0: S.yaw + 2, dur: 99, r: 10, h: 3, cap: "▶ REPLAY", sub: "touche l'écran pour passer" }] });
}
function repEnd() {
  REP.on && (REP.on = false, cineEnd(), unsnap(REP.after), S.Nsm = null);
}
function repTick(e) {
  REP.i += e * 30 * 0.7;
  const t = Math.floor(REP.i);
  if (t >= REP.play.length) {
    repEnd();
    return;
  }
  unsnap(REP.play[t]), S.Nsm = null, cineTick(e), kinematics(), updateFX(e), updateCam(e), updateAudio(e);
}
const _crash = crash;
crash = function(e, t) {
  _crash(e, t), CFG.replay && S.mode === "play" && S.game !== "tuto" && !S.freeze && !REP.on && S.count <= 0 && (REP.pend = 0.7);
};
const _update = update;
update = function(e) {
  if (REP.on) {
    repTick(e);
    return;
  }
  REP.pend > 0 && S.mode !== "play" && (REP.pend = 0), !(REP.pend > 0 && (REP.pend -= e, REP.pend <= 0 && (repStart(), REP.on))) && (S.asT > 0 && (S.asT -= e), _update(e), S.mode === "play" && (recTick(e), fxTick(e), objTick(e), sponsorTick(e)), danTick(e));
};
const _start = start;
start = function() {
  REP.on = false, REP.buf = [], REP.pend = 0, FX.trail.length = 0, S.bestTrick = null, S.res = null, objReset(), S.daily || (S.dJumps = S.dContre = S.dLoops = 0);
  const e = _start.apply(this, arguments);
  return SAVE.sponsor === "grip" && S.game === "parc" && setTimeout(() => {
    PARC.lives = 6;
  }, 50), e;
};
const _toMenu = toMenu;
toMenu = function() {
  return S.daily = null, REP.on = false, REP.pend = 0, CINE.on && cineEnd(), _toMenu.apply(this, arguments);
}, $("#bPhoto").onclick = photoOn, $("#phOut").onclick = photoOff, $("#phF").onclick = () => photoFilt(1);
{
  const e = $("#photo");
  e.addEventListener("pointerdown", (t) => {
    t.target.closest("button") || (PH.x0 = [t.clientX, t.clientY]);
  }), e.addEventListener("pointermove", (t) => {
    PH.x0 && (PH.a += (t.clientX - PH.x0[0]) * 8e-3, PH.h = clamp(PH.h - (t.clientY - PH.x0[1]) * 0.03, 0.3, 14), PH.x0 = [t.clientX, t.clientY]);
  }), e.addEventListener("pointerup", () => {
    PH.x0 = null;
  }), e.addEventListener("wheel", (t) => {
    PH.r = clamp(PH.r + t.deltaY * 0.01, 4, 30);
  }), $("#phZi").onclick = () => {
    PH.r = clamp(PH.r - 2, 4, 30);
  }, $("#phZo").onclick = () => {
    PH.r = clamp(PH.r + 2, 4, 30);
  };
}
const _freeUI = freeUI;
freeUI = function() {
  _freeUI();
  const e = daily(), t = $("#bDaily");
  t.innerHTML = "⭐ DÉFI DU JOUR" + (SAVE.dailyDone === e.key ? " ✓" : "") + "<small>" + e.txt + "</small>", $("#objBox").innerHTML = objText(LEVELS[S.lv].id);
}, $("#bDaily").onclick = () => dailyStart(), typeof PANELS < "u" && !PANELS.includes("#sponsor") && PANELS.push("#sponsor");
const GK = { sails: "sail", boards: "board", sdes: "sdes", bdes: "bdes" };
function showcase(e) {
  if (!e || !GK[e[0]]) return;
  const t = GK[e[0]];
  S.showcase = { k: t, prev: SAVE.gear[t], a: 0 }, SAVE.gear[t] = e[1], applyLook(), Object.assign(S.rig, { st: "up", psi: 0.05, th: 0.5, phi: 0, psiV: 0, grace: 999 }), S.air = false, S.vel = [0, 0, 0], kinematics(), $("#hud").style.visibility = "hidden", $("#ucName").textContent = e[2], $("#ucKind").textContent = e[0] === "sails" ? "NOUVELLE VOILE" : e[0] === "boards" ? "NOUVELLE PLANCHE" : e[0] === "sdes" ? "NOUVEAU DESIGN DE VOILE" : "NOUVEAU DESIGN DE PLANCHE", show("#finish", 0), $("#unlock").style.display = "flex", sfxFanfare(), confetti(80);
}
function showcaseEnd(e) {
  const t = S.showcase;
  t && (e || (SAVE.gear[t.k] = t.prev), saveGame(), applyLook(), S.showcase = null, $("#hud").style.visibility = "", $("#unlock").style.display = "none", show("#finish", 1));
}
function showcaseCam(e) {
  const t = S.showcase;
  t.a += e * 0.6;
  const n = S.G;
  if (!n) return;
  const s = V.add(n.CE, [0, -0.6, 0]), o = 7.5;
  S.cam.eye = [s[0] + Math.cos(t.a) * o, s[1] + 1.2, s[2] + Math.sin(t.a) * o], S.cam.tgt = s, S.cam.roll = 0;
}
$("#ucKeep").onclick = () => showcaseEnd(true), $("#ucLater").onclick = () => showcaseEnd(false);
const _finish2 = finishGame;
finishGame = function() {
  _finish2.apply(this, arguments);
  const e = S.camp ? CAREER[S.camp.i] : null;
  e && e.rw && $("#fRw").textContent && setTimeout(() => {
    S.mode === "finish" && !CINE.on && showcase(e.rw);
  }, 2600);
}, SAVE.cash == null && (SAVE.cash = 0);
function avail(e) {
  return SAVE.av = SAVE.av || { sails: [], boards: [], sdes: [], bdes: [] }, SAVE.av[e] || (SAVE.av[e] = []), SAVE.av[e];
}
const fmtCash = (e) => Math.round(e).toLocaleString("fr-FR") + " $";
function earn(e, t, n) {
  e = Math.round(e), !(e <= 0) && (SAVE.cash += e, S.runCash = (S.runCash || 0) + e, saveGame(), n || pop("+" + fmtCash(e) + (t ? "  " + t : "")), cashUI());
}
function cashUI() {
  for (const e of ["#mCash", "#shCash"]) $(e) && ($(e).textContent = "💰 " + fmtCash(SAVE.cash));
}
const ITEMS = () => {
  const e = [];
  return SAILS.forEach((t, n) => e.push(["sails", n, "VOILE " + t.n, 1500])), BOARDS.forEach((t, n) => e.push(["boards", n, "PLANCHE " + t.n, 1800])), SAIL_DES.forEach((t, n) => e.push(["sdes", n, "Design de voile « " + t.n + " »", 500 + n * 90])), BOARD_DES.forEach((t, n) => e.push(["bdes", n, "Design de planche « " + t.n + " »", 450 + n * 80])), e;
}, price = (e, t) => {
  const n = ITEMS().find((s) => s[0] === e && s[1] === t);
  return n ? n[3] : 999;
};
function whereFrom(e, t) {
  const n = CAREER.findIndex((o) => o.rw && o.rw[0] === e && o.rw[1] === t);
  if (n >= 0) return "Carrière : étape " + (n + 1) + " — " + CAREER[n].n;
  const s = MILE.find((o) => o[1] === e && o[2] === t);
  return s ? s[0] + " défis ★ réussis" : "—";
}
function buy(e, t) {
  const n = price(e, t);
  if (SAVE.cash < n) return pop("PAS ASSEZ D'ARGENT"), sfxUI("back"), false;
  SAVE.cash -= n, SAVE[e].push(t);
  const s = avail(e), o = s.indexOf(t);
  return o >= 0 && s.splice(o, 1), saveGame(), sfxVictory(), cashUI(), true;
}
function shopUI() {
  cashUI();
  const e = $("#shList");
  e.innerHTML = "";
  const t = ITEMS(), n = (s) => SAVE[s[0]].includes(s[1]) ? 2 : avail(s[0]).includes(s[1]) ? 0 : 1;
  t.sort((s, o) => n(s) - n(o));
  for (const [s, o, a, i] of t) {
    const r = SAVE[s].includes(o), c = avail(s).includes(o), l = el("div", "shrow" + (r ? " own" : c ? "" : " lock"), "");
    if (l.innerHTML = '<span class="nm">' + (r ? "✓ " : c ? "🛒 " : "🔒 ") + a + "<small>" + (r ? "Possédé" : c ? "Disponible" : "À débloquer — " + whereFrom(s, o)) + "</small></span>", c && !r) {
      const f = el("button", "small" + (SAVE.cash >= i ? "" : " alt"), "ACHETER · " + fmtCash(i));
      f.onclick = () => {
        if (buy(s, o)) {
          const u = { sails: "sail", boards: "board", sdes: "sdes", bdes: "bdes" }[s];
          SAVE.gear[u] = o, saveGame(), applyLook(), shopUI();
        }
      }, l.appendChild(f);
    } else if (!r) {
      const f = el("span", "lbl", fmtCash(i));
      l.appendChild(f);
    }
    e.appendChild(l);
  }
}
$("#cuShop").onclick = () => {
  go("#shop"), shopUI();
}, $("#shBack").onclick = () => go("#custom");
const _go = go;
go = function(e) {
  _go(e), (e === "#menu" || e === "#shop") && cashUI();
};
const _trick2 = trick;
trick = function(e, t) {
  const n = _trick2(e, t);
  return S.mode === "play" && S.game !== "tuto" && (S.trickCash = (S.trickCash || 0) + t / 40, S.trickCash >= 5 && (earn(S.trickCash, "", true), S.trickCash = 0)), weekAdd("style", t), /LOOP/.test(e) && weekAdd("loops", 1), n;
};
function payout() {
  const e = S.camp ? CAREER[S.camp.i] : null, t = S.res && S.res.ok;
  let n = 0, s = "SPONSOR";
  if (S.game === "race") {
    const o = S.rRank || 9;
    n = o === 1 ? 320 : o === 2 ? 220 : o === 3 ? 140 : 40;
  } else S.game === "tuto" ? n = t ? 100 : 0 : n = t ? S.game === "parc" ? 320 : S.game === "style" ? 260 : 220 : 40;
  return e && e.boss && t && (n *= 2), SAVE.sponsor || (s = "PRIME"), t && S.camp && weekAdd("wins", 1), earn(n, s, true), n;
}
const _finish3 = finishGame;
finishGame = function() {
  const e = S.mode;
  if (_finish3.apply(this, arguments), S.mode !== "finish" || e === "finish") return;
  const t = S.runCash || 0, n = payout(), s = document.createElement("div");
  s.className = "trow me", s.innerHTML = "<span>💰 ARGENT GAGNÉ (figures " + fmtCash(t) + " + sponsor " + fmtCash(n) + ")</span><b>+" + fmtCash(t + n) + "</b>", $("#fTab").appendChild(s);
  const o = document.createElement("div");
  o.className = "trow", o.innerHTML = "<span>TOTAL EN POCHE</span><b>" + fmtCash(SAVE.cash) + "</b>", $("#fTab").appendChild(o);
};
const _dailyCheck = dailyCheck;
dailyCheck = function() {
  const e = S.daily;
  _dailyCheck(), e && SAVE.dailyDone === e.key && SAVE.dailyPaid !== e.key && (SAVE.dailyPaid = e.key, earn(400, "DÉFI DU JOUR"));
};
const _objTick = objTick;
objTick = function(e) {
  const t = LVL.id, n = (SAVE.obj || {})[t] || 0;
  _objTick(e), ((SAVE.obj || {})[t] || 0) !== n && earn(150, "OBJECTIF"), S.mode === "play" && !S.air && weekAdd("dist", Math.hypot(S.vel[0], S.vel[2]) * e), S.md === 1 && S.rig.st === "up" && !S.air && weekAdd("contre", e);
};
const _objJump = objJump;
objJump = function(e) {
  _objJump(e), weekAdd("jumps", 1);
};
const WPOOL = [["loops", "Fais 10 loops", 10], ["jumps", "Fais 25 sauts", 25], ["dist", "Navigue 8 km", 8e3], ["wins", "Réussis 3 épreuves de carrière", 3], ["contre", "Navigue 3 min à contre", 180], ["style", "Cumule 20 000 pts de figures", 2e4]];
function weekKey() {
  return Math.floor((Date.now() / 864e5 + 3) / 7);
}
function week() {
  const e = weekKey();
  if (!SAVE.week || SAVE.week.k !== e) {
    const t = rng(e * 7 + 3), n = [];
    for (; n.length < 3; ) {
      const s = Math.floor(t() * WPOOL.length);
      n.includes(s) || n.push(s);
    }
    SAVE.week = { k: e, ids: n, p: {}, done: [] };
  }
  return SAVE.week;
}
function weekAdd(e, t) {
  const n = week();
  n.ids.forEach((s, o) => {
    const a = WPOOL[s];
    a[0] !== e || n.done[o] || (n.p[e] = (n.p[e] || 0) + t, n.p[e] >= a[2] && (n.done[o] = 1, earn(500, "DÉFI DE LA SEMAINE"), pop("📅 DÉFI DE LA SEMAINE : " + a[1] + " ✓", true), sfxFanfare()));
  }), Math.random() < 0.02 && saveGame();
}
function weekText() {
  const e = week();
  return "📅 DÉFIS DE LA SEMAINE (500 $ chacun)<br><small>" + e.ids.map((t, n) => {
    const s = WPOOL[t], o = Math.min(s[2], e.p[s[0]] || 0);
    return (e.done[n] ? "✓ " : "") + s[1] + " — " + (s[0] === "dist" ? (o / 1e3).toFixed(1) + "/" + s[2] / 1e3 + " km" : s[0] === "contre" ? Math.floor(o) + "/" + s[2] + " s" : Math.floor(o) + "/" + s[2]);
  }).join(" · ") + "</small>";
}
const _freeUI2 = freeUI;
freeUI = function() {
  _freeUI2(), $("#weekBox").innerHTML = weekText();
};
const _start2 = start;
start = function() {
  return S.runCash = 0, S.trickCash = 0, _start2.apply(this, arguments);
}, showcase = function(e) {
  if (!e || !GK[e[0]]) return;
  const t = GK[e[0]];
  S.showcase = { k: t, prev: SAVE.gear[t], a: 0, rw: e }, SAVE.gear[t] = e[1], applyLook(), Object.assign(S.rig, { st: "up", psi: 0.05, th: 0.5, phi: 0, psiV: 0, grace: 999 }), S.air = false, S.vel = [0, 0, 0], kinematics(), $("#hud").style.visibility = "hidden", $("#ucName").textContent = e[2], $("#ucKind").textContent = "NOUVEAU À LA BOUTIQUE · " + fmtCash(price(e[0], e[1])) + " · TU AS " + fmtCash(SAVE.cash);
  const n = SAVE[e[0]].includes(e[1]);
  $("#ucKeep").textContent = n ? "ÉQUIPER" : "ACHETER ET ÉQUIPER", $("#ucKeep").style.display = n || SAVE.cash >= price(e[0], e[1]) ? "" : "none", $("#ucLater").textContent = n || SAVE.cash >= price(e[0], e[1]) ? "PLUS TARD" : "CONTINUER", show("#finish", 0), $("#unlock").style.display = "flex", sfxFanfare(), confetti(80);
}, $("#ucKeep").onclick = () => {
  const e = S.showcase;
  if (!e) return;
  const t = e.rw[0], n = e.rw[1];
  !SAVE[t].includes(n) && !buy(t, n) || showcaseEnd(true);
}, cashUI();
const MP = { peer: null, host: false, code: "", conns: {}, hostConn: null, peers: {}, me: null, on: false, cfg: { lv: 0, g: "free", wl: 1 }, sendT: 0, status: "", slots: {}, fin: {} }, MPCOL = ["#ff2a8a", "#18e0ff", "#efe2c4", "#8fcfae", "#c9a0ff", "#ffb067"];
CFG.name || (CFG.name = "RIDER" + Math.floor(100 + Math.random() * 900));
function iceServers() {
  const e = [{ urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302", "stun:stun2.l.google.com:19302"] }, { urls: "stun:global.stun.twilio.com:3478" }, { urls: "stun:stun.cloudflare.com:3478" }, { urls: ["turn:openrelay.metered.ca:80", "turn:openrelay.metered.ca:443", "turn:openrelay.metered.ca:443?transport=tcp"], username: "openrelayproject", credential: "openrelayproject" }];
  if (CFG.turn) {
    const [t, n, s] = CFG.turn.split("|");
    t && e.push({ urls: t.split(","), username: n || "", credential: s || "" });
  }
  return e;
}
const peerOpts = () => Object.assign({ debug: 0, config: { iceServers: window.MPTEST ? [] : iceServers(), iceTransportPolicy: "all" } }, window.MPTEST || {});
function mpCode() {
  const e = "ABCDEFGHJKMNPQRSTUVWXYZ";
  let t = "";
  for (let n = 0; n < 4; n++) t += e[Math.floor(Math.random() * e.length)];
  return t;
}
function mpStatus(e, t) {
  MP.status = e;
  const n = $("#mpStatus");
  n && (n.textContent = e, n.style.color = t ? "#d9576a" : "");
}
function mpMe() {
  return { name: (CFG.name || "RIDER").slice(0, 12), fem: SAVE.look.g ? 1 : 0 };
}
function mpSend(e, t) {
  try {
    e && e.open && e.send(t);
  } catch {
  }
}
function mpBroadcast(e, t) {
  for (const n in MP.conns) n !== t && mpSend(MP.conns[n], e);
}
function mpOut(e) {
  MP.host ? mpBroadcast(e) : mpSend(MP.hostConn, e);
}
function mpLeave() {
  try {
    MP.peer && MP.peer.destroy();
  } catch {
  }
  Object.assign(MP, { peer: null, host: false, code: "", conns: {}, hostConn: null, peers: {}, on: false, me: null, fin: {} }), S.mp = false;
}
function mpHost(e) {
  if (typeof Peer > "u") {
    mpStatus("Module réseau introuvable", 1);
    return;
  }
  mpLeave(), MP.host = true, MP.code = mpCode(), mpStatus("Création du salon…");
  const t = new Peer("wr86-" + MP.code, peerOpts());
  MP.peer = t, t.on("open", (n) => {
    MP.me = n, MP.peers[n] = Object.assign(mpMe(), { col: MPCOL[0], me: 1 }), MP.slots[n] = 0, mpStatus("Salon prêt ! Donne le code à tes potes."), mpLobbyUI();
  }), t.on("connection", (n) => {
    n.on("open", () => {
      MP.conns[n.peer] = n;
    }), n.on("data", (s) => mpHostRecv(n, s)), n.on("close", () => mpDrop(n.peer)), n.on("error", () => mpDrop(n.peer));
  }), t.on("error", (n) => {
    if (n.type === "unavailable-id" && (e || 0) < 4) return mpHost((e || 0) + 1);
    mpStatus(mpErr(n), 1);
  }), t.on("disconnected", () => {
    try {
      t.reconnect();
    } catch {
    }
  });
}
function mpDrop(e) {
  if (!MP.peers[e]) return;
  const t = MP.peers[e].name;
  delete MP.peers[e], delete MP.conns[e], MP.host && (mpBroadcast({ t: "bye", id: e }), mpLobbySend()), pop(t + " A QUITTÉ LA PARTIE"), mpLobbyUI();
}
function mpHostRecv(e, t) {
  if (!t || !t.t) return;
  const n = e.peer;
  if (t.t === "hi") {
    if (Object.keys(MP.peers).length >= 6) {
      mpSend(e, { t: "full" });
      return;
    }
    const s = Object.values(MP.peers).map((o) => o.col);
    MP.peers[n] = { name: (t.name || "RIDER").slice(0, 12), num: String(t.num || "").slice(0, 8), fem: t.fem, col: MPCOL.find((o) => !s.includes(o)) || MPCOL[1], buf: [] }, MP.slots[n] = Object.keys(MP.slots).length, sfxUI("ok"), pop(MP.peers[n].name + " A REJOINT LE SALON"), mpLobbySend(), mpLobbyUI(), MP.on && mpSend(e, { t: "go", cfg: MP.cfg, slots: MP.slots, late: 1 });
    return;
  }
  (t.t === "st" || t.t === "ev") && (t.id = n, mpRecv(t), mpBroadcast(t, n));
}
function mpLobbySend() {
  const e = {};
  for (const t in MP.peers) {
    const n = MP.peers[t];
    e[t] = { name: n.name, num: n.num, fem: n.fem, col: n.col };
  }
  mpBroadcast({ t: "lob", pl: e, cfg: MP.cfg, host: MP.me });
}
function mpJoin(e, t) {
  if (typeof Peer > "u") {
    mpStatus("Module réseau introuvable", 1);
    return;
  }
  if (e = (e || "").toUpperCase().replace(/[^A-Z]/g, ""), e.length !== 4) {
    mpStatus("Le code fait 4 lettres", 1);
    return;
  }
  mpLeave(), MP.code = e, mpStatus("Connexion au salon " + e + "…");
  const n = new Peer(void 0, peerOpts());
  MP.peer = n, n.on("open", (s) => {
    MP.me = s;
    const o = n.connect("wr86-" + e, { reliable: true });
    MP.hostConn = o;
    let a = false;
    const i = setTimeout(() => {
      a || (mpStatus("Pas de réponse du salon. Vérifie le code, ou réessaie (en 4G ça peut prendre 10 s).", 1), (t || 0) < 1 && mpJoin(e, (t || 0) + 1));
    }, 14e3);
    o.on("open", () => {
      a = true, clearTimeout(i), mpSend(o, Object.assign({ t: "hi" }, mpMe())), mpStatus("Connecté ! En attente du lancement par l'hôte…"), sfxUI("ok");
    }), o.on("data", (r) => mpClientRecv(r)), o.on("close", () => {
      mpStatus("L'hôte a fermé le salon", 1), MP.on && pop("L'HÔTE A QUITTÉ LA PARTIE", true), MP.hostConn = null;
    }), o.on("error", (r) => mpStatus(mpErr(r), 1));
  }), n.on("error", (s) => mpStatus(mpErr(s), 1)), n.on("disconnected", () => {
    try {
      n.reconnect();
    } catch {
    }
  });
}
function mpErr(e) {
  const t = e && e.type;
  return t === "peer-unavailable" ? "Salon introuvable : vérifie le code (l'hôte doit rester sur l'écran du salon)." : t === "network" || t === "server-error" || t === "socket-error" ? "Pas de connexion au service de mise en relation. Vérifie ton internet et réessaie." : t === "browser-incompatible" ? "Ton navigateur ne gère pas le jeu en ligne (essaie Chrome)." : "Erreur réseau (" + (t || "?") + "). Réessaie.";
}
function mpClientRecv(e) {
  if (!(!e || !e.t)) {
    if (e.t === "lob") {
      for (const t in e.pl) t !== MP.me && (MP.peers[t] = Object.assign(MP.peers[t] || { buf: [] }, e.pl[t]));
      for (const t in MP.peers) !e.pl[t] && t !== MP.me && delete MP.peers[t];
      MP.cfg = e.cfg, mpLobbyUI();
      return;
    }
    if (e.t === "go") {
      MP.cfg = e.cfg, MP.slots = e.slots || {}, mpGo();
      return;
    }
    if (e.t === "end") {
      MP.on && (MP.on = false, toMenu(), go("#multi"), mpLobbyUI());
      return;
    }
    if (e.t === "bye") {
      MP.peers[e.id] && (pop(MP.peers[e.id].name + " A QUITTÉ"), delete MP.peers[e.id]);
      return;
    }
    if (e.t === "full") {
      mpStatus("Salon complet (6 joueurs max).", 1);
      return;
    }
    (e.t === "st" || e.t === "ev") && mpRecv(e);
  }
}
function mpRecv(e) {
  const t = MP.peers[e.id];
  if (t) {
    if (e.t === "st") {
      t.buf = t.buf || [], t.buf.push([performance.now(), e]), t.buf.length > 12 && t.buf.shift(), t.score = e.sc, t.cp = e.cp;
      return;
    }
    e.t === "ev" && (e.k === "trick" && pop(t.name + " : " + e.n + " +" + e.p), e.k === "fin" && (t.fin = e.v, MP.fin[e.id] = e.v, S.game === "race" && MP.on && RACE.order.push({ name: t.name, time: e.v }), pop("🏁 " + t.name + " A FINI" + (S.game === "race" ? " EN " + fmt(e.v) : " · " + e.v + " PTS"))));
  }
}
function mpState() {
  const e = S.loop || {};
  return { t: "st", x: +S.pos[0].toFixed(2), y: +S.pos[1].toFixed(2), z: +S.pos[2].toFixed(2), yaw: +S.yaw.toFixed(3), side: S.side, sS: +(S.sS || S.side).toFixed(2), rot: e.type ? +(e.ang * (e.type > 0 ? 1 : -1)).toFixed(2) : 0, spin: S.aj && S.aj.ang ? +S.aj.ang.toFixed(2) : 0, up: S.rig.st === "up" ? 1 : 0, sc: Math.round(S.game === "style" ? ST.score : 0), cp: S.cp || 0 };
}
function mpTick(e) {
  !MP.on || S.mode !== "play" || (MP.sendT -= e, MP.sendT <= 0 && (MP.sendT = 0.1, mpOut(Object.assign(mpState(), { id: MP.me }))));
}
function mpInterp(e) {
  const t = e.buf;
  if (!t || !t.length) return null;
  const n = performance.now() - 130;
  let s = t.length - 1;
  for (; s > 0 && t[s - 1][0] > n; ) s--;
  const o = t[s], a = t[Math.max(0, s - 1)];
  if (a === o || o[0] === a[0]) return o[1];
  const i = clamp((n - a[0]) / (o[0] - a[0]), 0, 1.2), r = a[1], c = o[1];
  return { x: lerp(r.x, c.x, i), y: lerp(r.y, c.y, i), z: lerp(r.z, c.z, i), yaw: r.yaw + wrapA(c.yaw - r.yaw) * i, side: c.side, sS: lerp(r.sS, c.sS, i), rot: lerp(r.rot, c.rot, i), spin: lerp(r.spin, c.spin, i) };
}
function mpDraw(e) {
  if (MP.on) for (const t in MP.peers) {
    if (t === MP.me) continue;
    const n = MP.peers[t], s = mpInterp(n);
    s && (n.cur = s, drawRider({ x: s.x, z: s.z, y: Math.max(s.y, waveH(s.x, s.z, e)), yaw: s.yaw, side: s.side, sS: s.sS, rot: s.rot, spin: s.spin, fem: n.fem }, hx0(n.col), 1, false));
  }
}
function mpProj(e, t, n) {
  const s = window.LASTVP;
  if (!s) return null;
  const o = e[0], a = e[1], i = e[2], r = s[3] * o + s[7] * a + s[11] * i + s[15];
  return r < 0.5 ? null : [((s[0] * o + s[4] * a + s[8] * i + s[12]) / r * 0.5 + 0.5) * t, (1 - ((s[1] * o + s[5] * a + s[9] * i + s[13]) / r * 0.5 + 0.5)) * n];
}
function mpHUD(e, t, n, s) {
  if (MP.on) {
    e.save(), e.textAlign = "center", e.font = "700 9px " + s;
    for (const o in MP.peers) {
      if (o === MP.me) continue;
      const a = MP.peers[o];
      if (!a.cur) continue;
      const i = mpProj([a.cur.x, a.cur.y + 3.4, a.cur.z], t, n);
      if (!i || i[0] < 0 || i[0] > t || i[1] < 0 || i[1] > n) continue;
      const r = Math.round(Math.hypot(a.cur.x - S.pos[0], a.cur.z - S.pos[2]));
      e.fillStyle = a.col, e.fillText(a.name + (a.num ? " #" + a.num : "") + (r > 40 ? " · " + r + " m" : ""), i[0], i[1]);
    }
    if (S.game === "style") {
      const o = [[CFG.name, Math.round(ST.score), 1], ...Object.keys(MP.peers).filter((a) => a !== MP.me).map((a) => [MP.peers[a].name, MP.peers[a].score || 0, 0])].sort((a, i) => i[1] - a[1]);
      e.textAlign = "right", o.forEach((a, i) => {
        e.font = (a[2] ? "900 " : "700 ") + "10px " + s, e.fillStyle = a[2] ? "#efe2c4" : "rgba(255,255,255,.7)", e.fillText(i + 1 + ". " + a[0] + "  " + a[1], t - 160, 84 + i * 14);
      });
    }
    e.restore();
  }
}
function mpGo() {
  MP.on = true, MP.fin = {};
  for (const s in MP.peers) MP.peers[s].buf = [], MP.peers[s].fin = null, MP.peers[s].score = 0;
  const e = MP.cfg;
  S.camp = null, S.daily = null, S.lv = e.lv, S.wl = e.wl, S.game = e.g, S.from = "#multi", S.mp = true, start(), AI.length = 0, RIV.on = false;
  const t = MP.slots[MP.me] || 0, n = (t % 2 ? 1 : -1) * Math.ceil(t / 2) * 9;
  if (S.game === "race") {
    const s = LVL;
    S.pos = findFree(S.pos[0] + s.lineT[0] * n, S.pos[2] + s.lineT[1] * n, 5);
  } else if (S.game !== "sky") {
    const s = [Math.cos(S.yaw), 0, -Math.sin(S.yaw)];
    S.pos = findFree(S.pos[0] + s[0] * n, S.pos[2] + s[2] * n, 5);
  }
  pop("MULTIJOUEUR · " + Object.keys(MP.peers).length + " JOUEURS", true);
}
function mpLaunch() {
  MP.host && (MP.cfg = { lv: MP.cfg.lv, g: MP.cfg.g, wl: MP.cfg.wl, ci: MP.cfg.ci || 0 }, mpBroadcast({ t: "go", cfg: MP.cfg, slots: MP.slots }), mpGo());
}
const _finishMP = finishGame;
finishGame = function() {
  const e = S.mode;
  if (_finishMP.apply(this, arguments), !MP.on || S.mode !== "finish" || e === "finish") return;
  const t = S.game === "race" ? S.raceT : Math.round(ST.score);
  if (mpOut({ t: "ev", k: "fin", v: t, id: MP.me }), S.game === "style") {
    const n = [[CFG.name, t, 1], ...Object.keys(MP.peers).filter((o) => o !== MP.me).map((o) => [MP.peers[o].name, MP.peers[o].score || 0, 0])].sort((o, a) => a[1] - o[1]);
    $("#fT").textContent = n[0][2] ? "🏆 TU GAGNES LA BATTLE !" : n[0][0] + " GAGNE LA BATTLE";
    const s = $("#fTab");
    n.forEach((o, a) => {
      const i = document.createElement("div");
      i.className = "trow" + (o[2] ? " me" : ""), i.innerHTML = "<span>" + (a + 1) + ". " + o[0] + "</span><b>" + o[1] + " pts</b>", s.prepend(i);
    });
  }
  $("#bNext").style.display = "none";
};
const _toMenuMP = toMenu;
toMenu = function() {
  const e = _toMenuMP.apply(this, arguments);
  return MP.on && (MP.on = false, S.mp = false, MP.host && mpBroadcast({ t: "end" })), e;
};
const _updMP = update;
update = function(e) {
  _updMP(e), mpTick(e);
};
function mpLobbyUI() {
  const e = $("#mpLobby");
  if (!e) return;
  const t = !!MP.code && (MP.host || MP.hostConn);
  if ($("#mpHome").style.display = t ? "none" : "", e.style.display = t ? "" : "none", !t) return;
  $("#mpCode").textContent = MP.code;
  const n = $("#mpPlayers");
  n.innerHTML = "";
  for (const a in MP.peers) {
    const i = MP.peers[a], r = el("div", "shrow", "");
    r.innerHTML = '<span class="nm" style="color:' + i.col + '">' + (a === MP.me ? "★ " : "") + i.name + (MP.host && a === MP.me || !MP.host && MP.hostConn && a === "wr86-" + MP.code ? " (hôte)" : "") + "</span>", n.appendChild(r);
  }
  const s = MP.cfg, o = { free: "BALADE LIBRE", race: "RÉGATE", style: "BATTLE FREESTYLE (1 min 30)", sky: "☁ SKY RACE (objets)", skycup: "🏆 COUPE SKY (4 courses)", koth: "👑 ROI DE LA ZONE (2 min)" };
  if ($("#mpCfg").textContent = o[s.g] + (s.g === "sky" || s.g === "skycup" ? " · LES ÎLES DU CIEL" : " · " + LEVELS[s.lv].name + " · VENT " + WINDS[s.wl].n), $("#mpHostOpts").style.display = MP.host ? "" : "none", $("#mpLaunch").style.display = MP.host ? "" : "none", $("#mpWait").style.display = MP.host ? "none" : "", MP.host) {
    const a = $("#mpModes");
    a.innerHTML = "";
    for (const c of ["free", "race", "style", "koth", "sky", "skycup"]) {
      const l = el("button", "small" + (s.g === c ? "" : " alt"), o[c]);
      l.onclick = () => {
        MP.cfg.g = c, mpLobbySend(), mpLobbyUI();
      }, a.appendChild(l);
    }
    const i = $("#mpSpots");
    i.innerHTML = "", $("#mpSpots").style.display = $("#mpWind").style.display = s.g === "sky" || s.g === "skycup" ? "none" : "", LEVELS.forEach((c, l) => {
      if (c.only || c.chan) return;
      const f = el("button", "small" + (s.lv === l ? "" : " alt"), c.name);
      f.onclick = () => {
        MP.cfg.lv = l, mpLobbySend(), mpLobbyUI();
      }, i.appendChild(f);
    });
    const r = $("#mpWind");
    r.innerHTML = "", WINDS.forEach((c, l) => {
      const f = el("button", "small" + (s.wl === l ? "" : " alt"), c.n);
      f.onclick = () => {
        MP.cfg.wl = l, mpLobbySend(), mpLobbyUI();
      }, r.appendChild(f);
    });
  }
}
function mpLink(e) {
  return location.origin + location.pathname + "#j=" + e;
}
$("#mMulti").onclick = () => {
  go("#multi"), $("#mpName").value = CFG.name, mpLobbyUI();
}, $("#mpBack").onclick = () => {
  MP.code && !confirm("Quitter le salon ?") || (mpLeave(), go("#menu"));
}, $("#mpCreate").onclick = () => {
  CFG.name = ($("#mpName").value || CFG.name).toUpperCase().slice(0, 12), saveCfg(), startAudio(), mpHost();
}, $("#mpJoinB").onclick = () => {
  CFG.name = ($("#mpName").value || CFG.name).toUpperCase().slice(0, 12), saveCfg(), startAudio(), mpJoin($("#mpJoinCode").value);
}, $("#mpLaunch").onclick = () => mpLaunch(), $("#mpShare").onclick = () => {
  const e = "Rejoins mon salon Wind Rider '86 ! Code : " + MP.code + "  " + mpLink(MP.code);
  navigator.share ? navigator.share({ text: e }).catch(() => {
  }) : (navigator.clipboard && navigator.clipboard.writeText(e), pop("LIEN COPIÉ"));
}, $("#mpLeave").onclick = () => {
  mpLeave(), mpStatus(""), mpLobbyUI();
};
async function gzB64(e) {
  if (typeof CompressionStream > "u") return "r" + btoa(unescape(encodeURIComponent(e)));
  const t = new Blob([e]).stream().pipeThrough(new CompressionStream("deflate-raw")), n = new Uint8Array(await new Response(t).arrayBuffer());
  let s = "";
  for (const o of n) s += String.fromCharCode(o);
  return "z" + btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
async function unB64(e) {
  if (e[0] === "r") return decodeURIComponent(escape(atob(e.slice(1))));
  let t = e.slice(1).replace(/-/g, "+").replace(/_/g, "/");
  for (; t.length % 4; ) t += "=";
  const n = atob(t), s = new Uint8Array(n.length);
  for (let a = 0; a < n.length; a++) s[a] = n.charCodeAt(a);
  const o = new Blob([s]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return await new Response(o).text();
}
async function ghostShare(e, t, n) {
  const s = (e === "race" ? "wr3_ghr_" : "wr3_gh_") + t + "_" + n, o = jget(s, null), a = SAVE.best[(e === "race" ? "rc_" : "") + t + "_" + n] || SAVE.best[t + "_" + n];
  if (!o || !o.length) {
    pop("PAS ENCORE DE FANTÔME ICI : FAIS D'ABORD UN CHRONO", true);
    return;
  }
  const i = { v: 1, n: CFG.name, m: e, l: t, w: n, t: a || o.length * 0.25, g: o.filter((f, u) => u % 2 === 0) }, r = await gzB64(JSON.stringify(i)), c = location.origin + location.pathname + "#g=" + r, l = "Bats mon fantôme sur Wind Rider '86 ! " + (e === "race" ? "Régate" : "Chrono") + " à " + LEVELS[LVI(t)].name + " en " + fmt(i.t) + " → " + c;
  if (navigator.share) navigator.share({ text: l }).catch(() => {
  });
  else try {
    await navigator.clipboard.writeText(l), pop("LIEN DU DÉFI COPIÉ", true);
  } catch {
    prompt("Copie ce lien :", c);
  }
}
async function ghostImport(e) {
  try {
    const t = JSON.parse(await unB64(e));
    if (!t || !t.g) throw 0;
    const n = [];
    for (let s = 0; s < t.g.length; s++) if (n.push(t.g[s]), s < t.g.length - 1) {
      const o = t.g[s], a = t.g[s + 1];
      n.push([(o[0] + a[0]) / 2, (o[1] + a[1]) / 2, o[2] + wrapA((a[2] - o[2]) / 100) * 50, o[3]]);
    }
    return t.g = n, SAVE.fghost = t, saveGame(), t;
  } catch {
    return pop("LIEN DE DÉFI ILLISIBLE", true), null;
  }
}
function ghostChallenge(e) {
  S.camp = null, S.daily = null, S.lv = LVI(e.l), S.wl = e.w, S.game = (e.m === "race", "chrono"), S.from = "#multi", S.fghost = e, start();
}
const _ghostReset = ghostReset;
ghostReset = function() {
  _ghostReset(), S.fghost && LVL.id === S.fghost.l && (GH.play = S.fghost.g, pop("👻 FANTÔME DE " + S.fghost.n + " · " + fmt(S.fghost.t) + " À BATTRE", true));
};
const _startFG = start;
start = function() {
  const e = S.fghost, t = _startFG.apply(this, arguments);
  return e || (S.fghost = null), t;
};
const _toMenuFG = toMenu;
toMenu = function() {
  return S.fghost = null, _toMenuFG.apply(this, arguments);
}, $("#mpGhostShare").onclick = () => {
  const e = LEVELS[S.lv] && !LEVELS[S.lv].only ? LEVELS[S.lv] : LEVELS[0];
  ghostShare("chrono", e.id, S.wl || 1);
}, $("#mpGhostPlay").onclick = () => {
  const e = SAVE.fghost;
  e ? ghostChallenge(e) : pop("AUCUN DÉFI REÇU : OUVRE LE LIEN QU'ON T'A ENVOYÉ", true);
};
function mpGhostUI() {
  const e = SAVE.fghost, t = $("#mpGhostPlay");
  t.innerHTML = e ? "👻 RELEVER LE DÉFI DE " + e.n + "<small>Chrono à " + LEVELS[LVI(e.l)].name + " en " + fmt(e.t) + "</small>" : "👻 AUCUN DÉFI REÇU<small>Ouvre le lien qu'un pote t'envoie</small>";
  const n = LEVELS[S.lv] && !LEVELS[S.lv].only ? LEVELS[S.lv] : LEVELS[0];
  $("#mpGhostShare").innerHTML = "📤 PARTAGER MON FANTÔME<small>Ton meilleur chrono à " + n.name + " (choisis le spot dans Mode libre)</small>";
}
const _goMP = go;
go = function(e) {
  _goMP(e), e === "#multi" && (mpGhostUI(), mpLobbyUI());
}, (async () => {
  const e = location.hash;
  if (e.startsWith("#j=")) MP.pendJoin = e.slice(3), history.replaceState(null, "", location.pathname + location.search);
  else if (e.startsWith("#g=")) {
    const t = await ghostImport(e.slice(3));
    history.replaceState(null, "", location.pathname + location.search), t && (MP.pendGhost = t);
  }
})();
const _titleGo = typeof titleGo == "function" ? titleGo : null;
setInterval(() => {
  if (S.mode === "menu" && document.querySelector("#menu").style.display !== "none") if (MP.pendJoin) {
    const e = MP.pendJoin;
    MP.pendJoin = null, go("#multi"), $("#mpJoinCode").value = e, $("#mpName").value = CFG.name, mpStatus("Invitation reçue : touche « REJOINDRE ».");
  } else MP.pendGhost && (MP.pendGhost = null, go("#multi"), pop("👻 DÉFI REÇU ! TOUCHE « RELEVER LE DÉFI »", true));
}, 700), $("#mpTurn").value = CFG.turn || "", $("#mpTurn").onchange = () => {
  CFG.turn = $("#mpTurn").value.trim(), saveCfg();
};
const SKY = { on: false, prog: 0, fallT: 0, item: null, boostT: 0, shieldT: 0, glideT: 0, slowT: 0, mines: [], arrows: [], blasts: [], bots: [], fin: [], t: 0, go: 0, place: 1, lastCP: 0, rampJ: 0, boxT: 0 }, ITEMS_SKY = [{ k: "blast", ic: "💨", n: "SOUFFLE", d: "Pousse tout le monde autour de toi" }, { k: "turbo", ic: "🚀", n: "TURBO NÉON", d: "Grosse accélération 3 s" }, { k: "arrow", ic: "🏹", n: "HARPON", d: "Tiré devant toi : ralentit celui qu'il touche" }, { k: "shield", ic: "🛡", n: "BOUCLIER", d: "Te protège d'une attaque (10 s)" }, { k: "mine", ic: "🌀", n: "TOURBILLON", d: "Piège posé derrière toi" }, { k: "glide", ic: "🪂", n: "PLANEUR", d: "Tu ne peux plus tomber dans le vide (6 s)" }], SKYCOL = [hx0("#18e0ff"), hx0("#efe2c4"), hx0("#8fcfae"), hx0("#c9a0ff")];
function skyProg(e, t) {
  const n = chanNear(e, t);
  return n ? n.i + n.t : 0;
}
function skyGive(e) {
  const t = e === null ? skyPlace() : e.place || 2, n = 1 + SKY.bots.length + (MP.on ? Object.keys(MP.peers).length - 1 : 0), s = t >= n && n > 1 ? [1, 3, 2, 1, 1, 3] : t === 1 ? [2, 1, 2, 3, 3, 1] : [2, 2, 2, 2, 2, 2];
  let o = s.reduce((i, r) => i + r, 0), a = Math.random() * o;
  for (let i = 0; i < 6; i++) if (a -= s[i], a <= 0) return ITEMS_SKY[i].k;
  return "turbo";
}
function skyItemUI() {
  const e = $("#itemBtn");
  if (!e) return;
  const t = ITEMS_SKY.find((n) => n.k === SKY.item);
  e.innerHTML = t ? "<span>" + t.ic + "</span><small>" + t.n + "</small>" : "<span>·</span><small>OBJET</small>", e.classList.toggle("has", !!t);
}
function skyUse() {
  const e = SKY.item;
  if (!e || S.mode !== "play" || SKY.go > 0) return;
  SKY.item = null, skyItemUI(), sfxUI("ok"), vib(30);
  const t = [Math.sin(S.yaw), Math.cos(S.yaw)];
  if (e === "turbo") SKY.boostT = 3, pop("🚀 TURBO !"), sfxWhoosh();
  else if (e === "shield") SKY.shieldT = 10, pop("🛡 BOUCLIER ACTIVÉ");
  else if (e === "glide") SKY.glideT = 6, pop("🪂 PLANEUR : LE VIDE NE TE FAIT PLUS PEUR (6 s)");
  else if (e === "blast") {
    const n = { x: S.pos[0], z: S.pos[2], t: 0, own: MP.me || "me" };
    SKY.blasts.push(n), skyBlastHit(n), mpOut({ t: "ev", k: "blast", x: n.x, z: n.z, id: MP.me }), sfxThunder(), S.shake = 0.3;
  } else if (e === "arrow") {
    const n = { x: S.pos[0] + t[0] * 3, z: S.pos[2] + t[1] * 3, dx: t[0], dz: t[1], t: 0, own: MP.me || "me" };
    SKY.arrows.push(n), mpOut({ t: "ev", k: "arrow", x: n.x, z: n.z, dx: n.dx, dz: n.dz, id: MP.me }), sfxWhoosh();
  } else if (e === "mine") {
    const n = { x: S.pos[0] - t[0] * 4, z: S.pos[2] - t[1] * 4, t: 0, own: MP.me || "me", id: Math.random().toString(36).slice(2, 7) };
    SKY.mines.push(n), mpOut({ t: "ev", k: "mine", x: n.x, z: n.z, mid: n.id, id: MP.me }), pop("🌀 TOURBILLON POSÉ");
  }
}
function skyBlastHit(e) {
  for (const t of SKY.bots) {
    const n = t.x - e.x, s = t.z - e.z, o = Math.hypot(n, s);
    if (o < 18 && o > 0.1 && !(t.shieldT > 0)) {
      const a = (18 - o) / 18 * 16;
      t.push = [n / o * a, s / o * a], t.slowT = 1;
    } else o < 18 && t.shieldT > 0 && (t.shieldT = 0);
  }
}
function skyHitMe(e, t, n) {
  if (SKY.shieldT > 0) {
    SKY.shieldT = 0, pop("🛡 BOUCLIER : ATTAQUE BLOQUÉE !", true), sfxUI("back");
    return;
  }
  e === "blast" && (S.vel[0] += t * 15, S.vel[2] += n * 15, S.shake = 0.5, pop("💨 SOUFFLÉ !", true), vib([50, 30, 50])), e === "arrow" && (SKY.slowT = 2.5, S.vel[0] *= 0.35, S.vel[2] *= 0.35, pop("🏹 TOUCHÉ PAR UN HARPON !", true), sfxCrash(), vib([60, 30, 60])), e === "mine" && (SKY.slowT = 2, S.vel[0] *= 0.2, S.vel[2] *= 0.2, S.omega = (S.omega || 0) + 6, pop("🌀 PRIS DANS LE TOURBILLON !", true), sfxSplash(1), vib(80));
}
function skyNet(e) {
  if (!SKY.on) return;
  const t = S.pos;
  if (e.k === "blast") {
    SKY.blasts.push({ x: e.x, z: e.z, t: 0, own: e.id });
    const n = t[0] - e.x, s = t[2] - e.z, o = Math.hypot(n, s);
    o < 18 && o > 0.1 && skyHitMe("blast", n / o * (18 - o) / 18, s / o * (18 - o) / 18);
  }
  e.k === "arrow" && SKY.arrows.push({ x: e.x, z: e.z, dx: e.dx, dz: e.dz, t: 0, own: e.id }), e.k === "mine" && SKY.mines.push({ x: e.x, z: e.z, t: 0, own: e.id, id: e.mid }), e.k === "mgone" && (SKY.mines = SKY.mines.filter((n) => n.id !== e.mid)), e.k === "hitmsg" && e.v === MP.me && pop("🎯 TU AS TOUCHÉ " + (MP.peers[e.id] ? MP.peers[e.id].name : "") + " !");
}
const _mpRecvSky = mpRecv;
mpRecv = function(e) {
  if (e && e.t === "ev" && ["blast", "arrow", "mine", "mgone", "hitmsg"].includes(e.k)) {
    skyNet(e);
    return;
  }
  return e && e.t === "st" && MP.peers[e.id] && (MP.peers[e.id].prog = e.pr), _mpRecvSky(e);
};
const _mpStateSky = mpState;
mpState = function() {
  const e = _mpStateSky();
  return e.pr = +SKY.prog.toFixed(2), e.sh = SKY.shieldT > 0 ? 1 : 0, e;
};
function skyFallCheck() {
  return SKY.glideT > 0 || SKY.fallT > 0 || SKY.go > 0 || skyOn(S.pos[0], S.pos[2]) || S.air && S.pos[1] > 0.4 ? false : (SKY.fallT = 1e-3, S.air = true, pop("AAAAH ! DANS LE VIDE !", true), sfxWhoosh(), vib([100, 50, 100]), true);
}
function skyRing(e, t, n, s, o, a, i) {
  let c = null;
  for (let l = 0; l <= 14; l++) {
    const f = l / 14 * 6.283 + i, u = [e + Math.cos(f) * s, t, n + Math.sin(f) * s];
    c && seg(c, u, 0.18, 0.18, o, a, 1), c = u;
  }
}
const _updSky = update;
update = function(e) {
  if (S.game === "sky" && S.mode === "play" && SKY.on) {
    if (SKY.fallT > 0) {
      skyFallTick(e);
      return;
    }
    _updSky(e), SKY.go > 0 && SKY.hold && (S.pos[0] = SKY.hold[0], S.pos[2] = SKY.hold[2], S.vel = [0, 0, 0], S.omega = 0, S.yaw = SKY.yaw0 == null ? Math.PI / 2 : SKY.yaw0), S.mode === "play" && (skyTick(e), SKY.go <= 0 && skyFallCheck());
    return;
  }
  _updSky(e);
};
const _startSky = start;
start = function() {
  const e = _startSky.apply(this, arguments);
  return S.game === "sky" ? skyInit() : (SKY.on = false, $("#itemBtn").style.display = "none"), e;
};
const _toMenuSky = toMenu;
toMenu = function() {
  return SKY.on = false, $("#itemBtn").style.display = "none", _toMenuSky.apply(this, arguments);
};
const _trickSky = trick;
trick = function(e, t) {
  const n = _trickSky(e, t);
  if (SKY.on && S.mode === "play") {
    const s = Math.min(3.5, 1 + t / 500);
    SKY.boostT = Math.max(SKY.boostT, s), pop("🚀 FIGURE = TURBO " + s.toFixed(1) + " s");
  }
  return n;
}, $("#itemBtn").addEventListener("pointerdown", (e) => {
  e.preventDefault(), e.stopPropagation(), skyUse();
}), $("#bSky").onclick = () => skyStart();
const _mpGoSky = mpGo;
mpGo = function() {
  MP.cfg.g === "sky" && (MP.cfg.lv = LVI("sky")), _mpGoSky();
};
const SKY_IDS = ["sky", "sky2", "sky3"];
function skyN() {
  return LVL.chan.cl.length - 1;
}
function skyGapAt(e, t) {
  return (LVL.gaps || []).some((n) => n.i === e && t >= n.a - 0.02 && t <= n.b + 0.02);
}
function skyOn(e, t) {
  const n = LVL;
  if (!n.chan) return true;
  const s = chanNear(e, t);
  if (s && s.d < s.hw + 0.6 && !skyGapAt(s.i, s.t)) return true;
  for (const o of n.pads || []) if (Math.hypot(e - o[0], t - o[1]) < o[2] + 0.6) return true;
  return false;
}
function skyShorts() {
  return (LVL.shorts || []).map((e) => ({ A: e.pt || [e.x, e.z0], B: e.to || [e.x1 != null ? e.x1 : e.x, e.z1] }));
}
function skySigns() {
  const e = LVL;
  if (e.signs) return e.signs;
  const t = e.chan, n = t.cl.length, s = [];
  for (let o = 1; o < n - 2; o++) {
    const a = t.tan[o - 1], i = t.tan[o + 2], r = a[0] * i[1] - a[1] * i[0];
    if (a[0] * i[0] + a[1] * i[1] < 0.35) {
      const l = chanAt(e, o - 1, 0.2);
      s.some((f) => Math.hypot(f.x - l.x, f.z - l.z) < 50) || s.push({ x: l.x, z: l.z, T: l.T, N: l.N, hw: l.hw, k: r > 0 ? "L" : "R" });
    }
  }
  for (const o of e.gaps || []) {
    const a = chanAt(e, o.i, Math.max(0, o.a - 0.45));
    s.push({ x: a.x, z: a.z, T: a.T, N: a.N, hw: a.hw, k: "J" });
  }
  for (const o of skyShorts()) s.push({ x: o.A[0], z: o.A[1], T: [0, 1], N: [1, 0], hw: 6, k: "S" });
  return e.signs = s;
}
function skyStart(e, t) {
  t ? SKY.cup = { list: ["sky", "sky2", "sky3", "sky"], i: 0, pts: {} } : t === false && (SKY.cup = null), e = e || (SKY.cup ? SKY.cup.list[SKY.cup.i] : "sky"), S.camp = null, S.daily = null, S.lv = LVI(e), S.wl = 1, S.game = "sky", S.from = MP.on ? "#multi" : "#free", show("#skyPanel", 0), start();
}
function skyInit() {
  const e = LVL, t = e.chan;
  Object.assign(SKY, { wd: null, on: true, prog: 0, seg: 0, lap: 0, fallT: 0, item: null, boostT: 0, shieldT: 0, glideT: 0, slowT: 0, mines: [], arrows: [], blasts: [], fin: [], t: 0, go: 3.5, place: 1, lastCP: 0, rockCD: 0, rec: [], recT: 0 });
  for (const c of e.boxes || []) c.t = 0;
  const n = MP.on && MP.slots[MP.me] || 0, s = [0, -7, 7, -3.5, 3.5, -10][n % 6], o = chanAt(e, 0, 0.04);
  S.pos = [o.x + o.N[0] * s, 0, o.z + o.N[1] * s], S.yaw = Math.atan2(o.T[0], o.T[1]), SKY.hold = S.pos.slice(), SKY.yaw0 = S.yaw, S.vel = [0, 0, 0], AI.length = 0, RIV.on = false;
  const a = CFG.botLv == null ? 1 : CFG.botLv, i = [5.6, 6.3, 7.3][a];
  if (SKY.bots = MP.on ? [] : [0, 1, 2].map((c) => {
    const l = [-7, 7, -3.5][c], f = chanAt(e, 0, 0.01);
    return { name: ["ZIGGY", "LOLA", "MAX"][c], col: SKYCOL[c + 1], lane: l, x: f.x + f.N[0] * l, z: f.z + f.N[1] * l, y: 0, yaw: S.yaw, prog: 0, seg: 0, lap: 0, spd: i + c * 0.3, item: null, useT: (a === 0 ? 6 : 3) + Math.random() * 4, slowT: 0, boostT: 0, shieldT: 0, jump: null, fall: 0, fin: null, rot: 0 };
  }), SKY.ghost = MP.on ? null : jget("sky_gh_" + e.id, null), e.magicWind) {
    const c = chanAt(e, 0, 0.04);
    SKY.wd = [-c.T[1], c.T[0]];
  }
  const r = e.name + (e.laps > 1 ? " · " + e.laps + " TOURS" : "") + (SKY.cup ? " · COUPE " + (SKY.cup.i + 1) + "/" + SKY.cup.list.length : "");
  pop("☁ " + r, true), setTimeout(() => {
    SKY.on && S.mode === "play" && pop("🎁 Boîtes = objets · bouton rond à droite pour les utiliser · ne tombe pas !", true);
  }, 2600), $("#itemBtn").style.display = "flex", skyItemUI();
}
function skyPlace() {
  const e = SKY.fin.includes("me") ? -1 : SKY.prog;
  let t = 1;
  for (const n of SKY.bots) (n.fin != null || n.prog > e && e >= 0) && t++;
  if (MP.on) for (const n in MP.peers) {
    if (n === MP.me) continue;
    const s = MP.peers[n];
    (s.fin != null || (s.prog || 0) > e && e >= 0) && t++;
  }
  return t;
}
function skyTick(e) {
  const t = LVL, n = skyN(), s = t.laps || 1;
  SKY.t += e, SKY.go > 0 && (SKY.go -= e, Math.ceil(SKY.go) !== Math.ceil(SKY.go + e) && SKY.go > 0 && sfxBeep(440), SKY.go <= 0 && (sfxBeep(880), pop("GO !", true)));
  const o = Math.hypot(S.vel[0], S.vel[2]), a = [Math.sin(S.yaw), Math.cos(S.yaw)], i = skyProg(S.pos[0], S.pos[2]);
  if (skyOn(S.pos[0], S.pos[2]) && !S.air && SKY.go <= 0 && (s > 1 && SKY.seg > n - 2 && i < 1.5 ? (SKY.lap++, SKY.seg = i, SKY.lastCP = 0, SKY.lap < s && (pop("🔁 TOUR " + (SKY.lap + 1) + "/" + s, true), sfxFanfare())) : i > SKY.seg - 1.2 && i < SKY.seg + 6 && (SKY.seg = Math.max(SKY.seg, i), SKY.lastCP = Math.max(SKY.lastCP, Math.floor(SKY.seg)))), SKY.prog = SKY.lap * n + SKY.seg, t.magicWind) {
    const l = chanNear(S.pos[0], S.pos[2]), f = chanAt(t, l.i, l.t), u = [-f.T[1], f.T[0]];
    SKY.wd || (SKY.wd = u.slice()), SKY.wd[0] = damp(SKY.wd[0], u[0], 1.5, e), SKY.wd[1] = damp(SKY.wd[1], u[1], 1.5, e);
    const p = Math.hypot(SKY.wd[0], SKY.wd[1]) || 1;
    SKY.wd[0] /= p, SKY.wd[1] /= p;
  }
  if ((s > 1 ? SKY.lap >= s : SKY.seg >= n - 0.06) && !SKY.fin.includes("me") && SKY.go <= 0) {
    SKY.fin.push("me"), S.skyT = SKY.t - 3.5, skyFinish();
    return;
  }
  SKY.go <= 0 && (SKY.recT -= e, SKY.recT <= 0 && (SKY.recT = 0.25, SKY.rec.push([Math.round(S.pos[0] * 10), Math.round(S.pos[2] * 10), Math.round(S.yaw * 100)])));
  for (const l of ["boostT", "shieldT", "glideT", "slowT", "rockCD"]) SKY[l] > 0 && (SKY[l] -= e);
  if (SKY.boostT > 0 && !S.air && o > 2) {
    const l = Math.min(6, 14 - o * 0.4) * e;
    S.vel[0] += a[0] * l, S.vel[2] += a[1] * l;
  }
  if (SKY.slowT > 0 && !S.air) {
    const l = 1 - 1.6 * e;
    S.vel[0] *= l, S.vel[2] *= l;
  }
  const c = S.time;
  for (const l of t.geysers || []) {
    const f = (c + l.ph) % 4 < 1;
    f && !S.air && Math.hypot(S.pos[0] - l.x, S.pos[2] - l.z) < 2.8 && (launch(9.5, "pop"), S.pos[1] += 1, pop("⛲ GEYSER ! FAIS UNE FIGURE !"), sfxSplash(1));
    for (const u of SKY.bots) f && !u.jump && Math.hypot(u.x - l.x, u.z - l.z) < 2.8 && (u.jump = { t: 0, d: 1.8, x0: u.x, z0: u.z, x1: u.x, z1: u.z, h: 7, loop: Math.random() < 0.5, inplace: 1 });
  }
  for (const l of t.currents || []) {
    const f = Math.hypot(S.pos[0] - l.x, S.pos[2] - l.z);
    if (f < l.r && !S.air) {
      const u = Math.min(1, (l.r - f) / 2.5);
      S.vel[0] += l.dx * l.s * 2.2 * e * u, S.vel[2] += l.dz * l.s * 2.2 * e * u;
    }
  }
  for (const l of t.flyrocks || []) {
    const f = Math.sin(c * 0.45 + l.ph);
    if (l.x = l.cx + l.nx * l.amp * f, l.z = l.cz + l.nz * l.amp * f, SKY.rockCD <= 0 && Math.hypot(S.pos[0] - l.x, S.pos[2] - l.z) < l.r + 1.3 && S.pos[1] < 4) if (SKY.rockCD = 1.5, SKY.shieldT > 0) SKY.shieldT = 0, pop("🛡 ROCHER BLOQUÉ !");
    else {
      S.vel[0] *= 0.25, S.vel[2] *= 0.25;
      const u = S.pos[0] - l.x, p = S.pos[2] - l.z, b = Math.hypot(u, p) || 1;
      S.vel[0] += u / b * 5, S.vel[2] += p / b * 5, pop("🪨 ROCHER VOLANT !", true), sfxCrash(), vib([60, 30, 60]), S.shake = 0.5;
    }
    for (const u of SKY.bots) Math.hypot(u.x - l.x, u.z - l.z) < l.r + 1.3 && !u.jump && !(u.rockCD > 0) && (u.rockCD = 1.5, u.slowT = 1.5);
  }
  for (const l of t.boxes || []) {
    if (l.t > 0) {
      l.t -= e;
      continue;
    }
    if (Math.hypot(S.pos[0] - l.x, S.pos[2] - l.z) < 2.6 && S.pos[1] < 3 && (l.t = 3, !SKY.item)) {
      SKY.item = skyGive(null), skyItemUI();
      const f = ITEMS_SKY.find((u) => u.k === SKY.item);
      pop(f.ic + " " + f.n + " — " + f.d), sfxDing(), vib(25);
    }
    for (const f of SKY.bots) !f.item && Math.hypot(f.x - l.x, f.z - l.z) < 2.6 && (l.t = 3, f.item = skyGive(f));
  }
  for (const l of SKY.arrows) {
    l.t += e, l.x += l.dx * 32 * e, l.z += l.dz * 32 * e, l.own !== (MP.me || "me") && Math.hypot(S.pos[0] - l.x, S.pos[2] - l.z) < 2.4 && (l.t = 99, skyHitMe("arrow"), mpOut({ t: "ev", k: "hitmsg", v: l.own, id: MP.me }));
    for (const f of SKY.bots) l.own !== f.name && Math.hypot(f.x - l.x, f.z - l.z) < 2.4 && (l.t = 99, f.shieldT > 0 ? f.shieldT = 0 : (f.slowT = 2.5, l.own === (MP.me || "me") && pop("🎯 TU AS TOUCHÉ " + f.name + " !")));
  }
  SKY.arrows = SKY.arrows.filter((l) => l.t < 2.2);
  for (const l of SKY.mines) {
    l.t += e, l.t > 1 && l.t < 999 && Math.hypot(S.pos[0] - l.x, S.pos[2] - l.z) < 3.2 && !S.air && (l.t = 999, skyHitMe("mine"), mpOut({ t: "ev", k: "mgone", mid: l.id, id: MP.me }));
    for (const f of SKY.bots) l.t > 1 && l.t < 999 && Math.hypot(f.x - l.x, f.z - l.z) < 3.2 && !f.jump && (l.t = 999, f.shieldT > 0 ? f.shieldT = 0 : (f.slowT = 2, f.spin = 1));
  }
  SKY.mines = SKY.mines.filter((l) => l.t < 40);
  for (const l of SKY.blasts) l.t += e;
  SKY.blasts = SKY.blasts.filter((l) => l.t < 0.7), skyBots(e), SKY.place = skyPlace();
}
function skyGapNear() {
  const e = chanNear(S.pos[0], S.pos[2]);
  return e && (LVL.gaps || []).find((t) => t.i === e.i && e.t >= t.a - 0.05 && e.t <= t.b + 0.05) || null;
}
{
  const e = skyFallCheck;
  skyFallCheck = function() {
    const t = e();
    return t && (SKY.fallGap = skyGapNear(), SKY.fallGap && pop("TOMBÉ DANS LE TROU ! +2 s", true)), t;
  };
}
function skyFallTick(e) {
  if (SKY.fallGap && SKY.fallT > 0.9) {
    const t = SKY.fallGap, n = LVL, s = n.chan, o = Math.hypot(s.cl[t.i + 1][0] - s.cl[t.i][0], s.cl[t.i + 1][1] - s.cl[t.i][1]) || 40, a = Math.min(0.98, t.b + 5 / o), i = chanAt(n, t.i, a);
    SKY.fallGap = null, S.pos = [i.x, 0, i.z], S.yaw = Math.atan2(i.T[0], i.T[1]);
    const r = 4;
    S.vel = [i.T[0] * r, 0, i.T[1] * r], S.air = false, S.omega = 0, S.loop = { type: 0, ang: 0, done: 0 }, S.aj = null, S.Nsm = null, Object.assign(S.rig, { st: "up", psi: 0.05, th: 0.9, phi: 0, psiV: 0, grace: 1 }), SKY.fallT = 0, SKY.t += 2, SKY.seg = Math.max(SKY.seg, t.i + a), SKY.lastCP = Math.max(SKY.lastCP, t.i), S.flash = 0.4, pop("⏱ +2 s DE PÉNALITÉ — REPARS !", true);
    return;
  }
  if (SKY.fallT += e, S.vel[1] -= 14 * e, S.pos[0] += S.vel[0] * e * 0.6, S.pos[2] += S.vel[2] * e * 0.6, S.pos[1] += S.vel[1] * e, S.time += e, SKY.t += e, kinematics(), updateFX(e), S.cam.tgt = S.pos.slice(), updateAudio(e), SKY.fallT > 1.6) {
    const t = LVL, n = t.chan;
    let s = Math.min(SKY.lastCP, n.cl.length - 2);
    for (; s > 0 && skyGapAt(s, 0.1); ) s--;
    const o = chanAt(t, s, skyGapAt(s, 0.1) ? 0.9 : 0.1);
    S.pos = [o.x, 0, o.z], S.yaw = Math.atan2(o.T[0], o.T[1]), S.vel = [0, 0, 0], S.air = false, S.omega = 0, S.loop = { type: 0, ang: 0, done: 0 }, S.aj = null, S.Nsm = null, Object.assign(S.rig, { st: "up", psi: 0.05, th: 0.9, phi: 0, psiV: 0, grace: 1.2 }), S.respHold = 1.5, SKY.fallT = 0, SKY.seg = Math.min(SKY.seg, s + 0.1), S.flash = 0.5, pop("RETOUR SUR LA PISTE", true);
  }
}
function skyBots(e) {
  const t = LVL, n = t.chan, s = skyN(), o = t.laps || 1, a = CFG.botLv == null ? 1 : CFG.botLv;
  if (!(SKY.go > 0)) for (const i of SKY.bots) {
    if (i.fin != null) continue;
    if (i.rockCD > 0 && (i.rockCD -= e), i.fall > 0) {
      if (i.fall += e, i.y -= i.fall * 14 * e, i.fall > 1.6) {
        for (i.fall = 0, i.y = 0, i.seg = Math.floor(i.seg); i.seg > 0 && skyGapAt(i.seg, 0.1); ) i.seg--;
        const y = chanAt(t, Math.min(Math.floor(i.seg), s - 1), 0.1);
        i.x = y.x, i.z = y.z, i.slowT = 1;
      }
      continue;
    }
    for (const y of ["slowT", "boostT", "shieldT"]) i[y] > 0 && (i[y] -= e);
    if (i.jump) {
      const y = i.jump;
      y.t += e;
      const v = Math.min(1, y.t / y.d);
      if (y.inplace || (i.x = lerp(y.x0, y.x1, v), i.z = lerp(y.z0, y.z1, v)), i.y = Math.sin(Math.PI * v) * y.h, i.rot = y.loop ? v * 6.283 : 0, v >= 1) {
        if (i.jump = null, i.y = 0, i.rot = 0, !y.inplace) {
          const m = skyProg(i.x, i.z);
          m > i.seg && (i.seg = m);
        }
        i.boostT = y.loop ? 2.5 : 1;
      }
      if (!y.inplace) continue;
    }
    if (i.push && (i.x += i.push[0] * e, i.z += i.push[1] * e, i.push[0] *= 1 - 3 * e, i.push[1] *= 1 - 3 * e, Math.hypot(i.push[0], i.push[1]) < 0.5 && (i.push = null), !skyOn(i.x, i.z) && !i.jump)) {
      i.fall = 0.01, i.push = null;
      continue;
    }
    i.prog = i.lap * s + i.seg;
    const r = SKY.prog - i.prog, c = clamp(r * [0.2, 0.24, 0.28][a], -1 + a * 0.1, 0.7 + a * 0.2);
    let l = 1;
    {
      const y = n.tan[Math.min(Math.floor(i.seg), n.tan.length - 1)];
      for (const v of t.currents || []) Math.hypot(i.x - v.x, i.z - v.z) < v.r && (l *= 1 + (y[0] * v.dx + y[1] * v.dz) * v.s * 0.2);
      for (const v of t.pads || []) v[3] && Math.hypot(i.x - v[0], i.z - v[1]) < v[2] && (l *= 1.25);
    }
    const f = (i.spd + c) * skyBotK(i) * l * (i.slowT > 0 ? 0.45 : 1) * (i.boostT > 0 ? 1.45 : 1), u = Math.min(Math.floor(i.seg), s - 1), p = Math.hypot(n.cl[u + 1][0] - n.cl[u][0], n.cl[u + 1][1] - n.cl[u][1]);
    if (i.seg += f * e / p, i.seg >= s && (o > 1 ? (i.seg -= s, i.lap++) : i.seg = s), o > 1 && i.lap >= o || o === 1 && i.seg >= s - 0.06) {
      i.fin = SKY.t - 3.5, SKY.fin.push(i.name), pop("🏁 " + i.name + " A FINI");
      continue;
    }
    const b = Math.min(Math.floor(i.seg), s - 1), h = i.seg - b, T = chanAt(t, b, h), d = T.x + T.N[0] * i.lane, g = T.z + T.N[1] * i.lane;
    i.jump || (i.yaw = Math.atan2(d - i.x, g - i.z) || i.yaw, i.x = d, i.z = g, i.y = skyGapAt(b, h) ? 3 * Math.sin(Math.PI * clamp((h - 0.3) / 0.5, 0, 1)) : 0), i.spin && (i.yaw += e * 12, i.spin -= e, i.spin < 0 && (i.spin = 0));
    for (const y of skyShorts()) Math.hypot(i.x - y.A[0], i.z - y.A[1]) < 5 && !i.didS && (i.didS = y, Math.random() < [0.25, 0.5, 0.7][a] && (i.jump = { t: 0, d: 2.6, x0: i.x, z0: i.z, x1: y.B[0], z1: y.B[1], h: 6, loop: Math.random() < 0.35 }));
    if (i.item) {
      i.useT -= e;
      const y = S.pos[0] - i.x, v = S.pos[2] - i.z, m = Math.hypot(y, v), E = SKY.prog > i.prog;
      if (i.useT <= 0 || a > 0 && i.item === "blast" && m < 12 || a > 0 && i.item === "arrow" && E && m < 45) {
        const R = i.item;
        if (i.item = null, i.useT = (a === 0 ? 6 : 3) + Math.random() * 5, R === "turbo") i.boostT = 3;
        else if (R === "shield") i.shieldT = 10;
        else if (R === "glide") i.boostT = 1;
        else if (R === "blast") SKY.blasts.push({ x: i.x, z: i.z, t: 0, own: i.name }), m < 18 && m > 0.1 && SKY.go <= 0 && skyHitMe("blast", y / m * (18 - m) / 18, v / m * (18 - m) / 18);
        else if (R === "arrow") {
          const x = m > 1 ? [y / m, v / m] : [Math.sin(i.yaw), Math.cos(i.yaw)];
          SKY.arrows.push({ x: i.x + x[0] * 3, z: i.z + x[1] * 3, dx: x[0], dz: x[1], t: 0, own: i.name });
        } else R === "mine" && SKY.mines.push({ x: i.x - Math.sin(i.yaw) * 4, z: i.z - Math.cos(i.yaw) * 4, t: 0, own: i.name, id: "b" + Math.random() });
      }
    }
  }
}
function skyDraw(e) {
  if (!SKY.on) return;
  const t = LVL;
  for (const o of t.boxes || []) {
    if (o.t > 0) continue;
    const a = e * 2 + o.x * 0.1, i = 1.4, r = Math.cos(a), c = Math.sin(a), l = 1.2 + Math.sin(e * 3 + o.z) * 0.25;
    window.box3 ? box3(o.x, l, o.z, a) : draw(BOX, basisM([r * i, 0, -c * i], [0, i, 0], [c * i, 0, r * i], [o.x - c * i / 2, l - 0.7, o.z - r * i / 2]), hx("#ff2a8a"), 0.85, 0.9);
  }
  if (SKY.ghost && SKY.go <= 0) {
    const o = (SKY.t - 3.5) / 0.25, a = Math.floor(o), i = SKY.ghost;
    if (a < i.length - 1) {
      const r = i[a], c = i[a + 1], l = o - a;
      drawRider({ x: lerp(r[0], c[0], l) / 10, z: lerp(r[1], c[1], l) / 10, y: 0, yaw: r[2] / 100, side: 1 }, [1, 1, 1], 0.3, false);
    }
  }
  for (const o of SKY.bots) o.fin != null && SKY.t - 3.5 - o.fin > 4 || (drawRider({ x: o.x, z: o.z, y: o.y, yaw: o.yaw, side: 1, sS: 1, rot: o.rot || 0, spin: 0 }, o.col, 1, false), o.shieldT > 0 && skyRing(o.x, o.y + 1.2, o.z, 2.2, hx("#18e0ff"), 0.35, e));
  for (const o of SKY.arrows) seg([o.x - o.dx * 2.5, 1.4, o.z - o.dz * 2.5], [o.x, 1.4, o.z], 0.25, 0.25, hx("#18e0ff"), 1, 1);
  for (const o of SKY.mines) skyRing(o.x, 0.15, o.z, 2.6 + Math.sin(e * 6) * 0.3, hx("#c9a0ff"), 0.8, e * 4);
  for (const o of SKY.blasts) skyRing(o.x, 0.6, o.z, 2 + o.t * 26, hx("#efe2c4"), Math.max(0, 0.8 - o.t), 0);
  SKY.shieldT > 0 && skyRing(S.pos[0], S.pos[1] + 1.2, S.pos[2], 2.2, hx("#18e0ff"), 0.35 + 0.15 * Math.sin(e * 8), e), SKY.glideT > 0 && skyRing(S.pos[0], S.pos[1] + 0.1, S.pos[2], 3, hx("#8fcfae"), 0.5, e * 2);
  for (const o of t.geysers || []) {
    const a = (e + o.ph) % 4;
    if (a < 1) {
      const r = 1 + Math.sin(a * Math.PI) * 9;
      window.gey3 ? gey3(o, r, a) : seg([o.x, 0, o.z], [o.x, r, o.z], 1.1, 1.1, hx("#dff6ff"), 0.5, 1);
    } else skyRing(o.x, 0.1, o.z, 1.6 + (a > 3 ? (a - 3) * 0.8 : 0), hx("#dff6ff"), a > 3 ? 0.7 : 0.3, e);
  }
  for (const o of t.currents || []) if (Math.abs(o.x - S.pos[0]) + Math.abs(o.z - S.pos[2]) < 260) {
    skyRing(o.x, 0.06, o.z, o.r, hx(o.slow ? "#ff3b4a" : "#8fcfae"), 0.55, 0);
    for (let a = 0; a < 4; a++) {
      const i = (e * 0.8 + a / 4) % 1 * 2 - 1, r = o.x + o.dx * i * o.r, c = o.z + o.dz * i * o.r, l = [o.dz, -o.dx], f = Math.min(3, o.r * 0.5), u = hx(o.slow ? "#ff3b4a" : "#8fcfae");
      seg([r - l[0] * f - o.dx * 2, 0.08, c - l[1] * f - o.dz * 2], [r, 0.08, c], 0.35, 0.05, u, 0.7, 1), seg([r + l[0] * f - o.dx * 2, 0.08, c + l[1] * f - o.dz * 2], [r, 0.08, c], 0.35, 0.05, u, 0.7, 1);
    }
  }
  for (const o of t.flyrocks || []) {
    if (o.x == null) continue;
    const a = e * 0.7 + o.ph, i = o.r * 1.6, r = Math.cos(a), c = Math.sin(a);
    window.rock3 ? rock3(o, e) : draw(BOX, basisM([r * i, 0, -c * i], [0, i * 0.8, 0], [c * i, 0, r * i], [o.x - c * i / 2, 0.2 + Math.sin(e * 2 + o.ph) * 0.3, o.z - r * i / 2]), hx("#7a6a72"), 1, 0.05);
  }
  const n = 0.5 + 0.5 * Math.sin(e * 8);
  for (const o of skySigns()) {
    if (Math.abs(o.x - S.pos[0]) + Math.abs(o.z - S.pos[2]) > 220) continue;
    const a = o.k === "J" ? hx("#ff2a8a") : o.k === "S" ? hx("#8fcfae") : hx("#efe2c4");
    if (o.k === "L" || o.k === "R") {
      const i = o.k === "R" ? 1 : -1;
      for (let r = 0; r < 3; r++) {
        const c = [o.x + o.T[0] * r * 4, 0.1, o.z + o.T[1] * r * 4], l = [c[0] + o.N[0] * i * 3, 0.1, c[2] + o.N[1] * i * 3];
        seg([c[0] - o.T[0] * 2, 0.1, c[2] - o.T[1] * 2], l, 0.35, 0.05, a, 0.4 + 0.5 * n, 1), seg([c[0] + o.T[0] * 2, 0.1, c[2] + o.T[1] * 2], l, 0.35, 0.05, a, 0.4 + 0.5 * n, 1);
      }
    } else for (const i of [-1, 1]) seg([o.x + o.N[0] * i * (o.hw + 1), -2, o.z + o.N[1] * i * (o.hw + 1)], [o.x + o.N[0] * i * (o.hw + 1), 6, o.z + o.N[1] * i * (o.hw + 1)], 0.5, 0.5, a, 0.4 + 0.5 * n, 1);
  }
  const s = t.chan;
  if (!window.box3 && s && s.edge) {
    const o = s.edge, a = QP < 0.7 ? 28 : 60;
    for (let i = 0; i < a; i++) {
      const r = i % 2 ? 1 : -1, c = o[r], l = i * 7 % (c.length - 1), f = c[l], u = -((e * 9 + i * 1.7) % 24);
      seg([f[0], u, f[1]], [f[0], u - 3, f[1]], 0.18, 0.18, hx("#dff6ff"), 0.55, 1);
    }
  }
}
function skyHUD(e, t, n, s) {
  if (!SKY.on || S.mode !== "play") return;
  e.save(), e.textAlign = "center";
  const o = t / 2, a = LVL;
  SKY.go > 0 && !window.NOARROW3 && (e.font = "900 46px " + s, e.fillStyle = "#efe2c4", e.fillText(SKY.go > 0.5 ? Math.ceil(SKY.go - 0.5) : "GO !", o, n * 0.38));
  const i = 1 + SKY.bots.length + (MP.on ? Object.keys(MP.peers).length - 1 : 0);
  window.NOARROW3 || (e.font = "900 22px " + s, e.fillStyle = "#ff2a8a", e.fillText(SKY.place + "/" + i, o, 72)), window.NOARROW3 || (e.font = "700 9px " + s, e.fillStyle = "rgba(255,255,255,.75)", e.fillText(fmt(Math.max(0, SKY.t - 3.5)) + ((a.laps || 1) > 1 ? "  ·  TOUR " + Math.min(SKY.lap + 1, a.laps) + "/" + a.laps : "  ·  " + Math.round(SKY.seg / skyN() * 100) + " %"), o, 88));
  const r = [];
  SKY.boostT > 0 && r.push("🚀 " + SKY.boostT.toFixed(1)), SKY.shieldT > 0 && r.push("🛡 " + Math.ceil(SKY.shieldT)), SKY.glideT > 0 && r.push("🪂 " + SKY.glideT.toFixed(1)), SKY.slowT > 0 && r.push("🐢 RALENTI"), !window.NOARROW3 && r.length && (e.fillStyle = "#8fcfae", e.fillText(r.join("   "), o, 102));
  let c = null, l = 1e9;
  const f = [Math.sin(S.yaw), Math.cos(S.yaw)];
  for (const h of skySigns()) {
    const T = h.x - S.pos[0], d = h.z - S.pos[2], g = Math.hypot(T, d);
    g < 45 && g < l && T * f[0] + d * f[1] > 0 && (l = g, c = h);
  }
  c && (e.font = "900 13px " + s, e.fillStyle = c.k === "J" ? "#ff2a8a" : c.k === "S" ? "#8fcfae" : "#efe2c4", e.fillText(c.k === "J" ? "⚠ TROU : PRENDS LE TREMPLIN ET SAUTE !" : c.k === "S" ? "➚ RACCOURCI : TREMPLIN SUR LE CÔTÉ DE LA PISTE" : c.k === "R" ? "➜ ÉPINGLE À DROITE" : "⬅ ÉPINGLE À GAUCHE", o, n * 0.3));
  const u = V.norm([S.cam.tgt[0] - S.cam.eye[0], 0, S.cam.tgt[2] - S.cam.eye[2]]);
  let p = [u[2], 0, -u[0]];
  {
    const h = mpProj(V.add(S.cam.tgt, V.mul(p, 10)), t, n), T = mpProj(S.cam.tgt, t, n);
    h && T && h[0] < T[0] && (p = V.mul(p, -1));
  }
  const b = (h, T, d, g) => {
    const y = h - S.pos[0], v = T - S.pos[2], m = Math.atan2(y * p[0] + v * p[2], y * u[0] + v * u[2]), E = Math.min(t, n) * 0.34, R = o + Math.sin(m) * E, x = n * 0.55 - Math.cos(m) * E;
    e.save(), e.translate(R, x), e.rotate(m), e.fillStyle = g, e.beginPath(), e.moveTo(0, -12), e.lineTo(9, 6), e.lineTo(-9, 6), e.fill(), e.restore(), e.font = "900 9px " + s, e.fillStyle = g, e.fillText(d, o + Math.sin(m) * (E - 22), n * 0.55 - Math.cos(m) * (E - 22) + 3);
  };
  for (const h of SKY.arrows) {
    if (h.own === (MP.me || "me")) continue;
    const T = S.pos[0] - h.x, d = S.pos[2] - h.z, g = Math.hypot(T, d);
    g < 45 && (T * h.dx + d * h.dz) / g > 0.75 && b(h.x, h.z, "HARPON !", "#ff2a8a");
  }
  for (const h of SKY.bots) {
    const T = Math.hypot(h.x - S.pos[0], h.z - S.pos[2]);
    h.item === "blast" && T < 20 ? b(h.x, h.z, "SOUFFLE !", "#efe2c4") : h.item === "arrow" && T < 45 && h.prog < SKY.prog && b(h.x, h.z, "HARPON EN VUE", "#d9576a");
  }
  for (const h of a.flyrocks || []) {
    if (h.x == null) continue;
    Math.hypot(h.x - S.pos[0], h.z - S.pos[2]) < 22 && b(h.x, h.z, "ROCHER", "#c9a0ff");
  }
  for (const h of SKY.bots) {
    const T = mpProj([h.x, h.y + 3.4, h.z], t, n);
    T && T[0] > 0 && T[0] < t && T[1] > 0 && T[1] < n && (e.fillStyle = "rgb(" + h.col.map((d) => Math.round(d * 255)).join(",") + ")", e.fillText(h.name, T[0], T[1]));
  }
  e.restore();
}
function skyFinish() {
  const e = S.skyT, t = LVL;
  mpOut({ t: "ev", k: "fin", v: e, id: MP.me }), S.mode = "finish", gameUI(), $("#itemBtn").style.display = "none";
  const n = [["TOI", e, 1]];
  for (const r of SKY.bots) n.push([r.name, r.fin, 0]);
  if (MP.on) for (const r in MP.peers) r !== MP.me && n.push([MP.peers[r].name, MP.peers[r].fin, 0]);
  n.sort((r, c) => (r[1] == null ? 1e9 : r[1]) - (c[1] == null ? 1e9 : c[1]));
  const s = n.findIndex((r) => r[2]) + 1;
  if (!MP.on) {
    const r = "sky_" + t.id;
    (!SAVE.best[r] || e < SAVE.best[r]) && (SAVE.best[r] = e, SKY.rec.length < 4e3 && LS.set("sky_gh_" + t.id, JSON.stringify(SKY.rec)), saveGame());
  }
  $("#fT").textContent = s === 1 ? "🏆 VICTOIRE DANS LES NUAGES !" : s <= 3 ? "PODIUM !" : "ARRIVÉ !", $("#ftime").textContent = fmt(e), $("#fbest").textContent = s + (s === 1 ? "er" : "e") + " sur " + n.length + (SAVE.best["sky_" + t.id] ? "  ·  record " + fmt(SAVE.best["sky_" + t.id]) : "");
  const o = $("#fTab");
  o.innerHTML = "", n.forEach((r, c) => {
    const l = document.createElement("div");
    l.className = "trow" + (r[2] ? " me" : ""), l.innerHTML = "<span>" + (c + 1) + ". " + r[0] + "</span><b>" + (r[1] == null ? "en course…" : fmt(r[1])) + "</b>", o.appendChild(l);
  }), $("#fRw").textContent = "", $("#bNext").style.display = "none", S.res = { ok: s <= 3, rank: s }, S.rRank = s;
  const a = s === 1 ? 350 : s === 2 ? 240 : s === 3 ? 160 : 60;
  earn(a, "", true);
  const i = (r, c) => {
    const l = document.createElement("div");
    l.className = "trow", l.innerHTML = "<span>" + r + "</span><b>" + c + "</b>", o.appendChild(l);
  };
  if (i("💰 SPONSOR", "+" + fmtCash(a)), statAdd("skyRaces", 1), s === 1 && statAdd("skyWins", 1), SKY.cup) {
    const r = [10, 6, 4, 2], c = SKY.cup;
    n.forEach((f, u) => {
      const p = f[2] ? "TOI" : f[0];
      c.pts[p] = (c.pts[p] || 0) + (r[u] || 0);
    });
    const l = Object.entries(c.pts).sort((f, u) => u[1] - f[1]);
    if (i("— COUPE SKY · après la course " + (c.i + 1) + "/" + c.list.length + " —", ""), l.forEach(([f, u], p) => i(p + 1 + ". " + f, u + " pts")), c.i < c.list.length - 1) $("#bNext").style.display = "", $("#bNext").textContent = "COURSE SUIVANTE ▸", S.skyNext = () => {
      c.i++, skyStart(null);
    };
    else {
      const f = l[0][0] === "TOI";
      $("#fT").textContent = f ? "🏆 TU REMPORTES LA COUPE SKY !" : "COUPE SKY : " + l[0][0] + " GAGNE", f && (earn(1e3, "COUPE SKY", true), i("💰 PRIME DE LA COUPE", "+" + fmtCash(1e3))), SKY.cup = null;
    }
  }
  show("#finish", 1), sfxVictory(), setTimeout(animateFinish, 60);
}
{
  const e = $("#bNext").onclick;
  $("#bNext").onclick = (t) => {
    if (S.skyNext) {
      const n = S.skyNext;
      S.skyNext = null, show("#finish", 0), n();
    } else e && e(t);
  };
}
function skyPanelUI() {
  const e = $("#skyList");
  e.innerHTML = "";
  for (const s of SKY_IDS) {
    const o = LEVELS[LVI(s)], a = el("button", "mbig alt", ""), i = SAVE.best["sky_" + s];
    a.innerHTML = "<span>☁</span>" + o.name + "<small>" + ((o.laps || 1) > 1 ? o.laps + " tours" : "1 tour") + (i ? " · record " + fmt(i) : "") + "</small>", a.onclick = () => skyStart(s, false), e.appendChild(a);
  }
  const t = el("button", "mbig", "");
  t.innerHTML = "<span>🏆</span>COUPE SKY<small>4 courses à la suite, points 10/6/4/2, prime de 1 000 $</small>", t.onclick = () => skyStart(null, true), e.appendChild(t);
  const n = $("#skyLv");
  n.innerHTML = "", ["FACILE", "NORMAL", "DIFFICILE"].forEach((s, o) => {
    const a = el("button", "small" + (CFG.botLv === o ? "" : " alt"), "BOTS : " + s);
    a.onclick = () => {
      CFG.botLv = o, saveCfg(), skyPanelUI();
    }, n.appendChild(a);
  });
}
$("#bSky").onclick = () => {
  go("#skyPanel"), skyPanelUI();
}, $("#skyBack").onclick = () => go("#free"), PANELS.includes("#skyPanel") || PANELS.push("#skyPanel");
const _mpLobbyUISky = mpLobbyUI;
mpLobbyUI = function() {
  if (_mpLobbyUISky(), !MP.host || MP.cfg.g !== "sky") return;
  const e = $("#mpSpots");
  e.style.display = "", e.innerHTML = "", SKY_IDS.includes(LEVELS[MP.cfg.lv].id) || (MP.cfg.lv = LVI("sky"));
  for (const t of SKY_IDS) {
    const n = LVI(t), s = el("button", "small" + (MP.cfg.lv === n ? "" : " alt"), LEVELS[n].name);
    s.onclick = () => {
      MP.cfg.lv = n, mpLobbySend(), mpLobbyUI();
    }, e.appendChild(s);
  }
  $("#mpCfg").textContent = "☁ SKY RACE (objets) · " + LEVELS[MP.cfg.lv].name;
}, mpGo = /* @__PURE__ */ ((e) => function() {
  return MP.cfg.g === "sky" && !SKY_IDS.includes(LEVELS[MP.cfg.lv].id) && (MP.cfg.lv = LVI("sky")), e();
})(_mpGoSky);
function statAdd(e, t) {
  SAVE.stats = SAVE.stats || {}, SAVE.stats[e] = (SAVE.stats[e] || 0) + t;
}
function statMax(e, t) {
  SAVE.stats = SAVE.stats || {}, SAVE.stats[e] >= t || (SAVE.stats[e] = t);
}
$("#mSkyC").onclick = () => {
  S.from = "#menu", go("#skyPanel"), skyPanelUI(), $("#skyBack").onclick = () => go("#menu");
}, $("#bSky").onclick = () => {
  go("#skyPanel"), skyPanelUI(), $("#skyBack").onclick = () => go("#free");
};
{
  const e = $("#mCards");
  e.addEventListener("wheel", (t) => {
    Math.abs(t.deltaY) > Math.abs(t.deltaX) && (e.scrollLeft += t.deltaY, t.preventDefault());
  }, { passive: false });
}
const S2_FIRST = CAREER.length;
CAREER.push({ n: "SAISON 2 · MIAMI, LA REVANCHE", g: "race", lv: 0, wl: 2, ai: [2, 2, 3, 3, 4], k: 0.93, need: 1, s2: 1, d: "Régate, vent fort · victoire obligatoire" }, { n: "SAISON 2 · COMBINÉ DE WISSANT", g: "chrono", lv: 1, wl: 2, goal: 250, pts: 1500, s2: 1, d: "Épreuve combinée · chrono en moins de 4:10 ET 1 500 pts de figures pendant le parcours" }, { n: "SAISON 2 · COURSE DANS LES NUAGES", g: "sky", lv: LVI("sky2"), wl: 1, need: 1, botLv: 1, s2: 1, d: "Sky Race au Temple des Nuages · gagne contre des bots difficiles" }, { n: "SAISON 2 · RAID NOCTURNE DES FJORDS", g: "parc", lv: LVI("fjord"), wl: 2, storm: 1, s2: 1, d: "Tempête, vent fort · traverse les fjords avec 5 vies" }, { n: "SAISON 2 · COMBINÉ DU LÉMAN", g: "chrono", lv: 3, wl: 2, goal: 265, pts: 2500, s2: 1, d: "Épreuve combinée · moins de 4:25 ET 2 500 pts de figures" }, { n: "SAISON 2 · CITÉ NÉON", g: "sky", lv: LVI("sky3"), wl: 1, need: 1, botLv: 1, s2: 1, d: "Sky Race de nuit · 2 tours, victoire obligatoire" }, { n: "BOSS SAISON 2 : VIPER, LA REVANCHE", g: "style", lv: LVI("hawaii"), wl: 2, boss: 1, rival: 5200, rname: "VIPER", rfem: 1, ram: 1, huge: 1, s2: 1, end2: 1, d: "Battle freestyle dans les énormes vagues d'Hawaï · Viper veut sa revanche (et elle percute)" }), STORY.push([["NARRATEUR", "WIND RIDER '87. Un an a passé. Tu es champion du monde… et tout le monde veut ta place."], ["DANNY", "(sur sa planche, guéri) Saison 2, partenaire ! Cette fois je suis ton coach à plein temps."], ["RADIO", "Info : Vanessa « VIPER » Valentine a quitté Vex. Elle court désormais pour elle seule, et elle a un seul objectif : te battre."], ["VIPER", "Hawaï, c'était un accident. Cette saison, chaque course sera un enfer pour toi. On commence à Miami."]], [["DANNY", "Nouveau format cette saison : les épreuves COMBINÉES. Le chrono compte… mais les juges notent aussi tes figures pendant le parcours."], ["DANNY", "Sauts, loops, jibes : chaque figure rapporte des points. Il te faut le temps ET les points. Pas l'un ou l'autre."]], [["NARRATEUR", "Une invitation mystérieuse arrive : une course au-dessus des nuages, autour d'un temple flottant."], ["VIPER", "Je serai là. Et tous les objets de la piste seront pour toi, crois-moi."], ["DANNY", "Deux tours. Il y a des trous dans la piste : prends les tremplins et saute. Et méfie-toi des rochers volants."]], [["NARRATEUR", "Retour en Écosse. La nuit tombe, la tempête se lève à nouveau."], ["DANNY", "Le vent est encore plus fort que l'an dernier. Garde tes vies, ne force pas dans les passages étroits."]], [["RADIO", "Viper remporte la Coupe de Suisse. Les juges parlent d'elle comme de « la plus complète du circuit »."], ["DANNY", "Alors montre-leur que tu es plus complet qu'elle. Combiné du Léman : vite ET beau."]], [["NARRATEUR", "La Cité Néon. Une piste suspendue au-dessus d'une ville qui ne dort jamais."], ["VIPER", "Dernier test avant notre duel. Gagne ici, et je t'attends à Hawaï."]], [["NARRATEUR", "North Shore, Hawaï. Les plus grosses vagues de la saison."], ["VIPER", "On termine là où tout a commencé pour moi. Cette fois, je ne te laisserai pas une seule vague."], ["DANNY", "Elle va essayer de te percuter, comme l'an dernier. Esquive, et fais les plus gros loops de ta vie."]]);
const ENDING2 = [["NARRATEUR", "Le score tombe : Viper est battue ! Elle jette sa voile… puis éclate de rire et vient te serrer la main."], ["VIPER", "OK, champion. Tu es le meilleur. Mais l'an prochain, on fait équipe contre les nouveaux."], ["DANNY", "Deux titres d'affilée. Wind Rider, la légende continue !"]];
{
  const e = finishGame;
  finishGame = function() {
    const t = S.camp ? CAREER[S.camp.i] : null;
    if (e.apply(this, arguments), t && t.end2 && S.res && S.res.ok && scLater(() => {
      S.mode === "finish" && (show("#finish", 0), story(ENDING2, () => {
        cineCard("SAISON 2", "DOUBLE CHAMPION DU MONDE", "Merci d'avoir joué à Wind Rider '86 !"), sfxVictory(), scLater(() => {
          $("#cineCard").classList.remove("on"), show("#finish", 1);
        }, 3500);
      }));
    }, 1800), t && t.n === "BOSS FINAL : DUEL CONTRE VEX" && S.res && S.res.ok) {
      const n = $("#fbest");
      n && (n.textContent = "SAISON 1 TERMINÉE — LA SAISON 2 EST DÉBLOQUÉE !");
    }
  };
}
{
  const e = start;
  start = function() {
    return S.cbPts = 0, e.apply(this, arguments);
  };
  const t = trick;
  trick = function(n, s) {
    const o = t(n, s);
    if (S.mode === "play") {
      S.cbPts = (S.cbPts || 0) + s;
      const a = S.camp ? CAREER[S.camp.i] : null;
      a && a.pts && S.game === "chrono" && pop("FIGURES : " + Math.round(S.cbPts) + " / " + a.pts);
    }
    if (S.mode === "play" && S.game !== "tuto") {
      SAVE.stats = SAVE.stats || {};
      const a = SAVE.stats.tr = SAVE.stats.tr || {}, i = String(n).replace(/ [\d.]+ m$/, "").replace(/\s+[+×].*$/, "");
      a[i] = (a[i] || 0) + 1;
    }
    return o;
  };
}
{
  const e = skyFinish;
  skyFinish = function() {
    const t = S.camp ? CAREER[S.camp.i] : null;
    if (t && t.g === "sky" && (SKY.cup = null), e(), t && t.g === "sky") {
      const n = S.rRank <= t.need, s = campResult(n), o = n && S.camp.i + 1 < CAREER.length;
      $("#fT").textContent = n ? "ÉTAPE RÉUSSIE !" : "ÉTAPE MANQUÉE", $("#fbest").textContent = n ? o ? "ÉTAPE SUIVANTE DÉBLOQUÉE : " + CAREER[S.camp.i + 1].n : "CARRIÈRE TERMINÉE !" : "IL FAUT GAGNER LA COURSE", $("#fRw").textContent = s ? "🔓 NOUVEAU À LA BOUTIQUE : " + s : "", $("#bNext").textContent = "ÉTAPE SUIVANTE ▸", $("#bNext").style.display = o ? "" : "none";
    }
  };
}
{
  const e = skyInit;
  skyInit = function() {
    const t = S.camp ? CAREER[S.camp.i] : null, n = CFG.botLv;
    t && t.botLv != null && (CFG.botLv = t.botLv), e(), CFG.botLv = n;
  };
}
{
  const e = careerUI;
  careerUI = function() {
    e();
    const t = $("#stageList"), n = t.children[S2_FIRST];
    if (n) {
      const s = el("div", "lbl", "— SAISON 2 · WIND RIDER '87 —");
      s.style.cssText = "text-align:center;margin:10px 0 4px;color:#ff2a8a", t.insertBefore(s, n);
    }
  };
}
CFG.meteo == null && (CFG.meteo = 1), OPTS.splice(4, 0, ["meteo", "MÉTÉO DYNAMIQUE (balade)", ["NON", "OUI"]]);
const MET = { ph: 0, t: 70, k: 0, gk: 0 }, MET_N = ["☀ GRAND SOLEIL", "🌬 RISÉES : LE VENT SE MET À ROULER", "⛈ GRAIN EN APPROCHE !"];
function metOn() {
  return CFG.meteo && S.game === "free" && !S.camp && !MP.on && LVL.only !== "sky" && !LVL.storm && S.mode === "play";
}
{
  const e = update;
  update = function(t) {
    if (e(t), !metOn()) {
      MET.ph === 2 && S.game === "free" && !S.camp && (S.stormFx = false), MET.ph = 0, MET.t = 70, MET.gk = damp(MET.gk, 0, 1, t);
      return;
    }
    MET.t -= t, MET.ph === 1 && MET.t < 6 && !MET.warn && (MET.warn = 1, pop("⚠ LE CIEL S'ASSOMBRIT…", true)), MET.t <= 0 && (MET.ph = (MET.ph + 1) % 3, MET.warn = 0, MET.t = [70, 50, 40][MET.ph], pop(MET_N[MET.ph], true), S.stormFx = MET.ph === 2, MET.ph === 2 && (S.flash = 0.6, sfxThunder())), MET.gk = damp(MET.gk, MET.ph === 1 ? 1 : MET.ph === 2 ? 0.6 : 0, 0.6, t);
  };
}
{
  const e = windBase;
  windBase = function(t) {
    const n = e(t);
    if (MET.gk > 0.01) {
      const s = 1 + MET.gk * (0.22 * Math.sin(t * 0.9) + 0.14 * Math.sin(t * 2.3 + 1) + (MET.ph === 2 ? 0.25 : 0.1));
      return [n[0] * s, n[1], n[2] * s];
    }
    return n;
  };
}
{
  const e = toMenu;
  toMenu = function() {
    return MET.ph === 2 && !S.camp && (S.stormFx = false), MET.ph = 0, MET.t = 70, MET.gk = 0, e.apply(this, arguments);
  };
}
const OUTFITS = ["MAILLOT", "LYCRA FLUO", "SHORTY NÉOPRÈNE", "COMBI INTÉGRALE"], SAILNUM = ["FRA-86", "USA-1", "BEL-7", "H-111", "KA-11", "E-34", "I-99", "G-13", "BRA-5", "JPN-8"];
SAVE.look.out == null && (SAVE.look.out = 0), SAVE.look.num == null && (SAVE.look.num = 0);
{
  const e = applyLook;
  applyLook = function() {
    e();
    const t = SAVE.look.out || 0, n = hx("#1a1030"), s = hx("#2a1848");
    for (const o of ["th", "sh", "to", "to2", "ar", "fa"]) OC[o] = null;
    t === 1 ? (OC.th = OC.sh = OC.to = OC.ar = OC.fa = C.sp, OC.to2 = C.band) : t === 2 ? (OC.th = OC.to = OC.ar = n, OC.to2 = C.sp) : t === 3 && (OC.th = OC.sh = OC.to = OC.ar = OC.fa = n, OC.to2 = C.sp);
  };
}
const sailNum = () => SAILNUM[(SAVE.look.num || 0) % SAILNUM.length];
{
  const e = riderText;
  riderText = function() {
    e(), $("#e_out").textContent = OUTFITS[(SAVE.look.out || 0) % OUTFITS.length], $("#e_num").textContent = sailNum();
  };
}
edRow("#editList", "e_out", "TENUE", (e) => {
  SAVE.look.out = cycN(SAVE.look.out || 0, OUTFITS.length, e);
}, () => {
  saveGame(), applyLook(), riderText();
}, 6), edRow("#editList", "e_num", "N° DE VOILE", (e) => {
  SAVE.look.num = cycN(SAVE.look.num || 0, SAILNUM.length, e);
}, () => {
  saveGame(), applyLook(), riderText();
}, 7), applyLook();
{
  const e = mpMe;
  mpMe = function() {
    const t = e();
    return t.num = sailNum(), t;
  };
}
{
  const e = finishGame;
  finishGame = function() {
    e.apply(this, arguments);
    for (const t of document.querySelectorAll("#fTab .trow.me span")) /TOI/.test(t.textContent) && !/#/.test(t.textContent) && (t.textContent = t.textContent.replace("TOI", "TOI #" + sailNum()));
  };
}
SAVE.stats = SAVE.stats || {};
{
  let e = 0;
  const t = update;
  update = function(n) {
    if (t(n), S.mode !== "play" || S.game === "tuto" || CINE.on) return;
    const s = SAVE.stats, o = Math.hypot(S.vel[0], S.vel[2]);
    s.km = (s.km || 0) + o * n / 1e3;
    const a = o * 1.944;
    a > (s.vmax || 0) && !S.air && a < 60 && (s.vmax = a), S.air && S.airH > (s.jump || 0) && S.airH < 40 && (s.jump = S.airH), !S.air && o > 1.5 && calcTwa() < 1.15 && (s.contre = (s.contre || 0) + n), s.time = (s.time || 0) + n, e += n, e > 20 && (e = 0, saveGame());
  };
}
function statsUI() {
  const e = SAVE.stats || {}, t = $("#statList");
  t.innerHTML = "";
  const n = (a) => {
    const i = Math.floor(a / 3600), r = Math.floor(a % 3600 / 60);
    return i ? i + " h " + String(r).padStart(2, "0") : r + " min";
  }, s = (a, i) => {
    const r = el("div", "trow", "");
    r.innerHTML = "<span>" + a + "</span><b>" + i + "</b>", t.appendChild(r);
  };
  s("🌊 DISTANCE PARCOURUE", (e.km || 0).toFixed(1) + " km"), s("⚡ VITESSE MAX", (e.vmax || 0).toFixed(1) + " nœuds"), s("🚀 PLUS HAUT SAUT", (e.jump || 0).toFixed(1) + " m"), s("⛵ TEMPS PASSÉ AU PRÈS", n(e.contre || 0)), s("⏱ TEMPS SUR L'EAU", n(e.time || 0)), s("🏆 ÉTAPES DE CARRIÈRE", Math.min(SAVE.career, CAREER.length) + " / " + CAREER.length), s("☁ SKY RACES", (e.skyRaces || 0) + " courues · " + (e.skyWins || 0) + " gagnées"), s("💰 ARGENT", fmtCash(SAVE.cash || 0));
  const o = Object.entries(e.tr || {}).sort((a, i) => i[1] - a[1]).slice(0, 6);
  if (o.length) {
    const a = el("div", "lbl", "FIGURES PRÉFÉRÉES");
    a.style.margin = "10px 0 4px", t.appendChild(a), o.forEach(([i, r], c) => s(c + 1 + ". " + i, "× " + r));
  }
}
$("#cuStats").onclick = () => {
  go("#stats"), statsUI();
}, $("#stBack").onclick = () => go("#custom"), PANELS.includes("#stats") || PANELS.push("#stats");
const circ = (e, t, n, s = 14, o = 0, a = 6.2832) => {
  const i = [[e, t]];
  for (let r = 0; r <= s; r++) {
    const c = o + (a - o) * r / s;
    i.push([e + Math.cos(c) * n, t + Math.sin(c) * n]);
  }
  return i;
}, STAR = (() => {
  const e = [];
  for (let t = 0; t < 5; t++) {
    const n = Math.PI / 2 + t * 1.2566, s = n + 0.6283, o = n - 0.6283;
    e.push([[0, 0], [Math.cos(o) * 0.4, Math.sin(o) * 0.4], [Math.cos(n), Math.sin(n)], [Math.cos(s) * 0.4, Math.sin(s) * 0.4]]);
  }
  return e;
})(), STICKERS = [{ n: "AUCUN", L: [] }, { n: "ÉCLAIR", L: [["#ffe14a", [[-0.15, 1], [0.55, 1], [0.1, 0.15], [-0.45, 0.15]]], ["#ffe14a", [[-0.45, 0.15], [0.45, 0.15], [-0.2, -1]]]] }, { n: "ÉTOILE", L: STAR.map((e) => ["#18e0ff", e]) }, { n: "CŒUR", L: [["#ff2a8a", circ(-0.42, 0.3, 0.48)], ["#ff2a8a", circ(0.42, 0.3, 0.48)], ["#ff2a8a", [[-0.88, 0.18], [0.88, 0.18], [0, -0.95]]]] }, { n: "SOLEIL RÉTRO", L: [["#ffb13b", circ(0, 0, 1, 18, 0, 3.1416)], ["#ff6a3a", [[-1, 0], [1, 0], [0.94, -0.3], [-0.94, -0.3]]], ["#ff2a8a", [[-0.86, -0.45], [0.86, -0.45], [0.7, -0.68], [-0.7, -0.68]]], ["#c2189a", [[-0.6, -0.8], [0.6, -0.8], [0.35, -0.92], [-0.35, -0.92]]]] }, { n: "FLAMMES", L: [["#ff3b2a", [[-0.8, -1], [0.8, -1], [0.9, -0.2], [0.4, 0.4], [0, 1], [-0.3, 0.5], [-0.9, 0.1]]], ["#ffb13b", [[-0.45, -1], [0.45, -1], [0.5, -0.35], [0.1, 0.35], [-0.35, 0]]]] }, { n: "PALMIER", L: [["#6b3e1e", [[-0.12, -1], [0.12, -1], [0.1, 0.3], [-0.06, 0.3]]], ["#3fcf6a", [[0, 0.35], [-1, 0.15], [-0.9, 0.4]]], ["#3fcf6a", [[0, 0.35], [1, 0.15], [0.9, 0.4]]], ["#3fcf6a", [[0, 0.35], [-0.7, 0.95], [-0.45, 1]]], ["#3fcf6a", [[0, 0.35], [0.7, 0.95], [0.45, 1]]], ["#3fcf6a", [[0, 0.35], [-0.15, 1], [0.15, 1]]]] }, { n: "SMILEY", L: [["#ffe14a", circ(0, 0, 1, 18)], ["#201018", circ(-0.35, 0.3, 0.14, 8)], ["#201018", circ(0.35, 0.3, 0.14, 8)], ["#201018", [[-0.6, -0.15], [-0.45, -0.15], [-0.2, -0.5], [0.2, -0.5], [0.45, -0.15], [0.6, -0.15], [0.3, -0.65], [-0.3, -0.65]]]] }, { n: "DAMIER", L: (() => {
  const e = [];
  for (let t = 0; t < 4; t++) for (let n = 0; n < 4; n++) e.push([(t + n) % 2 ? "#f4f0ff" : "#120424", [[-1 + t * 0.5, -1 + n * 0.5], [-0.5 + t * 0.5, -1 + n * 0.5], [-0.5 + t * 0.5, -0.5 + n * 0.5], [-1 + t * 0.5, -0.5 + n * 0.5]]]);
  return e;
})() }, { n: "TÊTE DE MORT", L: [["#f4f0ff", circ(0, 0.2, 0.8, 16)], ["#f4f0ff", [[-0.45, -0.9], [0.45, -0.9], [0.5, -0.3], [-0.5, -0.3]]], ["#201018", circ(-0.3, 0.2, 0.22, 8)], ["#201018", circ(0.3, 0.2, 0.22, 8)], ["#201018", [[0, -0.05], [0.12, -0.3], [-0.12, -0.3]]]] }, { n: "VAGUE", L: [["#18e0ff", [[-1, -1], [1, -1], [1, -0.3], [-1, -0.3]]], ["#18e0ff", circ(0.1, -0.3, 0.75, 14, 0, 3.1416)], ["#efe2c4", circ(0.35, -0.15, 0.35, 10, 0, 3.1416)]] }, { n: "« WIND RIDER »", txt: "WR86" }], FONT = { 0: "111101101101111", 1: "010110010010111", 2: "111001111100111", 3: "111001111001111", 4: "101101111001001", 5: "111100111001111", 6: "111100111101111", 7: "111001010010010", 8: "111101111101111", 9: "111101111001111", A: "010101111101101", B: "110101110101110", E: "111100110100111", F: "111100110100100", G: "111100101101111", H: "101101111101101", I: "111010010010111", J: "001001001101111", K: "101101110101101", N: "110101101101101", P: "111101111100100", R: "110101110101101", S: "111100111001111", U: "101101101101111", W: "101101101111101", D: "110101101101110", "-": "000000111000000" };
function textPolys(e, t) {
  const n = [], s = e.length, o = s * 4 - 1;
  for (let a = 0; a < s; a++) {
    const i = FONT[e[a]];
    if (i) {
      for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) if (i[r * 3 + c] === "1") {
        const l = (a * 4 + c) / o * 2 - 1, f = 1 - r / 2.5, u = 2 / o, p = 0.4;
        n.push([t, [[l, f - p], [l + u, f - p], [l + u, f], [l, f]]]);
      }
    }
  }
  return { L: n, asp: o / 5 };
}
const STK_SLOTS = [{ n: "HAUT", u: 0.42, v: 0.84, s: 0.32 }, { n: "MILIEU", u: 0.5, v: 0.42, s: 0.4 }, { n: "BAS", u: 0.55, v: 0.2, s: 0.48 }];
SAVE.gear.stk || (SAVE.gear.stk = [0, 0, 0]), SAVE.gear.snum == null && (SAVE.gear.snum = 1);
const STK_CAP = 6e3, STK = mkMesh(new Float32Array(STK_CAP * 3), new Float32Array(STK_CAP * 3), null, true);
STK.n = 0;
const stkPos = new Float32Array(STK_CAP * 3);
let stkKey = "", stkItems = [];
function stkBuild() {
  const e = SAVE.gear, t = e.stk.join(",") + "|" + e.snum + "|" + sailNum();
  if (t === stkKey) return;
  if (stkKey = t, stkItems = [], e.stk.forEach((s, o) => {
    const a = STICKERS[s % STICKERS.length], i = STK_SLOTS[o];
    if (a) if (a.txt) {
      const r = textPolys(a.txt, "#ff2a8a");
      stkItems.push({ u: i.u, v: i.v, sx: i.s * 1.1, sy: i.s * 1.1 / r.asp, L: r.L });
    } else a.L.length && stkItems.push({ u: i.u, v: i.v, sx: i.s, sy: i.s, L: a.L });
  }), e.snum) {
    const s = textPolys(sailNum(), "#120424");
    stkItems.push({ u: 0.48, v: 0.68, sx: 0.62, sy: 0.62 / s.asp, L: s.L, fit: 1 });
  }
  const n = [];
  for (const s of stkItems) for (const [o, a] of s.L) {
    const i = hx(o);
    for (let r = 0; r < 2; r++) for (let c = 1; c < a.length - 1; c++) for (let l = 0; l < 3; l++) n.push(i[0], i[1], i[2]);
  }
  STK.n = Math.min(STK_CAP, n.length / 3), gl.bindBuffer(gl.ARRAY_BUFFER, STK.cb), gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(n.slice(0, STK_CAP * 3)), gl.STATIC_DRAW);
}
function drawStickers(e) {
  if (!SAVE.gear.stk || (stkBuild(), !STK.n)) return;
  const t = e.length - 1, n = e[0].length - 1, s = (i, r) => {
    const c = clamp(r, 0, 1) * t, l = clamp(i, 0, 1) * n, f = Math.min(t - 1, Math.floor(c)), u = Math.min(n - 1, Math.floor(l)), p = c - f, b = l - u, h = e[f][u], T = e[f][u + 1], d = e[f + 1][u], g = e[f + 1][u + 1];
    return [0, 1, 2].map((y) => (h[y] * (1 - b) + T[y] * b) * (1 - p) + (d[y] * (1 - b) + g[y] * b) * p);
  };
  let o = 0;
  const a = 0.012;
  for (const i of stkItems) {
    const r = s(i.u, i.v), c = V.len(V.sub(s(1, i.v), s(0, i.v))) || 1, l = V.len(V.sub(s(i.u, 1), s(i.u, 0))) || 1;
    let f = V.norm(V.cross(V.sub(s(i.u + 0.05, i.v), s(i.u - 0.05, i.v)), V.sub(s(i.u, i.v + 0.05), s(i.u, i.v - 0.05))));
    const u = Math.min(i.sx, c * 0.42), p = i.sy * (u / i.sx);
    i.L.forEach(([b, h], T) => {
      const d = [h.map(([g, y]) => s(i.u - g * u / c, i.v + y * p / l)), h.map(([g, y]) => s(i.u + g * u / c, i.v + y * p / l))];
      for (const g of [1, -1]) {
        const y = d[g > 0 ? 1 : 0], v = V.mul(f, g * (0.02 + T * a * 0.2));
        for (let m = 1; m < y.length - 1; m++) for (const E of [y[0], y[m], y[m + 1]]) {
          if (o >= STK_CAP * 3) break;
          stkPos[o++] = E[0] + v[0], stkPos[o++] = E[1] + v[1], stkPos[o++] = E[2] + v[2];
        }
      }
    });
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, STK.pb), gl.bufferSubData(gl.ARRAY_BUFFER, 0, stkPos, 0, o), draw(STK, IDM, [1, 1, 1], 1, 0.12, 0, 0, o / 3);
}
{
  const e = gearText;
  gearText = function() {
    e();
    const t = SAVE.gear;
    STK_SLOTS.forEach((n, s) => $("#g_stk" + s).textContent = STICKERS[t.stk[s] % STICKERS.length].n), $("#g_snum").textContent = t.snum ? "OUI · " + sailNum() : "NON";
  };
}
STK_SLOTS.forEach((e, t) => edRow("#gearList", "g_stk" + t, "STICKER " + e.n, (n) => {
  SAVE.gear.stk[t] = cycN(SAVE.gear.stk[t] || 0, STICKERS.length, n);
}, () => {
  saveGame(), gearText();
}, 4 + t)), edRow("#gearList", "g_snum", "N° SUR LA VOILE", (e) => {
  SAVE.gear.snum = SAVE.gear.snum ? 0 : 1;
}, () => {
  saveGame(), gearText();
}, 7);
const SIM = { on: false, L: null, li: 0, demo: null, rec: [], path: null, flipPt: null, ok: 0, best: 0, att: null, msg: "", msgT: 0, done: false, snap: null, hist: [], tgt: null, hold: 0, step: 0 }, SIM_LV = () => {
  let e = LVI("ecole");
  if (e < 0) {
    const t = Object.assign({}, LEVELS[0], { id: "ecole", name: "MIAMI · ÉCOLE DE VOILE", marks: [], mobs: [], caps: [], mesh: null, ramps: null, only: "sim" });
    LEVELS.push(t), e = LEVELS.length - 1;
  }
  return e;
}, upAng = () => Math.atan2(-S.wind[0], -S.wind[2]), sTwa = () => wrapA(S.yaw - upAng()), aoaDeg = () => Math.asin(clamp(S.sa || 0, 0, 1)) * 57.3, spd = () => Math.hypot(S.vel[0], S.vel[2]);
function simCtrl(e, t, n) {
  const s = frontKey(), o = HA(s), a = HA(s === "R" ? "L" : "R");
  for (const d of [H.L, H.R]) d.raw = d.touch = d.held = true;
  const i = SIM.demo && SIM.demo.s0 || SIM.s0 || 1, r = upAng() + e * i, c = wrapA(r - S.yaw), l = [Math.sin(S.yaw), 0, Math.cos(S.yaw)], f = [-Math.cos(S.yaw), 0, Math.sin(S.yaw)], u = S.va[0] * f[0] + S.va[2] * f[2], p = S.va[0] * l[0] + S.va[2] * l[2], b = Math.atan2(Math.abs(u), -p), h = clamp((b - 0.33) * (t ?? 1), 0.03, 1.5);
  o.tr = 0.4, a.tr = clamp((h + 0.05) / 1.25, 0, 1);
  const T = clamp(c * 2.2, -1, 1);
  o.tl = a.tl = T, MAN.steer = clamp(n ? -c * 3 : -c * 2.5, -1, 1);
}
function simCtrlOff() {
  MAN.on = false, MAN.steer = null;
  for (const e of [H.L, H.R]) e.raw = e.touch = e.held = false, e.tl = 0;
}
const LESSONS = [{ id: "allures", n: "LES ALLURES", ic: "🧭", d: "Lire le vent, la zone interdite, près / travers / largue / vent arrière", th: [["MONITEUR", "Bienvenue à l'école de voile ! Ici, pas d'aide : c'est la vraie physique. On commence par le plus important : savoir d'où vient le vent."], ["MONITEUR", "Sur l'eau, le vent se lit avec les rides, les drapeaux, la fumée, la sensation sur la nuque. Dans le jeu : la flèche VENT en haut et le schéma à gauche de l'écran."], ["MONITEUR", "Une planche ne remonte pas face au vent : il y a une ZONE INTERDITE d'environ 45° de chaque côté. Dedans, la voile faseye et tu t'arrêtes."], ["MONITEUR", "Les allures : le PRÈS (45-60° du vent), le TRAVERS (90°, l'allure la plus facile et souvent la plus rapide), le LARGUE (120-150°) et le VENT ARRIÈRE (180°, instable)."], ["MONITEUR", "Exercice : tiens chaque allure 3 secondes en gardant de la vitesse. Regarde le secteur vert sur le schéma."]], demo: [{ d: 2.5, tw: 1.57, c: "TRAVERS : le vent arrive à 90°, sur le côté. Voile à moitié bordée." }, { d: 4, tw: 0.9, c: "PRÈS : on serre le vent à ~50°. Voile bien bordée, on remonte au vent." }, { d: 4, tw: 2.3, c: "LARGUE : le vent vient de l'arrière-côté. On choque (on ouvre) la voile." }, { d: 5, tw: 2.95, c: "VENT ARRIÈRE : voile presque perpendiculaire à la planche. Instable : jambes fléchies !" }, { d: 3, tw: 1.57, c: "Retour au TRAVERS. À toi !" }], zones: [["PRÈS", 38, 62], ["TRAVERS", 78, 102], ["LARGUE", 115, 150], ["VENT ARRIÈRE", 158, 180]] }, { id: "reglage", n: "RÉGLER SA VOILE", ic: "🎚", d: "Border, choquer, trouver le bon angle (et éviter le décrochage)", th: [["MONITEUR", "Une voile, c'est une aile. Il faut un angle d'incidence juste avec le vent apparent (le vent que tu ressens en avançant)."], ["MONITEUR", "Pas assez bordée : le bord d'attaque FASEYE (la voile bat). Trop bordée : l'air DÉCROCHE de la voile, elle pousse sur le côté et tu ralentis."], ["MONITEUR", "La méthode des pros : CHOQUE jusqu'à ce que la voile commence à faseyer, puis BORDE juste assez pour que ça s'arrête. Ni plus, ni moins."], ["MONITEUR", "Dans le jeu : le pouce ARRIÈRE règle l'écoute. En bas = bordé, en haut = choqué. Le schéma à gauche montre ta voile (blanc) et le réglage idéal (vert)."], ["MONITEUR", "Exercice : au travers, garde la jauge dans le VERT pendant 6 secondes cumulées."]], demo: [{ d: 3, tw: 1.57, k: 1, c: "Bon réglage : la voile est à ~20° du vent apparent. Ça pousse vers l'avant." }, { d: 3.5, tw: 1.57, k: 0.35, c: "Trop CHOQUÉ : la voile faseye, plus de puissance, on ralentit." }, { d: 3.5, tw: 1.57, k: 2.2, c: "Trop BORDÉ : la voile décroche, ça pousse sur le côté. On perd de la vitesse." }, { d: 3.5, tw: 1.57, k: 1, c: "On choque jusqu'au faseyement, puis on borde juste ce qu'il faut. À toi !" }] }, { id: "diriger", n: "DIRIGER AVEC LE GRÉEMENT", ic: "↔", d: "Lofer et abattre en inclinant le mât", th: [["MONITEUR", "Sans dérive à manipuler ni gouvernail, une planche se dirige avec la voile : c'est le centre de poussée qui fait tourner."], ["MONITEUR", "Mât incliné vers l'ARRIÈRE : la planche LOFE (elle remonte vers le vent). Mât vers l'AVANT : elle ABAT (elle s'éloigne du vent)."], ["MONITEUR", "Au planing, c'est plus subtil : on dirige surtout avec les pieds, sur la carre. Mais le mât aide toujours à initier la courbe."], ["MONITEUR", "Dans le jeu : glisse les deux pouces vers l'avant ou l'arrière. Exercice : suis les 4 caps indiqués par la flèche verte."]], demo: [{ d: 3, tw: 1.57, c: "Cap au travers. Mât droit." }, { d: 3.5, tw: 0.95, c: "Mât vers l'ARRIÈRE : on LOFE, la planche remonte vers le vent." }, { d: 3.5, tw: 2.1, c: "Mât vers l'AVANT : on ABAT, la planche s'éloigne du vent." }, { d: 3, tw: 1.57, c: "Mât au milieu : on garde le cap. À toi !" }] }, { id: "virement", n: "LE VIREMENT DE BORD", ic: "↩", d: "Changer de bord en passant face au vent", th: [["MONITEUR", "Le virement de bord, c'est changer de côté en passant le nez de la planche DANS le vent. Pour ça, il faut de l'élan."], ["MONITEUR", "1) Prends de la vitesse au près. 2) LOFE progressivement : mât vers l'arrière, voile bordée. 3) Quand le nez est face au vent, la main avant passe sur le mât."], ["MONITEUR", "4) Tu passes DEVANT le mât à petits pas, pieds près du pied de mât. 5) Tu attrapes le wishbone de l'autre côté. 6) Tu ABATS (mât vers l'avant), puis tu bordes et relances."], ["MONITEUR", "Erreurs classiques : changer de côté trop tôt (la voile se retrouve à contre), ou lofer trop lentement et rester planté vent debout."], ["MONITEUR", "Dans le jeu : pouces vers l'arrière pour lofer, puis RETOURNE LA VOILE (bouton ⇄ ou téléphone retourné) quand tu es face au vent, puis pouces vers l'avant pour abattre. Ici, la voile ne passe JAMAIS toute seule."]], demo: [{ d: 4, tw: 0.95, c: "1. Au près, on prend de la vitesse." }, { until: () => Math.abs(sTwa()) < 0.16, max: 5, tw: 0, k: 1.2, c: "2. On LOFE : mât vers l'arrière, voile bordée. Le nez monte vers le vent…" }, { flip: 1, d: 0.1, tw: 0, c: "3. Nez dans le vent : on passe devant le mât et on change de côté !" }, { d: 2.2, tw: -0.75, k: 0.8, c: "4. On ABAT sur le nouveau bord : mât vers l'avant." }, { d: 3.5, tw: -1.1, c: "5. On borde et on relance au près. Virement réussi !" }], man: "tack" }, { id: "empannage", n: "L'EMPANNAGE", ic: "↪", d: "Changer de bord en passant vent arrière", th: [["MONITEUR", "L'empannage, c'est changer de bord en passant l'ARRIÈRE de la planche dans le vent. C'est la voile qui tourne autour de l'avant du mât."], ["MONITEUR", "1) Au largue, ABATS : mât vers l'avant, et choque un peu. 2) Passe VENT ARRIÈRE, jambes fléchies, poids sur l'arrière."], ["MONITEUR", "3) Lâche la main arrière : la voile bascule (« elle passe »). Attrape le wishbone de l'autre côté. 4) Borde et LOFE jusqu'au largue ou au travers."], ["MONITEUR", "Erreurs classiques : basculer la voile trop tôt (encore au largue : elle se remplit à l'envers), ou rester raide vent arrière et partir en catapulte."], ["MONITEUR", "Dans le jeu : pouces vers l'avant pour abattre, retourne la voile quand tu es VENT ARRIÈRE (plus de 150°), puis pouces vers l'arrière pour remonter."]], demo: [{ d: 3, tw: 1.9, c: "1. Au largue, on garde de la vitesse." }, { until: () => Math.abs(sTwa()) > 2.75, max: 6, tw: 3.05, k: 0.85, c: "2. On ABAT : mât vers l'avant, on choque un peu. Vers le vent arrière…" }, { flip: 1, d: 0.1, tw: 3.05, c: "3. Vent arrière : on lâche la main arrière, la voile bascule !" }, { d: 2.5, tw: -2.4, c: "4. Nouvelle main arrière : on borde…" }, { d: 3.5, tw: -1.6, c: "5. …et on LOFE jusqu'au travers. Empannage réussi !" }], man: "jibe" }, { id: "risees", n: "LIRE LES RISÉES", ic: "🌬", d: "Repérer les zones de vent fort ou faible et les exploiter", th: [["MONITEUR", "Le vent n'est jamais régulier. Une RISÉE, c'est une zone de vent plus fort : l'eau y est plus SOMBRE et plus ridée. Une MOLLE, c'est l'inverse : eau lisse et claire."], ["MONITEUR", "Les risées descendent avec le vent : regarde AU VENT (d'où vient le vent) pour les voir arriver. Sur la mini-carte, elles sont en bleu."], ["MONITEUR", "Quand la risée arrive : CHOQUE un peu pour ne pas être arraché, puis ABATS légèrement et laisse la planche accélérer. Bras tendus, poids sur le mât."], ["MONITEUR", "Au près, l'astuce inverse : dans une risée on peut LOFER un peu pour gagner au vent. Dans une molle : BORDE, abats un peu pour garder la vitesse."], ["MONITEUR", "Exercice : traverse 3 risées en gardant la voile en main, et gagne au moins 3 nœuds dedans."]], demo: [{ d: 4, tw: 1.57, c: "Regarde au vent : les zones sombres sur l'eau sont des risées. Elles arrivent vers toi." }, { d: 4, tw: 1.75, k: 0.8, c: "Dans la risée : on choque un peu, puis on abat légèrement pour transformer le vent en vitesse." }, { d: 4, tw: 1.57, c: "Dans une molle : on borde et on cherche la prochaine risée. À toi !" }], gusts: 1 }, { id: "jibepl", n: "LE JIBE PLANANT", ic: "🌀", d: "L'empannage à pleine vitesse, en carvant sur la carre", th: [["MONITEUR", "Le jibe planant (carving jibe), c'est un empannage SANS perdre le planing. Le geste roi du windsurf."], ["MONITEUR", "1) Pleine vitesse au largue. 2) Pied arrière sorti du strap, sur la carre sous le vent. 3) Fléchis, regarde la sortie, et CARVE : la planche tourne sur sa carre."], ["MONITEUR", "4) Garde la voile bordée et un peu choquée pendant la courbe, bras tendus. 5) Au vent arrière, sans ralentir : BASCULE la voile. 6) Continue la courbe et reborde au plus vite."], ["MONITEUR", "Erreurs : carver sans vitesse (la planche s'enfonce), basculer trop tôt, ou se redresser en sortie et casser la courbe."], ["MONITEUR", "Dans le jeu : au planing, carve (téléphone penché ou pouce avant sur le côté), retourne la voile au vent arrière, et sors en gardant au moins le planing."]], demo: [{ d: 4, tw: 1.85, c: "1. On accélère au largue jusqu'au planing." }, { until: () => Math.abs(sTwa()) > 2.6, max: 4, tw: 3.1, carve: 1, k: 0.9, c: "2. On CARVE sur la carre, la voile reste pleine…" }, { flip: 1, d: 0.1, tw: 3.1, carve: 1, c: "3. Vent arrière : on bascule la voile sans ralentir !" }, { d: 2.5, tw: -1.9, carve: 1, c: "4. On continue la courbe et on reborde…" }, { d: 3, tw: -1.7, c: "5. …sortie au planing. Jibe planant !" }], man: "carve", wl: 2 }];
function simLaunch(e) {
  const t = LESSONS[e];
  SIM.li = e, SIM.L = t, story(t.th, () => {
    S.camp = null, S.daily = null, S.game = "sim", S.lv = SIM_LV(), S.wl = t.wl || 1, S.from = "#simPanel", start();
  });
}
function simInit() {
  const e = SIM.L;
  Object.assign(SIM, { on: true, ok: 0, best: 0, att: null, msg: "", msgT: 0, done: false, rec: [], path: null, flipPt: null, hist: [], tgt: null, hold: 0, step: 0, zi: 0, zt: 0, regT: 0, gz: 0, gIn: null, gN: 0 }), S.sim = true, S.simAuto = !!SIM.auto, S.count = 0, simOpenWater(), simDemoStart(), $("#simBtn").style.display = "block", simBtnUI();
}
function simDemoStart() {
  const e = SIM.L;
  if (!e.demo) {
    SIM.demo = null;
    return;
  }
  S.sim = true, S.vel = [Math.sin(S.yaw) * 3, 0, Math.cos(S.yaw) * 3];
  const t = Math.sign(sTwa()) || 1;
  SIM.demo = { s0: t, i: 0, t: 0, rec: [] }, MAN.on = true, S.md = 0, S.air = false, Object.assign(S.rig, { st: "up", psi: 0.05, th: 0.9, phi: 0, psiV: 0, grace: 0 }), SIM.snap = { pos: S.pos.slice(), yaw: S.yaw };
  const n = e.demo[0].tw;
  S.yaw = upAng() + n * t;
  {
    const s = -(S.wind[0] * -Math.cos(S.yaw) + S.wind[2] * Math.sin(S.yaw));
    S.side = S.wsRaw = s >= 0 ? 1 : -1, S.sS = S.side, S.md = 0, S.omega = 0;
  }
  S.vel = [Math.sin(S.yaw) * (e.man === "carve" ? 8 : 3.5), 0, Math.cos(S.yaw) * (e.man === "carve" ? 8 : 3.5)], SIM.snap = { pos: S.pos.slice(), yaw: S.yaw, v: S.vel.slice() }, pop("🎬 DÉMONSTRATION", true), simBtnUI();
}
function simDemoTick(e) {
  const t = SIM.demo, n = SIM.L, s = n.demo[t.i];
  if (!s) {
    simDemoEnd();
    return;
  }
  t.t += e, s.flip && !t.flipped && (t.flipped = 1, S.rig.st === "up" && !S.simAuto && flipSail()), simCtrl(s.tw, s.k, s.carve), t.cap = s.c, t.rT = (t.rT || 0) - e, t.rT <= 0 && (t.rT = 0.12, t.rec.push([S.pos[0], S.pos[2]])), S.rig.st !== "up" && S.rig.st !== "trans" && t.t > 1 && (S.rig.st = "up"), (s.until ? s.until() || t.t > s.max : t.t >= s.d) && (t.i++, t.t = 0, t.flipped = 0);
}
function simDemoEnd() {
  const e = SIM.demo;
  if (!e) return;
  SIM.path = e.rec.length > 3 ? e.rec : null, SIM.demo = null, simCtrlOff();
  const t = SIM.snap;
  if (t) {
    S.pos = t.pos.slice(), S.yaw = t.yaw, S.vel = t.v.slice(), S.omega = 0, S.md = 0, S.air = false;
    const n = -(S.wind[0] * -Math.cos(S.yaw) + S.wind[2] * Math.sin(S.yaw));
    S.side = S.wsRaw = n >= 0 ? 1 : -1, S.sS = S.side, Object.assign(S.rig, { st: "up", psi: 0.05, th: 0.9, phi: 0, psiV: 0, grace: 0.6 });
  }
  S.freeze = false, pop("À TOI ! Suis la trajectoire en pointillés", true), sfxDing(), simBtnUI(), SIM.att = null, SIM.hist = [];
}
{
  const e = update;
  update = function(t) {
    if (S.game === "sim" && S.mode === "play" && SIM.on) {
      SIM.demo && simDemoTick(t), e(t), SIM.demo || simPractice(t), SIM.msgT > 0 && (SIM.msgT -= t);
      return;
    }
    e(t);
  };
}
{
  const e = start;
  start = function() {
    const t = e.apply(this, arguments);
    return S.game === "sim" ? simInit() : (SIM.on = false, S.sim = false, $("#simBtn").style.display = "none"), t;
  };
}
{
  const e = toMenu;
  toMenu = function() {
    return SIM.on && (SIM.on = false, S.sim = false, SIM.demo = null, simCtrlOff(), $("#simBtn").style.display = "none"), e.apply(this, arguments);
  };
}
function simSay(e, t) {
  SIM.msg = e, SIM.msgT = 5, SIM.good = t, t === true && sfxDing();
}
function simWin() {
  SIM.ok++;
  const e = SIM.L, t = e.man ? 2 : 1;
  SIM.ok >= t && !SIM.done && (SIM.done = true, SAVE.sim = SAVE.sim || {}, SAVE.sim[e.id] = Math.max(SAVE.sim[e.id] || 0, SIM.best || 1), saveGame(), pop("✔ LEÇON VALIDÉE " + "★".repeat(SIM.best || 1), true), sfxFanfare(), confetti(80), earn(150, "", true), simBtnUI());
}
{
  const e = flipSail;
  flipSail = function() {
    const t = Math.abs(sTwa()), n = e.apply(this, arguments);
    return SIM.on && !SIM.demo && n !== false && SIM.L && SIM.L.man && !S.air && (SIM.att = { t: 0, tw: t, v0: simPast(3, "v"), p0: simPast(2, "p"), ir: simPast(4, "ir"), s: S.side }), n;
  };
}
function simPast(e, t) {
  const n = SIM.hist;
  let s = 0, o = 0;
  for (let a = n.length - 1; a >= 0 && n[a].t > S.time - e; a--) t === "ir" ? n[a].tw < 0.4 && (o += 0.1) : s = Math.max(s, n[a][t]);
  return t === "ir" ? o : s;
}
function simPractice(e) {
  const t = SIM.L, n = Math.abs(sTwa()), s = spd();
  if (SIM.hT = (SIM.hT || 0) - e, SIM.hT <= 0 && (SIM.hT = 0.1, SIM.hist.push({ t: S.time, tw: n, v: s, p: S.p, ir: 0 }), SIM.hist.length > 120 && SIM.hist.shift()), S.rig.st === "up" && n < 0.5 && s < 1 && !SIM.att ? (SIM.irT = (SIM.irT || 0) + e, SIM.irT > 3 && SIM.irT - e <= 3 && simSay("Tu es bloqué VENT DEBOUT. Pousse le mât vers l'avant d'un côté pour abattre et repartir.", false)) : SIM.irT = 0, S.rig.st === "up" && !S.air && s > 0.8) {
    const a = aoaDeg();
    SIM.reg = a < 9 ? "FASEYE : BORDE" : a > 28 ? "TROP BORDÉ : CHOQUE" : "RÉGLAGE PARFAIT";
  } else SIM.reg = "";
  if (t.id === "allures") {
    const a = t.zones[SIM.zi];
    if (!a) return;
    const i = n * 57.3;
    i >= a[1] && i <= a[2] && s > 1.4 && S.rig.st === "up" ? (SIM.zt += e, SIM.zt >= 3 && (SIM.zi++, SIM.zt = 0, sfxDing(), SIM.zi >= t.zones.length ? (SIM.best = 3, simWin()) : simSay("✔ " + a[0] + " ! Maintenant : " + t.zones[SIM.zi][0], true))) : SIM.zt = Math.max(0, SIM.zt - e * 0.5);
  } else if (t.id === "reglage") {
    const a = n * 57.3;
    a > 65 && a < 115 && SIM.reg === "RÉGLAGE PARFAIT" && s > 2 && (SIM.regT += e, SIM.regT >= 6 && !SIM.done && (SIM.best = s * 1.944 > 12 ? 3 : 2, simWin()));
  } else if (t.id === "diriger") {
    if (!SIM.tgt) {
      if (SIM.step++, SIM.step > 4) {
        SIM.done || (SIM.best = 3, simWin());
        return;
      }
      const i = sTwa(), r = Math.sign(i) || 1;
      let c = Math.abs(i) + (SIM.step % 2 ? -0.6 : 0.6);
      c = clamp(c, 0.85, 2.6), SIM.tgt = upAng() + c * r, SIM.hold = 0, simSay("Cap " + SIM.step + "/4 : " + (c < Math.abs(i) ? "LOFE (mât vers l'arrière)" : "ABATS (mât vers l'avant)") + " jusqu'à la flèche verte", null);
    }
    Math.abs(wrapA(SIM.tgt - S.yaw)) < 0.13 && S.rig.st === "up" ? (SIM.hold += e, SIM.hold > 1.5 && (SIM.tgt = null, sfxDing())) : SIM.hold = 0;
  } else if (t.id === "risees") {
    const a = gustAt(S.pos[0], S.pos[2]);
    if (a > 0.12 && !SIM.gIn && S.rig.st === "up" && (SIM.gIn = { v0: s, max: s }, simSay("RISÉE ! Choque un peu, puis abats légèrement et laisse accélérer.", null)), SIM.gIn) {
      if (SIM.gIn.max = Math.max(SIM.gIn.max, s), S.rig.st !== "up" && S.rig.st !== "trans") SIM.gIn = null, simSay("Arraché par la risée… La prochaine fois, choque un peu AVANT qu'elle arrive.", false);
      else if (a < 0.05) {
        const i = (SIM.gIn.max - SIM.gIn.v0) * 1.944;
        SIM.gIn = null, i >= 3 ? (SIM.gN++, SIM.best = Math.max(SIM.best, i > 6 ? 3 : 2), simSay("✔ Risée exploitée : +" + i.toFixed(1) + " nœuds (" + SIM.gN + "/3)", true), SIM.gN >= 3 && simWin()) : simSay("Risée traversée, mais seulement +" + i.toFixed(1) + " nds : abats un peu plus dedans pour accélérer.", false);
      }
    }
  }
  const o = SIM.att;
  if (o) {
    if (o.t += e, o.vmax = Math.max(o.vmax || 0, o.t > 1.5 ? s : 0), o.pmax = Math.max(o.pmax || 0, o.t > 0.5 && o.t < 3 ? S.p : 0), S.rig.st === "down" || S.rig.st === "falling") {
      SIM.att = null, simSay("Chute pendant la manœuvre. " + (t.man === "tack" ? "Garde une main sur le mât et passe devant à petits pas." : "Reste fléchi, poids sur l'arrière au vent arrière."), false);
      return;
    }
    if (o.t >= (t.man === "carve" ? 3.5 : 5)) {
      SIM.att = null;
      const a = [];
      let i = 1;
      if (t.man === "tack") {
        if (o.tw > 0.75) {
          simSay("Ce n'était pas un virement : tu as retourné la voile à " + Math.round(o.tw * 57.3) + "° du vent. Lofe jusqu'à avoir le nez DANS le vent.", false);
          return;
        }
        if (o.tw < 0.45 ? i++ : a.push("voile retournée un peu tôt (" + Math.round(o.tw * 57.3) + "°) : lofe encore"), (o.v0 > 0.5 ? o.vmax / o.v0 : 1) > 0.6 && o.ir < 2.5 ? i++ : a.push(o.ir >= 2.5 ? "trop longtemps vent debout : lofe avec plus d'élan" : "relance trop molle : abats franchement puis borde"), S.md !== 0) {
          simSay("Voile encore à contre : abats davantage (pouces vers l'avant) pour la remplir du bon côté.", false);
          return;
        }
      } else if (t.man === "jibe") {
        if (o.tw < 2.1) {
          simSay("Trop tôt ! Voile retournée à " + Math.round(o.tw * 57.3) + "° : attends d'être VENT ARRIÈRE (plus de 150°).", false);
          return;
        }
        o.tw > 2.6 ? i++ : a.push("bascule un peu tôt (" + Math.round(o.tw * 57.3) + "°)"), (o.v0 > 0.5 ? o.vmax / o.v0 : 1) > 0.7 ? i++ : a.push("garde plus de vitesse : choque moins en entrée");
      } else if (t.man === "carve") {
        if (o.p0 < 0.6) {
          simSay("Ce n'était pas planant : il faut entrer dans le jibe AU PLANING (pieds dans les straps).", false);
          return;
        }
        if (o.tw < 1.9) {
          simSay("Bascule trop tôt (" + Math.round(o.tw * 57.3) + "°) : continue de carver jusqu'au vent arrière.", false);
          return;
        }
        o.pmax > 0.55 ? i += 2 : o.pmax > 0.3 ? (i++, a.push("tu as perdu le planing en sortie : carve plus serré et reborde vite")) : a.push("sortie sans planing : plus de vitesse en entrée, et ne te redresse pas");
      }
      SIM.best = Math.max(SIM.best, i), simSay((i >= 3 ? "✔ PARFAIT ! " : "✔ Réussi ") + "★".repeat(i) + "☆".repeat(3 - i) + (a.length ? " — " + a.join(" · ") : ""), true), i >= 2 && simWin();
    }
  }
}
function simDraw(e) {
  SIM.on;
}
{
  const e = skyDraw;
  skyDraw = function(t) {
    e(t), simDraw(t);
  };
}
function wrapTxt(e, t, n, s, o, a) {
  const i = t.split(" ");
  let r = "", c = 0;
  for (const l of i) {
    const f = r ? r + " " + l : l;
    e.measureText(f).width > o && r ? (e.fillText(r, n, s + c * a), c++, r = l) : r = f;
  }
  return r && e.fillText(r, n, s + c * a), c + 1;
}
function simHUD(e, t, n, s) {
  if (!SIM.on || S.mode !== "play") return;
  const o = SIM.L;
  e.save();
  const a = SIM.demo ? SIM.demo.cap : SIM.msgT > 0 ? SIM.msg : simGoal();
  e.textAlign = "center";
  const i = Math.min(t * 0.62, 520), r = t / 2 - i / 2, c = 64;
  e.fillStyle = "rgba(10,4,24,.62)", e.fillRect(r, c, i, 48), e.font = "900 9px " + s, e.fillStyle = SIM.demo ? "#efe2c4" : "#ff2a8a", e.fillText((SIM.demo ? "🎬 DÉMO · " : "🎓 ") + o.n + (SIM.done ? "  ·  VALIDÉE ✔" : ""), t / 2, c + 12), e.font = "700 10px " + s, e.fillStyle = SIM.msgT > 0 && !SIM.demo ? SIM.good === true ? "#8fcfae" : SIM.good === false ? "#ffb13b" : "#fff" : "#fff", wrapTxt(e, a || "", t / 2, c + 26, i - 16, 12);
  const l = 62, f = n * 0.5, u = 46;
  e.fillStyle = "rgba(10,4,24,.55)", e.beginPath(), e.arc(l, f, u + 10, 0, 7), e.fill();
  const p = (m) => {
    const E = m - S.yaw;
    return [Math.sin(-E), -Math.cos(-E)];
  }, b = upAng();
  if (o.zones) {
    const m = o.zones[SIM.zi];
    if (m) for (const E of [1, -1]) {
      e.strokeStyle = "rgba(143,207,174,.55)", e.lineWidth = 10, e.beginPath();
      const R = b + E * m[1] / 57.3 - S.yaw, x = b + E * m[2] / 57.3 - S.yaw;
      e.arc(l, f, u - 4, Math.min(R, x) - Math.PI / 2, Math.max(R, x) - Math.PI / 2), e.stroke();
    }
  }
  e.strokeStyle = "rgba(217,87,106,.45)", e.lineWidth = 10, e.beginPath(), e.arc(l, f, u - 4, b - S.yaw - 0.78 - Math.PI / 2, b - S.yaw + 0.78 - Math.PI / 2), e.stroke(), e.lineWidth = 1;
  const h = (m, E, R, x) => {
    const L = p(m + Math.PI), D = l - L[0] * R, w = f - L[1] * R;
    e.strokeStyle = E, e.fillStyle = E, e.lineWidth = 2, e.beginPath(), e.moveTo(D, w), e.lineTo(l - L[0] * 12, f - L[1] * 12), e.stroke();
    const A = l - L[0] * 12, M = f - L[1] * 12;
    e.beginPath(), e.moveTo(A, M), e.lineTo(A - L[0] * 7 - L[1] * 4, M - L[1] * 7 + L[0] * 4), e.lineTo(A - L[0] * 7 + L[1] * 4, M - L[1] * 7 - L[0] * 4), e.fill(), x && (e.font = "700 7px " + s, e.fillText(x, D - L[0] * 6, w - L[1] * 6 + 3));
  };
  h(b, "#18e0ff", u + 2, "VENT");
  const T = Math.atan2(-S.va[0], -S.va[2]);
  if (spd() > 1 && h(T, "#c9a0ff", u - 12, ""), e.fillStyle = "#efe2c4", e.beginPath(), e.moveTo(l, f - 20), e.quadraticCurveTo(l + 6, f - 6, l + 5, f + 16), e.lineTo(l - 5, f + 16), e.quadraticCurveTo(l - 6, f - 6, l, f - 20), e.fill(), S.G && S.G.n && S.rig.st !== "down") {
    const m = S.G.n;
    let E = [m[2], -m[0]];
    const R = [Math.sin(S.yaw), Math.cos(S.yaw)];
    E[0] * R[0] + E[1] * R[1] > 0 && (E = [-E[0], -E[1]]);
    const x = Math.hypot(E[0], E[1]) || 1, L = Math.atan2(E[0] / x, E[1] / x), D = Math.atan2(S.va[0], S.va[2]), w = wrapA(L - D) > 0 ? 1 : -1, A = D + w * 0.35, M = (k, O, N) => {
      const P = p(k);
      e.strokeStyle = O, e.lineWidth = N, e.beginPath(), e.moveTo(l, f - 6), e.lineTo(l + P[0] * 30, f - 6 + P[1] * 30), e.stroke();
    };
    spd() > 0.8 && M(A, "rgba(143,207,174,.9)", 3), M(L, "#ffffff", 3);
  }
  e.font = "700 7px " + s, e.fillStyle = "#efe2c4", e.textAlign = "center";
  const d = Math.round(Math.abs(sTwa()) * 57.3);
  e.fillText(d + "° DU VENT · " + allureN(d), l, f + u + 20);
  const g = f + u + 28, y = 104, v = l - y / 2;
  if (e.fillStyle = "#d9576a", e.fillRect(v, g, y * 0.25, 6), e.fillStyle = "#8fcfae", e.fillRect(v + y * 0.3, g, y * 0.42, 6), e.fillStyle = "#ffb13b", e.fillRect(v + y * 0.78, g, y * 0.22, 6), S.rig.st === "up") {
    const m = clamp(aoaDeg() / 40, 0, 1);
    e.fillStyle = "#fff", e.fillRect(v + y * m - 1.5, g - 3, 3, 12);
  }
  e.fillStyle = SIM.reg === "RÉGLAGE PARFAIT" ? "#8fcfae" : "#ffb13b", e.fillText(SIM.reg || "", l, g + 18), o.id === "reglage" && !SIM.demo && (e.fillStyle = "#fff", e.fillText("DANS LE VERT : " + SIM.regT.toFixed(1) + " / 6 s", l, g + 28)), o.id === "allures" && !SIM.demo && o.zones[SIM.zi] && (e.fillStyle = "#fff", e.fillText(o.zones[SIM.zi][0] + " : " + SIM.zt.toFixed(1) + " / 3 s", l, g + 28)), e.restore();
}
function allureN(e) {
  return e < 38 ? "ZONE INTERDITE" : e < 65 ? "PRÈS" : e < 78 ? "BON PLEIN" : e < 105 ? "TRAVERS" : e < 155 ? "LARGUE" : "VENT ARRIÈRE";
}
function simGoal() {
  const e = SIM.L;
  if (SIM.done) return "Leçon validée ! Continue à t'entraîner, ou passe à la leçon suivante.";
  if (e.man === "tack") return "Fais 2 virements de bord réussis (★★). Au près, lofe jusqu'à être FACE au vent, retourne la voile, puis abats. (" + SIM.ok + "/2)";
  if (e.man === "jibe") return "Fais 2 empannages réussis (★★). Abats jusqu'au VENT ARRIÈRE, retourne la voile, puis remonte au travers. (" + SIM.ok + "/2)";
  if (e.man === "carve") return "Fais 2 jibes planants (★★) : entre au planing, carve, bascule au vent arrière, sors au planing. (" + SIM.ok + "/2)";
  if (e.id === "allures") {
    const t = e.zones[SIM.zi];
    return t ? "Tiens le " + t[0] + " (" + t[1] + "-" + t[2] + "° du vent) pendant 3 s avec de la vitesse." : "";
  }
  return e.id === "reglage" ? "Au TRAVERS, garde l'aiguille dans le VERT : choque jusqu'au faseyement, puis borde juste assez." : e.id === "diriger" ? "Suis la flèche verte : mât vers l'arrière pour lofer, vers l'avant pour abattre." : e.id === "risees" ? "Repère les zones sombres au vent (bleu sur la mini-carte). Traverse 3 risées en gagnant de la vitesse (" + SIM.gN + "/3)." : "";
}
{
  const e = skyHUD;
  skyHUD = function(t, n, s, o) {
    e(t, n, s, o), simHUD(t, n, s, o);
  };
}
function simBtnUI() {
  const e = $("#simBtn");
  if (!SIM.on) {
    e.style.display = "none";
    return;
  }
  e.textContent = SIM.demo ? "PASSER LA DÉMO ▸" : SIM.done && SIM.li < LESSONS.length - 1 ? "LEÇON SUIVANTE ▸" : "↺ REVOIR LA DÉMO";
}
$("#simBtn").onclick = () => {
  if (SIM.demo) {
    simDemoEnd();
    return;
  }
  if (SIM.done && SIM.li < LESSONS.length - 1) {
    toMenu(), simLaunch(SIM.li + 1);
    return;
  }
  const e = SIM.snap;
  e && (S.pos = e.pos.slice(), S.yaw = e.yaw), simDemoStart();
};
{
  const e = gustsOn;
  gustsOn = function() {
    return e() || S.game === "sim" && SIM.L && !!SIM.L.gusts;
  };
}
function simPanelUI() {
  const e = $("#simList");
  e.innerHTML = "";
  const t = SAVE.sim || {};
  LESSONS.forEach((n, s) => {
    const o = el("button", "mbig" + (t[n.id] ? "" : " alt"), ""), a = t[n.id] || 0;
    o.innerHTML = "<span>" + n.ic + "</span>" + (s + 1) + ". " + n.n + "<small>" + n.d + "  ·  " + (a ? "★".repeat(a) + "☆".repeat(3 - a) : "à faire") + "</small>", o.onclick = () => simLaunch(s), e.appendChild(o);
  });
}
$("#mSim").onclick = () => {
  go("#simPanel"), simPanelUI();
}, $("#simBack").onclick = () => go("#menu"), PANELS.includes("#simPanel") || PANELS.push("#simPanel");
{
  const e = storyNext;
  storyNext = function() {
    e(), $("#stWho").textContent === "MONITEUR" && ($("#stPic").textContent = "🧑‍🏫", $("#stWho").className = "who danny");
  };
}
function simOpenWater() {
  let e = null, t = -1e9;
  const n = LVL.start.pos, s = (LVL.zone || 300) * 0.5;
  for (let o = -4; o <= 4; o++) for (let a = -4; a <= 4; a++) {
    const i = n[0] + o * 30, r = n[2] + a * 30;
    if (Math.hypot(i, r) > s) continue;
    let c = 1e9;
    for (let f = 0; f < 12; f++) {
      const u = f / 12 * 6.283;
      for (const p of [0, 30, 60, 90]) c = Math.min(c, landD(i + Math.cos(u) * p, r + Math.sin(u) * p, 0) + p);
    }
    const l = Math.min(c, 90) - Math.hypot(o, a) * 3;
    l > t && (t = l, e = [i, r]);
  }
  e && (S.pos = [e[0], 0, e[1]], S.vel = [0, 0, 0]);
}
if (!CFG.autoSet) {
  CFG.auto = true, CFG.autoSet = 1;
  try {
    saveCfg();
  } catch {
  }
}
const TUTO_SEQ = [0, 3, 4], AUTO_TH = { virement: ["MONITEUR", "Dans le jeu, pour commencer, la voile passe TOUTE SEULE de l'autre côté quand le nez traverse le vent (virement automatique). Toi, tu lofes franchement (pouces vers l'arrière) jusqu'à passer le vent, puis tu abats (pouces vers l'avant)."], empannage: ["MONITEUR", "Dans le jeu, en automatique : abats (pouces vers l'avant) jusqu'au vent arrière, la voile bascule toute seule, puis remonte au travers (pouces vers l'arrière)."] };
function simLessonTh(e) {
  let t = e.th.slice();
  return SIM.auto && AUTO_TH[e.id] && (t[t.length - 1] = AUTO_TH[e.id]), SIM.tuto && SIM.tuto.k === 0 && (t = [["MONITEUR", "Salut ! Moi c'est Kai, le moniteur du club de Miami. Danny m'a appelé de l'hôpital : il veut que je fasse de toi un vrai rider avant la saison."], ["MONITEUR", "On va faire trois leçons : les allures, le virement de bord et l'empannage. Chaque fois je t'explique, je te montre, puis c'est à toi."], ["MONITEUR", "Si tu sais déjà naviguer, tu peux passer l'école à tout moment avec le bouton « PASSER L'ÉCOLE » en haut à droite."], ...t.slice(1)]), SIM.offer && (t = [["MONITEUR", "Hé, champion ! Trois courses déjà, bravo. Petit conseil de pro : jusqu'ici la voile passait toute seule pendant tes virements."], ["MONITEUR", "Les vrais riders retournent la voile eux-mêmes. Ça permet aussi de naviguer À CONTRE : si tu passes le vent sans retourner la voile, elle te pousse vers l'arrière. Ça sert à freiner, à reculer… et en freestyle ça rapporte des points !"], ...t.slice(1)]), t;
}
{
  const e = simLaunch;
  simLaunch = function(t) {
    const n = LESSONS[t];
    SIM.li = t, SIM.L = n, S.simAuto = !!SIM.auto, story(simLessonTh(n), () => {
      const s = S.camp;
      S.daily = null, S.game = "sim", S.lv = SIM_LV(), S.wl = n.wl || 1, S.from = SIM.tuto ? "#menu" : "#simPanel", S.camp = SIM.tuto ? { i: 0 } : null, start();
    });
  };
}
function simGoalAuto() {
  const e = SIM.L;
  return !SIM.auto || SIM.done ? null : e.man === "tack" ? "Fais 2 virements (★★) : au près, lofe franchement jusqu'à passer le vent (la voile passe toute seule), puis abats. (" + SIM.ok + "/2)" : e.man === "jibe" ? "Fais 2 empannages (★★) : abats jusqu'au vent arrière (la voile bascule toute seule), puis remonte au travers. (" + SIM.ok + "/2)" : null;
}
{
  const e = simGoal;
  simGoal = function() {
    const t = simGoalAuto();
    return t || (SIM.tuto && SIM.done ? SIM.tuto.k < TUTO_SEQ.length - 1 ? "Leçon validée ! On passe à la suite…" : "École terminée ! Direction la première course." : e());
  };
}
function tutoBegin() {
  SIM.tuto = { k: 0 }, SIM.auto = true, SIM.offer = false, simLaunch(TUTO_SEQ[0]);
}
function tutoEnd(e) {
  const t = SIM.tuto;
  SIM.tuto = null, SIM.auto = false, S.simAuto = false, S.camp = { i: 0 }, campResult(true), SAVE.tutoDone = 1, saveGame(), S.firstRun = false, story([["MONITEUR", e ? "OK, tu connais déjà les bases. On se retrouve sur l'eau !" : "Bravo, l'école est terminée ! Tu connais les allures, le virement et l'empannage."], ["MONITEUR", "Danny t'a inscrit à la Miami Open. Fais un podium, et tout le monde saura ton nom. Et si tu veux revoir une leçon, l'École de voile est dans le menu."]], () => {
    S.camp = null, toMenu(), go("#career");
  });
}
{
  const e = simWin;
  simWin = function() {
    const t = SIM.done;
    e(), !t && SIM.done && (SIM.tuto ? setTimeout(() => {
      !SIM.tuto || S.mode !== "play" || (SIM.tuto.k++, SIM.tuto.k >= TUTO_SEQ.length ? tutoEnd(false) : (toMenuQuiet(), simLaunch(TUTO_SEQ[SIM.tuto.k])));
    }, 3e3) : SIM.offer && setTimeout(() => {
      SIM.offer && S.mode === "play" && autoChoice();
    }, 2500));
  };
}
function toMenuQuiet() {
  SIM.on = false, SIM.demo = null, simCtrlOff(), S.mode = "menu";
}
{
  const e = start;
  start = function() {
    if (S.game === "tuto" && !S.oldTuto) {
      tutoBegin();
      return;
    }
    return e.apply(this, arguments);
  };
}
{
  const e = simBtnUI;
  simBtnUI = function() {
    e(), $("#simSkip").textContent = SIM.tuto ? "⏭ PASSER L'ÉCOLE" : "⏭ PASSER", $("#simSkip").style.display = SIM.on && (SIM.tuto || SIM.offer) ? "block" : "none", SIM.tuto && SIM.done ? $("#simBtn").style.display = "none" : SIM.on && ($("#simBtn").style.display = "block");
  };
}
$("#simSkip").onclick = () => {
  SIM.tuto ? (toMenuQuiet(), tutoEnd(true)) : SIM.offer && (toMenuQuiet(), autoChoice());
};
{
  const e = toMenu;
  toMenu = function() {
    return $("#simSkip").style.display = "none", e.apply(this, arguments);
  };
}
function autoChoice() {
  SIM.offer = false, SIM.on = false, S.sim = false, simCtrlOff(), S.mode === "play" && (S.mode = "menu"), go("#autoChoice");
}
$("#acKeep").onclick = () => {
  CFG.auto = true, saveCfg(), SAVE.manOffer = 1, saveGame(), pop("VIREMENT AUTOMATIQUE GARDÉ (modifiable dans les paramètres)", true), toMenu(), go("#career");
}, $("#acManual").onclick = () => {
  CFG.auto = false, saveCfg(), SAVE.manOffer = 1, saveGame(), pop("VIREMENT MANUEL ACTIVÉ : retourne la voile toi-même", true), toMenu(), go("#career");
}, $("#acTry").onclick = () => {
  SIM.offer = true, SIM.auto = false, SIM.tuto = null, simLaunch(3);
}, PANELS.includes("#autoChoice") || PANELS.push("#autoChoice");
{
  const e = careerUI;
  careerUI = function() {
    e(), SAVE.career >= 4 && !SAVE.manOffer && CFG.auto && !SIM.on && (SAVE.manOffer = 1, saveGame(), setTimeout(() => {
      !$("#career").classList.contains("on") && getComputedStyle($("#career")).display === "none" || go("#autoChoice");
    }, 600));
  };
}
{
  const e = $("#mSim").onclick;
  $("#mSim").onclick = () => {
    SIM.tuto = null, SIM.offer = false, SIM.auto = false, e();
  };
}
const BEACH = { y: 1.8 };
function beachLayout() {
  const e = S.pos, t = BEACH.y;
  return { rider: [e[0], t, e[2]], board: [e[0] + 2.4, t, e[2] + 1.6], yaw: 0.35 };
}
function beachScene(e) {
  const t = S.time, n = beachLayout(), s = BEACH.y, o = S.pos, a = hx("#e8c99a"), i = hx("#d9b483"), r = hx("#b8976e");
  draw(BOX, basisM([70, 0, 0], [0, 6, 0], [0, 0, 70], [o[0] - 14, s - 3, o[2] - 35]), a, 1, 0.45), draw(BOX, basisM([10, 0, 0], [0, 6, 0], [0, 0, 70], [o[0] + 26, s - 3.5, o[2] - 35]), i, 1, 0.4), draw(BOX, basisM([8, 0, 0], [0, 6, 0], [0, 0, 70], [o[0] + 34, s - 4, o[2] - 35]), r, 1, 0.35), draw(BOX, basisM([1, 0, 0], [0, 0.02, 0], [0, 0, 1.9], [o[0] - 2.2, s, o[2] - 2.4]), hx("#ff2a8a"), 1, 0.1), draw(BOX, basisM([1, 0, 0], [0, 0.021, 0], [0, 0, 0.3], [o[0] - 2.2, s, o[2] - 1.9]), hx("#18e0ff"), 1, 0.1), seg([o[0] - 5.5, s, o[2] - 1.2], [o[0] - 5.5, s + 2.3, o[2] - 1.2], 0.03, 0.03, hx("#efe2c4"));
  for (let L = 0; L < 8; L++) {
    const D = L / 8 * 6.283, w = (L + 1) / 8 * 6.283, A = [o[0] - 5.5, s + 2.45, o[2] - 1.2];
    seg(A, [A[0] + Math.cos(D) * 1.3, s + 1.9, A[2] + Math.sin(D) * 1.3], 0.06, 0.06, hx(L % 2 ? "#ff2a8a" : "#f4f0ff"));
  }
  for (const [L, D, w] of [[-7, -6, 6], [-9, 3, 7.5], [-6, 9, 5.5]]) {
    const A = [o[0] + L, s, o[2] + D], M = [A[0] + 0.6, s + w, A[2]];
    seg(A, M, 0.28, 0.2, hx("#7a5230"));
    for (let k = 0; k < 6; k++) {
      const O = k / 6 * 6.283 + L;
      seg(M, [M[0] + Math.cos(O) * 2.4, M[1] - 0.9, M[2] + Math.sin(O) * 2.4], 0.35, 0.05, hx("#3f9f5a"));
    }
  }
  const c = { pos: S.pos, side: S.side, sS: S.sS, rig: Object.assign({}, S.rig), force: S.force, gsgn: S.gsgn, va: S.va, P: S.P, handPos: S.handPos }, l = n.yaw, f = [Math.sin(l), 0, Math.cos(l)], u = [0, 1, 0], p = [-Math.cos(l), 0, Math.sin(l)], b = { Fb: f, Ub: u, Rb: p, N: u }, h = gb();
  S.pos = n.board.slice(), S.side = 1, S.sS = 1, Object.assign(S.rig, { st: "down", psi: 1.5708, phi: -0.02, th: 0.32 }), S.force = [0, 0, 0], S.va = [0, 0, 0];
  const T = rigGeom(b);
  rigBoom(T, b), draw(BOARD, basisM(V.mul(p, h.wid), u, V.mul(f, h.len), S.pos), [1, 1, 1]), drawRig(b, T);
  const d = n.rider, g = -1.2 + Math.sin(t * 0.4) * 0.15, y = [Math.sin(g), 0, Math.cos(g)], v = V.norm(V.cross(y, u)), m = { Fb: v, Ub: u, Rb: V.mul(y, -1) }, E = Math.sin(t * 1.6) * 0.01, R = [d[0], d[1] + 0.94 + E, d[2]], x = V.madd(R, [0, 1, 0], 0.6);
  S.P = { facing: y, sR: v, hip: R, tdir: [0, 1, 0], neck: x, head: V.madd(x, [0, 1, 0], 0.2), frontH: "R", footF: V.madd(V.madd(d, v, 0.15), y, 0.04), footB: V.madd(V.madd(d, v, -0.15), y, -0.02), stand: g }, S.handPos = {}, S.va = [Math.sin(t * 0.3) * 2, 0, 2], S.pos = d.slice(), drawSailor(m, T, e), Object.assign(S, { pos: c.pos, side: c.side, sS: c.sS, force: c.force, gsgn: c.gsgn, va: c.va, P: c.P, handPos: c.handPos }), Object.assign(S.rig, c.rig);
}
{
  const e = go;
  go = function(t) {
    return (t === "#edit" || t === "#gear") && S.mode === "menu" && LVL && (LVL.only === "sky" || LVL.storm) && (S.lv = 0, preview()), e.apply(this, arguments);
  };
}
"serviceWorker" in navigator && location.protocol === "https:" && /github\.io$/.test(location.hostname) && navigator.serviceWorker.register("sw.js").catch(() => {
});
{
  const e = boardBasis;
  boardBasis = function() {
    const t = e();
    if (S.air || !t || !t.Fb) return t;
    const n = Math.hypot(S.vel[0], S.vel[2]), s = 0.012 * S.p;
    if (Math.abs(s) < 1e-4) return t;
    const o = Math.cos(s), a = Math.sin(s), i = t.Fb, r = t.Ub;
    return t.Fb = V.add(V.mul(i, o), V.mul(r, a)), t.Ub = V.sub(V.mul(r, o), V.mul(i, a)), t;
  };
}
{
  const e = update;
  update = function(t) {
    if (e(t), S.mode === "play") if (!S.air && S.p > 0.5 && Math.abs(S.omega) > 0.5 && Math.random() < Math.abs(S.omega) * t * 6 && spawnSpray(2, false), !S.air && S.u > 2.2 && (S.rig.st === "up" || S.rig.st === "trans")) {
      const n = S.omega * t;
      Math.sign(n) !== Math.sign(S.spinAcc || 0) && Math.abs(S.omega) > 0.4 && (S.spinAcc = 0), (S.spinQ = Math.abs(S.omega) < 0.4 ? (S.spinQ || 0) + t : 0) > 0.8 && (S.spinAcc = 0), S.spinAcc = (S.spinAcc || 0) + n, Math.abs(S.spinAcc) > 6.1 && (S.spinAcc = 0, S.rig.st !== "down" && trick("360 CARVÉ", 800));
    } else S.spinAcc = 0;
  };
}
SAVE.stars = SAVE.stars || {};
function stageStars(e, t) {
  if (!t.ok) return 0;
  let n = 1;
  if (e.g === "race") t.rank === 1 && n++, t.rank === 1 && !(S.crashes > 0) && n++;
  else if (e.g === "chrono") t.tm <= e.goal - 8 && n++, t.tm <= e.goal - 18 && (!e.pts || (S.cbPts || 0) >= e.pts * 1.5) && n++;
  else if (e.g === "style") {
    const s = e.rival ? Math.round(RIV.score) : e.goal;
    t.sc >= s * 1.25 && n++, t.sc >= s * 1.55 && n++;
  } else e.g === "parc" ? (PARC.lives >= 3 && n++, PARC.lives >= 5 && n++) : e.g === "sky" ? (t.lead >= 2 && n++, t.lead >= 6 && n++) : n = 3;
  return Math.min(3, n);
}
function starHint(e) {
  return e.g === "race" ? "★★ : gagne · ★★★ : gagne sans tomber" : e.g === "chrono" ? "★★ : 8 s sous le temps · ★★★ : 18 s sous le temps" + (e.pts ? " et 1,5× les points" : "") : e.g === "style" ? "★★ : +25 % · ★★★ : +55 % de points" : e.g === "parc" ? "★★ : finis avec 3 vies · ★★★ : sans perdre de vie" : e.g === "sky" ? "★★ : 2 s d'avance · ★★★ : 6 s d'avance" : "";
}
function awardStars(e, t) {
  const n = CAREER[e], s = SAVE.stars[e] || 0;
  if (t <= s) return "";
  SAVE.stars[e] = t;
  const o = (t - s) * 100;
  return earn(o, "", true), saveGame(), "⭐ " + "★".repeat(t) + "☆".repeat(3 - t) + "  (+" + fmtCash(o) + ")";
}
function starRow(e, t) {
  const n = $("#fTab"), s = document.createElement("div");
  if (s.className = "trow me", s.innerHTML = "<span>" + e + "</span><b></b>", n.prepend(s), t) {
    const o = document.createElement("div");
    o.className = "trow", o.innerHTML = '<span style="opacity:.7;font-size:.85em">' + t + "</span><b></b>", n.appendChild(o);
  }
}
{
  const e = finishGame;
  finishGame = function() {
    const t = S.camp, n = t ? CAREER[t.i] : null;
    if (e.apply(this, arguments), !n || S.mode !== "finish" || n.g === "sky") return;
    const s = !!(S.res && S.res.ok) && $("#fT").textContent.indexOf("MANQUÉE") < 0, o = stageStars(n, { ok: s, rank: S.rRank, tm: S.raceT, sc: Math.round(ST.score) });
    if (!o) return;
    const a = awardStars(t.i, o);
    starRow("ÉTOILES " + "★".repeat(o) + "☆".repeat(3 - o) + (a ? "  · NOUVEAU !" : ""), o < 3 ? starHint(n) : "");
  };
}
{
  const e = skyFinish;
  skyFinish = function() {
    const t = S.camp, n = t ? CAREER[t.i] : null;
    if (e.apply(this, arguments), !n || n.g !== "sky") return;
    const s = S.skyT, o = skyN() * (LVL.laps || 1), a = s / Math.max(1, o), i = SKY.bots.map((u) => u.fin != null ? u.fin : s + Math.max(0, o - u.prog) * a), r = Math.min(...i) - s, c = S.rRank <= n.need, l = stageStars(n, { ok: c, lead: r });
    if (!l) return;
    const f = awardStars(t.i, l);
    starRow("ÉTOILES " + "★".repeat(l) + "☆".repeat(3 - l) + (f ? "  · NOUVEAU !" : ""), l < 3 ? starHint(n) : "");
  };
}
{
  const e = careerUI;
  careerUI = function() {
    e();
    const t = $("#stageList");
    let n = 0;
    for (const o of t.children) {
      if (!o.classList || !o.classList.contains("stage")) continue;
      const a = SAVE.stars[n] || 0, i = o.querySelector(".st");
      i && a && (i.textContent = "★".repeat(a) + "☆".repeat(3 - a)), n++;
    }
    const s = Object.values(SAVE.stars).reduce((o, a) => o + a, 0);
    $("#cTxt").textContent += "  ·  ★ " + s + "/" + CAREER.length * 3;
  };
}
const today = () => {
  const e = /* @__PURE__ */ new Date();
  return e.getFullYear() + "-" + String(e.getMonth() + 1).padStart(2, "0") + "-" + String(e.getDate()).padStart(2, "0");
}, dayN = () => Math.floor(Date.now() / 864e5);
function skyDailyId() {
  return SKY_IDS[dayN() % SKY_IDS.length];
}
function skyDaily() {
  S.skyDaily = today();
  const e = CFG.botLv;
  CFG.botLv = dayN() % 2 ? 2 : 1, skyStart(skyDailyId(), false), CFG.botLv = e;
}
{
  const e = start;
  start = function() {
    return S.game !== "sky" && (S.skyDaily = null), e.apply(this, arguments);
  };
}
{
  const e = skyFinish;
  skyFinish = function() {
    if (e.apply(this, arguments), !S.skyDaily || MP.on || !(S.skyT > 5)) return;
    const t = "skyday_" + S.skyDaily, n = SAVE.best[t], s = S.skyT;
    (!n || s < n) && (SAVE.best[t] = s, saveGame());
    const o = $("#fTab"), a = document.createElement("div");
    if (a.className = "trow me", a.innerHTML = "<span>🗓 DÉFI DU JOUR · ton meilleur</span><b>" + fmt(SAVE.best[t]) + "</b>", o.prepend(a), S.skyChal && S.skyChal.d === S.skyDaily) {
      const r = s < S.skyChal.t, c = document.createElement("div");
      c.className = "trow", c.innerHTML = "<span>" + (r ? "✔ TU BATS " : "✘ ENCORE PERDU CONTRE ") + S.skyChal.n + "</span><b>" + fmt(S.skyChal.t) + "</b>", o.prepend(c);
    }
    const i = el("button", "small", "📤 DÉFIER UN POTE");
    i.style.marginTop = "6px", i.onclick = () => {
      const r = location.origin + location.pathname + "#sd=" + S.skyDaily + "." + Math.round(SAVE.best[t] * 100) + "." + encodeURIComponent(CFG.name || "RIDER"), c = "Défi Sky du jour Wind Rider '86 : j'ai fait " + fmt(SAVE.best[t]) + ". Bats-moi ! " + r;
      if (navigator.share) navigator.share({ text: c }).catch(() => {
      });
      else try {
        navigator.clipboard.writeText(c), pop("LIEN COPIÉ", true);
      } catch {
        prompt("Copie ce lien :", r);
      }
    }, o.appendChild(i);
  };
}
(() => {
  const e = location.hash;
  if (e.startsWith("#sd=")) {
    const [t, n, s] = e.slice(4).split(".");
    S.skyChal = { d: t, t: (+n || 0) / 100, n: decodeURIComponent(s || "UN POTE").slice(0, 12) }, history.replaceState(null, "", location.pathname + location.search);
  }
})();
{
  const e = skyPanelUI;
  skyPanelUI = function() {
    e();
    const t = $("#skyList"), n = skyDailyId(), s = el("button", "mbig", ""), o = SAVE.best["skyday_" + today()], a = S.skyChal && S.skyChal.d === today() ? S.skyChal : null;
    s.innerHTML = "<span>🗓</span>DÉFI DU JOUR · " + LEVELS[LVI(n)].name + "<small>Même circuit pour tout le monde aujourd'hui · " + (o ? "ton record " + fmt(o) : "pas encore couru") + (a ? " · " + a.n + " te défie : " + fmt(a.t) : "") + "</small>", s.onclick = skyDaily, t.prepend(s);
    const i = el("button", "mbig alt", "");
    if (i.innerHTML = "<span>✏</span>ÉDITEUR DE CIRCUITS<small>Dessine ta piste dans les nuages, joue-la et partage-la</small>", i.onclick = () => edOpen(), t.appendChild(i), SAVE.myTracks) for (const [r, c] of SAVE.myTracks.entries()) {
      const l = el("button", "mbig alt", "");
      l.innerHTML = "<span>🛠</span>" + c.name + "<small>Ton circuit · " + c.pts.length + " points · " + (c.laps || 1) + " tour(s)" + (SAVE.best["sky_skyc" + r] ? " · record " + fmt(SAVE.best["sky_skyc" + r]) : "") + "</small>", l.onclick = () => edPlay(r), t.appendChild(l);
    }
  };
}
S.skyChal && setTimeout(() => pop("🗓 " + S.skyChal.n + " TE DÉFIE SUR LE DÉFI SKY DU JOUR : " + fmt(S.skyChal.t), true), 4e3);
const KOTH = { t: 0, sc: 0, dur: 120, R: 14, on: false, ctr: null, c0: null };
function kothZone(e) {
  const t = KOTH.c0, n = e * 0.045;
  return [t[0] + Math.sin(n) * 70 + Math.sin(n * 2.3) * 25, t[1] + Math.cos(n * 0.8) * 55];
}
{
  const e = mpGo;
  mpGo = function() {
    if (MP.cfg.g === "koth") {
      const t = e.apply(this, arguments);
      S.game = "koth", KOTH.on = true, KOTH.t = 0, KOTH.sc = 0;
      const n = LVL.start.pos;
      return KOTH.c0 = [n[0], n[2]], pop("👑 ROI DE LA ZONE : reste dans le cercle le plus longtemps possible !", true), t;
    }
    return KOTH.on = false, e.apply(this, arguments);
  };
}
{
  const e = mpState;
  mpState = function() {
    const t = e();
    return KOTH.on && (t.sc = Math.round(KOTH.sc)), t;
  };
}
{
  const e = update;
  update = function(t) {
    if (e(t), !KOTH.on || S.mode !== "play" || !MP.on) return;
    KOTH.t += t;
    const n = kothZone(KOTH.t), s = Math.hypot(S.pos[0] - n[0], S.pos[2] - n[1]);
    if (KOTH.inside = s < KOTH.R, KOTH.inside) {
      let o = 0;
      for (const a in MP.peers) {
        if (a === MP.me) continue;
        const i = MP.peers[a].cur;
        i && Math.hypot(i.x - n[0], i.z - n[1]) < KOTH.R && o++;
      }
      KOTH.sc += t * (o ? 5 : 10), KOTH.alone = !o;
    }
    KOTH.t >= KOTH.dur && kothFinish();
  };
}
{
  const e = toMenu;
  toMenu = function() {
    return KOTH.on = false, e.apply(this, arguments);
  };
}
function kothFinish() {
  KOTH.on = false, S.mode = "finish", gameUI();
  const e = Math.round(KOTH.sc);
  mpOut({ t: "ev", k: "fin", v: e, id: MP.me });
  const t = [[CFG.name + " (TOI)", e, 1], ...Object.keys(MP.peers).filter((n) => n !== MP.me).map((n) => [MP.peers[n].name, MP.peers[n].score || 0, 0])].sort((n, s) => s[1] - n[1]);
  $("#fT").textContent = t[0][2] ? "👑 TU ES LE ROI DE LA ZONE !" : "👑 " + t[0][0] + " EST LE ROI", $("#ftime").textContent = e + " PTS", $("#fbest").textContent = "10 pts/s seul dans la zone · 5 pts/s si elle est disputée", $("#fTab").innerHTML = t.map((n, s) => '<div class="trow' + (n[2] ? " me" : "") + '"><span>' + (s + 1) + ". " + n[0] + "</span><b>" + n[1] + " pts</b></div>").join(""), $("#fRw").textContent = "", $("#bNext").style.display = "none", show("#finish", 1), t[0][2] ? (sfxVictory(), confetti(80)) : sfxDing();
}
function kothDraw(e) {
  if (!KOTH.on) return;
  const t = kothZone(KOTH.t), n = waveH(t[0], t[1], e);
  skyRing(t[0], n + 0.15, t[1], KOTH.R, hx("#ffd23a"), 0.75, e * 0.5), skyRing(t[0], n + 0.15, t[1], KOTH.R - 1.2, hx("#ff2a8a"), 0.35, -e * 0.7);
  for (let s = 0; s < 8; s++) {
    const o = s / 8 * 6.283 + e * 0.3;
    seg([t[0] + Math.cos(o) * KOTH.R, n, t[1] + Math.sin(o) * KOTH.R], [t[0] + Math.cos(o) * KOTH.R, n + 3 + Math.sin(e * 3 + s), t[1] + Math.sin(o) * KOTH.R], 0.25, 0.25, hx("#ffd23a"), 0.8, 1);
  }
}
function kothHUD(e, t, n, s) {
  if (!KOTH.on || S.mode !== "play") return;
  e.save(), e.textAlign = "center";
  const o = Math.max(0, KOTH.dur - KOTH.t);
  e.font = "900 18px " + s, e.fillStyle = "#ffd23a", e.fillText("👑 " + Math.round(KOTH.sc) + " PTS", t / 2, 74), e.font = "700 9px " + s, e.fillStyle = "#fff", e.fillText(fmt(o) + (KOTH.inside ? KOTH.alone ? "  ·  DANS LA ZONE ×2" : "  ·  ZONE DISPUTÉE" : "  ·  VA DANS LA ZONE !"), t / 2, 88);
  let a = null;
  for (const i in MP.peers) i !== MP.me && (!a || (MP.peers[i].score || 0) > (a.score || 0)) && (a = MP.peers[i]);
  if (a && e.fillText("MEILLEUR ADVERSAIRE : " + a.name + " " + (a.score || 0), t / 2, 100), !KOTH.inside) {
    const i = kothZone(KOTH.t), r = V.norm([S.cam.tgt[0] - S.cam.eye[0], 0, S.cam.tgt[2] - S.cam.eye[2]]), c = [r[2], 0, -r[0]], l = i[0] - S.pos[0], f = i[1] - S.pos[2];
    let u = Math.atan2(l * c[0] + f * c[2], l * r[0] + f * r[2]);
    const p = mpProj(S.cam.tgt, t, n), b = mpProj(V.add(S.cam.tgt, V.mul(c, 10)), t, n);
    p && b && b[0] < p[0] && (u = -u), e.translate(t / 2, n * 0.36), e.rotate(u), e.fillStyle = "#ffd23a", e.beginPath(), e.moveTo(0, -16), e.lineTo(11, 8), e.lineTo(-11, 8), e.fill();
  }
  e.restore();
}
{
  const e = skyDraw;
  skyDraw = function(t) {
    e(t), kothDraw(t);
  };
}
{
  const e = skyHUD;
  skyHUD = function(t, n, s, o) {
    e(t, n, s, o), kothHUD(t, n, s, o);
  };
}
const CUPL = ["sky", "sky2", "sky3", "sky"];
MP.cupPts = {};
{
  const e = mpGo;
  mpGo = function() {
    if (MP.cfg.g === "skycup") {
      MP.cup = { i: MP.cfg.ci || 0 }, MP.cup.i || (MP.cupPts = {});
      const t = MP.cfg, n = { g: t.g, lv: t.lv };
      t.g = "sky", t.lv = LVI(CUPL[MP.cup.i]);
      const s = e.apply(this, arguments);
      return t.g = n.g, t.lv = n.lv, pop("🏆 COUPE SKY · COURSE " + (MP.cup.i + 1) + "/4 · " + LVL.name, true), s;
    }
    return MP.cup = null, e.apply(this, arguments);
  };
}
function cupRank() {
  const e = SKY.fin.includes("me") ? S.skyT : null, t = [[CFG.name, e]];
  for (const n in MP.peers) n !== MP.me && t.push([MP.peers[n].name, MP.peers[n].fin]);
  return t.sort((n, s) => (n[1] == null ? 1e9 : n[1]) - (s[1] == null ? 1e9 : s[1]));
}
function cupTable() {
  if (!MP.cup || S.mode !== "finish") return;
  const e = [10, 6, 4, 2, 1, 0], t = Object.assign({}, MP.cupPts);
  cupRank().forEach((a, i) => {
    t[a[0]] = (t[a[0]] || 0) + (a[1] == null ? 0 : e[i] || 0);
  });
  let n = $("#cupBox");
  n || (n = document.createElement("div"), n.id = "cupBox", $("#fTab").after(n));
  const s = Object.entries(t).sort((a, i) => i[1] - a[1]), o = MP.cup.i >= 3;
  return n.innerHTML = '<div class="trow me"><span>🏆 COUPE SKY · ' + (o ? "CLASSEMENT FINAL" : "après la course " + (MP.cup.i + 1) + "/4") + "</span><b></b></div>" + s.map(([a, i], r) => '<div class="trow' + (a === CFG.name ? " me" : "") + '"><span>' + (r + 1) + ". " + a + "</span><b>" + i + " pts</b></div>").join(""), o && s[0] && ($("#fT").textContent = s[0][0] === CFG.name ? "🏆 TU REMPORTES LA COUPE SKY !" : "🏆 " + s[0][0] + " REMPORTE LA COUPE"), t;
}
{
  const e = skyFinish;
  skyFinish = function() {
    if (e.apply(this, arguments), !(!MP.on || !MP.cup)) if (cupTable(), MP.host && MP.cup.i < 3) {
      const t = $("#bNext");
      t.style.display = "", t.textContent = "COURSE SUIVANTE ▸ (pour tout le monde)", S.skyNext = () => {
        MP.cupPts = cupTable() || MP.cupPts;
        const n = $("#cupBox");
        n && n.remove(), mpBroadcast({ t: "cup", pts: MP.cupPts }), MP.cfg.ci = MP.cup.i + 1, mpLaunch();
      };
    } else !MP.host && MP.cup.i < 3 && ($("#fRw").textContent = "L'hôte lancera la course suivante…");
  };
}
{
  const e = mpRecv;
  mpRecv = function(t) {
    e(t), t.t === "ev" && t.k === "fin" && MP.cup && setTimeout(cupTable, 50);
  };
}
{
  const e = mpClientRecv;
  mpClientRecv = function(t) {
    if (t && t.t === "cup") {
      MP.cupPts = t.pts || {};
      const n = $("#cupBox");
      n && n.remove();
      return;
    }
    if (t && t.t === "go") {
      const n = $("#cupBox");
      n && n.remove();
    }
    return e(t);
  };
}
{
  const e = toMenu;
  toMenu = function() {
    const t = $("#cupBox");
    return t && t.remove(), MP.cfg && (MP.cfg.ci = 0), e.apply(this, arguments);
  };
}
const ED2 = { pts: [], laps: 2, gaps: 1, name: "MON CIRCUIT", edit: -1 };
function edOpen(e) {
  if (e != null && SAVE.myTracks && SAVE.myTracks[e]) {
    const t = SAVE.myTracks[e];
    Object.assign(ED2, { pts: t.pts.map((n) => n.slice()), laps: t.laps || 1, gaps: t.gaps == null ? 1 : t.gaps, name: t.name, edit: e });
  } else e == null && !ED2.pts.length && Object.assign(ED2, { pts: [[0, 0], [0, 90], [90, 150]], laps: 2, gaps: 1, name: "MON CIRCUIT", edit: -1 });
  go("#skyEd"), edUI();
}
const ED_SC = 2.2, ED_W = 320, ED_H = 320;
function edDraw() {
  const e = $("#edCv"), t = e.getContext("2d"), n = e.width, s = e.height, o = n / ED_W;
  t.fillStyle = "#0d1a3a", t.fillRect(0, 0, n, s), t.strokeStyle = "rgba(24,224,255,.12)", t.lineWidth = 1;
  for (let r = 0; r <= 16; r++) t.beginPath(), t.moveTo(r * n / 16, 0), t.lineTo(r * n / 16, s), t.stroke(), t.beginPath(), t.moveTo(0, r * s / 16), t.lineTo(n, r * s / 16), t.stroke();
  const a = ED2.pts.map((r) => [(r[0] / ED_SC + ED_W / 2) * o, (ED_H / 2 - r[1] / ED_SC) * o]);
  a.length > 1 && (t.strokeStyle = "#ff2a8a", t.lineWidth = 15 * o / ED_SC * 2, t.lineCap = "round", t.lineJoin = "round", t.globalAlpha = 0.55, t.beginPath(), a.forEach((r, c) => c ? t.lineTo(r[0], r[1]) : t.moveTo(r[0], r[1])), ED2.laps > 1 && t.closePath(), t.stroke(), t.globalAlpha = 1, t.strokeStyle = "#efe2c4", t.lineWidth = 2, t.beginPath(), a.forEach((r, c) => c ? t.lineTo(r[0], r[1]) : t.moveTo(r[0], r[1])), ED2.laps > 1 && t.closePath(), t.stroke()), a.forEach((r, c) => {
    t.fillStyle = c === 0 ? "#8fcfae" : c === a.length - 1 ? "#ffd23a" : "#18e0ff", t.beginPath(), t.arc(r[0], r[1], c === 0 ? 7 : 5, 0, 7), t.fill();
  }), t.fillStyle = "#efe2c4", t.font = "bold " + Math.round(11 * o) + "px sans-serif", t.fillText("DÉPART", a[0] ? a[0][0] + 8 : 0, a[0] ? a[0][1] - 8 : 0);
  const i = edGaps();
  t.fillStyle = "#000";
  for (const r of i) {
    const c = ED2.pts[r[0]], l = ED2.pts[r[0] + 1] || ED2.pts[0], f = [(c[0] + l[0]) / 2, (c[1] + l[1]) / 2];
    t.beginPath(), t.arc((f[0] / ED_SC + ED_W / 2) * o, (ED_H / 2 - f[1] / ED_SC) * o, 7 * o, 0, 7), t.fill();
  }
  $("#edInfo").textContent = ED2.pts.length + " points · " + Math.round(edLen()) + " m · " + (ED2.laps > 1 ? ED2.laps + " tours (boucle)" : "1 tour (A → B)") + " · " + i.length + " trou(s)";
}
function edLen() {
  let e = 0;
  const t = ED2.pts;
  for (let n = 1; n < t.length; n++) e += Math.hypot(t[n][0] - t[n - 1][0], t[n][1] - t[n - 1][1]);
  return ED2.laps > 1 && t.length > 2 && (e += Math.hypot(t[0][0] - t[t.length - 1][0], t[0][1] - t[t.length - 1][1])), e;
}
function edPtsFull() {
  const e = ED2.pts.map((n) => n.slice());
  ED2.laps > 1 && e.length > 2 && e.push(e[0].slice());
  const t = [e[0]];
  for (let n = 1; n < e.length; n++) {
    const s = e[n - 1], o = e[n], a = Math.hypot(o[0] - s[0], o[1] - s[1]), i = Math.max(1, Math.ceil(a / 45));
    for (let r = 1; r <= i; r++) t.push([s[0] + (o[0] - s[0]) * r / i, s[1] + (o[1] - s[1]) * r / i]);
  }
  return t;
}
function edGaps() {
  if (!ED2.gaps) return [];
  const e = ED2.pts, t = [], n = e.length - (ED2.laps > 1 ? 0 : 1);
  for (let s = 1; s < n; s++) {
    const o = e[s], a = e[(s + 1) % e.length];
    a && t.push([s, Math.hypot(a[0] - o[0], a[1] - o[1])]);
  }
  return t.sort((s, o) => o[1] - s[1]).slice(0, ED2.gaps).filter((s) => s[1] > 50);
}
function edBuild(e) {
  const t = SAVE.myTracks[e], n = (() => {
    const h = Object.assign({}, ED2);
    Object.assign(ED2, { pts: t.pts, laps: t.laps, gaps: t.gaps });
    const T = edPtsFull(), d = edGaps();
    return Object.assign(ED2, h), [T, d];
  })(), s = n[0], o = s.length - 1, a = rng(7 + e * 13), i = [], r = [], c = [], l = [], f = [];
  for (const h of n[1]) {
    const T = t.pts[h[0]];
    let d = 1, g = 1e9;
    for (let y = 1; y < o - 1; y++) {
      const v = [(s[y][0] + s[y + 1][0]) / 2, (s[y][1] + s[y + 1][1]) / 2], m = t.pts[(h[0] + 1) % t.pts.length], E = [(T[0] + m[0]) / 2, (T[1] + m[1]) / 2], R = Math.hypot(v[0] - E[0], v[1] - E[1]);
      R < g && (g = R, d = y);
    }
    i.push([d, 0.35, 0.72]);
  }
  for (let h = 1; h < o - 1; h++) {
    if (i.some((d) => Math.abs(d[0] - h) < 1)) continue;
    const T = a();
    h % 3 === 1 ? f.push(h) : T < 0.18 ? r.push([h, 0.5, (a() - 0.5) * 0.8]) : T < 0.3 ? c.push([h, 0.5, 1.5]) : T < 0.4 && l.push([h, 0.5, 9]);
  }
  const u = "skyc" + e, p = LVI(u), b = skyLevel({ id: u, name: t.name, laps: t.laps, seed: 11 + e, night: e % 2 === 1, wf: [0, -1], sun: e % 2 ? [0.3, 0.1, -1] : [0.4, 0.35, 1], sky: e % 2 ? ["#05040f", "#12093a", "#5a1a6a", "#ff2a8a"] : ["#1b2f6a", "#3f6fc0", "#f0a8c8", "#ffe2c0"], fog: e % 2 ? [0.12, 0.08, 0.22] : [0.85, 0.8, 0.95], pts: s, hw: 15, gaps: i, geysers: r, currents: c, rocks: l, boxes: f });
  return levelPrep(b), p >= 0 && LEVELS[p] && LEVELS[p].id === u ? LEVELS[p] = b : LEVELS.push(b), u;
}
function edPlay(e) {
  const t = edBuild(e);
  MP.on || skyStart(t, false);
}
function edSave() {
  if (ED2.pts.length < 3) return pop("Il faut au moins 3 points", true), null;
  SAVE.myTracks = SAVE.myTracks || [];
  const e = { name: ED2.name, pts: ED2.pts.map((t) => [Math.round(t[0]), Math.round(t[1])]), laps: ED2.laps, gaps: ED2.gaps };
  return ED2.edit >= 0 && SAVE.myTracks[ED2.edit] ? SAVE.myTracks[ED2.edit] = e : (SAVE.myTracks.push(e), ED2.edit = SAVE.myTracks.length - 1), saveGame(), ED2.edit;
}
function edUI() {
  const e = $("#edCv"), t = Math.min(innerHeight * 0.62, innerWidth * 0.42);
  e.style.width = e.style.height = t + "px", e.width = e.height = Math.round(t * Math.min(2, devicePixelRatio || 1)), $("#edName").value = ED2.name, $("#edLaps").textContent = "TOURS : " + ED2.laps, $("#edGapsB").textContent = "TROUS : " + ED2.gaps, edDraw();
}
$("#edCv").addEventListener("pointerdown", (e) => {
  const t = e.target.getBoundingClientRect(), n = (e.clientX - t.left) / t.width * ED_W, s = (e.clientY - t.top) / t.height * ED_H, o = [(n - ED_W / 2) * ED_SC, (ED_H / 2 - s) * ED_SC], a = ED2.pts.findIndex((i) => Math.hypot(i[0] - o[0], i[1] - o[1]) < 12 * ED_SC);
  if (a > 0 && ED2.pts.length > 3) ED2.pts.splice(a, 1);
  else if (a < 0) {
    if (ED2.pts.length >= 24) {
      pop("24 points maximum");
      return;
    }
    ED2.pts.push(o);
  }
  sfxUI("move"), edDraw();
}), $("#edUndo").onclick = () => {
  ED2.pts.length > 1 && ED2.pts.pop(), edDraw();
}, $("#edClear").onclick = () => {
  ED2.pts = [[0, -120]], edDraw();
}, $("#edLaps").onclick = () => {
  ED2.laps = ED2.laps % 3 + 1, edUI();
}, $("#edGapsB").onclick = () => {
  ED2.gaps = (ED2.gaps + 1) % 4, edUI();
}, $("#edName").onchange = () => {
  ED2.name = ($("#edName").value || "MON CIRCUIT").toUpperCase().slice(0, 20);
}, $("#edPlayB").onclick = () => {
  ED2.name = ($("#edName").value || ED2.name).toUpperCase().slice(0, 20);
  const e = edSave();
  e != null && edPlay(e);
}, $("#edShare").onclick = async () => {
  const e = edSave();
  if (e == null) return;
  const t = SAVE.myTracks[e], n = await gzB64(JSON.stringify(t)), s = location.origin + location.pathname + "#t=" + n, o = "Essaie mon circuit Sky Race « " + t.name + " » sur Wind Rider '86 ! " + s;
  if (navigator.share) navigator.share({ text: o }).catch(() => {
  });
  else try {
    await navigator.clipboard.writeText(o), pop("LIEN DU CIRCUIT COPIÉ", true);
  } catch {
    prompt("Copie ce lien :", s);
  }
}, $("#edBack").onclick = () => {
  go("#skyPanel"), skyPanelUI();
}, PANELS.includes("#skyEd") || PANELS.push("#skyEd"), (async () => {
  const e = location.hash;
  if (e.startsWith("#t=")) {
    history.replaceState(null, "", location.pathname + location.search);
    try {
      const t = JSON.parse(await unB64(e.slice(3)));
      if (!t || !t.pts || t.pts.length < 3) return;
      SAVE.myTracks = SAVE.myTracks || [], t.name = String(t.name || "CIRCUIT PARTAGÉ").toUpperCase().slice(0, 20), t.pts = t.pts.slice(0, 24).map((n) => [clamp(+n[0] || 0, -360, 360), clamp(+n[1] || 0, -360, 360)]), t.laps = clamp(t.laps | 0, 1, 3), t.gaps = clamp(t.gaps | 0, 0, 3), SAVE.myTracks.push(t), saveGame(), setTimeout(() => pop("🛠 CIRCUIT « " + t.name + " » AJOUTÉ DANS SKY RACE", true), 4e3);
    } catch {
    }
  }
})(), SAVE.myTracks && SAVE.myTracks.forEach((e, t) => {
  try {
    edBuild(t);
  } catch {
  }
});
{
  const e = OPTS.findIndex((t) => t[0] === "mus");
  OPTS[e][2] = ["AUCUNE", "MIX AUTO (Miao)", "MA MUSIQUE", "RADIO MIAO (aléatoire)"];
}
if (!CFG.musV2) {
  const e = { 0: 0, 2: 2, 6: 3, 10: 3 };
  CFG.mus = CFG.mus in e ? e[CFG.mus] : 1, CFG.musV2 = 1;
}
try {
  saveCfg();
} catch {
}
MUS.opening = false;
function musWant(e) {
  const t = CFG.mus;
  if (t === 0) return null;
  if (t === 2) return MUS.list.length ? "m:" : null;
  const n = Object.keys(TRK).filter((a) => !MUS.bad || !MUS.bad[a]);
  if (!n.length) return "g:synth";
  if (MUS.opening && S.mode !== "play" && S.mode !== "pause" && n.includes("miao_tag33")) return "t:miao_tag33";
  if (t === 3) {
    const a = n.filter((i) => i !== "miao_huitre");
    return !e && MUS.src && MUS.src.startsWith("t:") ? MUS.src : "t:" + musBag(n);
  }
  const s = performance.now() / 1e3;
  return musCtx() === "menu" && n.includes("miao_epopee") && (!MUS.epT || s - MUS.epT > 600) && (e || !MUS.src || MUS.src === "t:miao_tag33") ? (MUS.epT = s, "t:miao_epopee") : !e && MUS.src && MUS.src.startsWith("t:") && n.includes(MUS.src.slice(2)) ? MUS.src : "t:" + musBag(n);
}
function musBag(e) {
  const t = e.filter((n) => n !== "miao_huitre" && n !== "miao_tag33" || e.length < 3);
  if (MUS.bag = (MUS.bag || []).filter((n) => t.includes(n)), !MUS.bag.length) {
    MUS.bag = t.slice();
    for (let n = MUS.bag.length - 1; n > 0; n--) {
      const s = Math.floor(Math.random() * (n + 1));
      [MUS.bag[n], MUS.bag[s]] = [MUS.bag[s], MUS.bag[n]];
    }
    MUS.bag.length > 1 && MUS.src === "t:" + MUS.bag[MUS.bag.length - 1] && MUS.bag.unshift(MUS.bag.pop());
  }
  return MUS.bag.pop();
}
{
  const e = titleGo;
  titleGo = function() {
    return MUS.opening = true, e.apply(this, arguments);
  };
}
{
  const e = start;
  start = function() {
    const t = e.apply(this, arguments);
    return MUS.opening && (MUS.opening = false, musicApply()), t;
  };
}
const click = (e) => () => {
  const t = $(e);
  t && t.click();
}, MTREE = { n: "WIND RIDER '86", items: [{ t: "JOUER", ic: "🏄", d: "Carrière, mode libre, Sky Race, école de voile, multijoueur", img: "career", sub: { n: "JOUER", items: [{ t: "CARRIÈRE", d: "Deux saisons de régates, chronos, freestyle et boss", img: "career", ic: "🏆", go: click("#mCareer") }, { t: "MODE LIBRE", d: "Rejoue les spots et les modes débloqués", img: "free", ic: "🌊", go: click("#mFree") }, { t: "SKY RACE", d: "Courses dans les nuages avec objets, Coupe et éditeur de circuits", img: "sky", ic: "☁", go: click("#mSkyC") }, { t: "ÉCOLE DE VOILE", d: "Simulation sans aide : allures, virement, empannage, risées, jibe", img: "school", ic: "🎓", go: click("#mSim") }, { t: "MULTIJOUEUR", d: "En direct avec tes potes, ou bats leur fantôme", img: "multi", ic: "🌐", go: click("#mMulti") }] } }, { t: "PERSONNALISATION", ic: "🎨", d: "Ton rider, ton matos, la boutique et tes statistiques", img: "custom", sub: { n: "PERSONNALISATION", items: [{ t: "RIDER", d: "Silhouette, peau, cheveux, maillot, tenue, n° de voile", img: "custom", ic: "👤", go: () => {
  S.edFrom = "#menu", go("#edit"), riderText();
} }, { t: "MATOS", d: "Voiles, planches, designs et stickers", img: "gear", ic: "🏄", go: () => {
  S.edFrom = "#menu", go("#gear"), gearText();
} }, { t: "BOUTIQUE", d: "Dépense tes gains en matos", img: "gear", ic: "🛒", go: click("#cuShop") }, { t: "STATISTIQUES", d: "Kilomètres, vitesse max, plus haut saut, figures préférées", img: "free", ic: "📊", go: () => {
  go("#stats"), statsUI(), $("#stBack").onclick = () => go("#menu");
} }] } }, { t: "OPTIONS", ic: "⚙", d: "Son, musique, commandes, affichage, aide et crédits", img: "opt", sub: { n: "OPTIONS", items: [{ t: "PARAMÈTRES", d: "Musique, volume, gyroscope, virement automatique, qualité…", img: "opt", ic: "⚙", go: click("#mOpt") }, { t: "COMMENT JOUER", d: "Les commandes et les figures", img: "school", ic: "❓", go: () => go("#help") }, { t: "REVOIR L'INTRO", d: "L'histoire de Danny et Vex", img: "career", ic: "🎬", go: () => {
  for (const e of PANELS) show(e, 0);
  cineIntro(() => go("#menu"));
} }, { t: "CRÉDITS", d: "Musiques de Miao, modèles Kenney…", img: "multi", ic: "🎵", go: () => go("#help") }, { t: "DÉVELOPPEMENT", d: "Outils de test", img: "opt", ic: "🛠", go: click("#mDev") }] } }] }, MN = { stack: [], cur: 0 };
function mnRender() {
  const e = MN.stack.length ? MN.stack[MN.stack.length - 1] : MTREE, t = $("#mList");
  t.innerHTML = "", $("#mTitle").textContent = MN.stack.length ? e.n : "";
  const n = e.items.slice();
  $("#mList").classList.toggle("root", !MN.stack.length), MN.stack.length && n.unshift({ t: "◂ RETOUR", d: "", back: 1, img: null }), n.forEach((s, o) => {
    const a = el("button", "mitem" + (s.back ? " back" : ""), "");
    a.innerHTML = (s.ic ? '<span class="mic">' + s.ic + "</span>" : "") + "<b>" + s.t + "</b>" + (s.d ? "<small>" + s.d + "</small>" : "") + (s.sub ? '<i class="arr">▸</i>' : ""), a.onclick = () => {
      if (sfxUI("ok"), s.back) {
        MN.stack.pop(), mnRender();
        return;
      }
      if (s.sub) {
        MN.stack.push(s.sub), mnRender();
        return;
      }
      s.go && s.go();
    }, a.onpointerenter = () => mnArt(s, a), a.dataset.i = o, a._it = s, t.appendChild(a);
  }), t.scrollTop = 0, mnPick();
}
function mnArt(e, t) {
  if (!e || e.back) {
    const s = MN.stack.length ? MN.stack[MN.stack.length - 1] : null;
    e = s ? { img: s.items[0].img, t: s.n } : e;
  }
  if (!e) return;
  for (const s of $("#mList").children) s.classList.toggle("cur", s === t);
  const n = $("#mArt");
  n.dataset.img !== e.img && (n.dataset.img = e.img, n.className = "mart ci-" + e.img, n.style.animation = "none", n.offsetWidth, n.style.animation = ""), $("#mArtCap").textContent = e.t || "";
}
function mnPick() {
  const e = $("#mList");
  if (e.scrollTop < 6) {
    const a = [...e.children].find((i) => !i._it.back);
    if (a) {
      mnArt(a._it, a);
      return;
    }
  }
  const t = e.getBoundingClientRect(), n = t.top + t.height * 0.42;
  let s = null, o = 1e9;
  for (const a of e.children) {
    const i = a.getBoundingClientRect(), r = Math.abs((i.top + i.bottom) / 2 - n);
    r < o && (o = r, s = a);
  }
  s && mnArt(s._it.back ? (e.children[1] || s)._it : s._it, s._it.back ? e.children[1] : s);
}
$("#mList").addEventListener("scroll", () => {
  MN.raf || (MN.raf = requestAnimationFrame(() => {
    MN.raf = 0, mnPick();
  }));
}, { passive: true });
{
  const e = go;
  go = function(t) {
    return t === "#menu" && (MN.keep ? MN.keep = false : MN.stack = [], setTimeout(mnRender, 0)), e.apply(this, arguments);
  };
}
for (const e of ["#mCareer", "#mFree", "#mSkyC", "#mSim", "#mMulti", "#cuShop", "#mOpt"]) $(e).addEventListener("click", () => {
  MN.keep = true;
}, true);
mnRender();
