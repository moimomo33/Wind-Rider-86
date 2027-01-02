/* ================= LA VAGUE DU SIÈCLE : une vraie vague géante en relief, à surfer le plus longtemps possible =================
   La vague avance vers +x ; elle déferle le long de la crête vers −z (la mousse poursuit le rider).
   s = x − crête (positif : la face, devant) ; q = z − mousse (négatif : la face lisse, devant la mousse). */
const TSU={on:false,t:0,c:4,vp:6,it:[],nz:0,lane:9,k7:0,hp:3,inv:0,hit:0,dead:0,dc:0,intro:0,tube:0,tubeT:0,tubeB:0,late:0,best:0,rings:0,msgd:0,rec:0,why:'',goalOk:0,d:0,s:8,q:-20,lip:null};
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
function tsuStart(){S.camp=null;S.daily=null;S.lv=TSU_LV;S.wl=1;S.game='tsu';S.from='#menu';start();}
const TSUH=()=>Math.atan2(TSU.c,-TSU.vp);
function tsuInit(){Object.assign(TSU,{on:true,t:0,c:4,vp:6,it:[],nz:-70,lane:16,k7:0,hp:3,inv:3,pump:.6,hit:0,dead:0,dc:0,intro:3.2,tube:0,tubeT:0,tubeB:0,late:0,best:SAVE.tsu.time||0,rings:0,msgd:0,rec:0,why:'',goalOk:0,d:0});
 LVL.ramps.length=0;Object.assign(BIGW,{on:1,x:-17,z:24,a:4,c:4,vp:6});S.pos=[0,0,0];S.yaw=TSUH();S.vel=[4,0,-6];S.u=7;S.p=1;AI.length=0;RIV.on=false;S.count=0;S.pos[1]=waveH(0,0,S.time);Object.assign(S.rig,{st:'up',t:0,th:.9,phi:0,psi:.05,psiV:0,grace:6});S.best=null;
 SAVE.tsu.runs++;if(!TSU.lip)TSU.lip=tsuLip();while(TSU.nz>-230)tsuSpawn();pop('🌊 LA VAGUE DU SIÈCLE',true);try{sfxThunder();}catch(e){}gameUI();}
{const _s=start;start=function(){const g=S.game;BIGW.on=0;const r=_s.apply(this,arguments);TSU.on=false;if(g==='tsu'&&LVL.only==='tsu'&&!BR.on)tsuInit();return r;};}
{const _t=toMenu;toMenu=function(){TSU.on=false;BIGW.on=0;if(S.game==='tsu'){S.game='free';S.lv=0;}return _t.apply(this,arguments);};}
{const _l=launchStage;launchStage=function(){BIGW.on=0;TSU.on=false;return _l.apply(this,arguments);};}
/* cinématique d'avant l'épreuve : le mur d'eau approche à l'horizon */
{const _c=cineStage;cineStage=function(e){const r=_c.apply(this,arguments);if(CAREER[e].g==='tsu'){if(!TSU.lip)TSU.lip=tsuLip();TSU.it=[];TSU.dead=1;Object.assign(BIGW,{on:1,x:S.pos[0]-95,z:S.pos[2]+20,a:20,c:0,vp:0});}return r;};const _t=cineTick;cineTick=function(dt){_t.apply(this,arguments);if(BIGW.on&&S.mode!=='play'&&BIGW.x<S.pos[0]-48)BIGW.x+=2.4*dt;};const _e=cineEnd;cineEnd=function(){if(S.mode!=='play')BIGW.on=0;return _e.apply(this,arguments);};}
/* ---------- génération : on place les objets LÀ OÙ la face sera quand le rider arrivera ---------- */
function tsuSpawn(){const T=TSU,z=T.nz,R=Math.random,lvl=clamp(T.t/110,0,1),ta=Math.max(0,(S.pos[2]-z)/T.vp),x0=BIGW.x+T.c*ta;T.lane=clamp(T.lane+(R()-.5)*14,8,27);const L=T.lane,add=(k,s,o)=>T.it.push(Object.assign({k,x:x0+s,z,r:2,a:R()*6.28,s:1},o));const k=R();
 if(k<.15){add('ramp',L,{r:3});for(let i=0;i<4;i++)T.it.push({k:'k7',x:x0+L+(i+1)*5*T.c/T.vp,z:z-8-i*6,y:4+Math.sin((i+1)/5*3.14)*2.2});}
 else if(k<.36)for(let i=0;i<4;i++)T.it.push({k:'k7',x:x0+L+i*5*T.c/T.vp+Math.sin(i*.9)*2.5,z:z-i*5,y:1.4});
 else if(k<.5)add('ring',L,{r:3.6});
 const n=T.t<4&&z>-130?0:1+Math.floor(R()*(1.7+lvl*2.6));for(let i=0;i<n;i++){let s=i===0&&R()<.5?T.s+(R()-.5)*4:3+R()*34;if(Math.abs(s-L)<5.8)s=L+(s<L?-1:1)*(5.8+R()*3);if(s<1||s>40)continue;const q=R();
  if(q<.42)add('box',s,{r:2.1});else if(q<.68)add('buoy',s,{r:1.2});else if(q<.88)add('boat',s,{r:3.1,vx:lvl>.3?(R()-.5)*1.6:0});else add('fin',s,{r:1.5,vx:(R()<.5?-1:1)*(1.4+lvl*1.6),s0:s});}
 T.nz-=27-lvl*8+R()*8;}
