/* ===== v9.4 : COURSES PLUS COURTES, PREMIÈRE ÉPREUVE EN LIGNE, GUIDAGE DES DÉBUTANTS ===== */
/* la baie de Miami : aucun obstacle, on longe la plage, les quatre bouées sont presque alignées */
{const M=LEVELS[0],L=Object.assign({},M,{open:1,only:'bay',bay:1,name:'MIAMI · LA BAIE',cf:1,caps:[],marks:[],mobs:[],ramps:[],mesh:null,zone:460,start:{pos:[-235,0,-112],yaw:Math.PI/2},course:[[-120,-104],[-5,-122],[110,-104],[225,-118]]});LEVELS.push(L);}
const BAY_LV=LEVELS.length-1;CAREER[1].lv=BAY_LV;CAREER[1].wl=1;
{const _t=toMenu;toMenu=function(){if(S.lv===BAY_LV)S.lv=0;return _t.apply(this,arguments);};}
{const k=e=>LVL.bay?{id:'bay'}:null;const _r=ghostReset;ghostReset=function(){const o=LVL.id;if(LVL.bay)LVL.id='miamibay';const r=_r.apply(this,arguments);LVL.id=o;return r;};const _s=ghostSave;ghostSave=function(){const o=LVL.id;if(LVL.bay)LVL.id='miamibay';const r=_s.apply(this,arguments);LVL.id=o;return r;};void k;
 const _f=finishGame;finishGame=function(){const b=LVL.bay,o=LVL.id;if(b)LVL.id='miamibay';try{return _f.apply(this,arguments);}finally{if(b)LVL.id=o;}};
 const _rr=resetRun;resetRun=function(){const r=_rr.apply(this,arguments);if(LVL.bay)S.best=SAVE.best['ch_miamibay_'+S.wl]||null;return r;};}
