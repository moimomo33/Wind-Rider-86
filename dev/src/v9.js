/* ================= V9 : ambiances, mode FLOW, cassettes de Danny, événements du freeride, difficulté, bouton retour ================= */
if(CFG.diff==null)CFG.diff=1;if(CFG.amb==null)CFG.amb=0;
OPTS.splice(3,0,['diff','DIFFICULTÉ (adversaires, boss, grande vague)',['TRANQUILLE','NORMALE','LÉGENDE']]);
const V9CSS=document.createElement('style');V9CSS.textContent=`
#flowBtn{position:absolute;z-index:6;right:14px;top:132px;width:62px;height:62px;border-radius:50%;display:none;align-items:center;justify-content:center;padding:0;border:0;background:conic-gradient(#ffd23a var(--f,0%),rgba(255,255,255,.14) 0);box-shadow:none;opacity:.75}
#flowBtn i{position:absolute;inset:5px;border-radius:50%;background:rgba(18,10,34,.86);display:flex;flex-direction:column;align-items:center;justify-content:center;font-style:normal;font-size:20px;line-height:1}
#flowBtn small{font-size:7px;letter-spacing:1px;margin-top:3px}
#flowBtn.full{opacity:1;box-shadow:0 0 22px #ffd23a;animation:flowp .45s infinite alternate}
#flowBtn.on{opacity:1;background:conic-gradient(#ff2a8a var(--f,0%),rgba(255,255,255,.14) 0);box-shadow:0 0 26px #ff2a8a}
@keyframes flowp{to{transform:scale(1.13)}}
#ambRow{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:4px 0}
#jour{align-items:stretch;justify-content:flex-start;padding:14px 5vw;gap:8px;overflow:auto;touch-action:pan-y}
#jour .jh{display:flex;align-items:center;gap:14px}#jour h3{margin:0;font-size:18px;color:#efe2c4}
#jour .jt{text-align:left;border-left:3px solid #ff2a8a;background:rgba(18,10,34,.7);padding:8px 12px;font-family:'Trebuchet MS',sans-serif;font-size:13px;line-height:1.4;letter-spacing:0}
#jour .jt b{display:block;font-family:Orbitron,sans-serif;font-size:10px;color:#18e0ff;margin-bottom:3px}
#jour .jt.no{opacity:.4;border-color:#555}`;document.head.appendChild(V9CSS);

/* ---------- 0. anneaux : un seul maillage au lieu de 14 segments (moins de travail pour le téléphone) ---------- */
const RINGM=[.02,.05,.13,.3].map(w=>{const b=new GB(),n=20,P=(a,r,y)=>[Math.cos(a)*r,y,Math.sin(a)*r];for(let i=0;i<n;i++){const a=i/n*6.2832,c=(i+1)/n*6.2832,i0=1-w,o=1+w*.0;b.quad(P(a,i0,1),P(c,i0,1),P(c,o,1),P(a,o,1),[1,1,1]);b.quad(P(a,o,0),P(c,o,0),P(c,o,1),P(a,o,1),[1,1,1]);b.quad(P(a,i0,0),P(c,i0,0),P(c,i0,1),P(a,i0,1),[1,1,1]);}return{w,m:b.mesh()};});
skyRing=function(x,y,z,r,col,a,rot){if(r<=0)return;const k=.2/r;let b=RINGM[0];for(const q of RINGM)if(Math.abs(q.w-k)<Math.abs(b.w-k))b=q;const c=Math.cos(rot||0)*r,s=Math.sin(rot||0)*r;draw(b.m,basisM([c,0,s],[0,.18,0],[-s,0,c],[x,y-.09,z]),col,a,1);};

/* ---------- 1. ambiances : la même carte à d'autres heures ---------- */
const AMBS=[{n:'D\'ORIGINE'},
 {n:'AUBE',sky:['#2b4a8a','#c77fb0','#ffb3a0','#ffe3b0'],water:['#1c3a66','#4f86a8','#ffb3e0'],fog:[1,.82,.72],sun:[.5,.16,-1],lum:1.06},
 {n:'PLEIN JOUR',sky:['#1b62c8','#3f9be6','#9fdcff','#e9fbff'],water:['#0b4f8f','#1fa3bf','#eafcff'],fog:[.82,.95,1],sun:[.35,.75,-.6],lum:1.22},
 {n:'NUIT NÉON',sky:['#02030f','#0b0d3a','#3a1a78','#1c4a8a'],water:['#04061c','#101c5a','#18e0ff'],fog:[.13,.12,.34],sun:[-.3,.34,-1],lum:.62,night:1,aur:1},
 {n:'CRÉPUSCULE',sky:['#0d0630','#3b1470','#b02a8a','#ff6a5a'],water:['#100732','#3a1c78','#ff8a3a'],fog:[.62,.3,.5],sun:[.1,.03,-1],lum:.84,aur:0}];