const tsuDiff=()=>[.86,1,1.12][CFG.diff==null?1:CFG.diff];
function tsuDie(why){const T=TSU;if(T.dead)return;T.dead=.01;T.why=why;dropSail('',-1);S.msg='';S.msgT=0;S.shake=1;S.flash=.7;try{sfxCrash();sfxSplash(1.4);sfxThunder();}catch(e){}vib([200,60,300]);}
function tsuTick(dt){const P=S.pos,T=TSU,B=BIGW;if(T.dead>0){T.dead+=dt;B.x+=B.c*dt;B.z-=B.vp*dt*1.2;S.vel=[lerp(S.vel[0],B.c*1.1,.05),S.vel[1],S.vel[2]*.97];if(T.dead>2.1)tsuEnd();return;}
 if(T.intro>0)T.intro-=dt;T.t+=dt;T.d+=Math.hypot(S.vel[0],S.vel[2])*dt;const D=tsuDiff();
 /* la vague grossit et accélère */
 T.c=(3.9+Math.min(2.6,T.t*.022))*D;T.vp=(5.6+Math.min(4,T.t*.034))*D;B.c=T.c;B.vp=T.vp;B.a=damp(B.a,12+Math.min(8,T.t*.08),.7,dt);B.x+=T.c*dt;B.z-=T.vp*dt;
 if(T.intro>0&&B.z<P[2]+20)B.z=P[2]+20;
 const mxs=40,mxq=46-Math.min(14,T.t*.12);if(P[0]-B.x>mxs)B.x=P[0]-mxs;if(B.z-P[2]>mxq)B.z=P[2]+mxq;
 const s=T.s=P[0]-B.x,q=T.q=P[2]-B.z,path=TSUH();
 /* surf : la pente pousse, la planche garde la ligne ; le téléphone (ou les pouces) règle la trajectoire */
 if(S.rig.st==='down'||S.rig.st==='falling')Object.assign(S.rig,{st:'up',psi:.05,th:.9,phi:0,psiV:0,grace:1.2});S.ovr=0;S.p=Math.max(S.p,.85);
 const fk=frontKey(),hk=HA(fk),th=!SENS.ok&&MAN.steer==null&&hk.held?(hk.l||0):0,st=clamp(S.steerUsed+th*.9+(KEY.ArrowRight?0:0),-1,1);T.st=damp(T.st||0,st,7,dt);
 const want=path-T.st*.85,e=wrapA(want-S.yaw);if(!S.aj){S.omega=damp(S.omega,e*3.2,6,dt);}
 /* vitesse : monter et descendre la pente « pompe » de la vitesse ; rester immobile laisse revenir la mousse */
 const vt=Math.hypot(T.c,T.vp),F=[Math.sin(S.yaw),Math.cos(S.yaw)],v=S.vel[0]*F[0]+S.vel[2]*F[1],slope=clamp(B.a/14,.5,1.3),ds=S.vel[0]-T.c;T.pump=clamp(T.pump+(Math.abs(ds)>.6&&s>2&&s<35&&!S.air?Math.min(3,Math.abs(ds))*.3:-.17)*dt,0,1);
 /* la mousse accélère dès que tu ne pompes plus */if(T.intro<=0)B.z-=(1.15+Math.min(1.1,T.t*.011)-T.pump*3.1-(T.boost>0?2.5:0))*dt;
 const lag=.9-Math.min(.05,T.t*.0006);let tg=vt*(lag+T.pump*.2)+(q>-7?1.1:0)-(s>30?(s-30)*.16:0);if(T.boost>0){T.boost-=dt;tg+=3.6;}
 if(!S.air){const a=clamp((tg-v)*2.8*slope*dt,-9*dt,9*dt);S.vel[0]+=F[0]*a;S.vel[2]+=F[1]*a;/* la pente ramène vers le milieu de la face */const mid=17;S.vel[0]+=clamp((mid-s)*.1,-.5,1.5)*slope*dt*(1-.6*Math.abs(T.st));}
 else S.vel[0]+=(T.c*1.02-S.vel[0])*.5*dt;
 /* mousse, tube, dos de la vague */
 if(q>-1.5&&s<31){tsuDie('LA MOUSSE T\'A RATTRAPÉ');return;}
 if(s<-4){T.late+=dt;if(T.late>.25&&T.late-dt<=.25)pop('⚠ TU PASSES DERRIÈRE : VISE LE BAS !',true);if(T.late>1.7){tsuDie('TU ES PASSÉ DERRIÈRE LA VAGUE');return;}}else T.late=0;
 const inT=q>-16&&q<0&&s>3&&s<22&&!S.air;if(inT){T.tube+=dt;T.tubeT+=dt;FLOW.v=Math.min(100,FLOW.v+dt*9);if(T.tube>.7&&T.tube-dt<=.7){JU.call={t:'DANS LE TUBE !',a:0,small:1};try{sfxWhoosh();}catch(e){}}if(Math.random()<dt*26)S.spray.push({p:[P[0]+Math.random()*3,P[1]+3.4,P[2]+1+Math.random()*3],v:[2,-3,-4],t:0,life:.6,s:.1});T.tubeB=Math.max(T.tubeB,T.tube);}else{if(T.tube>1.2){const g=Math.round(T.tube*12);pop('TUBE '+T.tube.toFixed(1)+' S  +'+g+' $',true);earn(g,'',true);}T.tube=0;}
 const near=clamp(1-(-q-3)/16,0,1);if(near>0){S.shake=Math.max(S.shake,.08+near*.16);T.warn=(T.warn||0)-dt;if(T.warn<=0){T.warn=.42;vib(Math.round(14+near*26));try{tone(54+near*18,38,.3,.16*near+.04,'sine');noise(240,90,.35,.08*near,.6);}catch(e){}}}
 while(T.nz>P[2]-215)tsuSpawn();
 if(T.inv>0)T.inv-=dt;
 for(const o of T.it){if(o.vx){o.x+=o.vx*dt;if(o.k==='fin'&&Math.abs(o.x-B.x-T.c*Math.max(0,(P[2]-o.z)/T.vp)-18)>17)o.vx=-o.vx;}if(o.done)continue;const dx=P[0]-o.x,dz=P[2]-o.z;if(dz>60)continue;
  if(o.k==='k7'){const y=o.y+waveH(o.x,o.z,S.time);if(Math.abs(dx)<2.8&&Math.abs(dz)<2.6&&Math.abs(P[1]+1.2-y)<3){o.done=1;T.k7++;flowAdd(4);try{pluck(JU_SCALE[T.k7%JU_SCALE.length],.1,0,AU&&AU.sfx,.3);}catch(e){}vib(10);}}
  else if(o.k==='ring'){if(Math.abs(dz)<2.4&&Math.abs(dx)<o.r+.4){o.done=1;T.rings++;T.boost=1.5;flowAdd(22);JU.flash=1;JU.call={t:'TURBO !',a:0,small:1};try{sfxWhoosh();tone(660,1760,.25,.07,'triangle');}catch(e){}}}
  else if(o.k==='ramp'){if(!S.air&&Math.abs(dz)<3&&Math.abs(dx)<3){o.done=2;launch(8.6,'pop');S.pos[1]+=1.2;msg('TREMPLIN !',1);try{sfxWhoosh();}catch(e){}vib(60);}}
  else if(T.inv<=0&&P[1]-waveH(P[0],P[2],S.time)<2.2&&dx*dx+dz*dz<(o.r+.8)*(o.r+.8)){T.inv=2.2;T.hp--;o.done=o.k==='box'||o.k==='buoy'?1:0;const d=Math.hypot(dx,dz)||1;S.vel[0]=S.vel[0]*.7+dx/d*2;S.vel[2]*=.7;B.z=Math.max(B.z,P[2]+9);S.shake=.7;JU.combo=0;try{sfxCrash();}catch(e){}vib([70,30,70]);for(let i=0;i<12;i++)S.spray.push({p:[o.x,P[1]+1,o.z],v:[(Math.random()-.5)*8,Math.random()*6,(Math.random()-.5)*8],t:0,life:.8,s:.16});if(T.hp<=0){tsuDie('PLANCHE CASSÉE !');return;}pop('AÏE ! ♥ '+T.hp,true);}}
 T.it=T.it.filter(o=>o.z<P[2]+34&&o.done!==1);
 const sec=Math.floor(T.t/15);if(sec>T.msgd){T.msgd=sec;pop('🌊 '+sec*15+' SECONDES !',true);earn(20*sec,'',true);try{sfxDing();}catch(e){}}
 const g=S.camp&&stage().goal;if(g&&!T.goalOk&&T.t>=g){T.goalOk=1;confetti(80);pop('✔ OBJECTIF ATTEINT ! TIENS ENCORE…',true);try{sfxFanfare();}catch(e){}}
 if(T.best>8&&T.t>T.best&&!T.rec){T.rec=1;juRecord('🌊 NOUVEAU RECORD : '+T.best.toFixed(1)+' S DÉPASSÉES !');}}
{const _u=update;update=function(dt){const w=TSU.on&&S.game==='tsu'&&S.mode==='play'&&!REP.on&&!S.freeze;_u(dt);if(w&&S.mode==='play'&&TSU.on)tsuTick(dt);};}
{const _r=repStart;repStart=function(){if(TSU.on){REP.pend=0;return;}return _r.apply(this,arguments);};}
/* ici, une réception ratée ne fait pas tomber : on perd seulement un cœur */
{const _c=crash;crash=function(e,t){if(TSU.on&&S.game==='tsu'&&!TSU.dead){const T=TSU;S.loop.type=0;S.loop.ang=0;S.loop.done=0;S.aj=null;S.yaw=TSUH();if(T.inv<=0){T.inv=2.2;T.hp--;S.shake=.6;vib([60,40,60]);try{sfxCrash();}catch(x){}if(T.hp<=0){tsuDie('PLANCHE CASSÉE !');return;}pop((e||'AÏE !')+' ♥ '+T.hp,true);}return;}return _c.apply(this,arguments);};}
function tsuEnd(){const T=TSU;T.on=false;BIGW.on=0;S.mode='finish';PT.clear();gameUI();const t=Math.round(T.t*10)/10,rec=t>(SAVE.tsu.time||0),cash=Math.round(t*2.4+T.k7*6+T.rings*12+T.tubeT*6);if(rec)SAVE.tsu.time=t;earn(cash,'',true);saveGame();try{chalEvent('TSU');}catch(e){}
 const st=S.camp?stage():null,ok=st?t>=st.goal:rec||t>40;S.res={ok,rank:0};let rw=null,nx=false;if(st){rw=campResult(ok);nx=ok&&S.camp.i+1<CAREER.length;}
 $('#fT').textContent=st?(ok?'ÉTAPE RÉUSSIE !':'ÉTAPE MANQUÉE'):rec?'🌊 NOUVEAU RECORD !':'🌊 '+T.why;$('#ftime').textContent=t.toFixed(1)+' S';$('#fbest').textContent=st?(ok?(nx?'ÉTAPE SUIVANTE DÉBLOQUÉE : '+CAREER[S.camp.i+1].n:'CARRIÈRE TERMINÉE !'):'IL FAUT TENIR '+st.goal+' SECONDES'):rec?T.why:'RECORD : '+(SAVE.tsu.time||0).toFixed(1)+' S';
 const rk=t<20?'🐚 BIGORNEAU':t<40?'🦀 CRABE PRESSÉ':t<70?'🐬 DAUPHIN':t<110?'🦈 REQUIN':t<170?'🐉 DRAGON DES MERS':'👑 LÉGENDE DE LA VAGUE';
 $('#fTab').innerHTML=[['GRADE',rk],['FIN DU RIDE',T.why],['TEMPS DANS LE TUBE',T.tubeT.toFixed(1)+' s (meilleur : '+T.tubeB.toFixed(1)+')'],['DISTANCE SURFÉE',Math.round(T.d)+' m'],['CASSETTES / TURBOS',T.k7+' / '+T.rings],['💰 ARGENT GAGNÉ','+'+fmtCash(cash)]].map((r,i)=>'<div class="trow'+(i===0?' me':'')+'"><span>'+r[0]+'</span><b>'+r[1]+'</b></div>').join('');
 $('#fRw').textContent=rw?'🔓 NOUVEAU À LA BOUTIQUE : '+rw:'';$('#bNext').textContent='ÉTAPE SUIVANTE ▸';$('#bNext').style.display=nx?'':'none';show('#finish',1);setTimeout(()=>{try{animateFinish();}catch(e){}},60);if(ok||rec){confetti(110);try{sfxVictory();}catch(e){}}else try{sfxDing();}catch(e){}}
