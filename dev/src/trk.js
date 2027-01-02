/* ===== v9.9 : LES FIGURES =====
   En l'air, chaque geste ajoute une figure à la chaîne. La réception la valide (et la note), la chute la perd.
   même côté, d'un coup : loop (on rebalaie pour le double, le triple) · pouces qui s'écartent / se rapprochent : rotation à plat
   un pouce en haut et l'autre en bas : table top · un pouce levé de l'écran : une main · les deux : sans les mains */
if(CFG.trk==null)CFG.trk=1;
OPTS.splice(7,0,['trk','FIGURES AVANCÉES (rotations, mains, table top)',['NON','OUI']]);
const FGX={on:false,lp:[],q:0,sp:0,spA:0,spT:0,spD:1,cork:0,lay:0,layS:1,layT:0,layP:0,one:0,no:0,cd:0,arm:true,card:null,hist:[],vis:false,quiet:0,cap:null,yh:[],cut:0,plain:0,tip:null};
function trkOn(){return CFG.trk!==0&&airOn()&&S.game!=='tuto'&&S.mode==='play'&&!(typeof TEACH!=='undefined'&&TEACH.on);}
const TRKL=[['SAUT','⬆','Les deux pouces vers le bas, d\'un coup'],['FRONTLOOP','🔄','En l\'air : balaie les deux pouces du côté du mât'],['BACKLOOP','🔃','En l\'air : balaie les deux pouces de l\'autre côté'],['DOUBLE LOOP','➿','Rebalaie du même côté pendant le loop'],['TRIPLE LOOP','🌪','Rebalaie deux fois pendant le loop'],
 ['FLAKA','🌀','En l\'air : écarte les deux pouces d\'un coup ⬅ ➡'],['SPOCK','💫','En l\'air : rapproche les deux pouces d\'un coup ➡ ⬅'],['720','🛞','Refais le geste pendant la rotation à plat'],['CORKSCREW','🧬','Un loop et une rotation à plat en même temps'],
 ['TABLE TOP','🏓','En l\'air : un pouce tout en haut, l\'autre tout en bas, et tiens'],['UNE MAIN','🤙','En l\'air : lève un pouce de l\'écran'],['SANS LES MAINS','🙌','En l\'air : lève les deux pouces… et repose-les vite !'],['AIR JIBE','↔','En l\'air : retourne le téléphone (ou bouton ⇄)'],
 ['JIBE AU PLANING','↩','Fais demi-tour dos au vent sans perdre le planing'],['CUTBACK','🌊','Vire sec sur la pente d\'une vague'],['360 CARVÉ','⭕','Un tour complet sur l\'eau sans t\'arrêter']];
SAVE.trk=SAVE.trk||{};
const trkN=()=>TRKL.filter(t=>SAVE.trk[t[0]]).length;
function trkSeen(k,p){if(!TRKL.some(t=>t[0]===k))return false;const o=SAVE.trk[k]=SAVE.trk[k]||{n:0,b:0},nw=!o.n;o.n++;if(p>o.b)o.b=Math.round(p);return nw;}
function trkReset(){Object.assign(FGX,{on:false,lp:[],q:0,spT:0,sp:0,cork:0,layT:0,layP:0,one:0,no:0,arm:false,cap:null});}
/* composantes de la figure en cours */
function trkList(fin){const L=[],I=S.loop;let n=FGX.lp.length,d=FGX.lp[0]||I.type||I.done;if(I.done||I.type&&(!fin||6.2832-I.ang<1.9))n++;if(n){const f=d>0,b=f?'FRONTLOOP':'BACKLOOP',p=f?1500:1200;L.push(n>=3?{n:(n>3?n+'× ':'TRIPLE ')+b,p:p*(n+.8),k:['TRIPLE LOOP',b]}:n===2?{n:'DOUBLE '+b,p:p*2.3,k:['DOUBLE LOOP',b]}:{n:b,p,k:[b]});}
 const s=Math.round(FGX.spT/6.2832);if(s){const b=FGX.spD>0?'FLAKA':'SPOCK';L.push(s>1?{n:b+' '+s*360,p:900*(s*1.25-.3),k:['720',b]}:{n:b,p:900,k:[b]});}
 if(FGX.cork&&n&&s)L.push({n:'CORKSCREW',p:600,k:['CORKSCREW']});
 if(FGX.layP>.22)L.push({n:'TABLE TOP',p:350+Math.min(900,FGX.layP*700),k:['TABLE TOP']});
 if(FGX.no>.12)L.push({n:'SANS LES MAINS',p:700+Math.min(1500,FGX.no*1300),k:['SANS LES MAINS']});else if(FGX.one>.2)L.push({n:'UNE MAIN',p:300+Math.min(900,FGX.one*650),k:['UNE MAIN']});return L;}
