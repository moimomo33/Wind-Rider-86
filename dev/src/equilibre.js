/* ================= ÉQUILIBRE : rebonds au lieu de téléportations, adversaires au contact, objectifs justes ================= */
/* ---------- 1. toucher la terre : on ricoche ; seul un choc de face fait tomber ---------- */
const BMP={cd:0,n:0};
window.bumpLand=function(z,x,y){const gx=landD(x+1,y)-landD(x-1,y),gz=landD(x,y+1)-landD(x,y-1),l=Math.hypot(gx,gz)||1,nx=gx/l,nz=gz/l,vn=-(S.vel[0]*nx+S.vel[2]*nz),sp=Math.hypot(S.vel[0],S.vel[2])||.01,parc=S.game==='parc';
 S.pos[0]+=nx*(1.25-z);S.pos[2]+=nz*(1.25-z);const F=[Math.sin(S.yaw),Math.cos(S.yaw)],t=[-nz,nx],s=F[0]*t[0]+F[1]*t[1]>=0?1:-1;
 if(vn>(parc?7.3:5.2)&&vn/sp>(parc?.74:.66)&&BMP.cd<=0&&!(S.invT>0)){BMP.cd=1.4;S.crashes=(S.crashes||0)+1;if(parc){parcRespawn('DE PLEIN FOUET !');return true;}S.yaw=Math.atan2(t[0]*s+nx*.7,t[1]*s+nz*.7);S.omega=0;crash('AÏE !','CONTRE LA TERRE');S.vel[0]=nx*3.2;S.vel[2]=nz*3.2;S.pos[0]+=nx*1.5;S.pos[2]+=nz*1.5;return true;}
 if(vn>0){S.vel[0]+=nx*(vn*1.45+.9);S.vel[2]+=nz*(vn*1.45+.9);}if(BMP.cd<=0){S.vel[0]*=.88;S.vel[2]*=.88;BMP.cd=.3;S.shake=Math.max(S.shake,.16+vn*.03);vib(28);try{noise(420,120,.16,.14,.8);tone(150,82,.14,.10,'sine');}catch(e){}splash(S.pos[0]-nx*.6,S.pos[1],S.pos[2]-nz*.6,.55,S.vel[0],S.vel[2]);if(vn>2.4)JU.call=JU.call||{t:'RICOCHET !',a:0,small:1};}
 const w=Math.atan2(t[0]*s+nx*.42,t[1]*s+nz*.42);S.yaw+=clamp(wrapA(w-S.yaw),-.5,.5)*.34;S.omega*=.6;return false;};
