/* ===== SKY RACE 2 : le vent souffle TOUJOURS du même côté, et les circuits sont dessinés pour lui =====
   Repère des circuits : angle 0 = face au vent, 90 = travers, 180 = vent arrière (horaire). Le vent vient de −z (wf [0,-1]). */
function skyPath(legs,sp){let x=0,y=0;const P=[[0,0]];for(let[a,L]of legs){const r=a*Math.PI/180;L=L*.8;x+=Math.sin(r)*L;y+=Math.cos(r)*L;P.push([x,y]);}
 /* fermeture exacte : on répartit le petit écart */const n=P.length-1,ex=P[n][0],ey=P[n][1];P.forEach((p,i)=>{p[0]-=ex*i/n;p[1]-=ey*i/n;});
 let Q=P.slice(0,-1);for(let k=0;k<2;k++){const R=[];for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length];R.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75]);}Q=R;}
 /* on démarre au milieu du premier bord, au travers */const m=[P[1][0]*.35,P[1][1]*.35];let b=0,bd=1e9;Q.forEach((q,i)=>{const d=Math.hypot(q[0]-m[0],q[1]-m[1]);if(d<bd&&q[0]>=m[0]-1){bd=d;b=i;}});Q=Q.slice(b).concat(Q.slice(0,b));Q.unshift(m);Q.push(m);
 let T=0;const L=[0];for(let i=1;i<Q.length;i++){T+=Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]);L.push(T);}const N=Math.round(T/sp),O=[];let j=1;for(let i=0;i<=N;i++){const s=T*i/N;while(j<L.length-1&&L[j]<s)j++;const k=(s-L[j-1])/Math.max(.001,L[j]-L[j-1]);O.push([lerp(Q[j-1][0],Q[j][0],k),lerp(Q[j-1][1],Q[j][1],k)]);}
 const xs=O.map(p=>p[0]),ys=O.map(p=>p[1]),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;return O.map(p=>[p[0]-cx,140-(p[1]-cy)]);}
/* angle au vent de chaque morceau de piste */
function skyTwa(L,i){const c=L.chan.cl,a=c[i],b=c[i+1];return Math.abs(Math.atan2(b[0]-a[0],-(b[1]-a[1])));}
function skyRebuild(id,o){const i=LVI(id),old=LEVELS[i];const pts=skyPath(o.legs,o.sp||42),n=pts.length-1;const TW=k=>{const a=pts[k],b=pts[k+1];return Math.abs(Math.atan2(b[0]-a[0],-(b[1]-a[1])));},st=k=>{if(k<1||k>n-2)return 1;const a=pts[k-1],b=pts[k],c=pts[k+1],d=pts[k+2];const A=Math.atan2(b[0]-a[0],b[1]-a[1]),B=Math.atan2(d[0]-c[0],d[1]-c[1]);return Math.abs(wrapA(A-B));};
 const bm=[],up=[],dn=[];for(let k=1;k<n-1;k++){const w=TW(k);if(st(k)<.2){if(w>1.3&&w<1.9)bm.push(k);}if(w<1.13&&st(k)<.5)up.push(k);if(w>2.1)dn.push(k);}
 const pick=(A,q)=>A.length?A[Math.min(A.length-1,Math.floor(A.length*q))]:1;const gaps=[...new Set(o.gaps.map(q=>pick(bm,q)))].map(k=>[k,.35,.75]),G=new Set(gaps.map(g=>g[0]));
 const cur=up.filter((k,j)=>j%2===0).map(k=>[k,.5,1.7]),gey=[pick(dn,.1),pick(dn,.6),pick(bm,.5)].filter(k=>!G.has(k)).map((k,j)=>[k,.5,[0,-.4,.4][j]]),rk=[pick(dn,.35),pick(bm,.25),pick(up,.7)].filter(k=>!G.has(k)).slice(0,o.rocks||2).map(k=>[k,.5,9]);
 const bx=[1,pick(up,0)-1,pick(up,.99)+1,pick(dn,.5),n-2].filter((k,j,a)=>k>0&&k<n&&!G.has(k)&&a.indexOf(k)===j);
 const L=skyLevel({id,name:old.name,laps:2,seed:old.seed,night:old.night,wf:[0,-1],sun:old.sun,sky:old.sky,fog:old.fog,pts,hw:o.hw,gaps,geysers:gey,currents:cur,rocks:rk,decor:o.decor,boxes:bx});levelPrep(L);for(const k of Object.keys(old))if(!(k in L))L[k]=old[k];L.mesh=null;LEVELS[i]=L;return L;}