for(const a of AMBS)if(a.sky){const t={id:'amb',sky:a.sky,water:a.water,fog:a.fog,sun:a.sun,wf:[0,1]};levelPrep(t);if(a.n==='PLEIN JOUR')t.skyC=a.sky.map(c=>mute(hx0(c),.72,.95));a.look={skyC:t.skyC,watC:t.watC,fog:t.fog,SUN:t.SUN,LIGHT:t.LIGHT,lum:a.lum,night:a.night,aur:a.aur};}
/* ambiance de chaque étape de carrière (le reste garde celle du spot) */
const AMB_CAR={2:1,4:4,5:2,6:1,11:4,12:3,13:4,16:3,17:3,20:3};
window.AMBLOOK=null;
function ambSet(i){const a=AMBS[i];window.AMBLOOK=a&&a.look?Object.assign({fogR:LVL?LVL.fogR:[70,340]},a.look):null;}
function ambAuto(){let i=0;if(S.camp)i=AMB_CAR[S.camp.i]||0;else if(['free','chrono','race','style','koth'].includes(S.game)&&LVL&&!LVL.only)i=CFG.amb||0;if(S.mode==='menu'&&!S.camp&&!CFG.amb&&!CINE.on)i=0;ambSet(i);}
{const _r=resetRun;resetRun=function(){const r=_r.apply(this,arguments);ambAuto();return r;};}
{const _f=freeUI;freeUI=function(){_f();let row=$('#ambRow');if(!row){row=document.createElement('div');row.id='ambRow';$('#windRow').after(row);}row.innerHTML='';const ok=!LEVELS[S.lv].only&&['free','chrono','race','style'].includes(S.game);row.style.display=ok?'flex':'none';
 if(ok)AMBS.forEach((a,i)=>{const b=el('button','small alt'+(i===CFG.amb?' sel':''),(['🌆','🌅','☀','🌌','🌇'][i])+' '+a.n);b.onclick=()=>{CFG.amb=i;saveCfg();preview();freeUI();};row.appendChild(b);});};}

/* ---------- 2. FLOW : la jauge se remplit en ridant bien, puis on la déclenche ---------- */
const FLOW={v:0,on:0,near:0,said:0,ui:0};
{const b=document.createElement('button');b.id='flowBtn';b.innerHTML='<i><span>⚡</span><small>FLOW</small></i>';document.body.appendChild(b);b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();flowGo();});}
const flowOk=()=>S.mode==='play'&&!['tuto','sim','sky'].includes(S.game)&&!S.sim&&!(typeof SIM!=='undefined'&&SIM.on)&&!CINE.on;
function flowAdd(k){if(!flowOk()||FLOW.on>0)return;const o=FLOW.v;FLOW.v=clamp(FLOW.v+k,0,100);if(o<100&&FLOW.v>=100){try{[523,659,784,1047].forEach((f,i)=>pluck(f,.12,i*.06,AU&&AU.sfx,.4));}catch(e){}vib([30,30,30]);if(FLOW.said<2){FLOW.said++;pop('⚡ FLOW PRÊT : TOUCHE L\'ÉCLAIR À DROITE !',true);}}}
function flowGo(){if(!flowOk()||FLOW.v<100||FLOW.on>0)return;FLOW.on=8;FLOW.v=100;S.flash=.35;S.shake=.35;vib([60,30,120]);pop('⚡ FLOW ! VITESSE + SAUTS + POINTS ×1,5',true);try{sfxWhoosh();sfxFanfare();tone(110,880,.7,.12,'sawtooth');}catch(e){}juBurst(40,['#ffd23a','#ff2a8a','#18e0ff']);}
document.addEventListener('keydown',e=>{if(e.key==='v'||e.key==='V')flowGo();});
{const _t=trick;trick=function(n,p){const r=_t(n,FLOW.on>0&&flowOk()?Math.round(p*1.5):p);flowAdd(clamp(p/28,5,38));return r;};}
{const _c=crash;crash=function(){if(FLOW.on<=0)FLOW.v=Math.max(0,FLOW.v-30);return _c.apply(this,arguments);};}
{const _l=launch;launch=function(e,t){return _l(FLOW.on>0&&flowOk()?e*1.28:e,t);};}
{const _u=update;update=function(dt){_u(dt);flowTick(dt);};}
function flowTick(dt){const ok=flowOk(),b=$('#flowBtn');if(ok){const sp=Math.hypot(S.vel[0],S.vel[2]);
  if(FLOW.on>0){FLOW.on-=dt;FLOW.v=Math.max(0,FLOW.on/8*100);S.ovr=0;if(!S.air&&sp>2&&S.rig.st==='up'){const a=Math.max(0,Math.min(4.5,12-sp*.6))*dt;S.vel[0]+=Math.sin(S.yaw)*a;S.vel[2]+=Math.cos(S.yaw)*a;}if(FLOW.on<=0){FLOW.on=0;FLOW.v=0;try{tone(880,220,.4,.06,'triangle');}catch(e){}}}
  else if(!S.freeze){if(S.p>.6&&!S.air)flowAdd(dt*(sp>10?3.2:1.6));FLOW.near-=dt;if(FLOW.near<=0&&sp>7&&!S.air){const d=landD(S.pos[0],S.pos[2]);if(d>1.2&&d<4.5){FLOW.near=3;flowAdd(10);JU.call={t:'RASE-MOTTE !',a:0,small:1};try{sfxWhoosh();}catch(e){}}}}}
 else if(S.mode==='menu'){FLOW.v=FLOW.on=0;}
 FLOW.ui-=dt;if(FLOW.ui<=0||!ok){FLOW.ui=.08;const d=ok&&S.count<=0?'flex':'none';if(b.style.display!==d)b.style.display=d;if(ok){b.style.setProperty('--f',FLOW.v.toFixed(0)+'%');b.classList.toggle('full',FLOW.v>=100&&FLOW.on<=0);b.classList.toggle('on',FLOW.on>0);}}}
