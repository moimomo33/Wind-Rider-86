/* ================= LA VAGUE DU SIÈCLE : une vague géante en relief, sans fin. On mesure la distance =================
   La vague avance vers +x ; elle déferle le long de la crête vers −z (la mousse poursuit le rider).
   s = x − crête (positif : la face, devant) ; q = z − mousse (négatif : la face lisse, devant la mousse) ; m = mètres parcourus le long de la crête. */
const TSU={on:false,t:0,m:0,c:4,vp:6,it:[],nz:0,z0:0,lane:9,k7:0,hp:3,inv:0,dead:0,dc:0,intro:0,tube:0,tubeT:0,tubeB:0,late:0,best:0,rings:0,rec:0,why:'',goalOk:0,s:8,q:-20,lip:null,zi:0,card:0,look:null,R:Math.random,star:0,nm:0,nmT:0,nmC:0,nmB:0,bonus:0,fl:0,nid:0,seed:0};
{const L={id:'tsunami',name:'LA VAGUE DU SIÈCLE',only:'tsu',seed:77,wf:[.64,.77],sun:[.25,.16,-1],zone:1e7,night:false,sky:['#0b0730','#3a1470','#ff4f8f','#ffb35a'],water:['#0a1250','#1f4fae','#18e0ff'],fog:[.86,.42,.56],fogR:[120,420],
  waves:[[1.57,52,.16,0,1],[1.2,30,.1,1.3,1],[-.5,15,.07,2.1,0],[1.2,8,.03,4,0]],caps:[],ramps:[],var:{a:0,b:0},vents:[],marks:[],mobs:[],start:{pos:[0,0,0],yaw:2.55},course:[[0,-4e5],[0,-4e5+50]],build(){const e=new GB();e.obox(0,-50,0,1,1,1,0,hx('#000000'));return e.mesh();}};
 LEVELS.push(L);levelPrep(L);wlPrep(L,{sky:['#1c1050','#7a3396','#ff6f92','#ffc885'],c:['#0a2464','#1f8cc0','#58f4e0'],fog:'#e0909c',shal:'#4ad0cc'});}
const TSU_LV=LEVELS.length-1;SAVE.tsu=SAVE.tsu||{runs:0};if(!SAVE.tsu.time)SAVE.tsu.time=0;
/* hauteur de la vague : exactement la formule du shader */
const sm01=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
function bigH(x,z,t){if(!BIGW.on)return 0;const dt=t==null?0:t-S.time,s=x-BIGW.x-BIGW.c*dt,q=z-BIGW.z+BIGW.vp*dt,k=q<0?lerp(.55,1,sm01(-130,-14,q)):lerp(1,.42,sm01(2,46,q)),f=s>0?Math.exp(-s*s/430):Math.exp(-s*s/2600),u=(s-44)/13;return BIGW.a*(k*f-.07*Math.exp(-u*u));}
{const _w=waveH;waveH=function(x,z,t){return BIGW.on?_w(x,z,t)+bigH(x,z,t):_w(x,z,t);};}
/* la lèvre qui s'enroule : maillage en coordonnées (s, hauteur/A, q) */
function tsuLip(){const b=new GB(),Z=[];for(let q=-26;q<=34;q+=3)Z.push(q);const C=['#bff6ff','#7fe6f2','#46c3e0','#3fa6dc','#e8fbff','#ffffff','#ffffff'].map(hx);
 const pt=(i,q)=>{const k=sm01(-26,-5,q),col=q>4?1-sm01(4,34,q)*.5:1,P=[[-2.2,.985],[1.6,1+.05*k],[5+2.4*k,.99+.04*k],[6.6+5.2*k,.95-.06*k],[6.9+7.4*k,.9-.3*k],[6.6+8.2*k,.84-.55*k],[6.2+8*k,.8-.76*k]],p=P[i],j=Math.sin(q*1.9+i)*.35;return[lerp(-1.5+i*.75,p[0]*1.45,sm01(-26,-16,q))+j*k,lerp(.99-i*.012,p[1],k)*col,q];};
 for(let i=0;i<6;i++)for(let j=0;j<Z.length-1;j++)b.quad(pt(i,Z[j]),pt(i+1,Z[j]),pt(i+1,Z[j+1]),pt(i,Z[j+1]),V.mul(C[i+(j%2&&i<4?1:0)],.92+.12*((i+j)%3)/2));return b.mesh();}

if(SAVE.tsu.dist==null){const t=SAVE.tsu.time||0;SAVE.tsu.dist=Math.round(5.6*t+.017*t*t);}
/* ---------- les régions de la vague : chacune a sa lumière et ses dangers ---------- */
const TZ=[
 {at:0,n:'LE RÉVEIL',sky:['#1c1050','#7a3396','#ff6f92','#ffc885'],c:['#0a2464','#1f8cc0','#58f4e0'],fog:'#e0909c',shal:'#4ad0cc',fr:[120,420],lum:1,aur:0,sun:[.25,.16,-1],o:[['caisse',4],['bouee',3],['bateau',2],['aileron',1]]},
 {at:350,n:'LA NUIT NÉON',sky:['#05031a','#1c1464','#7a22a8','#ff4f9e'],c:['#080a3c','#2244bc','#ff5ad0'],fog:'#5a2480',shal:'#5a7af0',fr:[95,360],lum:.9,aur:.35,night:1,sun:[.30,.10,-1],o:[['meduse',4],['caisse',2],['bouee',2],['bateau',2],['aileron',1]]},
 {at:800,n:'L\'ORAGE',sky:['#060914','#141e38','#33486c','#6a8aa4'],c:['#06141f','#12505c','#5af0d4'],fog:'#36475e',shal:'#4ab0b0',fr:[70,300],lum:.92,aur:0,storm:1,sun:[.18,.14,-1],o:[['caisse',3],['eclair',4],['bateau',2],['aileron',3]]},
 {at:1400,n:'LE CIMETIÈRE DES BATEAUX',sky:['#0c2c36','#2a6a5e','#a4c878','#ffe694'],c:['#07352f','#22966e','#dcffa0'],fog:'#b4c88c',shal:'#8ae0a8',fr:[60,290],lum:1,aur:0,sun:[.34,.13,-1],o:[['conteneur',4],['epave',3],['caisse',2],['aileron',2]]},
 {at:2100,n:'L\'AURORE',sky:['#030720','#0b2358','#1f6a9e','#74ecd0'],c:['#051440','#1664ac','#86ffe0'],fog:'#2a5c80',shal:'#7ae6e0',fr:[95,380],lum:.96,aur:1,night:1,sun:[.10,.09,-1],o:[['glace',5],['meduse',3],['aileron',2],['bateau',1]]},
 {at:3000,n:'LE SOLEIL NOIR',sky:['#16000a','#560a20','#d82a34','#ffb852'],c:['#220512','#96182f','#ffbc66'],fog:'#b0382e',shal:'#e06a5a',fr:[90,350],lum:.98,aur:0,bk:1,sun:[.22,.24,-1],o:[['tent',5],['eclair',2],['conteneur',2],['aileron',2]]}];
for(const z of TZ){const k={};wlPrep(k,z);Object.assign(z,{skyC:k.skyC,watC:k.watC,sss:k.sss,shalC:k.shal,fogC:k.fog,SUN:V.norm(z.sun),LIGHT:V.norm([z.sun[0],.55,z.sun[2]])});}
const TZMIX=[['glace',2],['tent',2],['conteneur',2],['meduse',2],['eclair',2],['epave',1],['aileron',2],['caisse',1],['bateau',1]];
const tzI=m=>{if(m>=4200)return 6+Math.floor((m-4200)/1200);let i=0;while(i<5&&m>=TZ[i+1].at)i++;return i;},tzAt=i=>i<6?TZ[i].at:4200+1200*(i-6),tzN=i=>i<6?TZ[i].n:'AU-DELÀ'+(i>6?' '+(i-5):''),tzPal=i=>TZ[i<6?i:[1,3,4,2,5][(i-6)%5]];
/* la lumière glisse d'une région à l'autre */
function tzLook(dt,snap){const T=TSU,t=tzPal(T.zi);if(!T.look||snap)T.look={skyC:t.skyC.map(v=>v.slice()),watC:t.watC.map(v=>v.slice()),fog:t.fogC.slice(),sss:t.sss.slice(),shal:t.shalC.slice(),SUN:t.SUN.slice(),LIGHT:t.LIGHT.slice(),fogR:t.fr.slice(),lum:t.lum,aur:t.aur,bk:t.bk||0,night:t.night};
 const L=T.look,k=1-Math.exp(-dt*.85),mix=(a,b)=>{for(let i=0;i<a.length;i++)a[i]+=(b[i]-a[i])*k;};for(let i=0;i<4;i++)mix(L.skyC[i],t.skyC[i]);for(let i=0;i<3;i++)mix(L.watC[i],t.watC[i]);mix(L.fog,t.fogC);mix(L.sss,t.sss);mix(L.shal,t.shalC);mix(L.SUN,t.SUN);mix(L.LIGHT,t.LIGHT);mix(L.fogR,t.fr);L.lum+=(t.lum-L.lum)*k;L.aur+=(t.aur-L.aur)*k;L.bk+=((t.bk||0)-L.bk)*k;L.night=t.night;
 if(T.fl>.02){const f=T.fl*.62,up=c=>[c[0]+(.80-c[0])*f,c[1]+(.86-c[1])*f,c[2]+(1-c[2])*f];window.AMBLOOK=Object.assign({},L,{skyC:L.skyC.map(up),fog:up(L.fog),lum:L.lum+f*.4});}else window.AMBLOOK=L;}
