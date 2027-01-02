/* ================= MUSIQUE : un morceau par niveau, et il va jusqu'au bout =================
   Ni les dialogues, ni la pause, ni les menus, ni une nouvelle tentative ne changent la musique.
   Premier menu et intro : Tag 33. Boss finaux : 26ème Expédition. Sinon les morceaux de Miao ;
   un thème écrit pour un lieu (la vague, le ciel, les fjords) passe de temps en temps, et seulement dans ce lieu. */
Object.assign(TRK,{su_vague:'La Vague du Siècle',su_ciel:'Au-dessus des nuages',su_fjords:'Nuit dans les fjords'});
Object.assign(LG,{su_vague:.84,su_ciel:.82,su_fjords:.74});
{const _t=trkURL;trkURL=function(e){return e.startsWith('su_')?'music/'+e+'.mp3':_t(e);};}
/* débuts et fins réels, en secondes : certains fichiers finissent par un long silence */
const TCUT={miao_wowwow:[8.6,129],miao_onion:[0,96.8],miao_jaimebien:[0,132.5],miao_getbetter:[1.6,218],miao_samewave:[0,113],miao_expedition:[0,133],miao_louche:[0,90],miao_trai:[0,136],miao_tatiana:[0,60]};
const DJP={libre:['miao_louche','miao_getbetter','miao_asia','miao_samewave','miao_trai','miao_wowwow','miao_onion','miao_epopee','miao_tatiana','miao_jaimebien'],course:['miao_icecream','miao_psytrance','miao_jaimebien','miao_oried','miao_disciple','miao_getbetter','miao_trai','miao_onion'],style:['miao_wowwow','miao_icecream','miao_jaimebien','miao_onion','miao_louche','miao_trai'],vague:['miao_disciple','miao_oried','miao_pretre'],ciel:['miao_psytrance','miao_samewave','miao_epopee','miao_icecream','miao_getbetter'],nuit:['miao_pretre','miao_disciple','miao_epopee','miao_louche'],boss:['miao_expedition'],intro:['miao_tag33']};
/* thème du lieu : une fois sur n */
const DJT={vague:['su_vague',2],ciel:['su_ciel',4],nuit:['su_fjords',3]};
const DJ={d:[],a:0,id:null,key:'',kind:'libre',since:99,n:{},last:SAVE.djl||[],pos:{},hold:0,duck:1,rt:false,lp:null,an:null,bt:0,nt:null,lock:0};
function djMk(){for(let i=0;i<2;i++){const el=new Audio();el.preload='auto';const k={el,id:null,lv:0,dir:0,dur:1,node:null,run:false};el.addEventListener('error',()=>{if(!k.id)return;MUS.bad=MUS.bad||{};MUS.bad[k.id]=1;k.id=null;k.run=false;k.dir=-1;if(DJ.d[DJ.a]===k)DJ.id=null;});DJ.d.push(k);}}
/* les nouvelles musiques arrivent : on remet une fois le réglage sur « musiques du jeu » */
if(!CFG.musV3){CFG.musV3=1;CFG.mus=1;if(!(CFG.mvol>=4))CFG.mvol=5;try{saveCfg();}catch(e){}}
/* « ma musique » sans aucun fichier choisi : la musique du jeu continue */
const djOn=()=>CFG.mus!==0&&!(CFG.mus===2&&MUS.list.length)&&CFG.mvol>0;
/* en ligne, tout passe par un filtre et un analyseur : musique étouffée sous l'eau, décor qui bat avec le rythme.
   Seulement si les fichiers viennent bien du même site : sinon le navigateur rendrait du silence. */