/* ---------- 2. bord du spot : un courant ramène vers le large, sans coupure ---------- */
{const _u=update;update=function(dt){if(BMP.cd>0)BMP.cd-=dt;_u(dt);if(S.mode!=='play'||S.freeze||!LVL||LVL.zone>1e5||CINE.on)return;const d=Math.hypot(S.pos[0],S.pos[2]),k=clamp((d-LVL.zone+4)/26,0,2.2);if(k>0){const nx=-S.pos[0]/d,nz=-S.pos[2]/d;S.vel[0]+=nx*k*7.5*dt;S.vel[2]+=nz*k*7.5*dt;const a=Math.atan2(nx,nz),e=wrapA(a-S.yaw);if(Math.abs(e)>.5&&!S.air)S.yaw+=clamp(e,-1,1)*Math.min(1,k)*.95*dt;}};}
/* ---------- 3. régate : chaque adversaire cherche à rester dans le paquet, entre deux limites ---------- */
/* limites par niveau de course : [vitesse mini, maxi] en fraction de la polaire, puis place visée autour de toi (mètres) */
const EQ={race:{5:{f:4,lo:.42,hi:.94,g:[8,-5,-14,-28,-44]},11:{f:1,lo:.46,hi:1.0,g:[10,1,-9,-22,-38]},15:{f:7,lo:.48,hi:1.03,g:[12,4,-6,-20,-36]},17:{f:2,lo:.50,hi:1.12,g:[14,6,-4,-16,-30]},x:{f:3,lo:.48,hi:.94,g:[12,2,-10,-24,-40]}},L:[]};
/* vitesse d'un adversaire selon l'angle au vent, calée sur celle d'un bon joueur au planing */
const EQP=[[0,0],[34,.10],[42,.44],[50,.60],[62,.76],[80,.94],[105,1],[130,.95],[155,.80],[180,.66]];
{const _p=aiPolar;aiPolar=function(a,w,n){if(!n.eqv)return _p(a,w,n);const d=Math.abs(a)*57.2958;let o=.66;for(let i=0;i<EQP.length-1;i++)if(d<=EQP[i+1][0]){o=lerp(EQP[i][1],EQP[i+1][1],(d-EQP[i][0])/(EQP[i+1][0]-EQP[i][0]));break;}return 10.6*Math.pow(clamp(w,3,14)/8.2,.75)*o*n.sk;};}
const eqD=()=>[.86,1,1.1][CFG.diff==null?1:CFG.diff];
function eqLen(){const C=LVL.course,s=LVL.start.pos;if(EQ.k!==C){EQ.k=C;EQ.L=[];let a=0,p=[s[0],s[2]];for(const c of C){a+=Math.hypot(c[0]-p[0],c[1]-p[1]);EQ.L.push(a);p=c;}}return EQ.L;}
const eqPos=(cp,x,z)=>{const L=eqLen(),i=Math.min(cp,L.length-1),c=LVL.course[i];return L[i]-Math.hypot(c[0]-x,c[1]-z);};
{const _i=aiInit;aiInit=function(){_i.apply(this,arguments);if(!AI.length)return;const c=EQ.race[S.camp?S.camp.i:'x']||EQ.race.x,o=AI.map((a,i)=>i).sort((a,b)=>AI[b].p.sk-AI[a].p.sk);o.forEach((k,r)=>{const a=AI[k];a.eq={f:c.f,g:c.g[Math.min(r,c.g.length-1)],q:lerp(c.lo,c.hi,.42)*eqD(),lo:c.lo*eqD(),hi:c.hi*eqD()*(1-r*.035),w:Math.random()*6};a.p.eqv=1;a.p.sk=a.eq.q;a.p.fall*=.5;a.p.man=Math.max(1.5,a.p.man*.62);a.late*=.35;});};
 const _a=aiUpdate;aiUpdate=function(a,dt){const e=a.eq;if(e&&(RACE.started||MP.on)&&a.st!=='fin'&&S.count<=0){const L=eqLen(),tot=L[L.length-1],me=(MP.on?m2Avg(i=>m2Live(i)):null)??eqPos(S.cp,S.pos[0],S.pos[2]),hi=eqPos(a.cp,a.pos[0],a.pos[2]),u=clamp(me/tot,0,1),want=e.g+5*Math.sin(S.time*.31+e.w)-(u>.70&&e.g>-6?(u-.70)/.30*(Math.max(0,e.g)+e.f):0),er=clamp((want-(hi-me))/26,-1,1);e.q=clamp(e.q+er*.30*dt,e.lo,e.hi);a.p.sk=clamp(e.q*(1+.10*er),e.lo*.9,e.hi);}return _a.apply(this,arguments);};}
