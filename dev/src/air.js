/* ===== v9.5 : DES SAUTS QU'ON MAÎTRISE =====
   En l'air : les deux pouces en bas = on plane, en haut = on redescend vite, sur le côté (ou téléphone penché) = on s'oriente en douceur.
   Un loop s'ajuste tout seul à la hauteur : s'il n'a pas le temps de tourner, il ne part pas. */
if(CFG.airh==null)CFG.airh=1;
OPTS.splice(6,0,['airh','SAUTS ASSISTÉS (planer, se diriger)',['NON','OUI']]);
const AIRC={y0:0,g:1,turn:0,loop:7.6,e:1,k:0,dive:0,tl:0,hint:0,lowT:0};
function airOn(){return CFG.airh!==0&&!S.sim;}
/* temps restant avant l'eau, avec une gravité donnée */
function airLeft(g){const h=Math.max(0,S.pos[1]-waveH(S.pos[0],S.pos[2],S.time)),G=9.81*g,v=S.vel[1];return(v+Math.sqrt(Math.max(0,v*v+2*G*h)))/G;}
function airLoopOk(){if(!airOn())return true;if(airLeft(.62)>.62)return true;if(AIRC.lowT<=0){AIRC.lowT=2;pop('TROP BAS POUR UN LOOP');}return false;}
function airTick(dt){const A=AIRC;A.lowT-=dt;if(!S.air){A.e=Math.min(1,A.e+dt*1.6);A.k=A.dive=0;A.turn=0;A.g=1;return;}
 const L=H.L,R=H.R,one=L.raw!==R.raw&&S.air,two=L.held&&R.held||one,av=one?(L.raw?L:R).r:two?(L.r+R.r)/2:.5;A.tl=airLeft(A.g);
 const gl=two?clamp((.46-av)/.26,0,1):0,dv=two?clamp((av-.66)/.24,0,1):0;A.k=damp(A.k,gl*sm01(0,.25,A.e),7,dt);A.dive=damp(A.dive,dv,7,dt);if(gl>.3&&S.vel[1]<1)A.e=Math.max(0,A.e-dt*.34*gl);
 if(S.loop.type!==0){A.g=.7;const rem=6.2832-S.loop.ang,t=Math.max(.12,airLeft(.7));A.loop=clamp(rem/(t*.84),5,12.5);}
 else A.g=lerp(lerp(.92,S.vel[1]>0?.72:.34,A.k),2,A.dive);
 if(A.k>.4&&S.vel[1]<-3.2&&!S.loop.type)S.vel[1]=damp(S.vel[1],-3.2,3,dt);
 const dz=v=>Math.abs(v)<.14?0:(v-Math.sign(v)*.14)/.86,tilt=two?dz(one?(L.raw?L:R).l:(L.l+R.l)/2):0,st=dz(clamp(S.steerUsed,-1,1)),inp=clamp(st*1.1+tilt,-1,1);let w=S.loop.type||S.aj?0:-inp*1.3;
 /* on s'oriente, mais sans jamais passer l'axe du vent : la voile reste du bon côté à l'atterrissage */
 if(w&&S.game!=='sky'){const t=t2Twa(),n=t+w*.35,sd=Math.sign(t)||1,a=Math.abs(n);if(Math.sign(n)!==sd||a<.72||a>2.7)w*=.05;const o=wrapA(S.yaw-A.y0);if(Math.sign(o)===Math.sign(w)&&Math.abs(o)>.95)w*=.1;}
 /* au-dessus d'un gouffre, le rider garde l'axe de la piste */
 if(S.game==='sky'&&SKY.on){const q=chanNear(S.pos[0],S.pos[2]);if(q){const a=chanAt(LVL,q.i,q.t),e=wrapA(Math.atan2(a.T[0],a.T[1])-S.yaw);if(Math.abs(e)<1.4)w+=clamp(e*2.2,-1.3,1.3)*(1-.65*Math.abs(inp));}}
 A.turn=w;if(A.k>.5&&Math.random()<dt*14){const F=[Math.sin(S.yaw),0,Math.cos(S.yaw)],s=Math.random()<.5?1:-1;S.spray.push({p:[S.pos[0]-F[0]*1.2+F[2]*s*.7,S.pos[1]+1.5+Math.random()*2,S.pos[2]-F[2]*1.2-F[0]*s*.7],v:[-F[0]*3,0,-F[2]*3],t:0,life:.5,s:.05});}}
{const _u=update;update=function(dt){if(S.mode==='play'&&!S.freeze)airTick(dt);_u(dt);};}
/* petites consignes, seulement pour les premiers sauts */
{const _l=launch;launch=function(){const r=_l.apply(this,arguments);if(S.mode==='play'&&!S.sim){AIRC.e=1;AIRC.y0=S.yaw;SAVE.jumpsN=(SAVE.jumpsN||0)+1;}return r;};
 const _h=skyHUD;skyHUD=function(c,w,h,OR){_h(c,w,h,OR);if(!airOn()||S.mode!=='play'||!S.air||S.airT<.18||S.loop.type||PH.on)return;const A=AIRC;c.save();c.textAlign='center';
  if((SAVE.jumpsN||0)<=14&&A.tl>.45&&S.game!=='tuto'&&!(FGX.card&&!FGX.card.end)){const I=[['⬇⬇','PLANE',A.k>.4],['⬆⬆','DESCENDS',A.dive>.4],['⬅ ➡','DIRIGE',Math.abs(A.turn)>.3]];I.forEach(([a,t,on],i)=>{const x=w/2+(i-1)*84,y=h*.8;c.fillStyle=on?'rgba(143,255,176,.28)':'rgba(10,4,24,.55)';c.fillRect(x-39,y-20,78,40);/* petit pictogramme : la planche plane, pique ou tourne */const q=(S.time*1.3)%1;c.save();c.translate(x-15,y+(i===0?-4+q*5:i===1?-9+q*16:0));c.rotate(i===0?-.12:i===1?.55:Math.sin(S.time*4)*.5);c.fillStyle=on?'#8fffb0':'#fff';c.fillRect(-11,4,22,3);c.beginPath();c.moveTo(0,4);c.lineTo(3,-14);c.lineTo(-10,0);c.fill();c.restore();c.font='15px sans-serif';c.fillStyle=on?'#8fffb0':'#fff';c.fillText(a,x+17,y+5);void t;});}
  if(A.k>.25){const q=mpProj([S.pos[0],S.pos[1]+.2,S.pos[2]],w,h);if(q){const bw=70;c.fillStyle='rgba(10,4,24,.5)';c.fillRect(q[0]-bw/2,q[1]+22,bw,5);c.fillStyle='#8fffb0';c.fillRect(q[0]-bw/2,q[1]+22,bw*A.e,5);}}
  c.restore();};}

