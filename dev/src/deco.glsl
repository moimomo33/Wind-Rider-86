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