const tzLookOff=()=>{if(TSU.look&&window.AMBLOOK&&(AMBLOOK===TSU.look||AMBLOOK.fogR===TSU.look.fogR))window.AMBLOOK=null;TSU.look=null;};
/* ---------- départ ---------- */
function tsuStart(){S.camp=null;S.daily=null;S.lv=TSU_LV;S.wl=1;S.game='tsu';S.from='#menu';start();}
const TSUH=()=>Math.atan2(TSU.c,-TSU.vp),tsuGoal=()=>{const e=S.camp&&stage();return e&&e.goalD||0;};
function tsuInit(){const seed=MP.on&&MP.cfg.seed?MP.cfg.seed:S.camp?4100+S.camp.i*17:1+Math.floor(Math.random()*1e9);
 Object.assign(TSU,{on:true,t:0,m:0,c:4,vp:6,it:[],nz:-70,z0:0,lane:16,k7:0,hp:3,inv:3,pump:.6,dead:0,dc:0,intro:3.2,tube:0,tubeT:0,tubeB:0,late:0,best:SAVE.tsu.dist||0,rings:0,rec:0,why:'',goalOk:0,zi:0,card:0,hm:0,star:0,nm:0,nmT:0,nmC:0,nmB:0,bonus:0,fl:0,nid:0,seed,R:rng(seed),nh:520,ns:420,tr:0,boost:0,lt:3,spec:null,cut:0,ln:[],vz:6});
 LVL.ownStorm=1;S.stormFx=false;LVL.ramps.length=0;Object.assign(BIGW,{on:1,x:-17,z:24,a:4,c:4,vp:6});S.pos=[0,0,0];S.yaw=TSUH();S.vel=[4,0,-6];S.u=7;S.p=1;AI.length=0;RIV.on=false;S.count=0;S.pos[1]=waveH(0,0,S.time);Object.assign(S.rig,{st:'up',t:0,th:.9,phi:0,psi:.05,psiV:0,grace:6});S.best=null;
 JU.rec={v:1e9,j:1e9,vd:1,jd:1};SAVE.tsu.runs++;if(!TSU.lip)TSU.lip=tsuLip();tsuMesh();tzLook(0,true);while(TSU.nz>-230)tsuRow();try{sfxThunder();}catch(e){}gameUI();}
{const _s=start;start=function(){const g=S.game;BIGW.on=0;tzLookOff();const r=_s.apply(this,arguments);TSU.on=false;if(g==='tsu'&&LVL.only==='tsu'&&!BR.on)tsuInit();return r;};}
{const _t=toMenu;toMenu=function(){TSU.on=false;BIGW.on=0;tzLookOff();if(S.game==='tsu'){S.game='free';S.lv=0;}return _t.apply(this,arguments);};}
{const _l=launchStage;launchStage=function(){BIGW.on=0;TSU.on=false;tzLookOff();return _l.apply(this,arguments);};}
/* avant l'épreuve : le mur d'eau approche à l'horizon */
{const _t=cineTick;cineTick=function(dt){_t.apply(this,arguments);if(BIGW.on&&S.mode!=='play'&&BIGW.x<S.pos[0]-48)BIGW.x+=2.4*dt;};const _e=cineEnd;cineEnd=function(){if(S.mode!=='play')BIGW.on=0;return _e.apply(this,arguments);};}
/* ---------- la route : une ligne sûre serpente sur la face, les dangers se posent autour. Même graine = même vague ---------- */
const TO={caisse:[1.9,1.5],bouee:[1.2,2.4],bateau:[2.9,2.0],aileron:[1.5,1.6],meduse:[2.1,1.3],conteneur:[3.2,2.2],epave:[4.2,3.6],glace:[3.8,3.4],tent:[1.9,9],jet:[1.9,1.9],eclair:[3.3,99],poteau:[.7,9]};
const tsuHard=m=>1-Math.exp(-m/1300);
function tsuRow(){const T=TSU,R=T.R,z=T.nz,m=T.z0-z,D=tsuHard(m),zi=tzI(m),gap=lerp(28,20.5,D)+R()*7;T.nz-=gap;T.lane=clamp(T.lane+(R()-.5)*2*Math.min(9,gap*.42),8,27);const L=T.lane;T.ln.push([z,L]);if(T.ln.length>24)T.ln.shift();const add=(k,s,o)=>{const q=Object.assign({k,s,z,x:0,bx:0,r:TO[k]?TO[k][0]:2,h:TO[k]?TO[k][1]:2,a:R()*6.28,id:T.nid++},o);T.it.push(q);return q;};
 const k=R(),q=R();
 if(k<.14){add('ramp',L,{r:3});for(let i=0;i<5;i++)add('piece',L,{z:z-7-i*5.5,y:3.2+Math.sin((i+1)/6*3.14)*2.6});}
 else if(k<.40){const w=(R()-.5)*.9;for(let i=0;i<5;i++)add('piece',L+Math.sin(i*.9)*2.2*w,{z:z-i*4.6,y:1.35});}
 else if(k<.51)add('ring',L,{r:3.5});
 if(m>T.nh){T.nh=m+620+R()*300;add('coeur',clamp(L+(R()<.5?-7:7),5,30),{z:z-10,y:1.7});}
 if(m>T.ns){T.ns=m+720+R()*340;add('etoile',L,{z:z-12,y:1.9});}
 if(m<62)return;
 /* barrage : une corde de bouées, un seul passage */
 if(m>170&&q<.09+.12*D){const w=lerp(13,7.8,D);let pv=null;for(let s=1;s<=37;s+=3.5){if(Math.abs(s-L)<w/2+.9){pv=null;continue;}const b=add('bouee',s,{wall:1,r:1.05});b.pv=pv;pv=b;}for(const d of[-1,1])add('poteau',L+d*w/2,{d,gate:d<0?{w,L}:null});T.nz-=9;return;}
 /* jet-ski qui coupe la face */
 if(m>260&&q<.22+.14*D){const d=R()<.5?-1:1;add('jet',clamp(L+(R()<.5?-1:1)*(4.5+R()*2),3,33),{dir:d,vx:5+3*D});if(R()<D)add('caisse',L+(L>17?-9:9));return;}
 const P=zi<6?TZ[zi].o:TZMIX,tot=P.reduce((a,b)=>a+b[1],0),n=1+Math.floor(R()*(1.5+D*2.9)),clr=lerp(5.9,4.5,D);
 for(let i=0;i<n;i++){let r=R()*tot,kd=P[0][0];for(const[a,w]of P){r-=w;if(r<=0){kd=a;break;}}const c=clr+TO[kd][0]-1.9+(kd==='aileron'?2.6:0);let s=i===0&&R()<.5?clamp(T.s,3,30)+(R()-.5)*4:3+R()*33;if(MP.on||S.camp)s=3+R()*33;if(Math.abs(s-L)<c)s=L+(s<L?-1:1)*(c+R()*2.5);if(s<.5||s>40)continue;
  if(T.it.some(o=>o.z>z-6&&o.z<z+6&&TO[o.k]&&Math.abs(o.s-s)<o.r+TO[kd][0]*.8))continue;add(kd,s,{z:z-R()*6,dir:R()<.5?-1:1,vx:kd==='bateau'?.5+R()*1.3*D:0});}}
