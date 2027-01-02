/* ================= JUICE : sensations, effets, sons, récompenses ================= */
const JU={stop:0,prevAir:false,prevP:0,combo:0,comboT:0,comboPts:0,call:null,fly:[],parts:[],rings:[],roll:0,rec:{},dol:[],dolT:3,lastLand:0,pulse:0,an:null,fd:null,lp:null};
const JU_CALL=['NICE !','SICK !','RADICAL !','TUBULAR !','GNARLY !!','TOTALLY AWESOME !!!'];
const JU_SCALE=[523,587,659,784,880,1047,1175,1319,1568,1760,2093];
/* ---------- 1. arrêt sur image + ralenti aux grosses réceptions ---------- */
function juBig(n,p){return p>=600||/LOOP|AIR JIBE|COMBO/.test(n)||(/^SAUT/.test(n)&&S.airH>3);}
{const _u=update;update=function(dt){if(JU.stop>0&&S.mode==='play'){JU.stop-=dt;S.time+=0;return;}_u(dt);juTick(dt);};}
/* ---------- combo, annonces, notes qui montent ---------- */
{const _t=trick;trick=function(n,p){const r=_t(n,p);if(S.mode!=='play'||S.game==='tuto'||S.game==='sim')return r;
 JU.combo++;JU.comboT=4.5;JU.comboPts+=p;const k=Math.min(JU.combo-1,JU_SCALE.length-1);try{pluck(JU_SCALE[k],.09,0,AU&&AU.sfx,.35);if(JU.combo>=3)pluck(JU_SCALE[k]*1.5,.05,.06,AU&&AU.sfx,.3);}catch(e){}
 if(JU.combo>=2){const c=JU_CALL[Math.min(JU.combo-2,JU_CALL.length-1)];JU.call={t:c,a:0};}
 /* le score s'envole du rider vers le compteur */
 JU.fly.push({t:'+'+p,a:0,from:null});
 if(juBig(n,p)){JU.stop=.07;if(typeof FX!=='undefined'&&CFG.slowmo)FX.slowT=Math.max(FX.slowT||0,.55);S.shake=Math.max(S.shake,.35);juBurst(18,['#ff2a8a','#18e0ff','#efe2c4']);}
 return r;};}
{const _c=crash;crash=function(){if(JU.combo>=2){JU.call={t:'COMBO PERDU…',a:0,bad:1};try{tone(392,196,.35,.08,'sawtooth');}catch(e){}}JU.combo=0;JU.comboPts=0;JU.comboT=0;return _c.apply(this,arguments);};}
function juComboEnd(){if(JU.combo>=3){const cash=JU.combo*15;earn(cash,'COMBO ×'+JU.combo);try{sfxFanfare();}catch(e){}juBurst(24,['#ffd23a','#ff2a8a']);}JU.combo=0;JU.comboPts=0;}
/* ---------- boucle : réceptions, planing, records, caméra ---------- */
function juTick(dt){if(S.mode!=='play'){JU.prevAir=S.air;return;}const sp=Math.hypot(S.vel[0],S.vel[2]),kn=sp*1.944;
 if(JU.comboT>0){JU.comboT-=dt;if(JU.comboT<=0)juComboEnd();}
 /* gerbe d'eau à la réception, proportionnelle au saut */
 if(JU.prevAir&&!S.air&&!(LVL&&LVL.only==='sky')){const h=JU.airMax||0;if(h>.6){spawnSpray(Math.min(70,10+h*9),true);if(h>2.5){JU.rings.push({p:S.pos.slice(),r:1,a:1});try{sfxSplash(Math.min(1.4,.5+h*.12));}catch(e){}}}JU.airMax=0;}
 if(S.air)JU.airMax=Math.max(JU.airMax||0,S.airH||0);
 if(!JU.prevAir&&S.air){try{sfxWhoosh();}catch(e){}}
 JU.prevAir=S.air;
 /* passage au planing : étincelles + whoosh */
 if(JU.prevP<.6&&S.p>=.6&&sp>5&&(S.game!=='tuto'||TUT.i===7&&TUT.live)){juBurst(14,['#ff2a8a','#ffb13b']);try{sfxWhoosh();tone(660,1320,.25,.05,'sine');}catch(e){}SAVE.nPl=(SAVE.nPl||0)+1;if(SAVE.nPl<7)JU.call=JU.call||{t:'PLANING !',a:0,small:1};}
 JU.prevP=S.p;
 /* records en direct */
 const st=SAVE.stats||{};if(JU.rec.v==null){JU.rec.v=st.vmax||0;JU.rec.j=st.jump||0;JU.rec.vd=0;JU.rec.jd=0;}
 if(JU.rec.v>5&&kn>JU.rec.v+.3&&!S.air&&!JU.rec.vd){JU.rec.vd=1;juRecord('🏁 NOUVEAU RECORD DE VITESSE : '+kn.toFixed(1)+' NDS');}
 if(JU.rec.j>1&&S.air&&S.airH>JU.rec.j+.2&&!JU.rec.jd){JU.rec.jd=1;juRecord('🚀 NOUVEAU RECORD DE HAUTEUR !');}
 /* animaux : dauphins quand on file vite sur l'eau */
 if(!(LVL&&LVL.only==='sky')&&sp>8){JU.dolT-=dt;if(JU.dolT<=0){JU.dolT=6+Math.random()*8;const F=[Math.sin(S.yaw),Math.cos(S.yaw)],sd=Math.random()<.5?1:-1,R=[-F[1]*sd,F[0]*sd];
  const seul=LVL&&(LVL.id==='fjord'||LVL.id==='leman'),ec=LVL&&LVL.id==='fjord'?6:0;for(let i=0;i<(seul?1:1+Math.floor(Math.random()*3));i++)JU.dol.push({x:S.pos[0]+R[0]*(7+ec+i*2)+F[0]*(4+ec*2+i*3),z:S.pos[2]+R[1]*(7+ec+i*2)+F[1]*(4+ec*2+i*3),dx:F[0],dz:F[1],v:sp*.95,t:-i*.35,d:1.3});}}
 for(const d of JU.dol){d.t+=dt;d.x+=d.dx*d.v*dt;d.z+=d.dz*d.v*dt;}JU.dol=JU.dol.filter(d=>d.t<d.d*3);
 for(const r of JU.rings){r.r+=dt*14;r.a-=dt*1.4;}JU.rings=JU.rings.filter(r=>r.a>0);}