/* LE TEMPLE : un grand bord au près, un virement large, puis une descente avec un empannage */
skyRebuild('sky2',{legs:[[90,190],[56,92],[0,34],[-57,172],[-90,132],[-138,92],[180,32],[136,104]],hw:17,gaps:[.2,.75],decor:'temple'});
/* LA CITÉ NÉON : deux virements serrés pour remonter, puis une longue descente en zigzag */
skyRebuild('sky3',{legs:[[90,120],[52,74],[0,26],[-54,74],[0,26],[52,74],[92,50],[142,112],[180,30],[-142,138],[-90,178],[-45,26],[0,22],[45,26]],hw:16,gaps:[.8],rocks:3,decor:'neon'});
for(const l of LEVELS)if(l.only==='sky')l.magicWind=false;
/* anciens records et fantômes : ils venaient des anciens tracés */
if(SAVE.skyv!==3){SAVE.skyv=3;for(const id of['sky','sky2','sky3']){delete SAVE.best['sky_'+id];try{LS.set('sky_gh_'+id,'null');}catch(e){}}saveGame();}
/* coup de pouce discret quand la piste remonte face au vent (surtout pour les circuits de l'éditeur) */
function skyPush(dt){const q=chanNear(S.pos[0],S.pos[2]);if(!q||S.air||SKY.fallT>0||SKY.go>0)return;const a=chanAt(LVL,q.i,q.t),w=Math.hypot(S.wind[0],S.wind[2])||1,c=-(a.T[0]*S.wind[0]+a.T[1]*S.wind[2])/w,tw=Math.acos(clamp(c,-1,1));SKY.trk=tw;if(tw>.95)return;const k=clamp((.95-tw)/.5,0,1),v=S.vel[0]*a.T[0]+S.vel[2]*a.T[1];if(v<4.4){S.vel[0]+=a.T[0]*3.2*k*dt;S.vel[2]+=a.T[1]*3.2*k*dt;}}
/* les bots subissent le même vent que toi */
function skyPol(tw){const P=[[0,.5],[.6,.58],[.9,.74],[1.15,.9],[1.5,1.08],[2,1.13],[2.5,1],[3.15,.84]];for(let i=1;i<P.length;i++)if(tw<=P[i][0])return lerp(P[i-1][1],P[i][1],(tw-P[i-1][0])/(P[i][0]-P[i-1][0]));return .84;}
function skyBotK(i){const k=Math.min(Math.floor(i.seg),LVL.chan.cl.length-2);return skyPol(skyTwa(LVL,k));}