const tsuDiff=()=>MP.on?1:[.86,1,1.12][CFG.diff==null?1:CFG.diff];
function tsuDie(why){const T=TSU;if(T.dead)return;T.dead=.01;T.why=why;dropSail('',-1);S.msg='';S.msgT=0;S.shake=1;S.flash=.7;try{sfxCrash();sfxSplash(1.4);sfxThunder();}catch(e){}vib([200,60,300]);}
function tsuHurt(why){const T=TSU;if(T.inv>0||T.star>0)return;T.inv=2.2;T.hp--;S.shake=.75;S.flash=.25;JU.combo=0;T.nmC=0;JU.stop=Math.max(JU.stop||0,.07);try{sfxCrash();}catch(e){}vib([70,30,70]);if(T.hp<=0){tsuDie(why||'PLANCHE CASSÉE');return true;}pop(T.hp===1?'AÏE ! PLUS QU\'UN CŒUR':'AÏE !',true);}
const tsuCall=(t,c)=>{JU.call={t,a:0,small:1};void c;};
function tsuBurst(x,y,z,c,n){for(let i=0;i<(n||18);i++){const a=Math.random()*6.283,u=Math.random();ebAdd([x+Math.cos(a)*u,y+.6+Math.random(),z+Math.sin(a)*u],[Math.cos(a)*(2+u*5),2+Math.random()*6,Math.sin(a)*(2+u*5)-TSU.vp*.5],.5+Math.random()*.6,.10+Math.random()*.16,0,i%3?c:[1,1,1]);}}
/* nouvelle région */
function tsuZone(i){const T=TSU;T.zi=i;T.card=3;S.stormFx=!!tzPal(i).storm;if(T.hp<3)T.hp++;const g=30+20*i;T.bonus+=g;earn(g,'',true);JU.flash=1;S.shake=Math.max(S.shake,.25);vib([30,40,30,40,80]);flowAdd(30);try{[392,523,659,880,1175].forEach((f,k)=>pluck(f,.13,k*.07,AU&&AU.sfx,1.1));sfxWhoosh();}catch(e){}}
function tsuTick(dt){const P=S.pos,T=TSU,B=BIGW;if(T.fl>0)T.fl=Math.max(0,T.fl-dt*3.2);if(T.card>0)T.card-=dt;tzLook(dt);
 if(T.dead>0){T.dead+=dt;B.x+=B.c*dt;B.z-=B.vp*dt*1.2;S.vel=[lerp(S.vel[0],B.c*1.1,.05),S.vel[1],S.vel[2]*.97];if(T.dead>2.1)tsuEnd();return;}
 if(T.intro>0)T.intro-=dt;T.t+=dt;T.m=Math.max(T.m,T.z0-P[2]);const m=T.m,D=tsuDiff(),zi=tzI(m);if(zi!==T.zi)tsuZone(zi);
 /* plus loin = plus vite et plus haut, sans jamais s'arrêter */
 T.vp=(5.6+6*(1-Math.exp(-m/800))+m/2200)*D;T.c=T.vp*.69;B.c=T.c;B.vp=T.vp;B.a=damp(B.a,12+7*(1-Math.exp(-m/700))+Math.min(6,m/900),.7,dt);B.x+=T.c*dt;B.z-=T.vp*dt;
 if(T.intro>0&&B.z<P[2]+20)B.z=P[2]+20;
 const mxs=40,mxq=46-Math.min(14,m*.02);if(P[0]-B.x>mxs)B.x=P[0]-mxs;if(B.z-P[2]>mxq)B.z=P[2]+mxq;
 const s=T.s=P[0]-B.x,q=T.q=P[2]-B.z,path=TSUH();
 /* surf : la pente pousse, la planche garde la ligne ; le téléphone (ou les pouces) règle la trajectoire */
 if(S.rig.st==='down'||S.rig.st==='falling')Object.assign(S.rig,{st:'up',psi:.05,th:.9,phi:0,psiV:0,grace:1.2});S.ovr=0;S.p=Math.max(S.p,.85);
 const fk=frontKey(),hk=HA(fk),th=!SENS.ok&&MAN.steer==null&&hk.held?(hk.l||0):0,st=clamp(S.steerUsed+th*.9,-1,1);T.st=damp(T.st||0,st,7,dt);
 const want=path-T.st*.85,e=wrapA(want-S.yaw);if(!S.aj){S.omega=damp(S.omega,e*3.2,6,dt);}
 /* vitesse : monter et descendre la pente « pompe » de la vitesse ; rester immobile laisse revenir la mousse */
 const vt=Math.hypot(T.c,T.vp),F=[Math.sin(S.yaw),Math.cos(S.yaw)],v=S.vel[0]*F[0]+S.vel[2]*F[1],slope=clamp(B.a/14,.5,1.3),ds=S.vel[0]-T.c;T.pump=clamp(T.pump+(Math.abs(ds)>.6&&s>2&&s<35&&!S.air?Math.min(3,Math.abs(ds))*.3:-.17)*dt,0,1);
 if(T.intro<=0)B.z-=(1.15+Math.min(1.25,m*.0013)+m*.00006-T.pump*3.1-(T.boost>0||T.star>0?2.5:0))*dt;
 const lag=.9-Math.min(.05,m*.00009);let tg=vt*(lag+T.pump*.2)+(q>-7?1.1:0)-(s>30?(s-30)*.16:0);if(T.boost>0){T.boost-=dt;tg+=3.6;}if(T.star>0){T.star-=dt;tg+=2.6;if(T.star<=0){T.star=0;T.inv=1;}}
 if(!S.air){const a=clamp((tg-v)*2.8*slope*dt,-9*dt,(9+vt*.25)*dt);S.vel[0]+=F[0]*a;S.vel[2]+=F[1]*a;/* la pente ramène vers le milieu de la face */const mid=17;S.vel[0]+=clamp((mid-s)*.1,-.5,1.5)*slope*dt*(1-.6*Math.abs(T.st));}
 else S.vel[0]+=(T.c*1.02-S.vel[0])*.5*dt;
 /* mousse, tube, dos de la vague */
 if(q>-1.5&&s<31){if(T.star>0)B.z=P[2]+9;else{tsuDie('LA MOUSSE T\'A RATTRAPÉ');return;}}
 if(s<-4){T.late+=dt;if(T.late>1.7){tsuDie('PASSÉ DERRIÈRE LA VAGUE');return;}}else T.late=0;
 const inT=q>-16&&q<0&&s>3&&s<22&&!S.air;if(inT){T.tube+=dt;T.tubeT+=dt;FLOW.v=Math.min(100,FLOW.v+dt*9);if(T.tube>.7&&T.tube-dt<=.7){tsuCall('DANS LE TUBE !');try{sfxWhoosh();}catch(e){}}if(Math.random()<dt*30)ebAdd([P[0]+Math.random()*3,P[1]+3.4,P[2]+1+Math.random()*3],[2,-3,-4-T.vp*.4],.6,.07,0);T.tubeB=Math.max(T.tubeB,T.tube);}else{if(T.tube>1.2){const g=Math.round(T.tube*12);T.bonus+=g;earn(g,'',true);tsuCall('TUBE '+T.tube.toFixed(1)+' S');}T.tube=0;}
 const near=clamp(1-(-q-3)/16,0,1);if(near>0){S.shake=Math.max(S.shake,.08+near*.16);T.warn=(T.warn||0)-dt;if(T.warn<=0){T.warn=.42;vib(Math.round(14+near*26));try{tone(54+near*18,38,.3,.16*near+.04,'sine');noise(240,90,.35,.08*near,.6);}catch(e){}}
  /* la mousse lèche la caméra */if(near>.25&&Math.random()<dt*34*near){const c=S.cam.eye;ebAdd([c[0]+(Math.random()-.5)*7,c[1]-1.6+Math.random()*3,c[2]-2-Math.random()*4],[S.vel[0]*.8,1+Math.random()*2,S.vel[2]*.8],.5,.7+Math.random()*.8,1,null,.3);}}
 while(T.nz>P[2]-215)tsuRow();
 if(T.inv>0)T.inv-=dt;if(T.nmT>0){T.nmT-=dt;if(T.nmT<=0)T.nmC=0;}
 /* éclairs d'ambiance pendant l'orage */
 if(tzPal(T.zi).storm){T.lt-=dt;if(T.lt<=0){T.lt=2.5+Math.random()*4;T.fl=.8;try{sfxThunder();}catch(e){}}}
 const hy=P[1]-waveH(P[0],P[2],S.time);T.vz=damp(T.vz||T.vp,clamp(-S.vel[2],T.vp*.8,T.vp*1.7),1.3,dt);
 for(const o of T.it){if(o.done===1)continue;const ah=P[2]-o.z;if(!o.fx){o.bx=B.x+o.s+T.c*Math.max(0,ah)/T.vz;if(ah<=0)o.fx=1;}
  o.x=o.k==='aileron'?o.bx+3.8*Math.sin(T.t*1.15+o.a):o.vx?o.bx+o.dir*o.vx*Math.max(-4,ah/T.vz):o.bx;const pa=o.pa??99;o.pa=ah;if(o.done)continue;const dx=P[0]-o.x,dz=ah;if(dz>62||dz<-14)continue;
  if(o.k==='piece'){const y=o.y+waveH(o.x,o.z,S.time);if(Math.abs(dx)<2.8&&Math.abs(dz)<2.6&&Math.abs(P[1]+1.2-y)<3.2){o.done=1;T.k7++;flowAdd(3);try{pluck(JU_SCALE[T.k7%JU_SCALE.length],.1,0,AU&&AU.sfx,.3);}catch(e){}vib(8);ebAdd([o.x,y,o.z],[S.vel[0]*.6,2,S.vel[2]*.6],.4,.22,.6,[1,.85,.4],0);}continue;}
  if(o.k==='coeur'||o.k==='etoile'){if(Math.abs(dx)<2.9&&Math.abs(dz)<2.8&&hy<4){o.done=1;if(o.k==='coeur'){T.hp=Math.min(3,T.hp+1);tsuCall('+1 CŒUR');try{[523,784,1047].forEach((f,i)=>pluck(f,.14,i*.07,AU&&AU.sfx,.8));}catch(e){}}else{T.star=6.5;T.inv=0;S.shake=.3;JU.flash=1;tsuCall('INVINCIBLE : FONCE DEDANS !');try{[523,659,784,1047,1319].forEach((f,i)=>tone(f,f*1.01,.16,.08,'square',i*.06));sfxWhoosh();}catch(e){}vib([40,30,40,30,90]);}}continue;}
  if(o.k==='ring'){if(Math.abs(dz)<2.4&&Math.abs(dx)<o.r+.5){o.done=1;T.rings++;T.boost=1.5;T.pump=Math.min(1,T.pump+.3);flowAdd(16);JU.flash=1;tsuCall('TURBO !');try{sfxWhoosh();tone(660,1760,.25,.07,'triangle');}catch(e){}vib([20,20,30]);}continue;}
  if(o.k==='ramp'){if(!S.air&&Math.abs(dz)<3&&Math.abs(dx)<3){o.done=2;launch(8.6,'pop');S.pos[1]+=1.2;try{sfxWhoosh();}catch(e){}vib(60);}continue;}
  if(o.k==='eclair'){if(!o.mk&&ah<66){o.mk=1;try{tone(1400,900,.14,.05,'square');}catch(e){}}if(!o.st&&ah<Math.max(13,T.vp*1.3)){o.st=T.t;T.fl=1;S.shake=Math.max(S.shake,.45);try{sfxThunder();}catch(e){}vib(50);tsuBurst(o.x,waveH(o.x,o.z,S.time),o.z,[.75,.9,1],26);}}
  if(o.k==='jet'&&!o.hn&&ah<74){o.hn=1;try{tone(330,300,.16,.07,'square');tone(330,290,.2,.07,'square',.2);}catch(e){}}
  const live=o.k!=='eclair'||o.st&&T.t-o.st<1.5,R2=o.r+.7;
  if(live&&hy<o.h&&dx*dx+dz*dz<R2*R2){if(T.star>0&&o.k!=='eclair'){o.done=1;const g=15;T.bonus+=g;earn(g,'',true);T.sm=(T.sm||0)+1;S.shake=Math.max(S.shake,.35);JU.stop=Math.max(JU.stop||0,.035);tsuBurst(o.x,waveH(o.x,o.z,S.time),o.z,[1,.75,.3],26);try{sfxCrash();pluck(JU_SCALE[T.sm%JU_SCALE.length]*1.5,.1,.03,AU&&AU.sfx,.4);}catch(e){}vib(30);continue;}
   if(T.inv<=0){o.hitT=1;if(o.k==='caisse'||o.k==='bouee'||o.k==='meduse'||o.k==='poteau')o.done=1;const d=Math.hypot(dx,dz)||1;S.vel[0]=S.vel[0]*.7+dx/d*2;S.vel[2]*=.72;B.z=Math.max(B.z,P[2]+10);tsuBurst(o.x,P[1],o.z,[1,.55,.4],20);if(tsuHurt())return;}continue;}
  /* frôlé ! le risque rapporte de la vitesse */
  if(pa>0&&ah<=0){if(o.gate){const w=o.gate.w/2;if(Math.abs(P[0]-(o.x+w))<w){T.pump=Math.min(1,T.pump+.35);flowAdd(8);const g=10;T.bonus+=g;earn(g,'',true);tsuCall('PASSAGE !');try{tone(784,1568,.16,.06,'triangle');}catch(e){}}}
   else if(live&&!o.hitT&&T.inv<=0&&o.k!=='poteau'){const gp=Math.abs(dx)-o.r-.7;if(gp<(o.h>2.5?2.1:1.7)&&(gp>0||hy>=o.h)){T.nmC=(T.nmT>0?T.nmC:0)+1;T.nmT=3.4;T.nm++;T.nmB=Math.max(T.nmB,T.nmC);T.pump=Math.min(1,T.pump+.26);flowAdd(6);const g=4*Math.min(8,T.nmC);T.bonus+=g;earn(g,'',true);tsuCall(T.nmC>1?'FRÔLÉ ×'+T.nmC:'FRÔLÉ !');try{sfxWhoosh();tone(520*Math.pow(1.122,Math.min(10,T.nmC)),900*Math.pow(1.122,Math.min(10,T.nmC)),.12,.05,'triangle');}catch(e){}vib(16);S.shake=Math.max(S.shake,.10);}}}}
 T.it=T.it.filter(o=>o.z<P[2]+34&&o.done!==1);
 const hm=Math.floor(m/100);if(hm>T.hm){T.hm=hm;T.bump=1;try{tone(988,988,.07,.035,'triangle');}catch(e){}}
 const g=tsuGoal();if(g&&!T.goalOk&&m>=g){T.goalOk=1;confetti(90);pop('OBJECTIF ATTEINT : CONTINUE !',true);try{sfxFanfare();}catch(e){}}
 if(T.best>60&&m>T.best&&!T.rec){T.rec=1;juRecord('NOUVEAU RECORD !');confetti(70);}}
{const _u=update;update=function(dt){const w=TSU.on&&S.game==='tsu'&&S.mode==='play'&&!REP.on&&!S.freeze;_u(dt);if(w&&S.mode==='play'&&TSU.on)tsuTick(dt);};}
{const _r=repStart;repStart=function(){if(TSU.on){REP.pend=0;return;}return _r.apply(this,arguments);};}
/* ici une réception ratée ne fait pas tomber : on perd seulement un cœur. Une figure réussie donne un coup d'accélérateur */
{const _c=crash;crash=function(e,t){if(TSU.on&&S.game==='tsu'&&!TSU.dead){S.loop.type=0;S.loop.ang=0;S.loop.done=0;S.aj=null;S.yaw=TSUH();tsuHurt('FIGURE RATÉE');return;}return _c.apply(this,arguments);};
 const _t=trick;trick=function(e,t){if(TSU.on&&S.game==='tsu'&&t>=350){const T=TSU,g=Math.round(t/16);T.tr++;T.boost=Math.max(T.boost,.7+t/1000);T.pump=1;T.bonus+=g;earn(g,'',true);flowAdd(14);}return _t.apply(this,arguments);};}