const trkSum=(L,h)=>(L.reduce((a,t)=>a+t.p,0)+h*60)*(1+.12*Math.max(0,L.length-1));
function trkFree(D){return!!D&&S.air&&trkOn()&&!D.raw&&D.relT>.1&&S.airT>.12;}
/* ---------- gestes ---------- */
function trkTime(a){return a/(Math.max(.1,airLeft(.7))*.84);}
{const _r=updateRig;updateRig=function(dt){const act=S.air&&trkOn()&&S.rig.st==='up',h=[H.L,H.R];
 if(act){FGX.cd-=dt;if(Math.abs(h[0].vl)<1.6&&Math.abs(h[1].vl)<1.6&&FGX.cd<=0)FGX.arm=true;
  if(FGX.arm&&h[0].flkT>0&&h[1].flkT>0&&h[0].flk!==h[1].flk){const d=h[1].flk>0?1:-1,a=FGX.spT-FGX.spA;h[0].flkT=h[1].flkT=0;FGX.arm=false;FGX.cd=.16;
   if(trkTime(a+6.2832)<12.5&&FGX.spT<19){if(!FGX.spT)FGX.spD=d;FGX.spT+=6.2832;trkPing();}else if(!FGX.spT)pop('TROP BAS POUR TOURNER');}
  if(!h[0].touch&&!h[1].touch)S.rig.grace=Math.max(S.rig.grace,.25);}
 const r=_r.apply(this,arguments);
 if(act&&S.loopReq){if(!FGX.arm)S.loopReq=0;else{const I=S.loop;if(I.type||I.done){const a=(I.type?6.2832-I.ang:0)+6.2832*(FGX.q+1);if(FGX.lp.length+FGX.q<4&&trkTime(a)<12.5){FGX.q++;trkPing();}S.loopReq=0;}FGX.arm=false;FGX.cd=.16;}}
 return r;};}
function trkPing(){FGX.nc=(FGX.nc||0)+1;try{const i=Math.min(FGX.nc,9);pluck(JU_SCALE[i],.1,0,AU&&AU.sfx,.3);sfxWhoosh();}catch(e){}vib(25);}
{const _a=airTick;airTick=function(dt){_a(dt);const I=S.loop;if(I.type&&trkOn()&&(FGX.q||FGX.lp.length))AIRC.loop=clamp((6.2832-I.ang+6.2832*FGX.q)/Math.max(.1,airLeft(.7)*.84),5,17);};}
{const _l=launch;launch=function(){trkReset();FGX.nc=0;const r=_l.apply(this,arguments);FGX.on=trkOn();FGX.arm=false;FGX.cd=.1;return r;};}
/* ---------- rotations, mains, chaîne ---------- */
function trkTick(dt){const T=FGX;if(T.card){const c=T.card;c.a+=dt;if(c.end&&c.a>c.life)T.card=null;}
 if(!S.air||!T.on||!trkOn()){/* fin de rotation visuelle en douceur */const e=T.spT-T.spA;if(Math.abs(e)>.01&&T.spT)T.spA=T.spT-damp(e,0,14,dt);else T.spA=T.spT=0;T.lay=damp(T.lay,0,9,dt);if(T.hist.length)T.hist.splice(0,2);trkWater(dt);return;}
 const I=S.loop,left=airLeft(AIRC.g);
 if(I.done&&!I.type&&T.q>0){T.lp.push(I.done);I.type=I.done;I.done=0;I.ang=0;T.q--;trkPing();}
 if(T.spA<T.spT-.001){const w=clamp((T.spT-T.spA)/Math.max(.08,left*.8),4.5,15),p=Math.floor(T.spA/3.1416);T.spA=Math.min(T.spT,T.spA+w*dt);if(Math.floor(T.spA/3.1416)!==p){try{noise(500,1500,.14,.05,.7);}catch(e){}}if(I.type)T.cork=1;}
 const L=H.L,R=H.R,d=L.r-R.r,two=L.raw&&R.raw;T.layT=two&&Math.abs(d)>.5?T.layT+dt:0;const lay=T.layT>.13&&left>.3&&!I.type;if(lay&&T.lay<.1)T.layS=S.sS||1;T.lay=damp(T.lay,lay?1:0,lay?8:9,dt);if(T.lay>.55)T.layP+=dt;
 const fl=trkFree(L),fr=trkFree(R);if(fl&&fr){T.no+=dt;S.rig.grace=Math.max(S.rig.grace,.3);}else if(fl!==fr)T.one+=dt;
 /* ruban lumineux : bout du mât et nez de la planche */
 if(S.G&&S.basis){const G=S.G,rot=I.type||T.spA<T.spT-.01||T.lay>.3;T.hist.push([V.madd(G.foot,G.m,4.5*(G.sc||1)),V.madd(S.pos,S.basis.Fb,1.25),rot?1:0]);if(T.hist.length>34)T.hist.shift();}
 const C=trkList(false);if(C.length){if(!T.card||T.card.end)T.card={a:0,names:[],v:0,b:0};const c=T.card;if(C.length>c.names.length||C.some((t,i)=>t.n!==c.names[i])){if(C.length>c.names.length&&c.names.length){trkPing();}c.b=1;}c.names=C.map(t=>t.n);c.tg=trkSum(C,S.airH);c.v=damp(c.v,c.tg,14,dt);}
 if(fl&&fr&&left<.45&&!T.warn){T.warn=1;}if(!(fl&&fr))T.warn=0;}