/* ---------- la MOUETTE ENRAGÉE : vole jusqu'au premier et lui chipe sa vitesse ---------- */
ITEMS_SKY.push({k:'gull',ic:'🐦',n:'MOUETTE ENRAGÉE',d:'Elle fonce sur le premier, où qu\'il soit !'});
const GUL={L:[],cd:12};
function gullRank(){const A=[];if(!SKY.fin.includes('me'))A.push({id:'me',p:SKY.prog});for(const b of SKY.bots)if(b.fin==null)A.push({id:b.name,p:b.prog,b});if(MP.on)for(const n in MP.peers)if(n!==MP.me&&MP.peers[n].fin==null)A.push({id:n,p:MP.peers[n].prog||0,mp:1});return A.sort((a,b)=>b.p-a.p);}
function gullGo(own,x,z,net){const t=gullRank()[0];if(!net&&(!t||t.id===own)){return false;}const tg=net||t.id;GUL.L.push({x,z,y:3,tg,own,t:0,st:0});GUL.cd=24;try{sfxGull(1.5);}catch(e){}if(!net&&MP.on&&own==='me')mpOut({t:'ev',k:'gull',x,z,tg:tg==='me'?MP.me:tg,id:MP.me});if(tg==='me')pop('🐦 UNE MOUETTE TE CHERCHE…',true);return true;}
{const _g=skyGive;skyGive=function(e){const R=gullRank(),n=R.length,pl=e===null?R.findIndex(r=>r.id==='me'):R.findIndex(r=>r.b===e);if(n>1&&GUL.cd<=0&&!GUL.L.length&&pl>=Math.max(1,n-2)&&SKY.t>18&&Math.random()<.34)return'gull';return _g(e);};}
{const _u=skyUse;skyUse=function(){if(SKY.item==='gull'&&S.mode==='play'&&SKY.go<=0){if(!gullGo('me',S.pos[0],S.pos[2])){pop('TU ES DÉJÀ PREMIER !');return;}SKY.item=null;skyItemUI();pop('🐦 MOUETTE LÂCHÉE SUR LE PREMIER !',true);vib(40);return;}return _u.apply(this,arguments);};}
{const _n=skyNet;skyNet=function(e){if(e.k==='gull'){if(SKY.on)gullGo(e.id,e.x,e.z,e.tg===MP.me?'me':e.tg);return;}return _n(e);};
 const _r=mpRecv;mpRecv=function(e){if(e&&e.t==='ev'&&e.k==='gull'){skyNet(e);return;}return _r(e);};}