/* ---------- fin ---------- */
const tsuRank=m=>m<100?'BIGORNEAU':m<220?'CRABE PRESSÉ':m<350?'POISSON VOLANT':m<800?'DAUPHIN':m<1400?'REQUIN':m<2100?'ORQUE':m<3000?'DRAGON DES MERS':m<4200?'LÉGENDE DE LA VAGUE':'PLUS PERSONNE NE TE VOIT';
function tsuEnd(){const T=TSU;if(!T.on)return;T.on=false;BIGW.on=0;S.stormFx=false;S.mode='finish';PT.clear();gameUI();const m=Math.floor(T.m),rec=m>(SAVE.tsu.dist||0),cash=Math.round(m*.32+T.k7*5+T.rings*8+T.tubeT*5);if(rec)SAVE.tsu.dist=m;SAVE.tsu.time=Math.max(SAVE.tsu.time||0,Math.round(T.t*10)/10);earn(cash,'',true);saveGame();try{chalEvent('TSU');}catch(e){}
 const st=S.camp?stage():null,ok=st?m>=st.goalD:rec||m>=350;S.res={ok,rank:0};let rw=null,nx=false;if(st){rw=campResult(ok);nx=ok&&S.camp.i+1<CAREER.length;}
 $('#fT').textContent=st?(ok?'ÉTAPE RÉUSSIE !':'ÉTAPE MANQUÉE'):rec?'NOUVEAU RECORD !':T.why;$('#ftime').textContent=m+' M';$('#fbest').textContent=st?(ok?(nx?'ÉTAPE SUIVANTE DÉBLOQUÉE : '+CAREER[S.camp.i+1].n:'CARRIÈRE TERMINÉE !'):'IL FAUT SURFER '+st.goalD+' MÈTRES'):rec?T.why:'RECORD '+(SAVE.tsu.dist||0)+' M';
 const ni=T.zi+1;$('#fTab').innerHTML=[['GRADE',tsuRank(m)],['RÉGION ATTEINTE',tzN(T.zi)],['PROCHAINE RÉGION',tzN(ni)+', DANS '+Math.max(1,tzAt(ni)-m)+' M'],['FIN DU RIDE',T.why],['TEMPS DE RIDE',fmt(T.t).slice(0,-3)],['OBSTACLES FRÔLÉS',T.nm+(T.nmB>1?' (série de '+T.nmB+')':'')],['DANS LE TUBE',T.tubeT.toFixed(1)+' s'],['💰 ARGENT GAGNÉ','+'+fmtCash(cash+T.bonus)]].map((r,i)=>'<div class="trow'+(i===0?' me':'')+'"><span>'+r[0]+'</span><b>'+r[1]+'</b></div>').join('');
 $('#fRw').textContent=rw?'🔓 NOUVEAU À LA BOUTIQUE : '+rw:'';$('#bNext').textContent='ÉTAPE SUIVANTE ▸';$('#bNext').style.display=nx?'':'none';show('#finish',1);setTimeout(()=>{try{animateFinish();}catch(e){}},60);if(ok||rec){confetti(110);try{sfxVictory();}catch(e){}}else try{sfxDing();}catch(e){}
 if(st){const o=stageStars(st,{ok,m});if(o){const a=awardStars(S.camp.i,o);starRow('ÉTOILES '+'★'.repeat(o)+'☆'.repeat(3-o)+(a?'  · NOUVEAU !':''),o<3?starHint(st):'');}}
 let b=$('#bDefi');if(!b){b=document.createElement('button');b.id='bDefi';b.className='alt';b.textContent='DÉFIER UN AMI';$('#bMenu2').before(b);}b.style.display=st?'none':'';b.onclick=()=>shareGame('J\'ai surfé '+m+' mètres sur la vague géante de Wind Rider \'86. Fais mieux !');}
