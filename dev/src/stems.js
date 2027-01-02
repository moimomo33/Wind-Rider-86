/* ================= CONTRE-TEMPS EN PISTES SÉPARÉES : la musique suit la glisse =================
   Trois pistes calées à l'échantillon près : le morceau entier, la mélodie (guzheng, erhu) et la basse.
   À l'arrêt on n'entend que la mélodie, la basse arrive avec la vitesse, la batterie au planing.
   En l'air tout se suspend ; quand la planche touche l'eau, le morceau retombe avec elle. */
TRK.su_contretemps='Contre-Temps';LG.su_contretemps=.86;
DJP.libre.unshift('su_contretemps');DJP.course.splice(1,0,'su_contretemps');DJP.style.splice(1,0,'su_contretemps');
const STM={id:'su_contretemps',t0:21.785,len:75.8105,cut:20,st:0,b:null,src:null,g:null,out:null,T0:0,off:0,at:0,hit:0,F:-1,M:-1,B:-1,E:-1,idle:0,cnt:0};
/* un tour de boucle de 56 mesures, avec une couture fondue sur 30 ms */
function stmCut(b,s){const r=b.sampleRate,n=Math.round(STM.len*r),a=Math.round(s*r),k=Math.round(.03*r),o=new AudioBuffer({length:n,numberOfChannels:b.numberOfChannels,sampleRate:r});for(let c=0;c<b.numberOfChannels;c++){const x=b.getChannelData(c),y=o.getChannelData(c);y.set(x.subarray(a,a+n));for(let i=0;i<k;i++){const w=i/k;y[n-k+i]=y[n-k+i]*(1-w)+x[a-k+i]*w;}}return o;}
/* les pistes se chargent en arrière-plan ; d'ici là le morceau est lu normalement */
async function stmLoad(){if(STM.st||!AU||(navigator.deviceMemory||8)<3||!window.OfflineAudioContext)return;STM.st=1;try{
  /* XMLHttpRequest : marche aussi dans l'application Android, où les fichiers sont embarqués */const G=u=>new Promise((ok,no)=>{const x=new XMLHttpRequest();x.open('GET',u);x.responseType='arraybuffer';x.onload=()=>x.response&&x.response.byteLength>1e4&&(x.status===200||x.status===0)?ok(x.response):no(new Error('absentes '+x.status));x.onerror=()=>no(new Error('absentes'));x.send();}),D=(a,c,r)=>new OfflineAudioContext(c,1,r).decodeAudioData(a);
  const m=await D(await G('music/ct_mel.mp3'),2,24000),b=await D(await G('music/ct_bas.mp3'),1,16000),f=await D(await G(trkURL(STM.id)),2,AU.ac.sampleRate);
  STM.b=[stmCut(f,STM.t0),stmCut(m,STM.t0-STM.cut),stmCut(b,STM.t0-STM.cut)];STM.st=2;STM.idle=0;stmJoin();}catch(e){STM.st=3;if(/^https?:/.test(location.protocol))console.warn('pistes',e.message);}}
function stmOut(){const ac=AU.ac;if(!STM.out){STM.out=ac.createGain();STM.out.gain.value=0;STM.g=[0,1,2].map(()=>{const g=ac.createGain();g.gain.value=0;g.connect(STM.out);return g;});
  /* en l'air, la mélodie s'étire en écho (croche pointée) */const d=ac.createDelay(1),fb=ac.createGain(),hp=ac.createBiquadFilter(),w=ac.createGain();d.delayTime.value=.2538;fb.gain.value=.46;hp.type='highpass';hp.frequency.value=420;w.gain.value=0;STM.g[1].connect(w);w.connect(hp);hp.connect(d);d.connect(fb);fb.connect(d);d.connect(STM.out);STM.ec=w;}
 try{STM.out.disconnect();}catch(e){}STM.out.connect(DJ.lp||ac.destination);return STM.out;}
function stmStart(off){if(!STM.b)return;stmStop();const ac=AU.ac,w=ac.currentTime+.03,o=((off%STM.len)+STM.len)%STM.len;STM.T0=w-o;STM.off=o;STM.F=STM.M=STM.B=STM.E=-1;STM.src=STM.b.map((b,i)=>{const s=ac.createBufferSource();s.buffer=b;s.loop=true;s.connect(STM.g[i]);s.start(w,o);return s;});stmMix(0,1);}
function stmStop(){if(!STM.src)return;STM.off=(AU.ac.currentTime-STM.T0)%STM.len;for(const s of STM.src){try{s.stop();s.disconnect();}catch(e){}}STM.src=null;}
/* se fait passer pour un lecteur audio : les platines n'y voient que du feu */
const STMEL={ended:false,error:null,readyState:4,t:0,get paused(){return!STM.src;},get currentTime(){return STM.src?this.t+Math.max(0,AU.ac.currentTime-STM.T1):this.t;},set currentTime(v){},get duration(){return 212;},
 set volume(v){if(STM.out&&!DJ.rt)STM.out.gain.setTargetAtTime(v,AU.ac.currentTime,.03);},get volume(){return 1;},set loop(v){},set src(v){this.t=0;STM.off=0;},get src(){return STM.id;},
 play(){if(!STM.b)return Promise.reject(new Error('pistes'));if(!STM.src){stmStart(STM.off);STM.T1=AU.ac.currentTime;}return Promise.resolve();},pause(){if(!STM.src)return;this.t=this.currentTime;stmStop();},load(){},addEventListener(){},removeEventListener(){},removeAttribute(){}};