function djRoute(){if(DJ.rt||DJ.rq||!AU||location.protocol!=='https:'||self.origin==='null')return;DJ.rq=1;fetch(trkURL('miao_tag33'),{headers:{Range:'bytes=0-99'}}).then(r=>{if(r.ok&&r.type==='basic'&&!r.redirected)djWire();}).catch(()=>{});}
function djWire(){if(DJ.rt||!AU)return;DJ.rt=true;try{const ac=AU.ac,g=ac.createGain(),lp=ac.createBiquadFilter(),an=ac.createAnalyser();lp.type='lowpass';lp.frequency.value=20000;an.fftSize=256;an.smoothingTimeConstant=.72;g.connect(lp);lp.connect(an);an.connect(ac.destination);for(const k of DJ.d){const s=ac.createMediaElementSource(k.el),n=ac.createGain();n.gain.value=k.el.volume;s.connect(n);n.connect(g);k.node=n;k.el.volume=1;}DJ.lp=lp;DJ.an=an;JU.lp=lp;JU.an=an;JU.fd=new Uint8Array(an.frequencyBinCount);}catch(e){console.warn('musique',e.message);djUnwire();}}
/* un morceau « joue » mais rien ne sort : on repart sur un lecteur simple */
function djUnwire(){const id=DJ.id,t=DJ.d[DJ.a]?DJ.d[DJ.a].el.currentTime:0;for(const k of DJ.d){try{k.el.pause();k.node&&k.node.disconnect();}catch(e){}k.el.removeAttribute('src');}DJ.d=[];DJ.a=0;DJ.id=null;DJ.nt=null;DJ.rt=true;DJ.lp=DJ.an=null;JU.lp=0;JU.an=null;djMk();if(id){DJ.pos[id]=t;djPlay(id,.6);DJ.d[DJ.a].el.addEventListener('loadedmetadata',e=>{try{e.target.currentTime=t;}catch(x){}},{once:true});}}
/* chaque toucher réveille le son si le téléphone l'a bloqué */
for(const t of['pointerup','touchend','click','keydown'])addEventListener(t,()=>{try{if(AU&&AU.ac.state!=='running')AU.ac.resume().catch(()=>{});}catch(e){}const A=DJ.d[DJ.a];for(const k of DJ.d)if(!k.ok&&!k.id){k.ok=1;try{k.el.load();}catch(e){}}if(A&&A.id&&A.el.paused&&A.dir>=0&&!DJ.hold&&djOn()&&!A.el.ended)A.el.play().then(()=>{A.run=true;A.ok=1;}).catch(()=>{});},{capture:true,passive:true});
const djOk=id=>TRK[id]&&!(MUS.bad&&MUS.bad[id]);
/* le genre d'un niveau, d'après l'épreuve et le lieu */
function djKind(g,lv,boss){if(boss)return'boss';const id=(LEVELS[lv]||LVL||{}).id;return g==='tsu'?'vague':g==='sky'?'ciel':g==='parc'||g==='surv'||id==='storm'||id==='fjord'||id==='goulet'||id==='gauntlet'?'nuit':g==='style'?'style':g==='chrono'||g==='race'||g==='chasse'?'course':'libre';}
function djPick(k,launch){if(k==='boss')return'miao_expedition';if(k==='intro')return'miao_tag33';const all=Object.keys(TRK).filter(x=>x.startsWith('miao_')&&x!=='miao_huitre'&&x!=='miao_expedition');
 const T=DJT[k];if(T&&CFG.mus!==3&&djOk(T[0])&&(launch||k==='vague')){SAVE.djt=SAVE.djt||{};const n=SAVE.djt[k]=(SAVE.djt[k]??-1)+1;if(n%T[1]===0&&DJ.id!==T[0])return T[0];}
 let P=(CFG.mus===3?all:DJP[k]||DJP.libre).filter(djOk);if(!P.length)P=all.filter(djOk);if(!P.length)return null;/* pas deux fois le même de suite : on écarte les derniers entendus */const keep=Math.min(DJ.last.length,P.length-1,7),L=DJ.last.slice(-keep||99),F=P.filter(x=>!L.includes(x)&&x!==DJ.id),R=F.length?F:P.filter(x=>x!==DJ.id);return R.length?R[Math.floor(Math.random()*R.length)]:P[0];}