/* étoiles de la vague : ×1 · ×1,5 · ×2,2 */
{const _s=stageStars;stageStars=function(e,t){if(e.g!=='tsu')return _s(e,t);return!t.ok?0:t.m>=e.goalD*2.2?3:t.m>=e.goalD*1.5?2:1;};const _h=starHint;starHint=function(e){return e.g==='tsu'?'★★ : '+Math.round(e.goalD*1.5)+' m · ★★★ : '+Math.round(e.goalD*2.2)+' m':_h(e);};}
/* ---------- objets en volume ---------- */
let TSM=null;
function tsuMesh(){if(TSM)return TSM;const B=new MB(),z0=[0,0,0],C=vivid;
 const bx=(x,y,z,a,h,d,col,s,top,tl)=>{const P=q=>[x+q[0]*a+(tl||0)*q[1],y+q[1]*h,z+q[2]*d],c=C(col),t=top?C(top):V.mul(c,1.12);for(const[q,n]of[[[[1,-1,-1],[1,1,-1],[1,1,1],[1,-1,1]],[1,0,0]],[[[-1,-1,-1],[-1,1,-1],[-1,1,1],[-1,-1,1]],[-1,0,0]],[[[-1,1,-1],[1,1,-1],[1,1,1],[-1,1,1]],[0,1,0]],[[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],[0,0,1]],[[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1]],[0,0,-1]]])B.quad(P(q[0]),P(q[1]),P(q[2]),P(q[3]),s??0,z0,n[1]?t:c,n);};
 /* profil tourné autour de la verticale : [hauteur, rayon, couleur] */
 const lathe=(L,N,s,x,z)=>{const cs=L.map(q=>C(q[2]||L[0][2]));B.loft(L.map(([y,r])=>({c:[x||0,y,z||0],rx:r,rf:r})),N,{s,col:i=>cs[i]});};
 B.part('caisse',()=>{bx(0,.85,0,1.06,1.06,1.06,'#b8703a',0,'#cc8648');for(const y of[-.12,1.84])bx(0,y,0,1.2,.13,1.2,'#7a4526',0,'#8f5530');for(const a of[-1,1])for(const b of[-1,1])bx(a*1.06,.86,b*1.06,.14,1.0,.14,'#8f5530',0);for(const q of[-1,1]){bx(0,.86,q*1.09,.95,.11,.03,'#e8b070',0);bx(q*1.09,.86,0,.03,.11,.95,'#e8b070',0);}});
 B.part('bouee',()=>{lathe([[-.7,.55,'#8a1420'],[-.2,1.08,'#ff3148'],[.35,1.02,'#fff4e6'],[.75,.66,'#ff3148'],[1.35,.42,'#fff4e6'],[1.95,.24,'#ff3148'],[2.15,.10,'#30203a'],[2.2,.02,'#30203a']],16,1);});
 B.part('lampe',()=>{B.ball([0,2.42,0],.24,.26,.24,10,6,0,z0,{col:()=>[1,1,1]});});
 B.part('poteau',()=>{lathe([[-.8,.5,'#0e6a5a'],[-.2,.72,'#25e0a8'],[.3,.66,'#eafff6'],[.6,.30,'#25e0a8'],[1.5,.20,'#eafff6'],[2.5,.17,'#25e0a8'],[3.5,.14,'#eafff6'],[4.4,.11,'#25e0a8'],[4.45,.02,'#25e0a8']],12,1);});
 B.part('fanion',()=>{for(let i=0;i<4;i++){const a=i/4,b=(i+1)/4,y=q=>.34*(1-q*.62);B.quad([0,4.1-y(a),a*1.7],[0,4.1+y(a),a*1.7],[0,4.1+y(b),b*1.7],[0,4.1-y(b),b*1.7],2,z0,[.45,1.6,1.1],[1,0,0]);}B.ball([0,4.66,0],.22,.22,.22,10,6,0,z0,{col:()=>[.55,1.7,1.2]});});
 B.part('bateau',()=>{const H=[[-3.1,.86,.10,.55],[-2.2,1.12,.05,.8],[-.4,1.28,0,.95],[1.3,1.14,.10,.9],[2.5,.66,.34,.72],[3.3,.14,.62,.35],[3.42,.02,.66,.2]];B.loft(H.map(([z,w,u,d])=>({c:[0,.75+u,z],rx:w,rf:.10,rb:d})),16,{U:[1,0,0],W:[0,1,0],s:1,e:2.6,col:(i,j,t)=>Math.sin(t)>.1?C('#c89a6a'):Math.sin(t)>-.45?C('#fff6ea'):C('#e0453a')});bx(0,1.55,-.9,.72,.72,.85,'#fff6ea',0,'#2fa8c0');for(const q of[-1,1])bx(q*.735,1.78,-.9,.01,.26,.62,'#2a2050',1);bx(0,1.78,-.04,.55,.26,.01,'#2a2050',1);bx(0,2.33,-.9,.84,.07,1.0,'#2fa8c0',1);B.loft([{c:[0,2.3,-1.1],rx:.05,rf:.05},{c:[0,4.3,-1.25],rx:.035,rf:.035}],6,{s:0,col:()=>C('#7a5a48')});bx(0,1.05,1.0,.5,.16,.4,'#ffb03a',0);});
 B.part('aileron',()=>{const f=(y0,z,k)=>B.loft([[0,.82],[.4,.70],[.85,.50],[1.3,.27],[1.62,.09],[1.70,.01]].map(([y,r])=>({c:[0,y0+y*k,z-.34*y*y*k],rx:(.03+.10*r)*k,rf:r*k,rb:r*.82*k})),12,{s:1,col:()=>C('#5c7092')});f(.05,.1,1);f(0,-2.3,.55);B.ball([0,-.22,-.3],.42,.46,1.9,14,8,1,z0,{U:[1,0,0],W:[0,0,1],col:(i,j)=>i>3?C('#5c7092'):C('#dfe6f0')});});
 for(const[n,c,d]of[['cont0','#ff4f6a','#d83450'],['cont1','#2fb4c8','#1f8ea4'],['cont2','#ffb03a','#e08a1c']])B.part(n,()=>{bx(0,.75,0,1.32,1.32,3.3,c,0,c);for(let i=0;i<11;i++){const z=-3+i*.6;for(const q of[-1,1])bx(q*1.35,.75,z,.05,1.18,.16,d,0);bx(0,2.09,z,1.2,.04,.16,d,0);}for(const z of[-3.32,3.32]){bx(0,.75,z,1.24,1.22,.04,d,0);for(const x of[-.5,.5])bx(x,.75,z*1.012,.05,1.1,.04,'#f4ecff',0);}for(const a of[-1,1])for(const y of[-.55,2.05])bx(a*1.33,y,0,.09,.09,3.38,d,0);});
 B.part('jet',()=>{B.loft([[-1.5,.46,.42,.3],[-.9,.58,.5,.42],[.1,.56,.52,.45],[.9,.40,.60,.40],[1.5,.16,.72,.25],[1.66,.02,.78,.1]].map(([z,w,y,d])=>({c:[0,y,z],rx:w,rf:.20,rb:d})),14,{U:[1,0,0],W:[0,1,0],s:1,e:2.4,col:(i,j,t)=>Math.sin(t)>.2?C('#ffe14a'):C('#ff3f97')});B.ball([0,.92,-.45],.24,.20,.62,10,6,4,z0,{U:[1,0,0],W:[0,0,1]});B.loft([{c:[0,.95,.55],rx:.10,rf:.10},{c:[0,1.28,.34],rx:.07,rf:.07}],8,{s:4});bx(0,1.30,.33,.44,.035,.035,'#2a2050',0);
  /* pilote */B.loft([[1.05,.17,.14,-.42],[1.25,.20,.15,-.36],[1.55,.25,.16,-.22],[1.72,.19,.13,-.16],[1.78,.07,.07,-.14]].map(([y,a,b,z])=>({c:[0,y,z],rx:a,rf:b})),12,{s:0,col:()=>C('#2fd0c0')});B.ball([0,1.97,-.10],.145,.18,.165,12,8,0,z0,{col:(i)=>i>4?C('#ffe14a'):C('#d98a5b')});for(const q of[-1,1]){B.loft([{c:[q*.23,1.62,-.20],rx:.065,rf:.065},{c:[q*.30,1.40,.06],rx:.055,rf:.055},{c:[q*.34,1.33,.32],rx:.045,rf:.045}],7,{s:0,col:()=>C('#d98a5b')});B.loft([{c:[q*.14,1.06,-.42],rx:.10,rf:.10},{c:[q*.34,1.02,-.02],rx:.085,rf:.085},{c:[q*.40,.66,-.12],rx:.065,rf:.065}],7,{s:0,col:()=>C('#d98a5b')});}});
 const ice=(seed,h,w)=>{const r=rng(seed),N=8,R=[[-1.4,w*.92],[.1,w],[h*.38,w*.80],[h*.72,w*.50],[h,w*.16]].map(([y,q],i)=>Array.from({length:N},(_,j)=>{const a=j/N*6.2832,k=q*(.74+r()*.5);return[Math.cos(a)*k+(i>2?w*.16:0),y+(i?(r()-.5)*h*.14:0),Math.sin(a)*k];})),c=['#3f9cc4','#8fdcf0','#c8f4ff','#f0feff'];for(let i=0;i<4;i++)for(let j=0;j<N;j++){const k=(j+1)%N,m=C(c[i]);B.tri(R[i][j],R[i][k],R[i+1][k],1,z0,V.mul(m,.9+r()*.22),[Math.cos(j/N*6.28),.2,Math.sin(j/N*6.28)]);B.tri(R[i][j],R[i+1][k],R[i+1][j],1,z0,V.mul(m,.9+r()*.22),[Math.cos(j/N*6.28),.2,Math.sin(j/N*6.28)]);}const t=[w*.16,h*1.12,0];for(let j=0;j<N;j++)B.tri(R[4][j],R[4][(j+1)%N],t,1,z0,C('#ffffff'),[0,1,0]);};
 B.part('glace0',()=>ice(5,5.4,3.9));B.part('glace1',()=>{ice(9,3.6,3.5);});
 B.part('meduse',()=>{B.loft([[1.42,.03],[1.40,.35],[1.26,.85],[.98,1.28],[.62,1.55],[.30,1.66],[.12,1.58],[.22,1.30]].map(([y,r])=>({c:[0,y,0],rx:r,rf:r})),20,{s:3,col:(i,j)=>i>4?[1.5,1.1,1.7]:V.lerp([1.05,.45,1.0],[.55,.55,1.5],(j%5)/5)});B.ball([0,.62,0],.62,.42,.62,12,7,0,z0,{col:()=>[1.9,1.3,1.5]});for(let k=0;k<9;k++){const a=k/9*6.2832,r=k%2?1.25:.7;B.loft([0,1,2,3,4,5].map(i=>({c:[Math.cos(a)*(r+.14*Math.sin(i*1.5+k)),.3-i*.46,Math.sin(a)*(r+.14*Math.cos(i*1.3+k))],rx:.085*(1-i*.15),rf:.085*(1-i*.15)})),6,{s:0,col:()=>[1.5,.8,1.5]});}});
 B.part('tent',()=>{const P=[];for(let i=0;i<=13;i++){const t=i/13;P.push({c:[Math.sin(t*3.6)*1.5*t+t*t*1.3,-1.4+t*10.2-t*t*2.0,Math.cos(t*2.7)*.9*t],rx:1.15*Math.pow(1-t*.93,.85),rf:1.15*Math.pow(1-t*.93,.85)});}B.loft(P,14,{s:1,col:(i,j,t)=>Math.cos(t)>.45?C('#ff8ab0'):V.mul(C('#8a1f5c'),.85+.3*((i+j)%2))});for(let i=1;i<12;i++){const p=P[i];for(const q of[-.42,.42])B.ball([p.c[0]+p.rx*.92,p.c[1]+.3,p.c[2]+q*p.rx],p.rx*.17,p.rx*.20,p.rx*.20,8,4,0,z0,{col:()=>C('#ffd0dc')});}});
 B.part('epave',()=>{B.loft([[-4.2,.95,.9,1.5],[-3,1.5,.55,2.1],[-.5,1.8,.3,2.4],[2,1.62,.55,2.2],[3.9,.86,1.2,1.7],[4.9,.08,1.8,.7]].map(([z,w,u,d])=>({c:[0,1.1+u,z],rx:w,rf:.12,rb:d})),16,{U:[1,0,0],W:[0,1,0],s:0,e:2.5,col:(i,j,t,m)=>Math.sin(t)>.1?C('#9a7452'):(i+j)%5===0?C('#3a2a34'):Math.sin(t)>-.4?C('#7a5646'):C('#4f6a56')});for(let i=0;i<5;i++)for(const q of[-1,1])bx(q*(1.62-.06*i*i*.5),2.0+i*.04,-2.6+i*1.25,.07,.6+.12*(i%2),.07,'#6a4a3c',0);B.loft([{c:[.1,1.4,.6],rx:.20,rf:.20},{c:[1.3,6.0,.2],rx:.14,rf:.14},{c:[1.5,6.6,.1],rx:.03,rf:.03}],8,{s:0,col:()=>C('#6a4a3c')});for(const q of[1,-1])B.quad([.55,3.0,.55],[2.9,3.3,1.3],[2.2,5.1,.9],[1.2,5.6,.25],2,z0,C('#e8d8b0'),[0,0,q]);B.ball([0,1.9,3.1],.5,.34,.9,10,5,0,z0,{U:[1,0,0],W:[0,0,1],col:()=>C('#5f8a5c')});});
 const star=(n,R,r,d,c)=>{const P=i=>{const a=i/n*3.14159,q=i%2?r:R;return[Math.sin(a)*q,Math.cos(a)*q,0];};for(let i=0;i<n*2;i++)for(const s of[1,-1])B.tri(P(i),P(i+1),[0,0,d*s],1,z0,c,[0,0,s]);};
 B.part('etoile',()=>star(5,1.25,.56,.42,[1.6,1.25,.35]));
 B.part('coeur',()=>{const N=26,P=i=>{const t=i/N*6.2832;return[16*Math.pow(Math.sin(t),3)*.066,(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))*.066,0];};for(let i=0;i<N;i++)for(const s of[1,-1])B.tri(P(i),P(i+1),[0,.1,.46*s],1,z0,[1.6,.30,.55],[0,0,s]);});
 B.part('piece',()=>{const N=18;for(const s of[1,-1])for(let i=0;i<N;i++){const a=i/N*6.2832,b=(i+1)/N*6.2832,p=(t,r,z)=>[Math.cos(t)*r,Math.sin(t)*r,z*s];B.quad(p(a,.60,.10),p(b,.60,.10),p(b,.76,.13),p(a,.76,.13),1,z0,[1.7,1.15,.28],[0,0,s]);B.tri([0,0,.07*s],p(a,.60,.08),p(b,.60,.08),1,z0,[1.35,.85,.18],[0,0,s]);B.quad(p(a,.76,.13),p(b,.76,.13),p(b,.76,0),p(a,.76,0),1,z0,[1.2,.7,.15],[Math.cos(a),Math.sin(a),0]);}for(const s of[1,-1])for(let i=0;i<8;i++){const P=i=>{const a=i/4*3.14159,q=i%2?.17:.44;return[Math.sin(a)*q,Math.cos(a)*q,.085*s];};B.tri(P(i),P(i+1),[0,0,.15*s],1,z0,[2,1.6,.7],[0,0,s]);}});
 B.part('anneau',()=>{const N=30;B.loft(Array.from({length:N+1},(_,i)=>{const a=i/N*6.2832;return{c:[Math.cos(a)*3.3,Math.sin(a)*3.3,0],U:[Math.cos(a),Math.sin(a),0],W:[0,0,1],rx:.24,rf:.24};}),8,{s:0,col:i=>i%4<2?[1.9,1.3,.25]:[1.8,.55,.25]});});
 return TSM=B.build();}