const FLCOL=['#ff2a8a','#ffd23a','#8fffb0','#18e0ff','#b98aff'].map(hx);
{const _d=drawTrail;drawTrail=function(T){if(FLOW.on<=0)return _d(T);let p=null,i=0;for(const o of FX.trail){const k=Math.max(0,1-o.t/1.4),a=[o.p[0],waveH(o.p[0],o.p[2],T)+.14,o.p[2]];if(p&&V.len(V.sub(a,p))<5){seg(p,a,1.1*k+.1,.06,FLCOL[i%5],k*.8,1);seg([p[0],p[1]+.5*k,p[2]],[a[0],a[1]+.5*k,a[2]],.12,.05,FLCOL[(i+2)%5],k*.6,1);}p=a;i++;}};}
{const _h=skyHUD;skyHUD=function(c,w,h,OR){_h(c,w,h,OR);if(FLOW.on>0&&S.mode==='play'){c.save();const a=.5+.25*Math.sin(S.time*14),g=(x0,y0,x1,y1)=>{const q=c.createLinearGradient(x0,y0,x1,y1);q.addColorStop(0,'rgba(255,42,138,'+a*.5+')');q.addColorStop(1,'rgba(255,42,138,0)');return q;};
  c.fillStyle=g(0,0,w*.12,0);c.fillRect(0,0,w*.12,h);c.fillStyle=g(w,0,w*.88,0);c.fillRect(w*.88,0,w*.12,h);c.restore();}};}