/* sur l'eau : virage sec sur une vague */
function trkWater(dt){const T=FGX;if(S.mode!=='play'||S.air||!trkOn()||S.rig.st!=='up'){T.yh.length=0;return;}T.cut-=dt;const w=S.wv||[0,0,0],sl=Math.hypot(w[1],w[2]),h=T.yh;h.push([S.time,S.yaw,sl]);while(h.length&&S.time-h[0][0]>1.25)h.shift();if(T.cut<=0&&S.u>5.5&&h.length>5){let m=0;for(const q of h)m=Math.max(m,q[2]);if(m>.2&&Math.abs(wrapA(S.yaw-h[0][1]))>1.25){T.cut=4;h.length=0;const nw=trkSeen('CUTBACK',450);trick('CUTBACK',450);spawnSpray(40,true);const F=[Math.sin(S.yaw),Math.cos(S.yaw)];S.vel[0]+=F[0]*1.5;S.vel[2]+=F[1]*1.5;if(nw)trkNew('CUTBACK');}}}
{const _u=update;update=function(dt){_u(dt);if(S.mode==='play'&&!S.freeze&&!(JU.stop>0))trkTick(dt);};}
function trkNew(k){const t=TRKL.find(t=>t[0]===k);earn(40,'',true);saveGame();JU.call={t:'★ NOUVELLE FIGURE : '+k+'  '+trkN()+'/'+TRKL.length,a:0,rec:1};try{[784,988,1319,1568].forEach((f,i)=>tone(f,f,.2,.08,'square',i*.08));}catch(e){}juBurst(34,['#ffd23a','#8fffb0','#ff2a8a']);void t;}
/* ---------- réception ---------- */
{const _t=trick;trick=function(n,p){if(FGX.cap){FGX.cap.push([n,p]);return;}return _t.apply(this,arguments);};
 const _p=pop;pop=function(t){if(FGX.quiet&&!/TURBO|FIGURES/.test(t))return;return _p.apply(this,arguments);};
 const _m=msg;msg=function(t){if(S.air&&trkOn()&&/^(FRONT|BACK)LOOP !$/.test(t))return;return _m.apply(this,arguments);};
 const _l=landing;landing=function(v){if(!FGX.on||!trkOn())return _l.apply(this,arguments);const T=FGX,C=trkList(true),I=S.loop,lr=I.type?6.2832-I.ang-(0):0,late=T.q>0||lr>1.9,sr=T.spT-T.spA,k=AIRC.k,hands=H.L.raw&&H.R.raw,h=S.airH,c0=S.crashes;let bad=false;
  if(T.no>.12&&!hands)S.rig.grace=Math.max(S.rig.grace,.7);
  T.cap=[];let r;try{if(!S.aj&&(T.q>0&&lr>.9||sr>2.7)){bad=true;r=crash('CRASH !',sr>2.7?'ROTATION PAS FINIE':'LOOP PAS FINI');}else r=_l.apply(this,arguments);}finally{}const cap=T.cap;T.cap=null;T.on=false;
  if(bad||late&&S.rig.st!=='up'||S.rig.st!=='up'){return r;}
  for(const[n,p]of cap)if(n==='AIR JIBE')C.push({n,p,k:['AIR JIBE']});
  const base=cap.find(x=>/^SAUT|CHOP/.test(x[0]));if(!C.length){if(base){const nw=trkSeen('SAUT',base[1]);trick(base[0],base[1]);if(nw)trkNew('SAUT');T.plain++;trkTip();}trkReset();return r;}
  /* la note : tout est fini à temps, les deux mains sur la voile, et on amortit pouces en bas */
  const clean=sr<.5&&lr<.5&&hands,q=clean&&v>-4.6&&k>.35?3:clean&&v>-7.5?2:1,mul=[0,.85,1.05,1.3][q],nm=C.map(t=>t.n).join(' + '),pts=Math.round(trkSum(C,h)*mul/10)*10,sc0=ST.score;
  let first=null;for(const t of C)for(const kk of t.k)if(trkSeen(kk,pts)&&!first)first=kk;
  T.quiet=1;try{trick(nm,pts);for(const t of C.slice(1))chalEvent(t.n);for(const t of C)if(/^(DOUBLE|TRIPLE)/.test(t.n))chalEvent(t.k[1]);}finally{T.quiet=0;}
  const got=S.game==='style'&&S.count<=0?Math.round(ST.score-sc0):pts;JU.call=null;
  T.card={a:0,names:C.map(t=>t.n),v:T.card?T.card.v:0,tg:got,q,end:1,life:2.1,b:1,mul};
  if(q===3){flowAdd(18);const F=[Math.sin(S.yaw),Math.cos(S.yaw)];S.vel[0]+=F[0]*1.6;S.vel[2]+=F[1]*1.6;S.vel[1]=Math.max(0,S.vel[1]);JU.rings.push({p:S.pos.slice(),r:1,a:1.2});JU.rings.push({p:S.pos.slice(),r:3,a:1});juBurst(26,['#ffd23a','#8fffb0','#ffffff']);try{[1047,1319,1568,2093].forEach((f,i)=>pluck(f,.1,i*.05,AU&&AU.sfx,.5));noise(160,60,.25,.14,1);}catch(e){}vib([20,20,60]);}
  else if(q===2){flowAdd(8);try{pluck(1047,.1,0,AU&&AU.sfx,.4);pluck(1568,.08,.06,AU&&AU.sfx,.4);}catch(e){}}
  T.plain=0;if(first)trkNew(first);trkReset();return r;};
 const _c=crash;crash=function(){const c=FGX.card;FGX.cap=null;if(c&&!c.end){Object.assign(c,{end:1,life:1.5,a:0,bad:1});}trkReset();FGX.cap=null;return _c.apply(this,arguments);};}
{const _s=start;start=function(){FGX.card=null;FGX.tip=null;FGX.hist=[];FGX.spA=FGX.spT=FGX.lay=0;trkReset();return _s.apply(this,arguments);};}
/* de temps en temps, une idée de figure pas encore faite */
function trkTip(){if(!['free','style'].includes(S.game)||(SAVE.jumpsN||0)<4||FGX.plain%3!==1)return;const o=['FRONTLOOP','UNE MAIN','FLAKA','BACKLOOP','TABLE TOP','SPOCK','DOUBLE LOOP','SANS LES MAINS','CORKSCREW','720'],k=o.find(n=>!SAVE.trk[n]);if(k)FGX.tip={k,t:5,d:TRKL.find(t=>t[0]===k)[2]};}
/* ---------- dessin : rotations du corps entier, rubans ---------- */
{const _k=kinematics;kinematics=function(){FGX.vis=S.mode==='play';try{return _k.apply(this,arguments);}finally{FGX.vis=false;}};
 const _b=boardBasis;boardBasis=function(){const B=_b.apply(this,arguments);if(!FGX.vis||!(FGX.spA||FGX.lay>.01))return B;
  const rot=(a,b,t)=>{const c=Math.cos(t),s=Math.sin(t);return[V.add(V.mul(a,c),V.mul(b,s)),V.sub(V.mul(b,c),V.mul(a,s))];};let F=B.Fb,R=B.Rb,U=B.Ub;
  const ly=sm01(0,1,FGX.lay)*1.25*(FGX.layS||1);if(ly)[U,R]=rot(U,R,-ly);if(FGX.spA)[F,R]=rot(F,R,FGX.spA*FGX.spD);return Object.assign(B,{Fb:F,Rb:R,Ub:U});};}
{const _d=skyDraw;skyDraw=function(T){_d(T);const h=FGX.hist;if(S.mode!=='play'||h.length<3)return;const C=[['#ff2a8a','#ffd23a'],['#18e0ff','#8fffb0']];if(typeof GLW!=='undefined'&&GLW.p){for(let k=0;k<2;k++){const c0=hx0(C[k][0]),c1=hx0(C[k][1]),A=[],B=[];for(let i=0;i<h.length;i++){const a=i/h.length,r=h[i][2],q=h[i][k],o=h[Math.max(0,i-1)][k],z=h[Math.min(h.length-1,i+1)][k],s=V.norm(V.cross(V.sub(z,o),V.sub(S.cam.eye,q)));A.push([q,(r?.30:.10)*a+.02,(r?.42:.16)*a,r?c1:c0,s]);B.push([q,(r?.055:.022)*a+.008,(r?.95:.45)*a,V.lerp(r?c1:c0,[1,1,1],.45),s]);}glowRib(A);glowRib(B);}return;}
  for(let i=1;i<h.length;i++){const a=i/h.length,r=h[i][2];for(let k=0;k<2;k++)seg(h[i-1][k],h[i][k],(r?.2:.06)*a+.02,(r?.2:.06)*a+.02,hx(C[k][r]),(r?.85:.35)*a,1);}};}
{const _h=skyHUD;skyHUD=function(c,w,h,OR){_h(c,w,h,OR);if(S.mode!=='play'||PH.on)return;const K=FGX.card,T=FGX;c.save();c.textAlign='center';
 if(T.warn){c.font='900 20px '+OR;c.lineWidth=6;c.strokeStyle='rgba(18,4,31,.9)';c.strokeText('REPOSE TES POUCES !',w/2,h*.56);c.fillStyle='#ff3b4a';c.fillText('REPOSE TES POUCES !',w/2,h*.56);}
 if(K){K.b=Math.max(0,(K.b||0)-.06);const out=K.end&&K.a>K.life-.3?(K.life-K.a)/.3:1,drop=K.bad?K.a*K.a*60:0,y=h*.81+drop,nm=K.names.join(' + ');c.globalAlpha=clamp(out,0,1);c.translate(w/2+(K.bad?Math.sin(K.a*50)*4*Math.max(0,1-K.a*2):0),y);if(K.bad)c.rotate(.05*K.a);
  let s=17;c.font='900 '+s+'px '+OR;const mw=w*.56,tw=c.measureText(nm).width;if(tw>mw){s=Math.max(10,s*mw/tw);c.font='900 '+s+'px '+OR;}const bw=Math.min(tw,mw)+34;c.fillStyle='rgba(18,4,31,.62)';c.fillRect(-bw/2,-15,bw,27);c.fillStyle=K.bad?'#ff3b4a':K.q===3?'#ffd23a':'#ff2a8a';c.fillRect(-bw/2,10,bw*(K.end?Math.max(0,1-K.a/K.life):1),2.5);
  c.fillStyle=K.bad?'#ff8a8a':'#fff';c.fillText(nm,0,4);
  if(K.end&&!K.bad)K.v=damp(K.v,K.tg,9,1/60);const v=Math.round((K.end&&Math.abs(K.tg-K.v)<12?K.tg:K.v)/10)*10,sc=1+.35*(K.b||0);c.save();c.translate(0,-31);c.scale(sc,sc);c.font='900 24px '+OR;c.lineWidth=6;c.strokeStyle='rgba(18,4,31,.9)';const t=K.bad?'PERDU':(K.end?'+':'')+v;c.strokeText(t,0,0);c.fillStyle=K.bad?'#ff3b4a':'#ffd23a';c.fillText(t,0,0);c.restore();
  if(K.end&&!K.bad){const a=clamp(K.a/.14,0,1),q=K.q;c.save();c.translate(0,-62);c.rotate(-.05);c.scale(2.2-1.2*a,2.2-1.2*a);c.globalAlpha*=a;c.font='900 '+(q===3?26:18)+'px '+OR;c.lineWidth=7;c.strokeStyle='rgba(18,4,31,.9)';const tx=q===3?'PARFAIT !':q===2?'PROPRE':'LIMITE…';c.strokeText(tx,0,0);c.fillStyle=q===3?'#8fffb0':q===2?'#18e0ff':'#efe2c4';c.fillText(tx,0,0);c.restore();}}
 c.restore();
 if(T.tip&&!S.air&&!K&&S.rig.st==='up'){T.tip.t-=1/60;if(T.tip.t<=0)T.tip=null;else{c.save();c.textAlign='center';c.globalAlpha=clamp(T.tip.t*2,0,1);c.fillStyle='rgba(18,4,31,.7)';c.fillRect(w/2-74,h*.68,148,88);c.font='900 12px '+OR;c.fillStyle='#ffd23a';c.fillText(T.tip.k,w/2,h*.68+17);taGest(c,w/2,h*.68+54,T.tip.k,S.time,1);c.restore();}}};}