/* ---------- rendu ---------- */
function tsuN(x,z,T){const e=.9,a=(waveH(x+e,z,T)-waveH(x-e,z,T))/(2*e),b=(waveH(x,z+e,T)-waveH(x,z-e,T))/(2*e);return V.norm([-a,1,-b]);}
const T_near=()=>TSU.q>-24&&!TSU.dead;
/* repère posé sur la face : X travers, n normale, Z cap */
function tsuMat(x,y,z,n,a,k){const c=Math.cos(a),s=Math.sin(a),X=V.norm(V.cross([s,0,c],n)),Z=V.cross(X,n);return litMat(basisM(V.mul(X,k),V.mul(n,k),V.mul(Z,-k),[x,y,z]));}
function tsuDraw(T){if(LVL.only!=='tsu'||!BIGW.on||S.mode==='menu'&&!CINE.on)return;const B=BIGW,A=B.a,P=S.pos,U=TSU,L=look(),m=tsuMesh(),ss=L.sss||[.6,1,.95],lt=Math.max(...ss);
 const tn=V.mul(V.lerp([1,1,1],V.mul(ss,1/lt),.55),Math.min(1.05,(L.lum||1)*.98));draw(U.lip,basisM([1+.03*Math.sin(T*2.3),0,0],[0,A*(1+.012*Math.sin(T*3.1)),0],[0,0,1],[B.x,0,B.z]),tn,T_near()?.4:1,.34);
 for(const o of U.it){if(o.done===1||o.z>P[2]+3.2&&!U.dead)continue;const ah=P[2]-o.z;if(ah>205)continue;const y=waveH(o.x,o.z,T),k=o.k,n=tsuN(o.x,o.z,T),fa=clamp((205-ah)/26,0,1);
  if(k==='piece'){const a=T*2.6+o.id*.5;litDraw(m,litMat(basisM([Math.cos(a),0,-Math.sin(a)],[0,1,0],[Math.sin(a),0,Math.cos(a)],[o.x,y+o.y,o.z])),WHT,1,.45,['piece']);continue;}
  if(k==='coeur'||k==='etoile'){const a=Math.sin(T*1.6+o.id)*.7+S.cam.yw0||0,q=1+.10*Math.sin(T*5),d=V.norm([S.cam.eye[0]-o.x,0,S.cam.eye[2]-o.z]),R=[d[2],0,-d[0]],c=Math.cos(a),s=Math.sin(a),X=V.add(V.mul(R,c),V.mul(d,s)),Z=V.add(V.mul(d,c),V.mul(R,-s));litDraw(m,litMat(basisM(V.mul(X,q),[0,q,0],V.mul(Z,q),[o.x,y+o.y+.25*Math.sin(T*2.4),o.z])),WHT,1,.55,[k]);glowDot([o.x,y+o.y,o.z],2.6,k==='coeur'?[1,.25,.45]:[1,.8,.25],.42);window.glowBeam&&glowBeam(o.x,o.z,.7,k==='coeur'?[1,.3,.5]:[1,.8,.3],.55);continue;}
  if(k==='ring'){const d=V.norm([U.c,0,-U.vp]),R=[-d[2],0,d[0]],N=V.norm(V.madd(n,d,-V.dot(n,d)));litDraw(m,litMat(basisM(V.mul(R,1+.03*Math.sin(T*6)),N,d,[o.x,y+2.5,o.z])),WHT,1,.95,['anneau']);glowDot([o.x,y+2.5,o.z],4.6,[1,.62,.2],.24);continue;}
  if(k==='ramp'){const d=V.norm([U.c,0,-U.vp]),Z=V.norm(V.madd(d,n,-V.dot(d,n))),X=V.norm(V.cross(Z,n));draw(RAMP,basisM(X,n,Z,[o.x,y+.1,o.z]),[1,1,1],1,.1);continue;}
  const bob=.12*Math.sin(T*1.9+o.id),al=fa;let parts=[k],sc=1,a=o.a,em=.06,nn=V.norm(V.lerp(n,[0,1,0],.35)),yy=y+bob;
  if(k==='conteneur'){parts=['cont'+o.id%3];yy=y-.25+bob;}else if(k==='glace'){parts=['glace'+o.id%2];em=.20;nn=[0,1,0];yy=y-.5;}else if(k==='meduse'){em=.42+.16*Math.sin(T*2.2+o.id);nn=[0,1,0];yy=y+.15+.38*Math.sin(T*1.7+o.id);sc=1+.07*Math.sin(T*3.4+o.id);a=T*.2;}
  else if(k==='tent'){nn=V.norm([.20*Math.sin(T*1.3+o.id),1,.20*Math.cos(T*1.1+o.id)]);a=o.a+.5*Math.sin(T*.8+o.id);sc=Math.min(1,clamp((150-ah)/40,.02,1));yy=y-1+ (sc-1)*2;em=.14;}else if(k==='epave'){nn=V.norm(V.add(nn,[.16,0,.1]));yy=y-.9;}
  else if(k==='aileron'){a=Math.atan2(Math.cos(U.t*1.15+o.a)*4.4,-.6);yy=y-.05;}else if(k==='jet'){a=Math.atan2(-o.dir,-.35)+3.14159;yy=y+.1+.10*Math.abs(Math.sin(T*9+o.id));if(ah>0&&ah<90&&Math.random()<.7)ebAdd([o.x+o.dir*1.3,y+.2,o.z],[o.dir*2,1.6+Math.random()*1.6,-1],.45,.13+Math.random()*.16,Math.random()<.4?1:0);}else if(k==='bateau')a=Math.atan2(-o.dir,-.5)+3.14159;else if(k==='bouee'||k==='poteau'){a=0;nn=V.norm(V.lerp(n,[0,1,0],.7));}
  if(k==='eclair'){const on=o.st,t=on?U.t-o.st:0;if(!on&&ah<68){const p=(T*3)%1;ring3(o.x,o.z,o.r*(1.35-.35*p),.22,[1,.9,.35],.9*p);ring3(o.x,o.z,o.r,.14,[1,.35,.35],.9);window.glowBeam&&glowBeam(o.x,o.z,1.2,[.7,.85,1],.35+.35*p);}
   if(on&&t<.34){let q=[o.x+6,y+52,o.z-4];const fl=Math.random()<.8?1:.3;for(let i=1;i<=9;i++){const w=i/9,p=i===9?[o.x,y,o.z]:[o.x+(1-w)*6+(Math.random()-.5)*4.4,y+52*(1-w),o.z-(1-w)*4+(Math.random()-.5)*4.4];seg(q,p,.50*fl,.50*fl,[1,1,1],1,1);q=p;}glowDot([o.x,y+1,o.z],9,[.7,.85,1],.8*fl);}
   if(on&&t<1.5){ring3(o.x,o.z,o.r*(.9+.2*Math.random()),.3,[.6,.85,1],(1-t/1.5));if(Math.random()<.5)ebAdd([o.x+(Math.random()-.5)*o.r*1.6,y+.2,o.z+(Math.random()-.5)*o.r*1.6],[0,2.5,0],.5,.10,.6,[.7,.9,1],0);}continue;}
  if(al<.03)continue;litDraw(m,tsuMat(o.x,yy,o.z,nn,a,sc),WHT,k==='meduse'?.86*al:al,em,parts);
  if(k==='bouee'||k==='poteau'){const on=Math.sin(T*7+o.z)>0||k==='poteau';if(k==='bouee'){litDraw(m,tsuMat(o.x,yy,o.z,nn,a,sc),WHT,al,1,['lampe']);if(on)glowDot([o.x,yy+2.4,o.z],1.1,[1,.85,.35],.6*al);if(o.pv&&o.pv.done!==1)seg([o.pv.x,waveH(o.pv.x,o.pv.z,T)+.55,o.pv.z],[o.x,y+.55,o.z],.13,.13,[1,.92,.7],al,.35);}else{litDraw(m,tsuMat(o.x,yy,o.z,nn,a+.25*Math.sin(T*3+o.id),1),WHT,al,.9,['fanion']);glowDot([o.x,yy+4.6,o.z],2.0,[.3,1,.7],.5*al);window.glowBeam&&glowBeam(o.x,o.z,.5,[.3,1,.7],.5*al);}}
  if(k==='meduse')glowDot([o.x,yy+.6,o.z],3.2,[1,.35,.9],.26*al);
  /* anneau de danger, seulement quand ça approche */const wa=clamp((72-ah)/26,0,1)*clamp((ah+2)/6,0,1)*(o.wall?.35:.8);if(wa>.04&&k!=='poteau')ring3(o.x,o.z,o.r+.55,.13,U.star>0?[1,.8,.3]:[1,.22,.36],wa);}
 /* frontières lumineuses : prochaine région, ton record, l'objectif */
 const line=(mt,col,k)=>{const z=U.z0-mt,ah=P[2]-z;if(ah>210||ah<-20)return;const f=clamp((210-ah)/50,0,1)*k;for(let i=0;i<7;i++){const x=B.x+U.c*Math.max(0,ah)/(U.vz||U.vp)-3+i*6.6;window.glowBeam&&glowBeam(x,z,.9,col,f);}};
 if(!U.dead){const nx=tzAt(U.zi+1),pc=tzPal(U.zi+1).skyC[2];line(nx,V.mul(pc,1.15/Math.max(.3,...pc)),.8);if(U.best>60&&!U.rec)line(U.best,[1,.82,.3],.6);const g=tsuGoal();if(g&&!U.goalOk&&g!==nx)line(g,[.45,1,.65],.7);}
 if(U.star>0){const q=.6+.4*Math.sin(T*14);glowDot([P[0],P[1]+1.1,P[2]],2.8,[1,.8,.3],.34*q);ring3(P[0],P[2],1.9+.3*q,.25,[1,.85,.35],.9,P[1]-.05);}
 else if(U.inv>0&&U.t>3&&Math.floor(T*12)%2)ring3(P[0],P[2],1.7,.18,[1,.85,.35],.9,P[1]-.05);}
{const _d=skyDraw;skyDraw=function(T){_d(T);tsuDraw(T);};}
/* l'écume qui explose derrière la lèvre : de vraies particules */
{const _u=updateFX;updateFX=function(dt){_u(dt);if(!BIGW.on||!window.sprayDraw||LVL.only!=='tsu'||!(dt>0))return;const B=BIGW,A=B.a,T=S.time,n=(QP>.6?62:34)*dt;TSU.fa=(TSU.fa||0)+n;while(TSU.fa>=1){TSU.fa--;const q=-4+Math.pow(Math.random(),1.5)*40,h=A*lerp(1,.45,sm01(2,46,q)),s=3+Math.random()*20,y=waveH(B.x+s,B.z+q,T),k=Math.random();
  if(k<.62)ebAdd([B.x+s,y+Math.random()*h*.32,B.z+q],[B.c+1+Math.random()*3,2+Math.random()*4,-B.vp*(.75+Math.random()*.3)],.7+Math.random()*.6,1.5+Math.random()*1.9*(A/14),1,null,.35);
  else ebAdd([B.x+2+Math.random()*7,A*(.92+Math.random()*.1),B.z-22+Math.random()*30],[B.c+4+Math.random()*6,1+Math.random()*4,-B.vp*.8],.8+Math.random()*.6,.10+Math.random()*.16,0,null,.8);}};}
