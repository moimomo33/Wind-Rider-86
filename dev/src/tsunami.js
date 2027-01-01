/* ================= LA GRANDE VAGUE : course sans fin devant une vague géante =================
   Le rider file au travers vers +x ; le mur d'eau avance derrière, de plus en plus vite. Obstacles, tremplins, anneaux, cassettes. */
const TSU={on:false,wx:-60,v:4,d:0,best:0,t:0,it:[],nx:60,k7:0,hit:0,dead:0,intro:0,gap:60,warn:0,rings:0,mesh:null,lane:0,msgd:0};
{const L={id:'tsunami',name:'LA GRANDE VAGUE',only:'tsu',seed:77,wf:[0,1],sun:[1,.13,-.12],zone:1e7,night:true,sky:['#070318','#2b0f5c','#c02a8c','#ff8a52'],water:['#0c0630','#2c1c7a','#18e0ff'],fog:[.55,.24,.48],fogR:[90,330],
  waves:[[1.57,52,.28,0,1],[1.2,30,.16,1.3,1],[-.5,15,.09,2.1,0],[1.2,8,.04,4,0]],caps:[],ramps:[],var:{a:0,b:0},vents:[],marks:[],mobs:[],start:{pos:[0,0,0],yaw:Math.PI/2},course:[[0,-4e5],[0,-4e5+50]],build(){const e=new GB();e.obox(0,-50,0,1,1,1,0,hx('#000000'));return e.mesh();}};
 LEVELS.push(L);levelPrep(L);L.aur=.5;}
const TSU_LV=LEVELS.length-1;SAVE.tsu=SAVE.tsu||{best:0,runs:0};
function tsuMesh(){/* profil de la vague (x vers l'avant, y) extrudé en z, avec crête qui déferle */
 const P=[[-46,0],[-30,5],[-17,13],[-8,20.5],[-2,24.5],[3.2,25.6],[7.4,24.2],[9.4,21.4],[8.2,20.2],[5.2,21.3],[2,20.2],[-1.2,16],[-2.6,11],[-2,6],[.6,2.2],[5,.3]],C=['#170a4a','#1d1060','#27187a','#342294','#5a4ac0','#f3f6ff','#ffffff','#e6f7ff','#bfeaff','#7ccdf2','#3c7fd6','#2f55b8','#28409c','#223284','#4a86d8','#dff6ff'].map(hx);
 const b=new GB(),Z=[];for(let z=-170;z<=170;z+=10)Z.push(z);const r=rng(9),J=Z.map(()=>.82+r()*.36);
 const pt=(i,j)=>{const k=J[j],p=P[i];return[p[0]*(i>4&&i<11?.8+k*.25:1)+(i>=4?(k-1)*6:0),p[1]*(i===0||i===15?1:.86+k*.16),Z[j]+(i%2?2.5:0)];};
 for(let i=0;i<P.length-1;i++)for(let j=0;j<Z.length-1;j++){const s=.9+.2*((i*7+j*3)%5)/4;b.quad(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),V.mul(C[i],s));}
 return b.mesh();}