/* ---------- rendu ---------- */
function tsuN(x,z,T){const e=.7,a=(waveH(x+e,z,T)-waveH(x-e,z,T))/(2*e),b=(waveH(x,z+e,T)-waveH(x,z-e,T))/(2*e);return V.norm([-a,1,-b]);}
const T_near=()=>TSU.q>-24&&!TSU.dead;
function tsuDraw(T){if(LVL.only!=='tsu'||!BIGW.on||S.mode==='menu'&&!CINE.on)return;const B=BIGW,A=B.a,P=S.pos;
 draw(TSU.lip,basisM([1+.03*Math.sin(T*2.3),0,0],[0,A*(1+.012*Math.sin(T*3.1)),0],[0,0,1],[B.x,0,B.z]),[1,1,1],T_near()?.4:1,.42);
 /* mousse qui explose derrière la lèvre */
 for(let i=0;i<46;i++){const ph=(T*(.9+.3*(i%3))+i*.37)%1,q=-3+((i*7.3)%44),h=A*lerp(1,.45,sm01(2,46,q)),x=B.x+5+((i*3.7)%21)+ph*5,y=h*(.15+.55*Math.sin(Math.PI*ph))+Math.sin(i)*.6,r=(1.1+(i%4)*.5)*(1-ph*.35)*(A/12);draw(BOX,basisM([r*2,0,r*.4],[0,r*2,0],[-r*.4,0,r*2],[x,Math.max(y,waveH(x,B.z+q,T)+.2),B.z+q]),hx(i%3?'#ffffff':'#bfe9ff'),1,.5);}
 for(let i=0;i<12;i++){const ph=(T*1.5+i*.29)%1,q=-22+i*2;draw(BOX,basisM([.7,0,0],[0,.7,0],[0,0,.7],[B.x+9+ph*14,A*(1.02-ph*ph*.9),B.z+q]),[1,1,1],1,.7);}
 for(const o of TSU.it){if(o.done===1||o.z>P[2]+2.5&&!TSU.dead)continue;const y=waveH(o.x,o.z,T);if(o.k==='k7'){const a=T*2.4+o.z,Cx=Math.cos(a),Sx=Math.sin(a);draw(BOX,basisM([1*Cx,0,-1*Sx],[0,.64,0],[Sx*.2,0,Cx*.2],[o.x,o.y+y,o.z]),hx('#ffd23a'),1,.75);draw(BOX,basisM([.7*Cx,0,-.7*Sx],[0,.26,0],[Sx*.26,0,Cx*.26],[o.x-Sx*.03,o.y+y+.08,o.z-Cx*.03]),hx('#ff2a8a'),1,.75);continue;}
  const n=tsuN(o.x,o.z,T),at=(u,v,w)=>{const c=Math.cos(o.a),s=Math.sin(o.a);let X=V.norm(V.cross([s,0,c],n)),Z=V.cross(X,n);return V.add([o.x,y,o.z],V.add(V.add(V.mul(X,u),V.mul(n,v)),V.mul(Z,w)));};
  if(o.k==='ring'){const d=[TSU.c,0,-TSU.vp],l=Math.hypot(d[0],d[2]),R=[-d[2]/l,0,d[0]/l];let p=null;for(let i=0;i<=16;i++){const a=i/16*6.283,g=V.add([o.x,y+2.4,o.z],V.add(V.mul(R,Math.cos(a)*o.r),V.mul(n,Math.sin(a)*o.r)));if(p)seg(p,g,.42,.42,hx((i+Math.floor(T*10))%4<2?'#ffd23a':'#ff8a3a'),1,1);p=g;}}
  else if(o.k==='ramp'){const d=V.norm([TSU.c,0,-TSU.vp]),Z=V.norm(V.madd(d,n,-V.dot(d,n))),X=V.norm(V.cross(Z,n));draw(RAMP,basisM(X,n,Z,[o.x,y,o.z]),[1,1,1],1,.35);}
  else{const bad=hx('#ff3b6a');
   if(o.k==='box'){const c=hx(['#c94f3a','#2f8f9f','#c9a23a'][Math.floor(o.a)%3]);seg(at(0,.9,-1.3),at(0,.9,1.3),2.5,2.2,c,1,.2);seg(at(0,.9,-.16),at(0,.9,.16),2.62,2.32,hx('#efe2c4'),1,.3);}
   else if(o.k==='buoy'){draw(TAPER,segM(at(0,-.3,0),at(0,2.3,0),1.5,1.5),hx('#ff2a3a'),1,.35);seg(at(0,2.3,0),at(0,2.8,0),.5,.5,hx(Math.sin(T*8+o.z)>0?'#ffe600':'#5a4a00'),1,1);}
   else if(o.k==='boat'){seg(at(0,.4,-3.2),at(0,.8,3.2),2.4,1.4,hx('#e8e2f4'),1,.15);seg(at(0,1.7,-1.2),at(0,1.7,.7),1.7,1.2,hx('#18b0c8'),1,.25);seg(at(0,2.2,-.3),at(0,4.2,-.4),.1,.1,hx('#efe2c4'));}
   else{const s=Math.sign(o.vx||1);seg(at(0,-.2,-.6),at(0,1.5,.1),.28,1.3,hx('#5a6a8a'),1,.15);draw(TAPER,segM(at(0,.1,-.4),at(0,1.9,.5),1.2,.3),hx('#6a7a9a'),1,.15);}
   skyRing(o.x,y+.25,o.z,o.r+.7,bad,.8,o.a);}}
 if(TSU.inv>0&&TSU.t>3&&Math.floor(T*12)%2)skyRing(P[0],P[1]+.2,P[2],1.6,hx('#ffd23a'),.9,T*5);}
{const _d=skyDraw;skyDraw=function(T){_d(T);tsuDraw(T);};}
/* ---------- caméra : derrière le rider, décalée côté plage pour voir le mur d'eau ---------- */
{const _c=updateCam;updateCam=function(dt){_c(dt);if(LVL.only!=='tsu'||S.mode!=='play'||PH.on||!BIGW.on)return;const P=S.pos,T=TSU,B=BIGW,path=TSUH(),F=[Math.sin(path),0,Math.cos(path)],R=[-F[2],0,F[0]];let eye,tgt,k=1-Math.exp(-6*dt);
 if(T.dead>0){if(!T.dc){T.dc=1;S.cam.eye=V.add(P,[38,9,-30]);}eye=V.add(P,[46,11,-36]);tgt=[P[0]-2,B.a*.5,P[2]+2];k*=.5;}
 else if(T.intro>1.4){eye=V.add(P,[26,5.5,-24]);tgt=[P[0]-6,B.a*.5,P[2]+4];k=1;T.cut=1;}
 else{const sp=clamp(T.s/34,0,1);eye=V.add(P,V.add(V.mul(F,-8.6),V.add(V.mul(R,3.6),[0,2.1,0])));tgt=V.add(P,V.add(V.mul(F,10),[-3.4*(1-sp*.5),2.2+sp*1.6,0]));if(T.cut){T.cut=0;k=1;}}
 eye[1]=Math.max(eye[1],waveH(eye[0],eye[2],S.time)+1.5);S.cam.eye=V.lerp(S.cam.eye,eye,k);S.cam.eye[0]+=S.vel[0]*dt*(1-k);S.cam.eye[2]+=S.vel[2]*dt*(1-k);S.cam.eye[1]=Math.max(S.cam.eye[1],waveH(S.cam.eye[0],S.cam.eye[2],S.time)+1.2);S.cam.tgt=tgt;S.cam.roll=damp(S.cam.roll,-(T.st||0)*.1,4,dt);S.cam.fov=damp(S.cam.fov,8+(T.boost>0?8:0)+(T.tube>.3?6:0),3,dt);};}
{const _h=skyHUD;skyHUD=function(c,w,h,OR){_h(c,w,h,OR);if(S.game!=='tsu'||S.mode!=='play')return;const T=TSU,B=BIGW;c.save();c.textAlign='center';const tx=(t,x,y,s,col)=>{c.font='900 '+s+'px '+OR;c.lineWidth=s*.25;c.strokeStyle='rgba(18,4,31,.88)';c.strokeText(t,x,y);c.fillStyle=col;c.fillText(t,x,y);};
 if(T.intro>1.4){tx('ELLE SE LÈVE…',w/2,h*.8,30,'#ff2a8a');c.restore();return;}
 if(T.dead>0){const a=clamp((T.dead-1)/1,0,1);tx(T.why,w/2,h*.3,24,'#fff');c.fillStyle='rgba(225,245,255,'+a+')';c.fillRect(0,0,w,h);c.restore();return;}
 tx(T.t.toFixed(1)+' S',w/2,h*.13,32,'#fff');const g=S.camp&&stage().goal;c.font='700 10px '+OR;c.fillStyle='rgba(239,226,196,.95)';c.fillText((g?(T.goalOk?'✔ OBJECTIF ATTEINT':'OBJECTIF '+g+' S'):'RECORD '+Math.max(T.best,T.t).toFixed(1)+' S')+'   ·   📼 '+T.k7,w/2,h*.13+17);
 c.font='20px sans-serif';for(let i=0;i<3;i++){c.fillStyle=i<T.hp?'#ff2a8a':'rgba(255,255,255,.2)';c.fillText('♥',w/2-22+i*22,h*.13+40);}
 /* mini-coupe de la vague : où je suis, zone verte = le bon endroit */
 const X=22,Y=h*.8,sx=128/58,px=s=>X+(s+14)*sx,py=s=>Y-(s>0?Math.exp(-s*s/430):Math.exp(-s*s/2600))*34;c.fillStyle='rgba(10,4,24,.6)';c.fillRect(X-8,Y-48,144,66);c.lineWidth=4;for(let s=-14;s<43;s+=1){c.strokeStyle=s<-3?'#ff3b4a':s<4?'#ffd23a':s<31?'#8fffb0':'#ffd23a';c.beginPath();c.moveTo(px(s),py(s));c.lineTo(px(s+1),py(s+1));c.stroke();}const ps=clamp(T.s,-14,43);c.fillStyle='#fff';c.beginPath();c.arc(px(ps),py(ps)-7,6,0,7);c.fill();c.strokeStyle='#ff2a8a';c.lineWidth=2.5;c.stroke();
 const qd=Math.max(0,-T.q-1.5),k=clamp(1-qd/40,0,1),col=qd<6?'#ff3b4a':qd<14?'#ffd23a':'#18e0ff';c.fillStyle='rgba(255,255,255,.15)';c.fillRect(X,Y+7,128,5);c.fillStyle=col;c.fillRect(X,Y+7,128*k,5);c.font='700 9px '+OR;c.fillStyle=col;c.fillText('MOUSSE À '+Math.round(qd)+' M',X+64,Y+24);
 if(T.tube>.3)tx('TUBE '+T.tube.toFixed(1),w/2,h*.34,22,'#8fffb0');
 const tip=T.s<3&&!S.air?['⬇ VISE LE BAS DE LA VAGUE','#ffd23a']:qd<5?['➜ FILE LE LONG DE LA VAGUE !','#ff3b4a']:T.s>33?['⬆ REMONTE SUR LA VAGUE','#ffd23a']:T.t<8?[SENS.ok?'PENCHE LE TÉLÉPHONE POUR MONTER / DESCENDRE':'POUCE BLEU ⬅ ➡ POUR MONTER / DESCENDRE','#fff']:T.t<15||qd<14&&T.pump<.25?['MONTE ET DESCENDS : ÇA DONNE DE LA VITESSE','#18e0ff']:null;if(tip&&!S.air)tx(tip[0],w/2,h*.9,13,tip[1]);
 c.restore();};}
{const _f=freeUI;freeUI=function(){if(S.game==='tsu')S.game='free';return _f.apply(this,arguments);};}
{const _g=gameUI;gameUI=function(){const r=_g.apply(this,arguments);if(S.game==='tsu'&&S.mode==='play')$('#flipBtn').style.display='none';const b=$('#flowBtn');if(b&&S.mode!=='play')b.style.display='none';return r;};}
{const J=MTREE.items.find(x=>x.t==='JOUER');J.sub.items.splice(2,0,{t:'LA VAGUE DU SIÈCLE',ic:'🌊',d:'Une vague géante. Surfe-la le plus longtemps possible !',img:'sky',go:tsuStart});J.d='Carrière, mode libre, la Vague du Siècle, Sky Race, école, multijoueur';}