/* ---------- 3. les cassettes de Danny : 5 par spot, chacune raconte un bout de l'histoire ---------- */
const TAPES={miami:['« Test, test… Journal de Danny, été 86. Roxy m\'a offert ce magnéto. Elle dit que je parle trop, autant que ça serve. »','« Aujourd\'hui j\'ai appris à un gamin du coin à faire son premier jibe. Il tombe, il rigole, il recommence. Lui, il ira loin. »','« Un type en voile noire est venu acheter la moitié du club-house en liquide. Victor Vargas. Il sourit sans les yeux. »','« J\'ai vu Vex glisser une enveloppe au juge de ligne. J\'ai rien dit. J\'aurais dû. »','« Veille de finale. Roxy a caché dix mots d\'encouragement dans mon sac. J\'en ai trouvé neuf. Demain, je gagne pour de vrai. »'],
wissant:['« Wissant, 1984. L\'eau est à onze degrés et je souris comme un idiot. C\'est ici que j\'ai compris les vagues. »','« Le vieux du café dit que le vent a une mémoire. Qu\'il te rend toujours ce que tu lui donnes. »','« Première fois que Roxy me bat. Elle a pleuré de rire, moi j\'ai bu la tasse. »','« Entre les deux caps, par clair, on voit l\'Angleterre. J\'ai promis à Roxy qu\'on traverserait un jour. »','« Si quelqu\'un écoute ça : pars au près, respire, et n\'aie jamais peur de choquer. Ça marche aussi dans la vie. »'],
concarneau:['« Concarneau. Un pêcheur m\'a réparé mon aileron avec de la corde et un sourire. Refusé mes sous. »','« Vex était là. Il a payé quelqu\'un pour déplacer une bouée. Je l\'ai remise en place à trois heures du matin. »','« Sa copine, Vanessa, m\'a regardé faire. Elle a rien dit. Je crois qu\'elle en a marre, elle aussi. »','« La houle d\'ouest, faut pas la combattre. Faut l\'attendre, et monter dessus au dernier moment. »','« J\'ai gagné 300 francs. Dépensés en crêpes. Aucun regret. »'],
leman:['« Le Léman, c\'est plat comme une main. Parfait pour apprendre à tourner sans tricher. »','« J\'ai tenté soixante-douze fois le même loop. À la soixante-treizième, un cygne a applaudi. Je le jure. »','« Roxy veut ouvrir une école. Sur une île. Avec deux palmiers et une pancarte. J\'ai dit : vas-y, je peins la pancarte. »','« Coup de fil de mon père. On s\'est parlé dix minutes. Le lac était tout rose. »','« Parfois le vent tombe d\'un coup. On est juste là, posé sur l\'eau. C\'est bien aussi. »'],
hawaii:['« North Shore. Les vagues font le bruit d\'un immeuble qui tombe. Mes genoux aussi. »','« Un local m\'a dit : ici tu demandes à la mer avant d\'entrer. Alors j\'ai demandé. »','« Vanessa vole au-dessus des vagues. Une vraie vipère. Dommage qu\'elle ride pour un serpent. »','« La Grande Vague. Les anciens disent qu\'elle revient tous les cent ans. Elle arrive par derrière, sans bruit. On ne la bat pas : on la distance. »','« J\'ai vu le soleil se coucher depuis le creux. Personne ne me croira. Toi, si. »'],
storm:['« (bruit d\'orage) Roxy dit que c\'est de la folie de sortir ce soir. Elle a raison. J\'y suis. »','« Y a quelque chose dans le ciel. Des lumières. Ça bouge pas comme un avion. »','« Elles me suivent. Elles… elles surfent ? (rires) Je crois qu\'elles surfent. »','« J\'ai retrouvé la dixième lettre de Roxy, collée sous ma planche : « Reviens toujours. » »','« Si je passe la finale, je rends ce magnéto à la mer. Celui qui trouve les cassettes aura gagné le droit de savoir : je n\'ai jamais ridé pour les coupes. »']};
SAVE.k7=SAVE.k7||{};const K7={l:[],got:null,gotT:0};
const k7Count=()=>Object.keys(TAPES).reduce((a,k)=>a+[0,1,2,3,4].filter(i=>(SAVE.k7[k]||0)&1<<i).length,0);
function k7Init(){K7.l=[];if(S.game!=='free'||MP.on||!TAPES[LVL.id])return;const r=rng(LVL.seed*31+7),id=LVL.id,P=LVL.start.pos;for(let i=0;i<5;i++){const a=i/5*6.283+r()*.9,d=70+i*32+r()*25,p=findFree(P[0]+Math.sin(a)*d,P[2]+Math.cos(a)*d,8);if(Math.hypot(p[0],p[2])<LVL.zone-25)K7.l.push({i,x:p[0],z:p[2]});else K7.l.push({i,x:p[0]*.6,z:p[2]*.6});}
 K7.l=K7.l.filter(k=>!((SAVE.k7[id]||0)&1<<k.i));}
function k7Take(k){const id=LVL.id;SAVE.k7[id]=(SAVE.k7[id]||0)|1<<k.i;K7.l=K7.l.filter(x=>x!==k);earn(100,'CASSETTE',true);saveGame();K7.got=TAPES[id][k.i];K7.gotT=9;const left=K7.l.length,n=5-left;pop('📼 CASSETTE DE DANNY  '+n+'/5   +100 $',true);try{sfxFanfare();}catch(e){}vib([40,40,80]);juBurst(26,['#ff2a8a','#ffd23a']);flowAdd(25);
 if(!left){setTimeout(()=>{earn(500,'SPOT COMPLET !');confetti(90);try{sfxVictory();}catch(e){}},1600);if(k7Count()===30)setTimeout(()=>{pop('🏆 LES 30 CASSETTES ! TU CONNAIS TOUTE L\'HISTOIRE',true);earn(3000,'COLLECTION COMPLÈTE');},4200);}}
function k7Draw(T){if(S.mode!=='play')return;for(const k of K7.l){if(Math.hypot(k.x-S.pos[0],k.z-S.pos[2])>260)continue;const y=waveH(k.x,k.z,T)+1.5+Math.sin(T*2+k.i)*.2,a=T*1.6+k.i,X=[Math.cos(a),0,-Math.sin(a)],Z=[Math.sin(a),0,Math.cos(a)],B=(w,h,d,ox,oy,oz,c,e)=>draw(BOX,basisM(V.mul(X,w),[0,h,0],V.mul(Z,d),V.add([k.x,y+oy,k.z],V.add(V.mul(X,ox),V.mul(Z,oz-d/2)))),hx(c),1,e);
  B(1.5,.95,.28,0,0,0,'#ff2a8a',.55);B(1.2,.42,.32,0,.16,0,'#efe2c4',.6);for(const s of[-.3,.3])B(.24,.24,.36,s,.14,0,'#1b0c33',.3);
  const q=1+.12*Math.sin(T*4);skyRing(k.x,y,k.z,1.5*q,hx('#ffd23a'),.9,T);const ay=y+2.6+Math.sin(T*4)*.3;seg([k.x-.5,ay+.7,k.z],[k.x,ay,k.z],.16,.16,hx('#ffd23a'),1,1);seg([k.x+.5,ay+.7,k.z],[k.x,ay,k.z],.16,.16,hx('#ffd23a'),1,1);}}