/* ---------- caméra : derrière le rider, décalée côté plage pour voir le mur d'eau ---------- */
{const _c=updateCam;updateCam=function(dt){_c(dt);if(LVL.only!=='tsu'||S.mode!=='play'||PH.on||!BIGW.on)return;const P=S.pos,T=TSU,B=BIGW,path=TSUH(),F=[Math.sin(path),0,Math.cos(path)],R=[-F[2],0,F[0]],sp=clamp((T.vp-5.6)/8,0,1);let eye,tgt,k=1-Math.exp(-(6+sp*3)*dt);
 if(T.dead>0){if(!T.dc){T.dc=1;S.cam.eye=V.add(P,[38,9,-30]);}eye=V.add(P,[46,11,-36]);tgt=[P[0]-2,B.a*.5,P[2]+2];k*=.5;}
 else if(T.intro>1.4){eye=V.add(P,[26,5.5,-24]);tgt=[P[0]-6,B.a*.5,P[2]+4];k=1;T.cut=1;}
 else{const q=clamp(T.s/34,0,1);eye=V.add(P,V.add(V.mul(F,-8.6-sp*1.2),V.add(V.mul(R,3.6),[0,2.2+sp*.5,0])));tgt=V.add(P,V.add(V.mul(F,10+sp*5),[-3.4*(1-q*.5),2.2+q*1.6,0]));if(T.cut){T.cut=0;k=1;}}
 eye[1]=Math.max(eye[1],waveH(eye[0],eye[2],S.time)+1.5);S.cam.eye=V.lerp(S.cam.eye,eye,k);S.cam.eye[0]+=S.vel[0]*dt*(1-k);S.cam.eye[2]+=S.vel[2]*dt*(1-k);S.cam.eye[1]=Math.max(S.cam.eye[1],waveH(S.cam.eye[0],S.cam.eye[2],S.time)+1.2);S.cam.tgt=tgt;S.cam.roll=damp(S.cam.roll,-(T.st||0)*.1,4,dt);S.cam.fov=damp(S.cam.fov,8+sp*9+(T.boost>0?8:0)+(T.star>0?6:0)+(T.tube>.3?6:0),3,dt);};}
/* ---------- affichage ---------- */
function tsuHUD(c,w,h,OR){const T=TSU;c.save();c.textAlign='center';c.textBaseline='middle';const tx=(t,x,y,s,col)=>{c.font='900 '+s+'px '+OR;c.lineWidth=s*.24;c.strokeStyle='rgba(18,4,31,.80)';c.strokeText(t,x,y);c.fillStyle=col;c.fillText(t,x,y);};
 if(T.intro>1.4){tx('ELLE SE LÈVE…',w/2,h*.8,26,'#fff');c.restore();return;}
 if(T.dead>0&&T.dead<9){const a=clamp((T.dead-1)/1,0,1);tx(T.why,w/2,h*.28,22,'#fff');tx(Math.floor(T.m)+' M',w/2,h*.28+34,34,HCOL.go);c.fillStyle='rgba(235,248,255,'+a+')';c.fillRect(0,0,w,h);c.restore();return;}
 const g=tsuGoal(),a0=tzAt(T.zi),a1=tzAt(T.zi+1),m=Math.floor(T.m);if(T.bump>0)T.bump-=.06;
 huCard(c,OR,{big:String(m),exp:'M',sub:g?(T.goalOk?'OBJECTIF ATTEINT':'OBJECTIF '+g+' M'):T.best>60?(T.rec?'NOUVEAU RECORD':'RECORD '+T.best+' M'):tzN(T.zi),subc:T.goalOk||T.rec?HCOL.gr:null,hearts:T.hp,hmax:3,col:T.rec||T.goalOk?HCOL.gr:'#fff',bar:g&&!T.goalOk?{v:m/g,c:HCOL.gr}:{v:(m-a0)/(a1-a0),c:HCOL.cy},acc:HCOL.cy});
 if(T.star>0){const k=clamp(T.star/6.5,0,1);rr(c,w/2-70,h-30,140,7,3.5);c.fillStyle='rgba(13,7,34,.55)';c.fill();rr(c,w/2-70,h-30,Math.max(7,140*k),7,3.5);c.fillStyle=HCOL.go;c.fill();}
 /* nouvelle région : son nom, en grand, une fois */
 if(T.card>0){const u=3-T.card,i=clamp(u/.25,0,1),o=clamp(T.card/.5,0,1),e=1-Math.pow(1-i,3);c.globalAlpha=Math.min(e,o);const n=tzN(T.zi);let s=Math.min(38,w*.6/Math.max(8,n.length)*1.35);tx(n,w/2,h*.33,s*(1.25-.25*e),'#fff');c.font='900 12px '+OR;c.lineWidth=4;const t=a0+' MÈTRES';c.strokeText(t,w/2,h*.33-s*.5-14);c.fillStyle=HCOL.cy;c.fillText(t,w/2,h*.33-s*.5-14);c.globalAlpha=1;}
 /* petite coupe de la vague : le point doit rester dans le vert */
 {const X=20,Y=h-26,sx=104/57,px=s=>X+(s+14)*sx,py=s=>Y-(s>0?Math.exp(-s*s/430):Math.exp(-s*s/2600))*26;rr(c,X-8,Y-40,122,56,10);c.fillStyle=HCOL.bg;c.fill();c.lineWidth=3.4;c.lineCap='round';for(const[a,b,col]of[[-14,-3,HCOL.rd],[-3,3,HCOL.go],[3,31,HCOL.gr],[31,43,HCOL.go]]){c.strokeStyle=col;c.beginPath();for(let s=a;s<=b;s++)s===a?c.moveTo(px(s),py(s)):c.lineTo(px(s),py(s));c.stroke();}const ps=clamp(T.s,-14,43);c.fillStyle='#fff';c.beginPath();c.arc(px(ps),py(ps)-6,5.2,0,7);c.fill();c.strokeStyle=HCOL.pk;c.lineWidth=2.4;c.stroke();
  const qd=Math.max(0,-T.q-1.5),k=clamp(1-qd/40,0,1),col=qd<6?HCOL.rd:qd<14?HCOL.go:HCOL.cy;rr(c,X,Y+6,104,4,2);c.fillStyle='rgba(255,255,255,.15)';c.fill();rr(c,X,Y+6,Math.max(4,104*k),4,2);c.fillStyle=col;c.fill();
  /* flèches : par où aller quand ça chauffe */const ch=(d,col)=>{const p=(S.time*2.4)%1;for(let i=0;i<3;i++){const x=w/2+d*(70+i*22+p*10);c.globalAlpha=clamp(1-Math.abs(i-p*3)*.35,.2,1);c.strokeStyle='rgba(18,4,31,.6)';c.lineWidth=9;for(let z=0;z<2;z++){c.beginPath();c.moveTo(x-d*6,h*.60-13);c.lineTo(x+d*6,h*.60);c.lineTo(x-d*6,h*.60+13);c.stroke();c.strokeStyle=col;c.lineWidth=5;}}c.globalAlpha=1;};
  if(!S.air&&T.intro<=0){if(T.s<2)ch(1,T.s<-2?HCOL.rd:HCOL.go);else if(T.s>33)ch(-1,HCOL.go);}
  const tip=!S.air&&qd<5?['ÇA CHAUFFE : FILE !',HCOL.rd]:T.m<70&&SAVE.tsu.runs<4?[SENS.ok?'PENCHE LE TÉLÉPHONE : MONTE, DESCENDS':'POUCE BLEU À GAUCHE, À DROITE : MONTE, DESCENDS','#fff']:T.m<150&&SAVE.tsu.runs<4?['CE VA-ET-VIENT DONNE DE LA VITESSE',HCOL.cy]:null;if(tip)tx(tip[0],w/2,h*.90,12,tip[1]);}
 c.restore();}
{const _h=skyHUD;skyHUD=function(c,w,h,OR){_h(c,w,h,OR);if(S.game==='tsu'&&(S.mode==='play'||S.mode==='pause'))tsuHUD(c,w,h,OR);};}
{const _f=freeUI;freeUI=function(){if(S.game==='tsu')S.game='free';return _f.apply(this,arguments);};}
{const _g=gameUI;gameUI=function(){const r=_g.apply(this,arguments);if(S.game==='tsu'&&S.mode==='play')$('#flipBtn').style.display='none';const b=$('#flowBtn');if(b&&S.mode!=='play')b.style.display='none';return r;};}
{const J=MTREE.items.find(x=>x.t==='JOUER');J.sub.items.splice(2,0,{t:'LA VAGUE DU SIÈCLE',ic:'🌊',get d(){return'Une vague sans fin. '+(SAVE.tsu.dist?'Ton record : '+SAVE.tsu.dist+' m':'Jusqu\'où iras-tu ?');},img:'sky',go:tsuStart});J.d='Carrière, mode libre, la Vague du Siècle, Sky Race, école, multijoueur';}
/* ---------- dans la campagne ---------- */
CAREER[12]=Object.assign({},CAREER[12],{n:'LA VAGUE DU SIÈCLE',g:'tsu',lv:TSU_LV,wl:1,goal:0,goalD:350,d:'Surfe la vague géante jusqu\'à la nuit : 350 mètres'});
CAREER[20]=Object.assign({},CAREER[20],{n:'SAISON 2 · LA VAGUE, LE RETOUR',g:'tsu',lv:TSU_LV,wl:1,goal:0,goalD:800,pts:0,d:'Surfe la vague géante jusqu\'à l\'orage : 800 mètres'});
delete AMB_CAR[12];delete AMB_CAR[20];
/* ---------- l'explication de Roxy ---------- */
function brWaveSide(c,W,t,A,dot){brSky(c,W);const X=s=>W*.36+s*10.5,Yy=s=>268-A*(s>0?Math.exp(-s*s/190):Math.exp(-s*s/1500));c.fillStyle='#1f4fae';c.beginPath();c.moveTo(0,390);for(let s=-44;s<70;s++)c.lineTo(X(s),Yy(s)+Math.sin(s*.6-t*3)*2);c.lineTo(W,390);c.fill();c.lineWidth=5;for(let s=-40;s<66;s++){c.strokeStyle=s<-3?'rgba(255,59,74,.9)':s>=1&&s<16?'#8fffb0':'#18e0ff';c.beginPath();c.moveTo(X(s),Yy(s)+Math.sin(s*.6-t*3)*2);c.lineTo(X(s+1),Yy(s+1)+Math.sin((s+1)*.6-t*3)*2);c.stroke();}
 if(dot!=null){const sl=(Yy(dot+1)-Yy(dot-1))/21;brRider(c,X(dot),Yy(dot)-20,Math.atan(sl)*.9,1.05);}return[X,Yy];}