/* ---------- dans la campagne ---------- */
CAREER[12]=Object.assign({},CAREER[12],{n:'LA VAGUE DU SIÈCLE',g:'tsu',lv:TSU_LV,wl:1,goal:40,d:'Surfe la vague géante pendant 40 secondes'});
STORY[12]=[['RADIO','Alerte sur tout l\'Atlantique ! Une houle monstrueuse arrive. Les anciens l\'appellent déjà « la vague du siècle ».'],['VEX','(à la radio) Surfer ça ? Personne n\'est assez fou. Même pas moi.'],['ROXY','T\'as entendu ? Même Vex a peur. Alors toi, tu y vas. Et tu la surfes jusqu\'au bout.']];
CAREER[20]=Object.assign({},CAREER[20],{n:'SAISON 2 · LA VAGUE, LE RETOUR',g:'tsu',lv:TSU_LV,wl:1,goal:80,pts:0,d:'Surfe la vague géante pendant 80 secondes'});
STORY[20]=[['RADIO','Elle est revenue. Plus grosse, plus rapide. Viper a tenu une minute dix-neuf.'],['ROXY','Une minute dix-neuf… Tu sais ce qu\'il te reste à faire.']];
delete AMB_CAR[12];delete AMB_CAR[20];
/* ---------- l'explication de Roxy ---------- */
function brWaveSide(c,W,t,A,dot){brSky(c,W);const X=s=>W*.36+s*10.5,Yy=s=>268-A*(s>0?Math.exp(-s*s/190):Math.exp(-s*s/1500));c.fillStyle='#1f4fae';c.beginPath();c.moveTo(0,390);for(let s=-44;s<70;s++)c.lineTo(X(s),Yy(s)+Math.sin(s*.6-t*3)*2);c.lineTo(W,390);c.fill();c.lineWidth=5;for(let s=-40;s<66;s++){c.strokeStyle=s<-3?'rgba(255,59,74,.9)':s>=1&&s<16?'#8fffb0':'#18e0ff';c.beginPath();c.moveTo(X(s),Yy(s)+Math.sin(s*.6-t*3)*2);c.lineTo(X(s+1),Yy(s+1)+Math.sin((s+1)*.6-t*3)*2);c.stroke();}
 if(dot!=null){const sl=(Yy(dot+1)-Yy(dot-1))/21;brRider(c,X(dot),Yy(dot)-20,Math.atan(sl)*.9,1.05);}return[X,Yy];}