/* ---------- 4. courses du ciel : même principe ---------- */
{const SK={0:[4.6,7.3,[.35,-.5,-1.3]],1:[5.2,9.0,[.55,-.1,-.9]],2:[5.8,9.8,[.7,.2,-.5]]};const _b=skyBots;skyBots=function(dt){const a=CFG.botLv==null?1:CFG.botLv,c=SK[a]||SK[1];const mp=MP.on?m2Avg(i=>m2Live(i)):null,sp=mp==null?SKY.prog:mp;SKY.bots.forEach((b,i)=>{if(b.fin!=null)return;if(b.q==null)b.q=(c[0]+c[1])/2;const N=skyN()*(LVL.laps||1),u=clamp(sp/N,0,1),w=c[2][i%3]-(u>.75&&c[2][i%3]>0?(u-.75)*4*c[2][i%3]*1.15:0)+.25*Math.sin(SKY.t*.4+i*2),er=clamp((w-(b.prog-sp))/1.1,-1,1);b.q=clamp(b.q+er*.55*dt,c[0],c[1]-i*.25);b.spd=b.q;});return _b.apply(this,arguments);};}
/* ---------- 5. duels : le rival te talonne au lieu de dormir ou de s'envoler ---------- */
{const _r=rivalReset;rivalReset=function(){_r.apply(this,arguments);if(RIV.on)RIV.t0=RIV.target;};const _t=rivalTick;rivalTick=function(dt){if(RIV.on&&RIV.t0&&S.count<=0&&S.game==='style'){const el=clamp((90-ST.t)/90,.12,1),pr=ST.score/el;RIV.target=Math.round(damp(RIV.target,clamp(pr*.84,RIV.t0,RIV.t0*3.4),.6,dt));}return _t.apply(this,arguments);};}
/* ---------- 6. objectifs de la carrière : passer reste accessible, les étoiles se méritent ---------- */
{const C=CAREER,mm=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
 /* [temps, 2 étoiles, 3 étoiles, points] */
 const T={1:[80,56,44],7:[120,92,76,1000],9:[112,86,70],13:[95,76,62,1700],19:[92,70,52,1700]};for(const i in T){const[t,a,b,p]=T[i];C[i].goal=t;C[i].s2=C[i].s2;C[i].t2=a;C[i].t3=b;if(p)C[i].pts=p;}
 C[1].d='Contre-la-montre · presque tout droit · moins de '+mm(80);C[7].d='Chrono en moins de '+mm(120)+' ET 1 000 points de figures en route';C[9].d='Contre-la-montre dans le port · moins de '+mm(112);C[13].d='Vent fort · moins de '+mm(95)+' ET 1 700 points de figures';C[19].d='Vent fort · moins de '+mm(92)+' ET 1 700 points de figures';
 /* [points, 2 étoiles, 3 étoiles] */
 const P={3:[1500,5000,12000],10:[3200,8000,18000],14:[5000,11000,24000]};for(const i in P){const[g,a,b]=P[i];C[i].goal=g;C[i].p2=a;C[i].p3=b;C[i].d=C[i].d.replace(/\d[\d\s\u202f\u00a0]*pts/,g.toLocaleString('fr-FR')+' pts');}
 for(const[i,r]of[[8,3400],[16,5400],[23,6400]])C[i].rival=r;}
{const _s=stageStars;stageStars=function(e,t){if(!t.ok)return 0;if(e.g==='chrono'&&e.t2)return t.tm<=e.t3&&(!e.pts||(S.cbPts||0)>=e.pts*1.4)?3:t.tm<=e.t2?2:1;if(e.g==='style'&&e.p2)return t.sc>=e.p3?3:t.sc>=e.p2?2:1;return _s(e,t);};
 const _h=starHint;starHint=function(e){if(e.g==='chrono'&&e.t2)return'★★ : '+e.t2+' s · ★★★ : '+e.t3+' s'+(e.pts?' et '+Math.round(e.pts*1.4)+' pts':'');if(e.g==='style'&&e.p2)return'★★ : '+e.p2+' pts · ★★★ : '+e.p3+' pts';return _h(e);};}
/* difficulté choisie dans les réglages : elle joue aussi sur les objectifs */
{const _l=launchStage;launchStage=function(i){const c=CAREER[i];if(c&&!c._g0)c._g0={goal:c.goal,pts:c.pts};if(c&&c._g0&&!(SAVE.help&&SAVE.help[i])){const d=CFG.diff==null?1:CFG.diff;if(c.g==='chrono'){c.goal=Math.round(c._g0.goal*[1.3,1,.9][d]);if(c._g0.pts)c.pts=Math.round(c._g0.pts*[.6,1,1.25][d]/50)*50;}else if(c.g==='style'&&!c.rival)c.goal=Math.round(c._g0.goal*[.65,1,1.3][d]/50)*50;}return _l.apply(this,arguments);};}
/* ---------- 7. fjords : le courant pousse, et on a le droit de frotter ---------- */
{const f=LEVELS.find(l=>l.id==='fjord');if(f&&f.chan){f.chan.hw=f.chan.hw.map(h=>Math.round(h*1.16));f.chan.v=1.5;}
 /* entre les falaises, on garde une vitesse qui laisse le temps de tourner */const _u=update;update=function(dt){_u(dt);if(S.game==='parc'&&S.mode==='play'&&!S.freeze){const v=Math.hypot(S.vel[0],S.vel[2]),m=S.wl===2?12.5:11.5;if(v>m){const k=1-Math.min(.5,(v-m)/v*2.2*dt);S.vel[0]*=k;S.vel[2]*=k;}}};}