function tsuStart(){S.camp=null;S.daily=null;S.lv=TSU_LV;S.wl=1;S.game='tsu';S.from='#menu';start();}
function tsuInit(){Object.assign(TSU,{on:true,wx:-52,v:3.6,d:0,best:SAVE.tsu.best||0,t:0,it:[],nx:70,k7:0,hit:0,dead:0,dc:0,intro:3.4,gap:52,warn:0,rings:0,lane:0,msgd:0,rec:0});
 LVL.ramps.length=0;S.pos=[0,0,0];S.yaw=Math.PI/2;S.vel=[3,0,0];S.u=3;AI.length=0;RIV.on=false;S.count=0;Object.assign(S.rig,{st:'up',t:0,th:.9,phi:0,psi:.05,psiV:0,grace:6});S.best=null;
 SAVE.tsu.runs++;if(!TSU.mesh)TSU.mesh=tsuMesh();while(TSU.nx<330)tsuSpawn();pop('🌊 LA GRANDE VAGUE ARRIVE… FILE !',true);try{sfxThunder();}catch(e){}gameUI();}
{const _s=start;start=function(){const g=S.game;const r=_s.apply(this,arguments);TSU.on=false;if(g==='tsu'&&LVL.only==='tsu')tsuInit();return r;};}
{const _t=toMenu;toMenu=function(){TSU.on=false;if(S.game==='tsu'){S.game='free';S.lv=0;}return _t.apply(this,arguments);};}
/* ---------- génération : des rangées avec toujours un passage libre ---------- */
function tsuSpawn(){const x=TSU.nx,lvl=clamp(x/2200,0,1),R=Math.random,add=o=>TSU.it.push(o);TSU.lane=clamp(TSU.lane+(R()-.5)*34,-46,46);const c=S.pos[2]+TSU.lane,k=R();
 if(k<.16){LVL.ramps.push({x,z:c,dx:1,dz:0});for(let i=0;i<4;i++)add({k:'k7',x:x+13+i*6,z:c,y:3.6+Math.sin((i+1)/5*3.14)*2.6});}
 else if(k<.34){for(let i=0;i<4;i++)add({k:'k7',x:x+i*8,z:c+Math.sin(i*.9)*5,y:1.4});}
 else if(k<.46)add({k:'ring',x,z:c,r:4.6});
 const n=1+Math.floor(R()*(1.4+lvl*3.2));for(let i=0;i<n;i++){let z=c+(R()<.5?-1:1)*(11+R()*34),t=R();add({k:t<.34?'rock':t<.62?'box':t<.84?'buoy':'boat',x:x+(R()-.5)*16,z,a:R()*6.28,r:t<.34?3.4:t<.62?2.6:t<.84?1.3:4,s:.8+R()*.5,mv:t>=.62&&t<.84&&lvl>.25?(R()-.5)*5:0});}
 TSU.nx+=30-lvl*9+R()*10;}