function juRecord(t){JU.call={t,a:0,rec:1};try{[784,988,1175,1568].forEach((f,i)=>tone(f,f,.22,.09,'square',i*.07));}catch(e){}vib([20,30,20,30,60]);juBurst(30,['#ffd23a','#18e0ff','#ff2a8a']);}
function juBurst(n,cols){if(JU.parts.length>260)JU.parts.splice(0,JU.parts.length-260);for(let i=0;i<n;i++){const a=Math.random()*6.283,v=.25+Math.random()*.6;JU.parts.push({x:.5,y:.55,vx:Math.cos(a)*v,vy:Math.sin(a)*v-.3,a:1,c:cols[i%cols.length],s:2+Math.random()*3});}}
/* ---------- caméra qui s'incline dans le carve + zoom arrière avec la vitesse ---------- */
{const _c=updateCam;updateCam=function(dt){_c(dt);if(S.mode!=='play'||CINE.on||!dt)return;const tg=clamp(-S.omega*.05*Math.max(S.p,.2),-.13,.13),nr=damp(JU.roll,tg,4,dt);S.cam.roll+=nr-JU.roll;JU.roll=nr;
 const sp=Math.hypot(S.vel[0],S.vel[2]);S.cam.fov+=clamp((sp-11)/8,0,1)*5*(1-Math.exp(-2.5*dt));};}