/* un niveau se lance : c'est le seul moment où l'on choisit une musique */
function djLevel(key,kind){if(key===DJ.key&&DJ.id)return;const first=!DJ.key;DJ.key=key;DJ.kind=kind;if(!DJ.id)return;if(kind==='boss'){if(DJ.id!=='miao_expedition')djPlay('miao_expedition',2.4);return;}
 /* deux niveaux lancés coup sur coup : la musique en cours continue (sauf pour la grande vague) */if(!first&&DJ.since<40&&kind!=='vague'&&DJ.id!=='miao_expedition')return;const id=djPick(kind,1);if(id&&id!==DJ.id)djPlay(id,2.4);}
/* lance un morceau sur la platine libre ; l'autre s'efface en même temps */
function djPlay(id,f){const o=DJ.d[DJ.a],n=DJ.d[1-DJ.a];if(!n)return;if(n.lv>.04){n.dir=-1;n.dur=Math.min(n.dur,.5);DJ.nt=[id,f];return;}DJ.nt=null;n.id=id;n.lv=0;n.run=false;n.dur=f;n.dir=1;n.el.loop=false;n.el.src=trkURL(id);const c=TCUT[id];if(c&&c[0])n.el.addEventListener('loadedmetadata',()=>{try{if(n.id===id&&n.el.currentTime<c[0])n.el.currentTime=c[0];}catch(e){}},{once:true});
 const q=n.el.play();if(q&&q.then)q.then(()=>{n.run=true;}).catch(()=>{n.run=false;});else n.run=true;o.dir=-1;o.dur=f;DJ.a=1-DJ.a;DJ.id=id;DJ.since=0;DJ.last=DJ.last.filter(x=>x!==id);DJ.last.push(id);if(DJ.last.length>9)DJ.last.shift();SAVE.djl=DJ.last;djNote(id);}
/* le titre du morceau, discret, quelques secondes */
function djNote(id){let e=$('#djN');if(!e){e=document.createElement('div');e.id='djN';document.body.appendChild(e);const s=document.createElement('style');s.textContent="#djN{position:fixed;left:max(16px,env(safe-area-inset-left));bottom:max(12px,env(safe-area-inset-bottom));z-index:8;display:flex;gap:9px;align-items:center;padding:7px 15px 7px 11px;border-radius:999px;background:rgba(13,7,34,.55);color:#fff;font:700 12.5px/1 'Trebuchet MS',sans-serif;letter-spacing:0;opacity:0;transform:translateX(-14px);transition:opacity .5s,transform .5s;pointer-events:none}#djN.on{opacity:.92;transform:none}#djN svg{color:#8fe6ff}";document.head.appendChild(s);}e.innerHTML=IC4('note',17);const t=document.createElement('span');t.textContent=TRK[id].replace(/ \(.*\)/,'');e.appendChild(t);clearTimeout(e.t);e.t=setTimeout(()=>{e.classList.add('on');e.t=setTimeout(()=>e.classList.remove('on'),3600);},700);}
function djTick(dt){if(!AU)return;if(!DJ.d.length)djMk();djRoute();const on=djOn()&&!document.hidden,hold=DJ.hold||!on,A=DJ.d[DJ.a];DJ.since+=dt;
 if(on&&!DJ.hold){
  if(DJ.nt){const[i,f]=DJ.nt;if(DJ.d[1-DJ.a].lv<=.04)djPlay(i,f);}
  else if(!DJ.id){/* tout premier son : Tag 33 */DJ.bt-=dt;if(DJ.bt<=0){DJ.bt=1.2;const id=DJ.key?djPick(DJ.kind,0):djOk('miao_tag33')?'miao_tag33':djPick('libre',0);if(id)djPlay(id,1.2);}}
  else{const e=A.el,end=TCUT[DJ.id]?Math.min(e.duration||1e9,TCUT[DJ.id][1]):e.duration,r=end-e.currentTime;/* fin du morceau : le suivant s'enchaîne en fondu */if(e.duration>20&&r<4.3&&A.dir>=0){const id=djPick(DJ.kind==='boss'&&S.mode==='menu'?'libre':DJ.kind,0);if(id===DJ.id){if(r<.25){try{e.currentTime=TCUT[id]?TCUT[id][0]:0;}catch(x){}}}else if(id)djPlay(id,4);}else if(e.ended)DJ.id=null;else if(e.paused&&A.run!==0){DJ.bt-=dt;if(DJ.bt<=0){DJ.bt=1;e.play().catch(()=>{});}}}}
 if(DJ.an&&on&&!DJ.hold&&A.lv>.6&&!A.el.paused&&AU.ac.state==='running'){DJ.zt=(DJ.zt||0)+dt;if(DJ.zt>.4){DJ.zt=0;DJ.an.getByteFrequencyData(JU.fd);let m=0;for(const v of JU.fd)if(v>m)m=v;DJ.z=m?0:(DJ.z||0)+1;if(DJ.z>9){DJ.z=0;console.warn('musique muette : lecteur simple');djUnwire();return;}}}
 const du=S.mode==='pause'?.45:BR.on||SC.on?.72:S.mode==='finish'?.85:1;DJ.duck=damp(DJ.duck,hold?0:du,hold?7:1.6,dt);const V=CFG.mvol/10*.85*DJ.duck;
 for(const k of DJ.d){if(k.dir>0){if(!k.el.paused&&k.el.readyState>2)k.lv=Math.min(1,k.lv+dt/k.dur);}else if(k.dir<0){/* on ne baisse l'ancien qu'une fois le nouveau bien parti */const n=DJ.d[DJ.a];if(k===n||!n.id||n.lv>0||n.el.error||DJ.nt)k.lv=Math.max(0,k.lv-dt/k.dur);if(k.lv<=0&&!k.el.paused){k.el.pause();}}
  const g=Math.sin(k.lv*Math.PI/2)*V*(k.id&&LG[k.id]||.7);if(k.node)k.node.gain.setTargetAtTime(g,AU.ac.currentTime,.03);else k.el.volume=clamp(g,0,1);if(hold&&DJ.duck<.02&&!k.el.paused)k.el.pause();}}