function gullPos(id){if(id==='me')return[S.pos[0],S.pos[2],S.pos[1]];const b=SKY.bots.find(q=>q.name===id);if(b)return[b.x,b.z,b.y];const p=MP.peers&&MP.peers[id];return p&&p.cur?[p.cur.x,p.cur.z,p.cur.y||0]:null;}
function gullTick(dt){if(SKY.go>0)return;GUL.cd-=dt;for(const b of SKY.bots)if(b.item==='gull'){b.useT-=dt*.5;if(b.useT<2){b.item=null;b.useT=5;gullGo(b.name,b.x,b.z);}}
 for(const g of GUL.L){g.t+=dt;const q=gullPos(g.tg);if(!q||g.t>26){g.st=9;continue;}const dx=q[0]-g.x,dz=q[1]-g.z,d=Math.hypot(dx,dz);g.a=Math.atan2(dx,dz);
  if(g.st===0){const v=Math.min(d/dt,19);g.x+=dx/(d||1)*v*dt;g.z+=dz/(d||1)*v*dt;g.y=damp(g.y,7.5,2,dt);if(d<3){g.st=1;g.w=0;if(g.tg==='me'){pop('⚠ MOUETTE ! SAUTE QUAND ELLE PIQUE !',true);try{sfxGull(1.6);}catch(e){}vib([40,40,40]);}}}
  else if(g.st===1){g.w+=dt;const a=g.w*5;g.x=q[0]+Math.cos(a)*2.6;g.z=q[1]+Math.sin(a)*2.6;g.y=q[2]+7;if(g.w>1.5){g.st=2;g.w=0;if(g.tg==='me')try{tone(1800,500,.45,.09,'sawtooth');}catch(e){}}}
  else if(g.st===2){g.w+=dt;const k=Math.min(1,g.w/.5);g.x=q[0];g.z=q[1];g.y=q[2]+lerp(7,1.5,k*k);if(k>=1){g.st=9;
   if(g.tg==='me'){if(SKY.shieldT>0){SKY.shieldT=0;pop('🛡 MOUETTE REPOUSSÉE !',true);}else if(S.air&&S.pos[1]>.8)pop('ESQUIVÉE ! BIEN JOUÉ !',true);else{SKY.slowT=2.2;S.vel[0]*=.35;S.vel[2]*=.35;S.shake=.5;pop('🐦 LA MOUETTE T\'A EU !',true);try{sfxCrash();}catch(e){}vib([80,40,80]);if(g.own!=='me'&&MP.on&&MP.peers[g.own])mpOut({t:'ev',k:'hitmsg',v:g.own,id:MP.me});}}
   else{const b=SKY.bots.find(z=>z.name===g.tg);if(b){if(b.shieldT>0)b.shieldT=0;else{b.slowT=2.8;b.spin=1;}if(g.own==='me')pop('🎯 LA MOUETTE A EU '+b.name+' !');}}
   for(let i=0;i<14;i++)S.spray.push({p:[g.x,1.5,g.z],v:[(Math.random()-.5)*7,Math.random()*5,(Math.random()-.5)*7],t:0,life:.8,s:.14});}}}
 GUL.L=GUL.L.filter(g=>g.st<9);}
{const _t=skyTick;skyTick=function(e){_t(e);if(S.mode!=='play')return;skyPush(e);gullTick(e);};}
{const _i=skyInit;skyInit=function(){GUL.L=[];GUL.cd=14;return _i.apply(this,arguments);};}
{const _d=skyDraw;skyDraw=function(T){_d(T);if(!SKY.on||S.game!=='sky')return;const W=hx('#ffffff'),G=hx('#ffd23a');for(const g of GUL.L){const a=g.a||0,F=[Math.sin(a),0,Math.cos(a)],R=[F[2],0,-F[0]],p=[g.x,g.y,g.z],f=Math.sin(T*16)*.9;seg(V.madd(p,F,-.9),V.madd(p,F,.7),.55,.5,W,1,.6);seg(V.madd(p,F,.7),V.madd(p,F,1.2),.18,.16,G,1,.8);for(const s of[-1,1]){const m=V.add(V.madd(p,R,s*1.1),[0,f*.6,0]);seg(p,m,.5,.1,W,1,.6);seg(m,V.add(V.madd(p,R,s*2.1),[0,f*.2,0]),.34,.08,hx('#8a86a8'),1,.5);}skyRing(g.x,.12,g.z,1.6,hx('#ff3b6a'),.9,T*4);}};}
/* HUD : allure du morceau de piste, pour apprendre à lire le vent */
{const _h=skyHUD;skyHUD=function(c,w,h,OR){_h(c,w,h,OR);if(!SKY.on||S.mode!=='play'||S.game!=='sky'||SKY.trk==null||SKY.go>0||S.air)return;const t=SKY.trk,a=t<.95?['⬆ ÇA REMONTE AU VENT','#ffd23a']:t>2.2?['⬇ VENT ARRIÈRE','#8fffb0']:['➜ TRAVERS : À FOND','#18e0ff'];if(a[0]!==SKY.trkL){SKY.trkL=a[0];SKY.trkT=2.6;}if(SKY.trkT>0){SKY.trkT-=1/60;c.save();c.globalAlpha=Math.min(1,SKY.trkT);c.textAlign='center';c.font='900 12px '+OR;c.lineWidth=4;c.strokeStyle='rgba(18,4,31,.9)';c.strokeText(a[0],w/2,h*.82);c.fillStyle=a[1];c.fillText(a[0],w/2,h*.82);c.restore();}};}
/* éditeur : le vent est fixe, on le montre */
{const _e=edDraw;edDraw=function(){_e.apply(this,arguments);const e=$('#edCv'),t=e.getContext('2d'),k=e.width/320,x=e.width-34*k,y=e.height-20*k;t.fillStyle='rgba(10,4,24,.7)';t.fillRect(x-30*k,y-62*k,60*k,76*k);t.strokeStyle=t.fillStyle='#dff6ff';t.lineWidth=4*k;t.beginPath();t.moveTo(x,y-6*k);t.lineTo(x,y-40*k);t.stroke();t.beginPath();t.moveTo(x,y-54*k);t.lineTo(x-8*k,y-38*k);t.lineTo(x+8*k,y-38*k);t.fill();t.font='bold '+Math.round(10*k)+'px sans-serif';t.textAlign='center';t.fillText('VENT',x,y+9*k);t.textAlign='left';};}