/* ---------- 4. freeride vivant : Roxy lance des défis par radio ---------- */
const EV={cd:22,c:null,last:-1};
function evStart(){const F=[Math.sin(S.yaw),Math.cos(S.yaw)],night=(AMBLOOK&&AMBLOOK.night)||LVL.storm;const pool=['sprint','photo','shark'].concat(night?['ufo','ufo']:[]);let k=pool[Math.floor(Math.random()*pool.length)];if(k===EV.last)k=pool[(pool.indexOf(k)+1)%pool.length];EV.last=k;let e=null;
 if(k==='sprint'){const up=Math.atan2(-S.wind[0],-S.wind[2]),sd=wrapA(S.yaw-up)>=0?1:-1;let t=null;for(const g of[1.6,1.9,1.3,2.2]){for(const s of[sd,-sd]){const a=up+s*g,p=[S.pos[0]+Math.sin(a)*130,S.pos[2]+Math.cos(a)*130];let ok=Math.hypot(p[0],p[1])<LVL.zone-35;for(let d=10;ok&&d<=130;d+=12)if(landD(S.pos[0]+Math.sin(a)*d,S.pos[2]+Math.cos(a)*d)<7)ok=false;if(ok){t=p;break;}}if(t)break;}
  if(!t)return false;e={k,x:t[0],z:t[1],T:27,rew:80,say:'Cap ou pas cap ? Fonce dans le cercle doré avant la fin du chrono !'};}
 else if(k==='photo')e={k,T:32,rew:100,hx:S.pos[0]+F[0]*40,hz:S.pos[2]+F[1]*40,say:'Un hélico de Surf Magazine te filme ! Envoie une grosse figure !'};
 else if(k==='shark')e={k,T:20,rew:90,x:S.pos[0]-F[0]*34,z:S.pos[2]-F[1]*34,v:4.3,say:'Euh… y a un aileron derrière toi. FILE !'};
 else e={k,T:45,rew:150,x:S.pos[0]+F[0]*35,z:S.pos[2]+F[1]*35,a:Math.random()*6,in:0,say:'Danny avait raison… Reste sous la lumière de l\'OVNI !'};
 e.T0=e.T;EV.c=e;try{[880,660,880].forEach((f,i)=>tone(f,f,.08,.05,'square',i*.1));}catch(x){}vib(40);return true;}