/* l'ancien lecteur ne sert plus qu'à « MA MUSIQUE » */
{const _w=musWant;musWant=function(e){return CFG.mus===2?_w(e):null;};const _u=updateAudio;let T0=0;updateAudio=function(e){_u(e);};setInterval(()=>{const t=performance.now(),d=Math.min(.2,(t-(T0||t))/1000);T0=t;try{djTick(d);}catch(x){console.warn('dj',x.message);}},33);}
/* écran titre et intro : Tag 33. Ensuite, seul le lancement d'un niveau peut changer de musique */
{const _t=titleGo;titleGo=function(){if(DJ.id&&DJ.id!=='miao_tag33'){DJ.key='';djPlay('miao_tag33',1.6);}return _t.apply(this,arguments);};
 const _l=launchStage;launchStage=function(i){const c=CAREER[i];if(c&&!(i===0&&DJ.id==='miao_tag33'))djLevel('c'+i,djKind(c.g,c.lv,c.boss));return _l.apply(this,arguments);};
 const _s=start;start=function(){/* démonstrations et tuto du premier lancement : la musique en cours continue */if(!(typeof FGD!=='undefined'&&FGD.on)&&!S.sim&&!(S.game==='tuto'&&DJ.id==='miao_tag33')){const c=S.camp&&CAREER[S.camp.i];djLevel(c?'c'+S.camp.i:S.game+':'+S.lv+(MP.on?':m':''),djKind(S.game,S.lv,c&&c.boss));}return _s.apply(this,arguments);};}
document.addEventListener('visibilitychange',()=>{if(document.hidden)for(const k of DJ.d)k.el.pause();else DJ.bt=0;});
{const o=OPTS.find(x=>x[0]==='mus');if(o)o[2]=['AUCUNE','MUSIQUES DU JEU','MA MUSIQUE','RADIO MIAO (aléatoire)'];}