/* les temps à battre suivent les nouveaux parcours */
for(const[i,g]of[[5,165],[6,185],[13,180],[17,205]]){CAREER[i].goal=g;const m=Math.floor(g/60)+':'+String(g%60).padStart(2,'0');CAREER[i].d=CAREER[i].d.replace(/en moins de \d:\d\d|moins de \d:\d\d/,x=>x.replace(/\d:\d\d/,m));}
/* anciens records et fantômes : ils venaient de parcours plus longs */
if(SAVE.crsv!==2){SAVE.crsv=2;for(const k of Object.keys(SAVE.best||{}))if(/^(ch|rc)_/.test(k))delete SAVE.best[k];for(const l of LEVELS)for(let w=0;w<3;w++)for(const p of['wr3_gh_','wr3_ghr_'])try{LS.set(p+l.id+'_'+w,'null');}catch(e){}saveGame();}
/* ---------- guidage ---------- */
if(CFG.chev==null)CFG.chev=1;if(CFG.sailg==null)CFG.sailg=1;
OPTS.splice(6,0,['chev','FLÈCHES SUR L\'EAU VERS LA BOUÉE',['NON','DÉBUT DE CARRIÈRE','TOUJOURS']],['sailg','JAUGE DE VOILE (ouverte / fermée)',['NON','DÉBUT DE CARRIÈRE','TOUJOURS']]);
const rkGame=()=>S.mode==='play'&&(S.game==='chrono'||S.game==='race')&&!S.sim;
const rkOn=o=>rkGame()&&(CFG[o]===2||CFG[o]===1&&S.camp&&S.camp.i<=2);
/* cap conseillé : tout droit, ou en zigzag si la bouée est face au vent */
const RK={tk:1,t:0};
function rkHead(){const g=arrowTgt();if(!g)return null;const dx=g[0]-S.pos[0],dz=g[1]-S.pos[2],d=Math.hypot(dx,dz);let h=Math.atan2(dx,dz);const up=t2Up(),r=wrapA(h-up);let z=0;if(Math.abs(r)<.8){if(RK.tk*r<-.55||!RK.ok)RK.tk=(RK.ok?-RK.tk:(wrapA(S.yaw-up)>=0?1:-1));RK.ok=1;h=up+RK.tk*.86;z=1;}else RK.ok=0;return{h,d,z,g};}
{const _d=skyDraw;skyDraw=function(T){_d(T);if(!rkOn('chev')||S.count>0&&S.game==='race'&&S.count>12||S.air)return;const q=rkHead();if(!q||q.d<14)return;const F=[Math.sin(q.h),0,Math.cos(q.h)],R=[-F[2],0,F[0]],L=Math.min(q.z?46:62,q.d-8),off=(T*9)%7;for(let s=6+off;s<L;s+=7){const a=Math.min(1,(s-5)/5)*Math.min(1,(L-s)/9)*.85;if(a<=.02)continue;const c=V.add(S.pos,V.mul(F,s)),y=(u,v)=>{const p=V.add(c,V.add(V.mul(R,u),V.mul(F,v)));p[1]=waveH(p[0],p[2],T)+.18;return p;},m=y(0,1.1),k=hx(q.z?'#18e0ff':'#ffd23a');seg(y(-1.5,-.9),m,.42,.1,k,a,1);seg(y(1.5,-.9),m,.42,.1,k,a,1);}};}
/* jauge de la voile, la même que dans le tuto, dans les premières courses */
function rkGauge(c,w,h,OR){if(S.rig.st!=='up'||S.air)return;const fk=frontKey(),bk=fk==='R'?'L':'R',lf=thumbOf(bk)==='L',x=w*(lf?.25:.75)+(lf?-62:62),Yt=v=>h*(.12+.76*(1-v)),id=t2Ideal(),B=HA(bk),z=(a,b,col)=>{c.fillStyle=col;c.fillRect(x-6,Yt(a),12,Yt(b)-Yt(a));};c.save();c.globalAlpha=.85;z(1,0,'rgba(10,4,24,.45)');z(Math.min(1,id+.12),Math.max(0,id-.12),'rgba(143,255,176,.85)');c.globalAlpha=1;const tx=(t,y,col,s)=>{c.font='900 '+(s||10)+'px '+OR;c.textAlign='center';c.lineWidth=4;c.strokeStyle='rgba(18,4,31,.9)';c.strokeText(t,x,y);c.fillStyle=col;c.fillText(t,x,y);};c.textAlign='center';{const sx=x+(lf?34:-34);for(const[t,y,k]of[['OUVERTE',Yt(1)+14,'#18e0ff'],['FERMÉE',Yt(0)-5,'#ffd23a']]){c.font='900 8px '+OR;c.lineWidth=3;c.strokeStyle='rgba(18,4,31,.9)';c.strokeText(t,sx,y);c.fillStyle=k;c.fillText(t,sx,y);}}
 if(B.raw){const y=Yt(B.tr),q=lf?1:-1,e=B.tr-id;c.fillStyle='#fff';c.beginPath();c.moveTo(x+q*7,y);c.lineTo(x+q*19,y-8);c.lineTo(x+q*19,y+8);c.fill();if(Math.abs(e)>.17)tx(e>0?'FERME ⬇':'OUVRE ⬆',Yt(id)+4,'#fff',10);}c.restore();}
{const _h=skyHUD;skyHUD=function(c,w,h,OR){_h(c,w,h,OR);if(!rkGame()||PH.on)return;const g=arrowTgt();
 if(g&&S.count<=0){const q=mpProj([g[0],9,g[1]],w,h),d=Math.hypot(g[0]-S.pos[0],g[1]-S.pos[2]);if(!q||q[0]<w*.06||q[0]>w*.94){edgeMark(c,w,h,[g[0],9,g[1]],Math.round(d)+' M','#18e0ff',OR);}}
 if(rkOn('sailg')&&S.count<=0)rkGauge(c,w,h,OR);
 if(rkOn('chev')&&RK.ok&&S.count<=0&&S.rig.st==='up'){c.save();c.textAlign='center';c.font='900 11px '+OR;c.lineWidth=4;c.strokeStyle='rgba(18,4,31,.9)';const t='FACE AU VENT : ZIGZAGUE, SUIS LES FLÈCHES';c.strokeText(t,w/2,h*.83);c.fillStyle='#18e0ff';c.fillText(t,w/2,h*.83);c.restore();}};}
/* avec la jauge, le repère « IDÉAL » ferait doublon */
{const _g=ghostThumbs;ghostThumbs=function(){if(rkOn('sailg'))return;return _g.apply(this,arguments);};}
/* étoiles de la Vague du Siècle (oubliées) */
{const _s=stageStars;stageStars=function(e,t){if(e.g!=='tsu')return _s(e,t);return!t.ok?0:t.tm>=e.goal*2?3:t.tm>=e.goal*1.5?2:1;};const _h=starHint;starHint=function(e){return e.g==='tsu'?'★★ : '+Math.round(e.goal*1.5)+' s · ★★★ : '+e.goal*2+' s':_h(e);};
 const _e=tsuEnd;tsuEnd=function(){const st=S.camp?stage():null,tm=TSU.t;_e.apply(this,arguments);if(!st)return;const o=stageStars(st,{ok:tm>=st.goal,tm});if(!o)return;const a=awardStars(S.camp.i,o);starRow('ÉTOILES '+'★'.repeat(o)+'☆'.repeat(3-o)+(a?'  · NOUVEAU !':''),o<3?starHint(st):'');};}