/* ---------- passage de porte / checkpoint : anneau lumineux ---------- */
{const _p=pop;pop=function(t,big){if(typeof t==='string'&&/PORTE|CHECKPOINT|BOUÉE|TOUR \d|🔁/.test(t)&&S.mode==='play'){JU.rings.push({p:S.pos.slice(),r:2,a:1,c:'#18e0ff'});JU.flash=1;try{tone(880,1760,.18,.06,'triangle');}catch(e){}}return _p(t,big);};}
/* ---------- rendu 3D : anneaux, dauphins ---------- */
{const _d=skyDraw;skyDraw=function(T){_d(T);for(const r of JU.rings){const y=waveH(r.p[0],r.p[2],T)+.1;skyRing(r.p[0],y,r.p[2],r.r,hx(r.c||'#efe2c4'),Math.max(0,r.a)*.8,T);}
 for(const d of JU.dol){if(d.t<0)continue;if(window.dolDraw){dolDraw(d,T);continue;}const u=(d.t%d.d)/d.d,jump=d.t<d.d*2,y=jump?Math.sin(u*Math.PI)*1.6-.3:-.6,pitch=jump?Math.cos(u*Math.PI)*.9:0,F=[d.dx,0,d.dz],h=waveH(d.x,d.z,T),
  b=[d.x-F[0]*.9,h+y-pitch*.7,d.z-F[2]*.9],f=[d.x+F[0]*.9,h+y+pitch*.7,d.z+F[2]*.9];if(y>-.4){seg(b,f,.32,.36,hx('#5a6a80'),1,.05);seg(V.lerp(b,f,.45),[d.x,h+y+.45,d.z],.06,.12,hx('#4a5870'),1,.05);seg(b,V.add(b,[-F[0]*.4,.25-pitch*.3,-F[2]*.4]),.08,.18,hx('#4a5870'),1,.05);}}};}
