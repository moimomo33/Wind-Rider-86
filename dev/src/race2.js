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
let rkOn=o=>rkGame()&&(CFG[o]===2||CFG[o]===1&&S.camp&&S.camp.i<=2);
/* cap conseillé : tout droit, ou en zigzag si la bouée est face au vent */
const RK={tk:1,t:0};
function rkHead(){const g=arrowTgt();if(!g)return null;const dx=g[0]-S.pos[0],dz=g[1]-S.pos[2],d=Math.hypot(dx,dz);let h=Math.atan2(dx,dz);const up=t2Up(),r=wrapA(h-up);let z=0;if(Math.abs(r)<.8){if(RK.tk*r<-.55||!RK.ok)RK.tk=(RK.ok?-RK.tk:(wrapA(S.yaw-up)>=0?1:-1));RK.ok=1;h=up+RK.tk*.86;z=1;}else RK.ok=0;return{h,d,z,g};}
{const _d=skyDraw;skyDraw=function(T){_d(T);if(!rkOn('chev')||S.count>0&&S.game==='race'&&S.count>12||S.air)return;const q=rkHead();if(!q||q.d<14)return;const F=[Math.sin(q.h),0,Math.cos(q.h)],R=[-F[2],0,F[0]],L=Math.min(q.z?46:62,q.d-8),off=(T*9)%7;for(let s=6+off;s<L;s+=7){const a=Math.min(1,(s-5)/5)*Math.min(1,(L-s)/9)*.85;if(a<=.02)continue;const c=V.add(S.pos,V.mul(F,s)),y=(u,v)=>{const p=V.add(c,V.add(V.mul(R,u),V.mul(F,v)));p[1]=waveH(p[0],p[2],T)+.18;return p;},m=y(0,1.1),k=hx(q.z?'#18e0ff':'#ffd23a');seg(y(-1.5,-.9),m,.42,.1,k,a,1);seg(y(1.5,-.9),m,.42,.1,k,a,1);}};}
/* jauge de la voile, la même que dans le tuto, dans les premières courses */
function rkGauge(c,w,h,OR){if(S.rig.st!=='up'||S.air)return;const fk=frontKey(),bk=fk==='R'?'L':'R',lf=thumbOf(bk)==='L',x=w*(lf?.25:.75)+(lf?-62:62),y0=h*.20,y1=h*.84,Yt=v=>y0+(y1-y0)*(1-v),id=t2Ideal(),B=HA(bk),e=B.raw?B.tr-id:0,ok=B.raw&&Math.abs(e)<.17;c.save();c.textAlign='center';rr(c,x-4.5,y0-4,9,y1-y0+8,4.5);c.fillStyle='rgba(13,7,34,.50)';c.fill();c.lineWidth=1;c.strokeStyle='rgba(255,255,255,.16)';c.stroke();
 const a=Math.min(1,id+.13),b=Math.max(0,id-.13);rr(c,x-3.5,Yt(a),7,Yt(b)-Yt(a),3.5);c.fillStyle=ok?'#8fffb0':'rgba(143,255,176,.62)';if(ok){c.shadowColor='#8fffb0';c.shadowBlur=10;}c.fill();c.shadowBlur=0;
 const ic=(y,op)=>{/* petite voile ouverte ou fermée */c.save();c.translate(x+(lf?17:-17),y);c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=1.6;c.lineCap='round';c.beginPath();c.moveTo(-6,5);c.lineTo(6,5);c.stroke();c.strokeStyle=op?'#4fe3ff':'#ffd23a';c.beginPath();c.moveTo(0,5);c.quadraticCurveTo(op?7:3,op?1:-1,op?8:1.5,op?-3:-7);c.stroke();c.restore();};ic(Yt(1)+4,1);ic(Yt(0)-4,0);
 if(B.raw){const y=Yt(B.tr),q=lf?1:-1;c.fillStyle='#fff';c.beginPath();c.moveTo(x+q*6,y);c.lineTo(x+q*17,y-7);c.lineTo(x+q*17,y+7);c.fill();if(Math.abs(e)>.17){c.font='900 10px '+OR;c.lineWidth=4;c.strokeStyle='rgba(18,4,31,.9)';const t=e>0?'FERME':'OUVRE',tx=x-q*34,ty=Yt(id);c.strokeText(t,tx,ty);c.fillStyle='#fff';c.fillText(t,tx,ty);}}c.restore();}
{const _h=skyHUD;skyHUD=function(c,w,h,OR){_h(c,w,h,OR);if(!rkGame()||PH.on)return;const g=arrowTgt();
 if(g&&S.count<=0){const q=mpProj([g[0],9,g[1]],w,h),d=Math.hypot(g[0]-S.pos[0],g[1]-S.pos[2]);if(!q||q[0]<w*.06||q[0]>w*.94){edgeMark(c,w,h,[g[0],9,g[1]],Math.round(d)+' M','#18e0ff',OR);}}
 if(rkOn('sailg')&&S.count<=0)rkGauge(c,w,h,OR);
 if(rkOn('chev')&&RK.ok&&S.count<=0&&S.rig.st==='up'){c.save();c.textAlign='center';c.font='900 11px '+OR;c.lineWidth=4;c.strokeStyle='rgba(18,4,31,.9)';const t='FACE AU VENT : ZIGZAGUE, SUIS LES FLÈCHES';c.strokeText(t,w/2,h*.83);c.fillStyle='#18e0ff';c.fillText(t,w/2,h*.83);c.restore();}};}
/* avec la jauge, le repère « IDÉAL » ferait doublon */
{const _g=ghostThumbs;ghostThumbs=function(){if(rkOn('sailg'))return;return _g.apply(this,arguments);};}
/* étoiles de la Vague du Siècle (oubliées) */
{const _s=stageStars;stageStars=function(e,t){if(e.g!=='tsu')return _s(e,t);return!t.ok?0:t.tm>=e.goal*2?3:t.tm>=e.goal*1.5?2:1;};const _h=starHint;starHint=function(e){return e.g==='tsu'?'★★ : '+Math.round(e.goal*1.5)+' s · ★★★ : '+e.goal*2+' s':_h(e);};
 const _e=tsuEnd;tsuEnd=function(){const st=S.camp?stage():null,tm=TSU.t;_e.apply(this,arguments);if(!st)return;const o=stageStars(st,{ok:tm>=st.goal,tm});if(!o)return;const a=awardStars(S.camp.i,o);starRow('ÉTOILES '+'★'.repeat(o)+'☆'.repeat(3-o)+(a?'  · NOUVEAU !':''),o<3?starHint(st):'');};}