function tsuDiff(){return[.86,1,1.14][CFG.diff];}
function tsuTick(dt){const P=S.pos,T=TSU;if(T.dead>0){T.dead+=dt;T.wx+=dt*5.5;S.vel=[S.vel[0]*.97,S.vel[1],S.vel[2]*.97];if(T.dead>1.9)tsuEnd();return;}
 if(T.intro>0)T.intro-=dt;T.t+=dt;T.d=Math.max(T.d,P[0]);
 /* la vague accélère, et ne se laisse jamais distancer de trop loin */
 const vt=(3.6+Math.min(7.2,T.t*.042))*tsuDiff();T.v=vt;T.wx+=vt*dt;const lash=(70-Math.min(24,T.t*.16))*[1.25,1,.92][CFG.diff];if(P[0]-T.wx>lash)T.wx=P[0]-lash;T.gap=P[0]-T.wx-8;
 if(T.gap<0){T.dead=.01;dropSail('',-1);S.msg='';S.msgT=0;S.shake=1;S.flash=.8;try{sfxCrash();sfxSplash(1.4);sfxThunder();}catch(e){}vib([200,60,300]);return;}
 if(T.gap<30){const k=1-T.gap/30;S.shake=Math.max(S.shake,.12+k*.22);T.warn-=dt;if(T.warn<=0){T.warn=.34+T.gap*.02;vib(Math.round(20+k*40));try{tone(58+k*20,40,.3,.22*k+.05,'sine');noise(260,90,.35,.1*k,.6);}catch(e){}}if(Math.random()<k*dt*40)for(let i=0;i<3;i++)S.spray.push({p:[P[0]-5-Math.random()*6,3+Math.random()*7,P[2]+(Math.random()-.5)*16],v:[7+Math.random()*5,-1,(Math.random()-.5)*3],t:0,life:.9,s:.12});}
 while(T.nx<P[0]+300)tsuSpawn();
 if(T.hit>0)T.hit-=dt;
 for(const o of T.it){if(o.mv){o.z+=o.mv*dt;if(Math.abs(o.z-P[2])>60)o.mv=-o.mv;}if(o.done)continue;const dx=P[0]-o.x,dz=P[2]-o.z;
  if(o.k==='k7'){if(Math.abs(dx)<2.6&&Math.abs(dz)<2.4&&Math.abs(P[1]+1.2-o.y)<2.6){o.done=1;T.k7++;flowAdd(4);try{pluck(JU_SCALE[T.k7%JU_SCALE.length],.1,0,AU&&AU.sfx,.3);}catch(e){}vib(10);}}
  else if(o.k==='ring'){if(Math.abs(dx)<2&&Math.abs(dz)<o.r){o.done=1;T.rings++;flowAdd(22);S.vel[0]+=4.5;JU.flash=1;JU.call={t:'TURBO !',a:0,small:1};try{sfxWhoosh();tone(660,1760,.25,.07,'triangle');}catch(e){}}}
  else if(T.hit<=0&&P[1]<(o.k==='buoy'?1.4:2.8)&&dx*dx+dz*dz<(o.r+.9)*(o.r+.9)){T.hit=1.3;const d=Math.hypot(dx,dz)||1;S.vel[0]*=.38;S.vel[2]=S.vel[2]*.4+dz/d*4;S.pos[2]+=dz/d*1.4;S.shake=.6;FLOW.v=Math.max(0,FLOW.v-20);JU.combo=0;try{sfxCrash();}catch(e){}vib([70,30,70]);pop('AÏE !');}}
 T.it=T.it.filter(o=>o.x>T.wx-10&&!o.done);for(let i=LVL.ramps.length-1;i>=0;i--)if(LVL.ramps[i].x<T.wx-10)LVL.ramps.splice(i,1);
 const km=Math.floor(T.d/500);if(km>T.msgd){T.msgd=km;pop('📏 '+km*500+' M !',true);earn(25*km,'',true);try{sfxDing();}catch(e){}}
 if(T.best>100&&T.d>T.best&&!T.rec){T.rec=1;juRecord('🌊 NOUVEAU RECORD : '+Math.round(T.best)+' M DÉPASSÉS !');}}
{const _u=update;update=function(dt){_u(dt);if(TSU.on&&S.game==='tsu'&&S.mode==='play'&&!REP.on&&!S.freeze)tsuTick(dt);};}
/* pas de replay de chute ici : la vague n'attend pas */
{const _r=repStart;repStart=function(){if(TSU.on){REP.pend=0;return;}return _r.apply(this,arguments);};}
function tsuEnd(){TSU.on=false;S.mode='finish';PT.clear();gameUI();const T=TSU,d=Math.round(T.d),rec=d>(SAVE.tsu.best||0);const cash=Math.round(d*.16+T.k7*6+T.rings*15);if(rec)SAVE.tsu.best=d;SAVE.tsu.k7=Math.max(SAVE.tsu.k7||0,T.k7);earn(cash,'',true);saveGame();
 S.res={ok:rec||d>600,rank:0};$('#fT').textContent=rec?'🌊 NOUVEAU RECORD !':'🌊 ENGLOUTI !';$('#ftime').textContent=d+' M';$('#fbest').textContent=rec?'TU AS TENU '+fmt(T.t)+' DEVANT LA GRANDE VAGUE':'RECORD : '+SAVE.tsu.best+' M';
 const rk=d<300?'🐚 BIGORNEAU':d<700?'🦀 CRABE PRESSÉ':d<1300?'🐬 DAUPHIN':d<2200?'🦈 REQUIN':d<3500?'🐉 DRAGON DES MERS':'👑 LÉGENDE DE LA GRANDE VAGUE';
 $('#fTab').innerHTML=[['GRADE',rk],['TEMPS TENU',fmt(T.t)],['CASSETTES ATTRAPÉES',T.k7],['ANNEAUX TURBO',T.rings],['VITESSE DE LA VAGUE',(T.v*1.944).toFixed(0)+' nds'],['💰 ARGENT GAGNÉ','+'+fmtCash(cash)]].map((r,i)=>'<div class="trow'+(i===0?' me':'')+'"><span>'+r[0]+'</span><b>'+r[1]+'</b></div>').join('')+'<div class="trow"><span style="opacity:.75;font-size:.85em">'+['💡 Reste au travers : c\'est là que tu vas le plus vite.','💡 Garde ton FLOW pour quand la vague est dans ton dos.','💡 Un saut par-dessus un rocher, ça passe !','💡 Les anneaux dorés te donnent un coup de turbo.'][SAVE.tsu.runs%4]+'</span><b></b></div>';
 $('#fRw').textContent='';$('#bNext').style.display='none';show('#finish',1);setTimeout(()=>{try{animateFinish();}catch(e){}},60);if(rec){confetti(110);try{sfxVictory();}catch(e){}}else try{sfxDing();}catch(e){}}