BRIEFS.tsu={t:'LA VAGUE DU SIÈCLE',ic:'🌊',sc:[
 {d:5,say:'Celle-là, on ne la fuit pas : on la SURFE. Le but : rester dessus le plus longtemps possible.',draw(c,u,t,W){brWaveSide(c,W,t,lerp(60,185,brE(u*1.6)),7+Math.sin(t*1.5)*2);brTxt(c,(t*3).toFixed(1)+' S',W*.8,90,28,BRC.gd);}},
 {d:6.6,say:'Reste sur la pente verte. Trop haut, tu passes derrière et c\'est fini. Trop bas, elle ne te pousse plus.',draw(c,u,t,W){const s=u<.35?lerp(8,-7,brE(u/.35)):u<.5?lerp(-7,8,brE((u-.35)/.15)):u<.8?lerp(8,26,brE((u-.5)/.3)):lerp(26,8,brE((u-.8)/.2));brWaveSide(c,W,t,180,s);brTxt(c,s<-2?'✕ TROP HAUT':s>17?'TROP BAS':'✓ PARFAIT',W*.78,90,24,s<-2?BRC.rd:s>17?BRC.gd:BRC.gr);}},
 {d:6,say:()=>(SENS.ok?'Penche le téléphone':'Glisse le pouce bleu')+' pour descendre, puis remonter. Ce va-et-vient te donne de la VITESSE : c\'est le secret !',draw(c,u,t,W){const k=Math.sin(t*1.6);brWaveSide(c,W,t,180,9+k*6);SENS.ok?brPhone(c,W*.78,100,{x:0,y:0},{x:0,y:0},{r:k*.35,cap:k>0?'JE DESCENDS':'JE REMONTE'}):brPhone(c,W*.78,100,{x:0,y:0},{x:k*.8,y:0},{cap:k>0?'JE DESCENDS':'JE REMONTE'});}},
 {d:6,say:'Derrière toi, la mousse te court après. File le long de la vague. Et si tu oses la frôler… tu rentres dans le TUBE !',draw(c,u,t,W){brSea(c,W,t,0);const g=c.createLinearGradient(0,90,0,230);g.addColorStop(0,'#18e0ff');g.addColorStop(.35,'#2f6fd0');g.addColorStop(1,'rgba(47,111,208,0)');c.fillStyle=g;c.fillRect(0,90,W,150);c.fillStyle='#fff';c.fillRect(0,86,W,5);const q=W*.24+Math.sin(t*1.3)*18;for(let i=0;i<34;i++){c.globalAlpha=.9;c.fillStyle=i%3?'#fff':'#bfe9ff';c.beginPath();c.arc(q-((i*47)%(W*.26)),96+((i*31)%110)+Math.sin(t*6+i)*4,10+(i%4)*4,0,7);c.fill();}c.globalAlpha=1;const x=W*.52-brE(brW(u,.45,.75))*W*.17;brBoard(c,x,160+Math.sin(t*2)*14,1.57+Math.cos(t*2)*.25,BRC.pk,1.25,'TOI');brTxt(c,'MOUSSE',W*.12,74,14,BRC.rd);if(u>.72)brTxt(c,'DANS LE TUBE !',W*.62,76,22,BRC.gr);}},
 {d:5.6,say:'Évite les caisses, les bateaux et les ailerons : trois chocs, et ta planche casse. Prends les anneaux et les tremplins !',draw(c,u,t,W){brSea(c,W,t,0);const sc=x=>((x-t*120)%(W+120)+W+120)%(W+120)-60;c.fillStyle='#c94f3a';c.fillRect(sc(W*.5)-13,110,26,26);c.fillStyle='#e8e2f4';c.beginPath();c.ellipse(sc(W*.9),210,34,12,0,0,7);c.fill();c.fillStyle='#6a7a9a';const fx=sc(W*1.15);c.beginPath();c.moveTo(fx-14,140);c.lineTo(fx+4,108);c.lineTo(fx+12,140);c.fill();c.strokeStyle=BRC.gd;c.lineWidth=5;c.beginPath();c.ellipse(sc(W*.72),165,10,28,0,0,7);c.stroke();c.fillStyle=BRC.gd;const rx=sc(W*.28);c.beginPath();c.moveTo(rx-20,190);c.lineTo(rx+20,190);c.lineTo(rx+20,168);c.fill();brBoard(c,W*.3,165+Math.sin(t*2.2)*34,1.57+Math.cos(t*2.2)*.4,BRC.pk,1.3,'TOI');for(let i=0;i<3;i++)brTxt(c,'♥',W*.44+i*30,60,24,BRC.pk);}}],
 rec:()=>['Monte et descends sur la pente verte','Évite les objets, fuis la mousse',S.camp&&stage().goal?'Objectif : tenir '+stage().goal+' secondes':'Frôle la mousse : le tube rapporte gros']};