/* ---------- HUD : lignes de vitesse, vignette, annonces, score qui vole, jauge de combo, particules ---------- */
{const _h=skyHUD;skyHUD=function(ctx,w,h,OR){_h(ctx,w,h,OR);if(S.mode!=='play'){JU.parts.length=0;return;}const dt=1/60,sp=Math.hypot(S.vel[0],S.vel[2]),kn=sp*1.944;ctx.save();
 /* vignette + lignes de vitesse au-delà de 25 nœuds */
 const sv=clamp((kn-25)/12,0,1);if(sv>0){const g=ctx.createRadialGradient(w/2,h/2,Math.min(w,h)*.35,w/2,h/2,Math.max(w,h)*.7);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(20,0,40,'+(.45*sv)+')');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  ctx.strokeStyle='rgba(255,255,255,'+(.35*sv)+')';ctx.lineWidth=1.2;for(let i=0;i<Math.round(14*sv);i++){const a=Math.random()*6.283,r0=Math.max(w,h)*(.32+Math.random()*.1),r1=r0+30+Math.random()*60;ctx.beginPath();ctx.moveTo(w/2+Math.cos(a)*r0,h/2+Math.sin(a)*r0);ctx.lineTo(w/2+Math.cos(a)*r1,h/2+Math.sin(a)*r1);ctx.stroke();}}
 if(JU.flash>0){ctx.fillStyle='rgba(24,224,255,'+(JU.flash*.18)+')';ctx.fillRect(0,0,w,h);JU.flash-=dt*3;}
 /* particules écran */
 for(const p of JU.parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=.6*dt;p.a-=dt*1.1;ctx.globalAlpha=Math.max(0,p.a);ctx.fillStyle=p.c;ctx.fillRect(p.x*w-p.s/2,p.y*h-p.s/2,p.s,p.s);}ctx.globalAlpha=1;JU.parts=JU.parts.filter(p=>p.a>0);
 /* score qui s'envole du rider vers le compteur (haut gauche) */
 const rp=mpProj([S.pos[0],S.pos[1]+2,S.pos[2]],w,h)||[w/2,h*.55];for(const f of JU.fly){if(!f.from)f.from=rp.slice();f.a+=dt*1.3;const u=Math.min(1,f.a),e=u*u*(3-2*u),x=f.from[0]+(60-f.from[0])*e,y=f.from[1]-40*Math.sin(u*Math.PI)+(30-f.from[1])*e;
  ctx.font='900 '+Math.round(16-6*u)+'px '+OR;ctx.fillStyle='rgba(255,210,58,'+(1-u*.6)+')';ctx.textAlign='center';ctx.fillText(f.t,x,y);if(u>=1&&!f.done){f.done=1;JU.bump=1;}}JU.fly=JU.fly.filter(f=>f.a<1.05);
 if(JU.bump>0){ctx.font='900 '+Math.round(12+JU.bump*10)+'px '+OR;ctx.fillStyle='#ffd23a';ctx.textAlign='left';ctx.globalAlpha=JU.bump;ctx.fillText('★',44,30);ctx.globalAlpha=1;JU.bump-=dt*2.5;}
 /* jauge de combo */
 if(JU.combo>=2&&S.game!=='style'){const x=Math.max(90,w*.16),y=h*.42,ww=110,fr=clamp(JU.comboT/4.5,0,1);ctx.textAlign='center';ctx.font='900 '+(20+Math.min(JU.combo,8)*1.5)+'px '+OR;ctx.fillStyle=JU.combo>=5?'#ffd23a':'#ff2a8a';
  const s=1+.25*Math.max(0,1-(4.5-JU.comboT)*4);ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillText('COMBO ×'+JU.combo,0,0);ctx.restore();
  ctx.fillStyle='rgba(255,255,255,.2)';ctx.fillRect(x-ww/2,y+14,ww,4);ctx.fillStyle=fr<.3?'#ff3b4a':'#18e0ff';ctx.fillRect(x-ww/2,y+14,ww*fr,4);}
 /* annonces NICE / SICK / RADICAL / TUBULAR / records */
 if(JU.call){const c=JU.call;c.a+=dt;const life=c.rec?2.6:c.small?1.05:1.4;if(c.a>life)JU.call=null;else{const t=c.t.replace(/[\p{Extended_Pictographic}\uFE0F]/gu,'').trim(),i=clamp(c.a/.16,0,1),e=1-Math.pow(1-i,3),al=c.a>life-.3?(life-c.a)/.3:1;ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.globalAlpha=al*e;
  if(c.rec){/* ruban */const y=h*.245;let s=17;ctx.font='900 '+s+'px '+OR;let tw=ctx.measureText(t).width;if(tw>w*.62){s*=w*.62/tw;ctx.font='900 '+s+'px '+OR;tw=w*.62;}const bw=(tw/2+70)*e,g=ctx.createLinearGradient(w/2-bw,0,w/2+bw,0);g.addColorStop(0,'rgba(13,7,34,0)');g.addColorStop(.28,'rgba(13,7,34,.72)');g.addColorStop(.72,'rgba(13,7,34,.72)');g.addColorStop(1,'rgba(13,7,34,0)');ctx.fillStyle=g;ctx.fillRect(w/2-bw,y-17,bw*2,34);const l=ctx.createLinearGradient(w/2-bw,0,w/2+bw,0);l.addColorStop(0,'rgba(255,210,58,0)');l.addColorStop(.5,'rgba(255,210,58,1)');l.addColorStop(1,'rgba(255,210,58,0)');ctx.fillStyle=l;ctx.fillRect(w/2-bw,y-17,bw*2,1.6);ctx.fillRect(w/2-bw,y+15.4,bw*2,1.6);ctx.fillStyle='#fff';ctx.fillText(t,w/2+(1-e)*-30,y+.5);}
  else{/* exclamation au-dessus du rider */const s=c.small?18:32,q=i<1?1.5-.5*e:1;ctx.translate(w/2,h*.245);ctx.scale(q,q);ctx.font='900 '+s+'px '+OR;ctx.shadowColor='rgba(18,4,31,.9)';ctx.shadowBlur=9;if(c.small)ctx.fillStyle=c.bad?'#ff9aa4':'#fff';else{const g=ctx.createLinearGradient(0,-s*.5,0,s*.5);g.addColorStop(0,'#fff');g.addColorStop(1,c.bad?'#ff6a78':'#ff8ac4');ctx.fillStyle=g;}ctx.fillText(t,0,0);ctx.fillText(t,0,0);}
  ctx.restore();}}
 ctx.restore();};}
/* ---------- musique : étouffée quand on tombe à l'eau (site en https uniquement) ---------- */
function juMusRoute(){if(JU.lp||!AU||!MUS.el||location.protocol!=='https:')return;try{const ac=AU.ac,src=ac.createMediaElementSource(MUS.el),lp=ac.createBiquadFilter(),an=ac.createAnalyser();lp.type='lowpass';lp.frequency.value=20000;an.fftSize=256;src.connect(lp);lp.connect(an);an.connect(ac.destination);JU.lp=lp;JU.an=an;JU.fd=new Uint8Array(an.frequencyBinCount);}catch(e){JU.lp=0;}}
{let t=0;const _u=update;update=function(dt){_u(dt);t-=dt;if(t>0)return;t=.05;if(MUS.el&&!MUS.el.paused)juMusRoute();if(!JU.lp)return;const down=S.mode==='play'&&(S.rig.st==='down'||S.rig.st==='falling'||S.rig.st==='swim'),air=S.mode==='play'&&S.air&&S.airH>2,f=down?520:air?5200:20000;
 try{JU.lp.frequency.setTargetAtTime(f,AU.ac.currentTime,down?.08:.35);}catch(e){}};}
/* ---------- applaudissements du public sur les grosses figures (régate et freestyle) ---------- */
function juApplause(k){if(!AU)return;try{for(let i=0;i<Math.round(22*k);i++)noise(1800+Math.random()*1800,900,.05,.05*k*(1-i/(26*k)),3,i*.045+Math.random()*.03);}catch(e){}}
{const _t=trick;trick=function(n,p){const r=_t(n,p);if(S.mode==='play'&&(S.game==='style'||S.game==='race'||S.game==='free')&&p>=800)juApplause(Math.min(1.5,p/1000));return r;};}
/* ---------- fin de course : pièces qui jaillissent, étoiles qui tombent une à une ---------- */
function juCoins(n){const box=$('#finish');if(!box)return;for(let i=0;i<n;i++){const c=document.createElement('div');c.className='jucoin';c.textContent='🪙';c.style.left=(40+Math.random()*20)+'%';c.style.top='55%';c.style.setProperty('--dx',((Math.random()-.5)*60)+'vw');c.style.setProperty('--dy',(-30-Math.random()*25)+'vh');c.style.animationDelay=(i*.07)+'s';box.appendChild(c);
  setTimeout(()=>{try{smp('coin',.25,1+i*.03)||tone(1320+i*40,1320+i*40,.08,.04,'triangle');}catch(e){}},i*70+500);setTimeout(()=>c.remove(),2400+i*70);}}
function juStars(){const row=[...document.querySelectorAll('#fTab .trow span')].find(s=>/ÉTOILES/.test(s.textContent));if(!row)return;const m=row.textContent.match(/ÉTOILES ([★☆]+)(.*)/);if(!m)return;
 row.innerHTML='ÉTOILES '+[...m[1]].map((c,i)=>'<span class="justar'+(c==='★'?' on':'')+'" style="animation-delay:'+(.5+i*.45)+'s">'+c+'</span>').join('')+m[2];[...m[1]].forEach((c,i)=>{if(c==='★')setTimeout(()=>{try{tone(880*(1+i*.25),880*(1+i*.25),.25,.1,'triangle');}catch(e){}vib(30);},500+i*450);});}
{const _a=animateFinish;animateFinish=function(){const r=_a.apply(this,arguments);setTimeout(juStars,30);if(S.res&&S.res.ok)juCoins(S.res.rank===1?16:10);if(JU.combo>=3)juComboEnd();JU.combo=0;return r;};}
/* ---------- menu : l'illustration pulse au rythme de la musique ---------- */
(function juMenuPulse(){requestAnimationFrame(juMenuPulse);const a=$('#mArt');if(!a||S.mode==='play')return;let e=0;if(JU.an&&DJ.id){JU.an.getByteFrequencyData(JU.fd);for(let i=1;i<6;i++)e+=JU.fd[i];e=e/5/255;}else e=.5+.5*Math.sin(performance.now()/1000*Math.PI*2*(118/60));
 JU.pulse=Math.max(e,JU.pulse*.9);a.style.transform='scale('+(1+.035*Math.pow(JU.pulse,3))+')';a.style.filter='saturate('+(1+.35*JU.pulse)+') brightness('+(1+.12*Math.pow(JU.pulse,2))+')';})();
/* ---------- rider qui lève le poing quand il gagne ---------- */
{const _sf=skyFinish;skyFinish=function(){const r=_sf.apply(this,arguments);if(S.rRank===1)juBurst(40,['#ffd23a','#ff2a8a','#18e0ff']);return r;};}