/* ---------- carnet de figures ---------- */
{const d=document.createElement('div');d.id='trkP';d.className=$('#opt').className||'ov';d.style.display='none';document.body.appendChild(d);PANELS.push('#trkP');
 const st=document.createElement('style');st.textContent=`#trkP{justify-content:flex-start;align-items:stretch;padding:12px max(16px,env(safe-area-inset-left)) 24px;background:linear-gradient(160deg,#2a0f4a,#12041f)}#trkP .th{display:flex;align-items:center;gap:14px;margin-bottom:10px}#trkP h3{margin:0;font-size:17px;color:#efe2c4}
#trkP .tg{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}#trkP .tc{display:flex;gap:11px;align-items:center;text-align:left;background:rgba(255,42,138,.1);border:1.5px solid #ff2a8a;border-radius:9px;padding:9px 12px}#trkP .tc canvas{width:104px;height:66px;flex:none}#trkP .tc b{display:block;font:900 12px Orbitron,sans-serif;color:#fff}#trkP .tc span{display:block;font:13px/1.3 'Trebuchet MS',sans-serif;color:#e6d8f2;letter-spacing:0;margin-top:2px}#trkP .tc small{display:block;font:700 11px 'Trebuchet MS',sans-serif;color:#ffd23a;letter-spacing:0;margin-top:3px}#trkP .tc.no{border-color:#57406f;background:rgba(255,255,255,.03)}#trkP .tc.no b{color:#b9a6cc}`;document.head.appendChild(st);}
function trkUI(){const d=$('#trkP');d.innerHTML='<div class="th"><button class="small alt" id="tkBack">◂ RETOUR</button><h3>CARNET DE FIGURES · '+trkN()+' / '+TRKL.length+'</h3></div><div class="tg">'+TRKL.map(([n])=>{const s=SAVE.trk[n];return'<div class="tc'+(s?'':' no')+'"><canvas width="208" height="132" data-k="'+n+'"></canvas><div><b>'+n+'</b><small>'+(s?'✔ '+s.n+'  ·  '+s.b+' pts':'')+'</small></div></div>';}).join('')+'</div>';d.scrollTop=0;const cv=[...d.querySelectorAll('canvas')];let n=0;(function f(){if(d.style.display==='none'||!cv[0].isConnected)return;if(n++%2===0)for(const e of cv){const r=e.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)continue;const c=e.getContext('2d');c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,104,66);taGest(c,52,34,e.dataset.k,performance.now()/1000,.98);}requestAnimationFrame(f);})();$('#tkBack').onclick=()=>{MN.keep=true;go('#menu');};}
{const J=MTREE.items[0].sub.items;J.splice(2,0,{t:'CARNET DE FIGURES',ic:'🤙',get d(){return trkN()+' sur '+TRKL.length+' réussies · tous les gestes, et tes records';},img:'free',go:()=>{go('#trkP');trkUI();}});}
/* jibe, 360 : déjà dans le moteur, on les note dans le carnet */
{const _t=trick;trick=function(n,p){const k=/JIBE AU PLANING|DUCK/.test(n)?'JIBE AU PLANING':/^360/.test(n)?'360 CARVÉ':null;const r=_t.apply(this,arguments);if(k&&!FGX.cap&&S.mode==='play'&&S.game!=='tuto'&&trkSeen(k,p))trkNew(k);return r;};}