mnRender();
/* ---------- carte « nouveautés » ---------- */
const NEWSV=111;
const NEWSL=[['brush','Les dialogues se jouent sous tes yeux','Danny, Roxy, Viper et Vex sont là, en vrai, avec leurs expressions.'],['sail','Chaque nouveau lieu se présente','Un petit tour des endroits à voir avant de partir.'],['book','Cassettes, toiles, cartes, bouteilles','25 souvenirs flottent sur les spots. Retrouve les 5 d\'un personnage et tu peux le jouer.'],['trophy','Un écran de fin plus clair','Ton résultat, ce qui te manque, et une réaction à chaud.']];
function newsShow(){const d=document.createElement('div');d.id='misCard';d.className='show';d.style.display='flex';d.style.zIndex=50;d.innerHTML='<div class="mc-in nw"><h2>NOUVEAU · V11.1</h2>'+NEWSL.map(([k,a,b])=>'<div class="nwl">'+IC4(k,26)+'<span><b>'+a+'</b>'+b+'</span></div>').join('')+'<button class="mbig" id="nwOk">ALLONS-Y</button></div>';
 if(!$('#nwSt')){const s=document.createElement('style');s.id='nwSt';s.textContent=`#misCard .nw{max-width:600px;text-align:left;padding:18px 24px 20px;background:rgba(22,9,50,.94);border:0;border-radius:18px;box-shadow:0 18px 60px rgba(0,0,0,.5)}#misCard .nw h2{margin:0 0 10px;font:900 20px Orbitron,sans-serif;color:#fff;text-align:left}.nwl{display:flex;gap:14px;align-items:center;padding:6px 0;color:#4fe3ff}.nwl svg{flex:none}.nwl span{color:#d9cff0;font:600 13px/1.35 'Trebuchet MS',sans-serif;letter-spacing:0}.nwl b{display:block;color:#fff;font:900 13.5px/1.25 Orbitron,sans-serif}#misCard #nwOk{display:block;margin:12px 0 0 auto;padding:12px 26px;font-size:16px;background:#ff3f97;border:0;border-radius:12px;box-shadow:none;clip-path:none;animation:none}`;document.head.appendChild(s);}
 document.body.appendChild(d);$('#nwOk').onclick=()=>{SAVE.news=NEWSV;saveGame();d.remove();try{sfxUI('ok');}catch(e){}};}
{const _g=go;go=function(t){const r=_g.apply(this,arguments);if(t==='#menu'&&SAVE.intro&&SAVE.news!==NEWSV&&(SAVE.career>0||Object.keys(SAVE.best||{}).length))setTimeout(()=>{if(getComputedStyle($('#menu')).display!=='none'&&!CINE.on&&!$('#nwOk'))newsShow();},500);else if(t==='#menu'&&!SAVE.news){SAVE.news=NEWSV;}return r;};}
mnRender();