BRIEFS.tsu={t:'LA VAGUE DU SIÈCLE',ic:'🌊',sc:[
 {d:5,say:'Celle-là, on ne la fuit pas : on la SURFE. Elle ne s\'arrête jamais. Le but : aller le plus LOIN possible.',draw(c,u,t,W){brWaveSide(c,W,t,lerp(60,185,brE(u*1.6)),7+Math.sin(t*1.5)*2);brTxt(c,Math.round(t*42)+' M',W*.8,90,28,BRC.gd);}},
 {d:6.6,say:'Reste sur la pente verte. Trop haut, tu passes derrière et c\'est fini. Trop bas, elle ne te pousse plus.',draw(c,u,t,W){const s=u<.35?lerp(8,-7,brE(u/.35)):u<.5?lerp(-7,8,brE((u-.35)/.15)):u<.8?lerp(8,26,brE((u-.5)/.3)):lerp(26,8,brE((u-.8)/.2));brWaveSide(c,W,t,180,s);brTxt(c,s<-2?'✕ TROP HAUT':s>17?'TROP BAS':'✓ PARFAIT',W*.78,90,24,s<-2?BRC.rd:s>17?BRC.gd:BRC.gr);}},
 {d:6,say:()=>(SENS.ok?'Penche le téléphone':'Glisse le pouce bleu')+' pour descendre, puis remonter. Ce va-et-vient te donne de la VITESSE : c\'est le secret !',draw(c,u,t,W){const k=Math.sin(t*1.6);brWaveSide(c,W,t,180,9+k*6);SENS.ok?brPhone(c,W*.78,100,{x:0,y:0},{x:0,y:0},{r:k*.35,cap:k>0?'JE DESCENDS':'JE REMONTE'}):brPhone(c,W*.78,100,{x:0,y:0},{x:k*.8,y:0},{cap:k>0?'JE DESCENDS':'JE REMONTE'});}},
 {d:6,say:'Derrière toi, la mousse te court après. File le long de la vague. Et si tu oses la frôler… tu rentres dans le TUBE !',draw(c,u,t,W){brSea(c,W,t,0);const g=c.createLinearGradient(0,90,0,230);g.addColorStop(0,'#18e0ff');g.addColorStop(.35,'#2f6fd0');g.addColorStop(1,'rgba(47,111,208,0)');c.fillStyle=g;c.fillRect(0,90,W,150);c.fillStyle='#fff';c.fillRect(0,86,W,5);const q=W*.24+Math.sin(t*1.3)*18;for(let i=0;i<34;i++){c.globalAlpha=.9;c.fillStyle=i%3?'#fff':'#bfe9ff';c.beginPath();c.arc(q-((i*47)%(W*.26)),96+((i*31)%110)+Math.sin(t*6+i)*4,10+(i%4)*4,0,7);c.fill();}c.globalAlpha=1;const x=W*.52-brE(brW(u,.45,.75))*W*.17;brBoard(c,x,160+Math.sin(t*2)*14,1.57+Math.cos(t*2)*.25,BRC.pk,1.25,'TOI');brTxt(c,'MOUSSE',W*.12,74,14,BRC.rd);if(u>.72)brTxt(c,'DANS LE TUBE !',W*.62,76,22,BRC.gr);}},
 {d:5.6,say:'Trois chocs, et ta planche casse. Mais si tu FRÔLES un obstacle sans le toucher, tu gagnes de la vitesse !',draw(c,u,t,W){brSea(c,W,t,0);const sc=x=>((x-t*120)%(W+120)+W+120)%(W+120)-60;c.fillStyle='#c94f3a';c.fillRect(sc(W*.5)-13,110,26,26);c.fillStyle='#e8e2f4';c.beginPath();c.ellipse(sc(W*.9),210,34,12,0,0,7);c.fill();c.fillStyle='#6a7a9a';const fx=sc(W*1.15);c.beginPath();c.moveTo(fx-14,140);c.lineTo(fx+4,108);c.lineTo(fx+12,140);c.fill();c.strokeStyle=BRC.gd;c.lineWidth=5;c.beginPath();c.ellipse(sc(W*.72),165,10,28,0,0,7);c.stroke();c.fillStyle=BRC.gd;const rx=sc(W*.28);c.beginPath();c.moveTo(rx-20,190);c.lineTo(rx+20,190);c.lineTo(rx+20,168);c.fill();brBoard(c,W*.3,165+Math.sin(t*2.2)*34,1.57+Math.cos(t*2.2)*.4,BRC.pk,1.3,'TOI');for(let i=0;i<3;i++)brTxt(c,'♥',W*.44+i*30,60,24,BRC.pk);}}],
 rec:()=>['Monte et descends sur la pente verte','Évite les objets, fuis la mousse',S.camp&&stage().goalD?'Objectif : '+stage().goalD+' mètres':'Frôle les obstacles : ça donne de la vitesse']};
mnRender();
/* ---------- carte « nouveautés » ---------- */
const NEWSV=113;
const NEWSL=[['note','Une vraie bande-son','Huit nouveaux thèmes, un par ambiance, qui se fondent les uns dans les autres.'],['big','Une vague sans fin','On compte les mètres. Plus tu vas loin, plus elle va vite, et le décor change : nuit néon, orage, aurore…'],['star','Le risque paie','Frôle un obstacle sans le toucher : tu prends de la vitesse.'],['flag','Des courses serrées','Tes adversaires restent au contact, et les rochers te font ricocher au lieu de t\'arrêter.']];
function newsShow(){const d=document.createElement('div');d.id='misCard';d.className='show';d.style.display='flex';d.style.zIndex=50;d.innerHTML='<div class="mc-in nw"><h2>NOUVEAU · V11.3</h2>'+NEWSL.map(([k,a,b])=>'<div class="nwl">'+IC4(k,26)+'<span><b>'+a+'</b>'+b+'</span></div>').join('')+'<button class="mbig" id="nwOk">ALLONS-Y</button></div>';
 if(!$('#nwSt')){const s=document.createElement('style');s.id='nwSt';s.textContent=`#misCard .nw{max-width:600px;text-align:left;padding:18px 24px 20px;background:rgba(22,9,50,.94);border:0;border-radius:18px;box-shadow:0 18px 60px rgba(0,0,0,.5)}#misCard .nw h2{margin:0 0 10px;font:900 20px Orbitron,sans-serif;color:#fff;text-align:left}.nwl{display:flex;gap:14px;align-items:center;padding:6px 0;color:#4fe3ff}.nwl svg{flex:none}.nwl span{color:#d9cff0;font:600 13px/1.35 'Trebuchet MS',sans-serif;letter-spacing:0}.nwl b{display:block;color:#fff;font:900 13.5px/1.25 Orbitron,sans-serif}#misCard #nwOk{display:block;margin:12px 0 0 auto;padding:12px 26px;font-size:16px;background:#ff3f97;border:0;border-radius:12px;box-shadow:none;clip-path:none;animation:none}`;document.head.appendChild(s);}
 document.body.appendChild(d);$('#nwOk').onclick=()=>{SAVE.news=NEWSV;saveGame();d.remove();try{sfxUI('ok');}catch(e){}};}
{const _g=go;go=function(t){const r=_g.apply(this,arguments);if(t==='#menu'&&SAVE.intro&&SAVE.news!==NEWSV&&(SAVE.career>0||Object.keys(SAVE.best||{}).length))setTimeout(()=>{if(getComputedStyle($('#menu')).display!=='none'&&!CINE.on&&!$('#nwOk'))newsShow();},500);else if(t==='#menu'&&!SAVE.news){SAVE.news=NEWSV;}return r;};}
mnRender();