function evEnd(ok,txt){const e=EV.c;EV.c=null;EV.cd=45+Math.random()*35;if(ok){earn(e.rew,'DÉFI DE ROXY');pop(txt,true);flowAdd(35);try{sfxVictory();}catch(x){}confetti(40);SAVE.evn=(SAVE.evn||0)+1;}else{pop(txt);try{tone(330,160,.35,.06,'triangle');}catch(x){}}}
function evTick(dt){if(S.game!=='free'||S.mode!=='play'||MP.on||S.freeze||TEACH.on){if(S.mode==='menu'){EV.c=null;EV.cd=22;}return;}
 const e=EV.c;if(!e){if(S.p>.4)EV.cd-=dt;if(EV.cd<=0&&!S.air&&S.rig.st==='up')if(!evStart())EV.cd=8;return;}
 e.T-=dt;const P=S.pos,sp=Math.hypot(S.vel[0],S.vel[2]);
 if(e.k==='sprint'){if(Math.hypot(P[0]-e.x,P[2]-e.z)<9)return evEnd(1,'🏁 À TEMPS ! IL RESTAIT '+e.T.toFixed(1)+' s');}
 else if(e.k==='photo'){const F=[Math.sin(S.yaw),Math.cos(S.yaw)];e.hx=damp(e.hx,P[0]+F[0]*24+F[1]*14,1,dt);e.hz=damp(e.hz,P[2]+F[1]*24-F[0]*14,1,dt);if(e.ok)return evEnd(1,'📸 LA UNE DU MAGAZINE : '+e.ok);}
 else if(e.k==='shark'){const dx=P[0]-e.x,dz=P[2]-e.z,d=Math.hypot(dx,dz)||1;e.v=Math.min(7,e.v+dt*.11);if(!S.air||d>6){const m=Math.min(d,(d>45?sp+1:e.v)*dt);e.x+=dx/d*m;e.z+=dz/d*m;}e.yaw=Math.atan2(dx,dz);e.d=d;if(d<2.2&&!S.air){S.vel[0]*=.3;S.vel[2]*=.3;S.shake=.6;try{sfxCrash();}catch(x){}vib([80,40,120]);return evEnd(0,'🦈 IL A CROQUÉ TON AILERON !');}if(e.T<=0)return evEnd(1,'🦈 SEMÉ ! IL A ABANDONNÉ');}
 else{e.a+=dt*.5;const vx=Math.sin(e.a*.7)*3.4+Math.sin(S.yaw)*4,vz=Math.cos(e.a*.5)*3.4+Math.cos(S.yaw)*4;const nx=e.x+vx*dt,nz=e.z+vz*dt;if(landD(nx,nz)>8&&Math.hypot(nx,nz)<LVL.zone-30){e.x=nx;e.z=nz;}const d=Math.hypot(P[0]-e.x,P[2]-e.z);if(d>70){e.x=damp(e.x,P[0],1,dt);e.z=damp(e.z,P[2],1,dt);}e.i=d<10;if(e.i){e.in+=dt;if(Math.random()<dt*6)try{tone(600+e.in*90,900+e.in*90,.08,.025,'sine');}catch(x){}}if(e.in>=8)return evEnd(1,'🛸 ILS T\'ONT ADOPTÉ !');}
 if(e.T<=0)evEnd(0,e.k==='photo'?'📸 L\'HÉLICO REPART… LA PROCHAINE FOIS !':e.k==='ufo'?'🛸 ILS SONT PARTIS…':'⏱ TROP TARD, ON REFERA ÇA !');}
{const _t=trick;trick=function(n,p){if(EV.c&&EV.c.k==='photo'&&p>=380&&S.mode==='play')EV.c.ok=n;return _t(n,p);};}
function evDraw(T){const e=EV.c;if(!e||S.mode!=='play')return;
 if(e.k==='sprint'){const y=waveH(e.x,e.z,T)+.3;for(let i=0;i<4;i++)skyRing(e.x,y+((T*3+i*2.2)%9),e.z,9-i*.3,hx(i%2?'#ffd23a':'#ff8a3a'),.9,T+i);}
 else if(e.k==='photo'){const y=13+Math.sin(T*1.5)*.6,c=[e.hx,y,e.hz],a=Math.atan2(S.pos[0]-e.hx,S.pos[2]-e.hz),F=[Math.sin(a),0,Math.cos(a)];seg(V.madd(c,F,-1.4),V.madd(c,F,1.5),1.5,1.5,hx('#efe2c4'),1,.25);seg(V.madd(c,F,1.1),V.madd(c,F,1.9),1.2,1,hx('#18e0ff'),1,.5);seg(V.madd(c,F,-1.4),V.add(V.madd(c,F,-5),[0,.5,0]),.35,.35,hx('#ff2a8a'),1,.25);seg(V.add(c,[0,.7,0]),V.add(c,[0,1.3,0]),.2,.2,hx('#333344'));for(let i=0;i<2;i++){const r=T*26+i*1.571,d=[Math.cos(r)*4.4,0,Math.sin(r)*4.4];seg(V.add(c,[-d[0],1.35,-d[2]]),V.add(c,[d[0],1.35,d[2]]),.25,.05,hx('#22222e'));}for(const s of[-.7,.7])seg(V.add(V.madd(c,F,-1.3),[F[2]*s,-1.25,-F[0]*s]),V.add(V.madd(c,F,1.5),[F[2]*s,-1.25,-F[0]*s]),.12,.12,hx('#22222e'));if(Math.floor(T*3)%5===0)skyRing(c[0]+F[0]*2,y-.2,c[2]+F[2]*2,.5,[1,1,1],1,0);}
 else if(e.k==='shark'){const F=[Math.sin(e.yaw||0),0,Math.cos(e.yaw||0)];for(const[o,s]of[[0,1],[-2.1,.6]]){const x=e.x+F[0]*o+Math.cos(T*5+o)*F[2]*.25,z=e.z+F[2]*o-Math.cos(T*5+o)*F[0]*.25,y=waveH(x,z,T);draw(TAPER,segM([x+F[0]*.2*s,y-.3,z+F[2]*.2*s],[x-F[0]*.55*s,y+1.15*s,z-F[2]*.55*s],.16,.95*s),hx('#4a5870'),1,.1);}if(Math.random()<.3)S.spray.push({p:[e.x,waveH(e.x,e.z,T)+.1,e.z],v:[(Math.random()-.5)*2,1.6,(Math.random()-.5)*2],t:0,life:.5,s:.07});}
 else{const y=17+Math.sin(T*1.3);for(const[r,h,c,em]of[[4.6,.5,'#8a90b8',.35],[3.2,1,'#b8bede',.35],[1.7,1.9,'#18e0ff',.9]])for(let i=0;i<6;i++){const a=i/6*3.1416+T*.6;seg([e.x-Math.cos(a)*r,y+h-.5,e.z-Math.sin(a)*r],[e.x+Math.cos(a)*r,y+h-.5,e.z+Math.sin(a)*r],r*.55,.5,hx(c),1,em);}
  for(let i=0;i<10;i++){const a=i/10*6.283+T*1.5;seg([e.x+Math.cos(a)*4.7,y-.3,e.z+Math.sin(a)*4.7],[e.x+Math.cos(a)*4.7,y+.1,e.z+Math.sin(a)*4.7],.4,.4,hx((i+Math.floor(T*6))%3?'#ff2a8a':'#ffd23a'),1,1);}
  const w=waveH(e.x,e.z,T)+.2;for(let i=0;i<5;i++)skyRing(e.x,w+((T*4+i*3.2)%16),e.z,10-((T*4+i*3.2)%16)*.38,hx(e.i?'#8fffb0':'#18e0ff'),.9,T);}}
{const _d=skyDraw;skyDraw=function(T){_d(T);k7Draw(T);evDraw(T);};}
/* flèche au bord de l'écran vers un point du monde */
function edgeMark(c,w,h,p,txt,col,OR){const q=mpProj(p,w,h);c.save();c.textAlign='center';c.font='900 10px '+OR;c.fillStyle=col;c.strokeStyle='rgba(10,4,24,.8)';c.lineWidth=4;
 if(q&&q[0]>24&&q[0]<w-24&&q[1]>56&&q[1]<h-30){c.strokeText(txt,q[0],q[1]-14);c.fillText(txt,q[0],q[1]-14);}
 else{const r=V.norm([S.cam.tgt[0]-S.cam.eye[0],0,S.cam.tgt[2]-S.cam.eye[2]]),R=[-r[2],0,r[0]],dx=p[0]-S.pos[0],dz=p[2]-S.pos[2],s=dx*R[0]+dz*R[2]>=0?1:-1,x=s>0?w-26:26,y=h*.62;c.translate(x,y);c.beginPath();c.moveTo(s*13,0);c.lineTo(-s*3,-10);c.lineTo(-s*3,10);c.fill();c.textAlign=s>0?'right':'left';c.strokeText(txt,s*10,24);c.fillText(txt,s*10,24);}c.restore();}