/* les pistes arrivent pendant que le morceau joue déjà : on passe dessus au même endroit */
function stmJoin(){const A=DJ.d[DJ.a];if(STM.st!==2||!A||A.id!==STM.id||A.el===STMEL||A.el.paused||A.dir<0)return;const old=A.el,n=A.node;let t=old.currentTime-STM.t0;/* avant l'entrée de la batterie : même place dans la phrase, seize mesures plus loin */if(t<0)t+=21.66;
 const g=n?n.gain.value:old.volume;A.real={el:old,node:n};A.el=STMEL;A.node=stmOut();STM.out.gain.value=g;STMEL.t=0;STM.off=t+.05;STMEL.play();if(n)n.gain.setTargetAtTime(0,AU.ac.currentTime+.03,.02);else old.volume=0;setTimeout(()=>{old.pause();},180);}
const stmBack=k=>{if(k.real){k.el=k.real.el;k.node=k.real.node;k.real=null;}};
{const _p=djPlay;djPlay=function(id,f){const n=DJ.d[1-DJ.a];if(n&&n.lv<=.04){if(n.el===STMEL)STMEL.pause();stmBack(n);if(id===STM.id){if(STM.st===2){n.real={el:n.el,node:n.node};n.el=STMEL;n.node=stmOut();STM.out.gain.value=0;}else stmLoad();}}return _p.apply(this,arguments);};
 const _u=djUnwire;djUnwire=function(){stmStop();for(const k of DJ.d)stmBack(k);return _u.apply(this,arguments);};
 const _w=djWire;djWire=function(){const r=_w.apply(this,arguments);if(STM.src&&DJ.lp)stmOut();return r;};
 const _t=djTick;djTick=function(dt){_t(dt);if(!AU)return;if(STM.src){STM.idle=0;stmMix(dt);}else if(STM.b&&(STM.idle+=dt)>240){/* plus utilisé depuis un moment : on rend la mémoire */STM.b=null;STM.st=0;}};
 /* on prépare les pistes dès qu'une épreuve ou une balade se lance */const _s=start;start=function(){const r=_s.apply(this,arguments);if(CFG.mus===1&&CFG.mvol>0&&S.game!=='tuto'&&!['tsu','sky','parc','surv'].includes(S.game)&&!(S.camp&&CAREER[S.camp.i]&&CAREER[S.camp.i].boss))setTimeout(stmLoad,1500);return r;};}
/* le mélange : F morceau entier, M mélodie, B basse, E écho */
function stmMix(dt,now0){const ac=AU.ac,now=ac.currentTime,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);};let F=1,M=1,B=1,E=0,drop=0;const play=S.mode==='play'&&!CINE.on&&!SC.on;
 if(play){const sp=Math.hypot(S.vel[0],S.vel[2]),up=S.rig.st==='up';STM.sp=damp(STM.sp??sp,sp,sp>(STM.sp||0)?3:1.1,dt||.03);const v=STM.sp;
  if(S.count>0&&S.game!=='race'){F=0;B=.35;STM.cnt=1;}
  else{if(STM.cnt){STM.cnt=0;STM.hit=1;drop=1;}
   F=up?ss(3.4,6.6,v):0;B=up?.22+.78*ss(1.2,4,v):.30;
   if(S.air&&up)STM.at+=dt;else{if(STM.at>.42&&up){STM.hit=1;drop=1;}STM.at=0;}
   if(STM.at>.24){F=0;B=0;E=1;}else if(STM.hit>0){STM.hit-=dt*.22;if(up)F=1;}
   if(!up)STM.hit=0;}}
 else if(S.mode==='pause'||SC.on){F=0;B=.25;}
 STM.M=M;const q=(p,v,c)=>{if(now0)p.setValueAtTime(v,now);else p.setTargetAtTime(v,now,c);},set=(k,v,p,c)=>{if(!now0&&Math.abs(STM[k]-v)<.004)return;STM[k]=v;q(p,v,c);};
 const up=drop?.006:F<STM.F?(E?.045:.30):.22;if(drop){for(const g of STM.g)g.gain.cancelScheduledValues(now);}
 set('F',F,STM.g[0].gain,up);set('Mg',(1-F)*(E?1.15:1),STM.g[1].gain,drop?.02:E?.06:up);set('B',(1-F)*B,STM.g[2].gain,up);set('E',E*.55,STM.ec.gain,E?.05:.2);}