/* ===== SKY RACE : accélérateurs et franchissement des gouffres ===== */
const GAPZ={d:99,g:null,hit:null,hop:null};
/* distance (le long de la piste) jusqu'au bord du prochain gouffre */
function skyToGap(){const q=chanNear(S.pos[0],S.pos[2]),G=LVL.gaps;if(!q||!G||!G.length)return null;const n=skyN(),cl=LVL.chan.cl,len=i=>Math.hypot(cl[i+1][0]-cl[i][0],cl[i+1][1]-cl[i][1]);let d=-q.t*len(q.i);for(let k=0;k<4;k++){const i=(q.i+k)%n,g=G.find(z=>z.i===i);if(g&&(k>0||q.t<=g.b)){return{d:d+g.a*len(i),g,len:len(i)*(g.b-g.a)};}d+=len(i);}return null;}
function skyGapTick(dt){if(SKY.go>0||SKY.fallT>0)return;const z=skyToGap();GAPZ.z=z;if(!z){GAPZ.hit=GAPZ.hop=null;return;}const a=chanAt(LVL,z.g.i,Math.max(0,z.g.a-.02)),v=S.vel[0]*a.T[0]+S.vel[2]*a.T[1];
 if(z.d>34||z.d<-z.len-2){GAPZ.hit=GAPZ.hop=null;}
 /* bande d'accélération : 12 à 30 m avant le bord, sur toute la largeur */
 if(z.d<30&&z.d>1&&!S.air){if(GAPZ.hit!==z.g){GAPZ.hit=z.g;flowAdd(45);JU.call={t:'ACCÉLÉRATEUR !',a:0,small:1};try{sfxWhoosh();tone(440,1320,.3,.07,'sawtooth');}catch(e){}vib([20,20,40]);}
  if(v<12.5){const k=Math.min(12.5-v,16*dt);S.vel[0]+=a.T[0]*k;S.vel[2]+=a.T[1]*k;}const e=wrapA(Math.atan2(a.T[0],a.T[1])-S.yaw);if(Math.abs(e)<1.2)S.yaw+=clamp(e,-1,1)*1.1*dt;}
 /* le bord du gouffre est un tremplin sur toute la largeur */
 if(z.d<2.2&&z.d>-1&&!S.air&&GAPZ.hop!==z.g&&v>3){GAPZ.hop=z.g;const T=(z.len+7)/Math.max(6,v);launch(clamp(9.81*.92*T/2+1.1,5.8,10.5)/gb().jump,'pop');S.pos[1]+=.5;if(v<9){S.vel[0]+=a.T[0]*(9-v);S.vel[2]+=a.T[1]*(9-v);}msg('TREMPLIN !',1);try{sfxWhoosh();}catch(e){}vib(50);}}
{const _t=skyTick;skyTick=function(e){_t(e);if(S.mode==='play'&&SKY.on)skyGapTick(e);};}
{const _d=skyDraw;skyDraw=function(T){_d(T);if(!SKY.on||S.game!=='sky'||!LVL.gaps)return;const cl=LVL.chan.cl;for(const g of LVL.gaps){const len=Math.hypot(cl[g.i+1][0]-cl[g.i][0],cl[g.i+1][1]-cl[g.i][1]),a=chanAt(LVL,g.i,Math.max(0,g.a)),F=[a.T[0],0,a.T[1]],N=[a.N[0],0,a.N[1]],e=[a.x,0,a.z];if(Math.hypot(a.x-S.pos[0],a.z-S.pos[2])>190)continue;const W=a.hw-1.5;
  /* rampe dorée tout le long du bord */seg(V.add(V.madd(V.madd(e,F,-1.2),N,-W),[0,.25,0]),V.add(V.madd(V.madd(e,F,-1.2),N,W),[0,.25,0]),2.2,.5,hx('#ffd23a'),1,.75);
  const back=Math.min(27,g.a*len+4);for(let s=5;s<back;s+=4.4){const u=((T*2.4-s*.12)%1+1)%1,c=V.madd(e,F,-s);for(let x=-W+2.5;x<=W-2.5;x+=7){const m=V.add(V.madd(V.madd(c,F,1.1),N,x),[0,.1,0]),col=hx(u>.6?'#ffffff':'#ff2a8a');for(const q of[-1,1])seg(V.add(V.madd(V.madd(c,F,-.9),N,x+q*2.4),[0,.1,0]),m,.5,.08,col,.95,1);}}}};}