function wrapLines(c,t,mw){const o=[];let l='';for(const w of t.split(' ')){if(c.measureText(l+w).width>mw&&l){o.push(l.trim());l='';}l+=w+' ';}if(l.trim())o.push(l.trim());return o;}
{const _h=skyHUD;skyHUD=function(c,w,h,OR){_h(c,w,h,OR);if(S.mode!=='play'||S.game!=='free'||MP.on)return;c.save();
 if(K7.l.length){let b=null,bd=1e9;for(const k of K7.l){const d=Math.hypot(k.x-S.pos[0],k.z-S.pos[2]);if(d<bd){bd=d;b=k;}}if(!EV.c&&bd<260)edgeMark(c,w,h,[b.x,3,b.z],'📼 '+Math.round(bd)+' m','#ffd23a',OR);}
 if(TAPES[LVL.id]){c.font='700 9px '+OR;c.textAlign='left';c.fillStyle='rgba(255,210,58,.85)';c.fillText('📼 '+(5-K7.l.length)+'/5',60,CFG.info>=2?92:70);}
 const box=(t,col,y)=>{c.font='12px "Trebuchet MS",sans-serif';const L=wrapLines(c,t,Math.min(420,w*.52)),H=L.length*15+12,W=Math.min(440,w*.55);c.fillStyle='rgba(14,6,30,.72)';c.fillRect(w/2-W/2,y,W,H);c.fillStyle=col;c.fillRect(w/2-W/2,y,3,H);c.fillStyle='#fff';c.textAlign='center';L.forEach((l,i)=>c.fillText(l,w/2,y+14+i*15));return y+H;};
 if(K7.gotT>0){c.globalAlpha=Math.min(1,K7.gotT,(9-K7.gotT)*3);box(K7.got,'#ff2a8a',h*.7);c.globalAlpha=1;}
 const e=EV.c;if(e){const age=e.T0-e.T;if(age<5)box('📻 ROXY : '+e.say,'#18e0ff',76);else{c.textAlign='center';c.font='900 12px '+OR;c.fillStyle='#18e0ff';c.fillText({sprint:'🏁 FONCE DANS LE CERCLE',photo:'📸 ENVOIE UNE FIGURE',shark:'🦈 SÈME LE REQUIN',ufo:'🛸 RESTE DANS LE FAISCEAU  '+Math.min(8,e.in||0).toFixed(0)+'/8'}[e.k],w/2,84);}
  c.textAlign='center';c.font='900 18px '+OR;c.fillStyle=e.T<6?'#ff3b4a':'#fff';c.fillText(Math.ceil(Math.max(0,e.T))+' s',w/2,age<5?124:104);
  if(e.k==='sprint'||e.k==='ufo')edgeMark(c,w,h,[e.x,6,e.z],Math.round(Math.hypot(e.x-S.pos[0],e.z-S.pos[2]))+' m','#ffd23a',OR);
  if(e.k==='shark'){const d=Math.max(0,e.d||34),k=clamp(1-d/40,0,1);c.fillStyle='rgba(255,40,60,'+(k*.35*(0.7+.3*Math.sin(S.time*10)))+')';c.fillRect(0,h-10,w,10);c.font='900 12px '+OR;c.fillStyle=d<10?'#ff3b4a':'#fff';c.fillText('🦈 '+Math.round(d)+' m derrière',w/2,age<5?142:122);}}
 c.restore();};}
{const _u=update;update=function(dt){_u(dt);if(S.mode==='play'){if(K7.gotT>0)K7.gotT-=dt;if(S.game==='free'&&S.pos[1]<4.5)for(const k of K7.l)if(Math.hypot(k.x-S.pos[0],k.z-S.pos[2])<3.6){k7Take(k);break;}}evTick(dt);};}
{const _s=start;start=function(){const r=_s.apply(this,arguments);EV.c=null;EV.cd=22;K7.gotT=0;FLOW.v=FLOW.on=0;FLOW.said=0;k7Init();return r;};}
/* journal */
{const d=document.createElement('div');d.id='jour';d.className=$('#opt').className||'ov';d.style.display='none';document.body.appendChild(d);PANELS.push('#jour');}
const SPOTN={miami:'MIAMI',wissant:'WISSANT',concarneau:'CONCARNEAU',leman:'LAC LÉMAN',hawaii:'HAWAÏ',storm:'ORAGE DE NUIT'};
function jourUI(){const d=$('#jour');let h='<div class="jh"><button class="small alt" id="jBack">◂ RETOUR</button><h3>📼 LE JOURNAL DE DANNY · '+k7Count()+'/30</h3></div><div class="jt no" style="opacity:.8;border-color:#18e0ff">Les cassettes flottent sur l\'eau en MODE LIBRE → FREERIDE. Une flèche dorée montre la plus proche.</div>';
 for(const k in TAPES)TAPES[k].forEach((t,i)=>{const g=(SAVE.k7[k]||0)&1<<i;h+='<div class="jt'+(g?'':' no')+'"><b>'+SPOTN[k]+' · FACE '+'ABCDE'[i]+'</b>'+(g?t:'Cassette pas encore trouvée…')+'</div>';});d.innerHTML=h;d.scrollTop=0;$('#jBack').onclick=()=>{MN.keep=true;go('#menu');};}
{const t=MTREE.items.find(x=>x.t==='VIDÉOS');const i=MTREE.items.indexOf(t);MTREE.items.splice(i+1,0,{t:'JOURNAL DE DANNY',ic:'📔',d:'Les cassettes trouvées en freeride : toute l\'histoire, avec sa voix.',img:'career',go:()=>{go('#jour');jourUI();}});}
/* l'ancien « revoir l'intro » des options faisait doublon */
{const o=MTREE.items.find(x=>x.t==='OPTIONS');if(o)o.sub.items=o.sub.items.filter(x=>x.t!=="REVOIR L'INTRO");}