/* ---------- rendu ---------- */
function tsuDraw(T){if(LVL.only!=='tsu'||!TSU.mesh||S.mode==='menu')return;const X=TSU.wx,z=Math.round(S.pos[2]/10)*10,br=1+.035*Math.sin(T*1.7),bx=Math.sin(T*2.3)*.8;
 draw(TSU.mesh,basisM([br,0,0],[0,1+.03*Math.sin(T*2.1),0],[0,0,1],[X+bx,-.4,z]),[1,1,1],1,.28);
 /* lignes néon sur le mur + écume qui saute de la crête */
 for(let i=0;i<5;i++){const y=4+i*4.2,px=[-1.4,-2.6,-2.2,.4,4.6][i];seg([X+px+1.2+bx,y,S.pos[2]-150],[X+px+1.2+bx,y,S.pos[2]+150],.16,.16,hx(i%2?'#ff2a8a':'#18e0ff'),1,1);}
 for(let i=0;i<16;i++){const s=(T*1.3+i*.37)%1,zz=S.pos[2]+((i*37.7+Math.floor(T*1.3+i*.37)*53)%120)-60;const c=[X+8+s*9,24-s*s*20,zz];draw(BOX,basisM([1.3*(1-s*.5),0,0],[0,1.3*(1-s*.5),0],[0,0,1.3],c),[1,1,1],1,.7);}
 for(const o of TSU.it){if(o.done||o.x-S.pos[0]>300)continue;const y=waveH(o.x,o.z,T);
  if(o.k==='k7'){const a=T*2.4+o.x,Cx=Math.cos(a),Sx=Math.sin(a);draw(BOX,basisM([1*Cx,0,-1*Sx],[0,.64,0],[Sx*.2,0,Cx*.2],[o.x,o.y+y*.5,o.z]),hx('#ffd23a'),1,.75);draw(BOX,basisM([.7*Cx,0,-.7*Sx],[0,.26,0],[Sx*.26,0,Cx*.26],[o.x-Sx*.03,o.y+y*.5+.08,o.z-Cx*.03]),hx('#ff2a8a'),1,.75);}
  else if(o.k==='ring'){let p=null;for(let i=0;i<=16;i++){const a=i/16*6.283,q=[o.x,y+2.6+Math.sin(a)*o.r,o.z+Math.cos(a)*o.r];if(p)seg(p,q,.42,.42,hx((i+Math.floor(T*10))%4<2?'#ffd23a':'#ff8a3a'),1,1);p=q;}}
  else if(o.k==='rock'){for(const[q,h,w,e]of[[0,4.6,4,0],[1.7,2.9,2.6,1],[-1.8,2.2,2.3,2]])draw(TAPER,segM([o.x+Math.cos(o.a+e)*q,y-1,o.z+Math.sin(o.a+e)*q],[o.x+Math.cos(o.a+e)*q*.7,y+h*o.s-.6,o.z+Math.sin(o.a+e)*q*.7],w*o.s,w*o.s),hx(['#5a3f8a','#6a4a9c','#4c347a'][e]),1,.08);skyRing(o.x,y+.15,o.z,o.r+.7,hx('#ff3b6a'),.9,o.a);}
  else if(o.k==='box'){const ca=Math.cos(o.a),sa=Math.sin(o.a),c=hx(['#c94f3a','#2f8f9f','#c9a23a'][Math.floor(o.a)%3]);draw(BOX,basisM([2.4*ca,0,-2.4*sa],[.12,2.4,0],[6*sa*.8,.5*Math.sin(T+o.x),6*ca*.8],[o.x-3*sa*.8,y+.5,o.z-3*ca*.8]),c,1,.15);skyRing(o.x,y+.15,o.z,o.r+.9,hx('#ff3b6a'),.9,o.a);}
  else if(o.k==='buoy'){draw(TAPER,segM([o.x,y-.4,o.z],[o.x,y+2.4,o.z],1.7,1.7),hx('#ff2a3a'),1,.3);draw(BOX,basisM([.5,0,0],[0,.5,0],[0,0,.5],[o.x,y+2.7,o.z-.25]),hx(Math.sin(T*8+o.x)>0?'#ffe600':'#5a4a00'),1,1);}
  else{const F=[Math.sin(o.a),0,Math.cos(o.a)];seg(V.add(V.madd([o.x,y,o.z],F,-4),[0,.4,0]),V.add(V.madd([o.x,y,o.z],F,4),[0,.9,0]),2.8,1.7,hx('#e8e2f4'),1,.12);seg(V.add(V.madd([o.x,y,o.z],F,-1.6),[0,1.9,0]),V.add(V.madd([o.x,y,o.z],F,.8),[0,1.9,0]),2,1.3,hx('#ff2a8a'),1,.2);skyRing(o.x,y+.15,o.z,o.r+.8,hx('#ff3b6a'),.9,o.a);}}}
{const _d=skyDraw;skyDraw=function(T){_d(T);tsuDraw(T);};}
/* caméra : on montre la vague au départ, puis à la fin */
{const _c=updateCam;updateCam=function(dt){_c(dt);if(LVL.only!=='tsu'||!(S.mode==='play')||PH.on)return;const P=S.pos;
 if(TSU.dead>0){const k=1-Math.exp(-7*dt);if(!TSU.dc){TSU.dc=1;S.cam.eye=[P[0]+12,2.6,P[2]+7];}S.cam.eye=V.lerp(S.cam.eye,[P[0]+27,5.5,P[2]+10],k*.5);S.cam.tgt=V.lerp(S.cam.tgt,[P[0]-4,9,P[2]],k);}
 else if(TSU.intro>1.1){S.cam.eye=[P[0]+11,3.4,P[2]+5];S.cam.tgt=[P[0]-20,9,P[2]-4];TSU.cut=1;}
 else if(TSU.cut){TSU.cut=0;S.cam.eye=[P[0]-7,3.6,P[2]+1];S.cam.tgt=[P[0]+6,1.4,P[2]];}
 else if(TSU.gap<22){/* la crête passe au-dessus de la tête : la caméra se tasse et s'élargit */const k=1-TSU.gap/22;S.cam.fov+=k*9*(1-Math.exp(-2*dt));S.cam.eye[0]=Math.max(S.cam.eye[0],TSU.wx+3.5);}};}
{const _h=skyHUD;skyHUD=function(c,w,h,OR){_h(c,w,h,OR);if(S.game!=='tsu'||S.mode!=='play')return;const T=TSU;c.save();c.textAlign='center';
 if(T.intro>1.1){c.font='900 30px '+OR;c.lineWidth=7;c.strokeStyle='rgba(18,4,31,.85)';c.strokeText('ELLE ARRIVE…',w/2,h*.8);c.fillStyle='#ff2a8a';c.fillText('ELLE ARRIVE…',w/2,h*.8);c.restore();return;}
 c.font='900 26px '+OR;c.fillStyle='#fff';c.fillText(Math.round(T.d)+' M',w/2,84);c.font='700 9px '+OR;c.fillStyle='rgba(239,226,196,.85)';c.fillText('RECORD '+Math.round(Math.max(T.best,T.d))+' M   ·   📼 '+T.k7,w/2,102);
 if(T.dead<=0){const g=Math.max(0,T.gap),k=clamp(1-g/80,0,1),bw=Math.min(240,w*.32),x=w/2-bw/2,y=138;c.fillStyle='rgba(10,4,24,.6)';c.fillRect(x-4,y-5,bw+8,10);c.fillStyle=g<15?'#ff3b4a':g<35?'#ffd23a':'#18e0ff';c.fillRect(x,y-2,bw*k,4);c.font='18px sans-serif';c.fillText('🌊',x+bw*k,y);c.font='900 11px '+OR;c.fillStyle=g<15?(Math.sin(S.time*14)>0?'#ff3b4a':'#fff'):'#fff';c.fillText(g<15?'LA VAGUE EST SUR TOI !':'VAGUE À '+Math.round(g)+' M',w/2,y-16);
  if(g<30){const a=(1-g/30)*.55,G=c.createLinearGradient(0,0,0,h*.55);G.addColorStop(0,'rgba(20,10,80,'+a+')');G.addColorStop(1,'rgba(20,10,80,0)');c.fillStyle=G;c.fillRect(0,0,w,h*.55);}}
 else{const a=clamp((T.dead-.9)/.9,0,1);c.fillStyle='rgba(225,245,255,'+a+')';c.fillRect(0,0,w,h);}
 c.restore();};}