/* tomber ne fait plus tout perdre : on garde le flow */
{const _g=gameUI;gameUI=function(){const r=_g.apply(this,arguments);document.body.classList.toggle('insky',S.game==='sky'&&S.mode==='play');const f=$('#flipBtn');if(f&&autoOn()&&!/AIR/.test(f.textContent))f.classList.add('mini');else if(f)f.classList.remove('mini');return r;};}
/* affichage allégé : on passe tout le monde une fois sur « mini », réglable dans les options */
if(SAVE.uiv!==1){SAVE.uiv=1;CFG.info=0;CFG.ghostT=0;try{saveCfg();}catch(e){}saveGame();}

/* ===== LE POINT IDÉAL : gonflée, juste avant de trembler ===== */
const SWT={v:0,t:0,n:0,sk:0};
function sweetTick(dt){const ok=S.mode==='play'&&S.rig.st==='up'&&!S.air&&!S.sim&&!(S.md)&&S.push<.2&&S.u>2.2,a=S.sa||0,on=ok&&a>.1&&a<.3;SWT.v=damp(SWT.v,on?1:0,on?3:6,dt);SWT.t=on?SWT.t+dt:0;
 if(on&&SWT.t>1&&S.game!=='tuto'){flowAdd(dt*1.3);}
 /* petite récompense de vitesse, et des étincelles le long de la voile */
 if(SWT.v>.6&&S.game!=='tsu'){const F=[Math.sin(S.yaw),Math.cos(S.yaw)];S.vel[0]+=F[0]*.28*dt;S.vel[2]+=F[1]*.28*dt;if(S.G&&S.G.CE&&Math.random()<dt*16){const q=S.G.CE;S.spray.push({p:[q[0]+(Math.random()-.5)*1.2,q[1]-1+Math.random()*3,q[2]+(Math.random()-.5)*1.2],v:[S.vel[0]*.5,.4,S.vel[2]*.5],t:0,life:.45,s:.055});}}
 if(on&&SWT.t>.9&&SWT.t-dt<=.9){SWT.n++;try{tone(880,880,.25,.03,'sine');tone(1320,1320,.3,.022,'sine',.07);}catch(e){}}
 /* la planche ricoche au planing : petits chocs, gerbes et son */
 if(S.mode==='play'&&!S.air&&S.p>.8&&S.u>7.5&&!S.sim){SWT.sk-=dt;if(SWT.sk<=0){const k=clamp((S.u-7)/7,0,1);SWT.sk=.34-.16*k+Math.random()*.12;S.trim+=(.05+.05*k)*(Math.random()<.5?-1:1);const F=[Math.sin(S.yaw),0,Math.cos(S.yaw)],R=[-F[2],0,F[0]];for(let i=0;i<3+k*4;i++){const s=i%2?1:-1;S.spray.push({p:[S.pos[0]-F[0]*.4+R[0]*s*.3,S.pos[1]+.1,S.pos[2]-F[2]*.4+R[2]*s*.3],v:[R[0]*s*(1.5+k*2)+F[0]*2,1.2+Math.random()*1.6,R[2]*s*(1.5+k*2)+F[2]*2],t:0,life:.5,s:.07+.05*k});}try{noise(900+k*600,350,.05,.018+.02*k,.8);}catch(e){}}}}
{const _u=update;update=function(dt){_u(dt);if(!S.freeze)sweetTick(dt);};}
/* réception : douce si on plane jusqu'au bout */
{const _l=landing;landing=function(v){const k=AIRC.k,lp=S.loop.type||S.loop.done,t=S.airT,h=S.airH,sp=Math.hypot(S.vel[0],S.vel[2]),r=_l.apply(this,arguments);if(S.mode==='play'&&!S.sim&&airOn()&&S.rig.st==='up'&&t>.8){const F=[Math.sin(S.yaw),Math.cos(S.yaw)];if(v>-4.2){S.shake=Math.min(S.shake,.08);if(k>.35||lp){JU.call=JU.call||{t:'RÉCEPTION DE VELOURS',a:0,small:1};flowAdd(8);S.vel[0]+=F[0]*.9;S.vel[2]+=F[1]*.9;}}else if(v<-8){juBurst(10,['#dff6ff','#18e0ff']);}S.vel[1]=Math.max(S.vel[1],0);void h;void sp;}return r;};}
/* particules de vent : jamais collées à la caméra */
{const _w=t2Wind;t2Wind=function(dt){_w(dt);const e=S.cam.eye;for(const p of T2.parts)if(Math.abs(p.x-e[0])<7&&Math.abs(p.z-e[2])<7)p.age=99;};}

/* caméra : un peu de recul et elle monte avec toi, sans à-coup */
{const _c=updateCam;updateCam=function(dt){if(dt)S.camAir=damp(S.camAir||0,S.mode==='play'&&S.air&&S.game!=='tsu'?1:0,S.air?5:2.6,dt);_c(dt);};}