/* ---------- 5. touche retour (Android / Échap) ---------- */
function goBack(){const vis=s=>{const e=$(s);return e&&getComputedStyle(e).display!=='none';};
 if(vis('#vidOv')){$('#vidOv .vs').onpointerdown(new Event('x'));return true;}
 if(CINE.on&&CINE.skip){CINE.skip();return true;}
 if(S.mode==='play'){pause();return true;}
 if(S.mode==='pause'){$('#bResume').click();return true;}
 if(S.mode==='finish'){$('#bMenu2').click();return true;}
 if(vis('#title'))return false;
 if(vis('#menu')){if(MN.stack.length){MN.stack.pop();mnRender();return true;}return false;}
 for(const p of PANELS)if(vis(p)){const b=[...$(p).querySelectorAll('button')].find(x=>/RETOUR|^OK$|FERMER/.test(x.textContent.trim())&&getComputedStyle(x).display!=='none');if(b){b.click();return true;}}
 go('#menu');return true;}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!/INPUT|TEXTAREA/.test((e.target||{}).tagName||'')){e.preventDefault();goBack();}});
if(location.protocol==='https:'&&window.top===window){try{history.pushState({wr:1},'');window.addEventListener('popstate',()=>{if(goBack())history.pushState({wr:1},'');else history.back();});}catch(e){}}
{const j=MTREE.items.find(x=>x.t==='JOUER').sub.items.find(x=>x.t==='MODE LIBRE');if(j)j.ic='🏝';}
mnRender();