/* la musique : on force un morceau nerveux s'il existe */
{const J=MTREE.items.find(x=>x.t==='JOUER');J.sub.items.splice(2,0,{t:'LA GRANDE VAGUE',ic:'🌊',d:'Une vague géante te poursuit. Tiens le plus loin possible !',img:'sky',go:tsuStart});J.d='Carrière, mode libre, La Grande Vague, Sky Race, école, multijoueur';}
{const _f=freeUI;freeUI=function(){if(S.game==='tsu')S.game='free';return _f.apply(this,arguments);};}
mnRender();

{const _g=gameUI;gameUI=function(){const r=_g.apply(this,arguments);if(S.game==='tsu'&&S.mode==='play')$('#flipBtn').style.display='none';const b=$('#flowBtn');if(b&&S.mode!=='play')b.style.display='none';return r;};}
/* ---------- carte « nouveautés » : une seule fois, pour ceux qui jouaient déjà ---------- */
function newsShow(){const d=document.createElement('div');d.id='misCard';d.className='show';d.style.display='flex';d.style.zIndex=50;d.innerHTML='<div class="mc-in" style="max-width:560px"><small>VERSION 9</small><h2>🌊 LA GRANDE MISE À JOUR</h2><div style="text-align:left;font:13px/1.55 \'Trebuchet MS\',sans-serif;letter-spacing:0">🌊 <b>LA GRANDE VAGUE</b> : une vague géante te poursuit, tiens le plus loin possible<br>⚡ <b>FLOW</b> : ride bien, remplis l\'éclair, déclenche-le<br>📼 <b>30 cassettes de Danny</b> cachées en freeride<br>📻 <b>Défis de Roxy</b> : requin, hélico, OVNI…<br>🌌 <b>Ambiances</b> : aube, plein jour, nuit néon, crépuscule<br>🎬 <b>Cinématiques 3D</b> avec les personnages du jeu</div><button class="mbig" id="nwOk" style="margin:12px auto 0;display:block;text-align:center">ALLONS-Y ▸</button></div>';const old=$('#misCard');if(old)old.remove();document.body.appendChild(d);$('#nwOk').onclick=()=>{d.remove();SAVE.news=9;saveGame();};}
{const _g=go;go=function(t){const r=_g.apply(this,arguments);if(t==='#menu'&&SAVE.intro&&SAVE.news!==9&&(SAVE.career>0||Object.keys(SAVE.best||{}).length))setTimeout(()=>{if(getComputedStyle($('#menu')).display!=='none'&&!CINE.on&&!$('#nwOk'))newsShow();},500);else if(t==='#menu'&&!SAVE.news){SAVE.news=9;}return r;};}
mnRender();
