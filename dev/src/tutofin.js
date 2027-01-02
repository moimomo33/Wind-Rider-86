/* ===== COURSE CONTRE ROXY : flèches sur l'eau jusqu'à la bouée, tremplin en bonus près de l'île ===== */
const t2Rc=()=>S.game==='tuto'&&S.mode==='play'&&!!T2.bonus&&T2.bonus.c<=0&&!MS.card;
{const _a=arrowTgt;arrowTgt=function(){if(t2Rc()){const B=T2.bonus;return B.P[Math.min(B.cp,2)];}return _a.apply(this,arguments);};
 const _r=rkOn;rkOn=q=>q==='chev'&&t2Rc()?true:_r(q);
 const _k=trkOn;trkOn=function(){return _k.apply(this,arguments)||CFG.trk!==0&&airOn()&&t2Rc();};}
/* on approche du tremplin : on le signale, et on montre le geste du loop. L'éviter ne coûte rien. */
function t2RampHint(c,w,h,tx){const R=T2.ramp,B=T2.bonus;if(!R||!B||B.cp<2)return;const dx=R.x-S.pos[0],dz=R.z-S.pos[2],d=Math.hypot(dx,dz),e=Math.abs(wrapA(Math.atan2(dx,dz)-S.yaw));
 if(S.air&&T2.rs){if(!FGX.card)taGest(c,w/2,h*.74,'FRONTLOOP',S.airT+.35,1.1);return;}
 if(d<62&&d>3&&e<.9){T2.rs=1;const k=1+.06*Math.sin(S.time*9);tx('🚀 FONCE SUR LE TREMPLIN !',w/2,h*.3,18*k,'#ffd23a');}}
{const _d=skyDraw;skyDraw=function(T){_d(T);const R=T2.ramp,B=T2.bonus;if(!t2Rc()||!R||B.cp<2||S.air||Math.hypot(R.x-S.pos[0],R.z-S.pos[2])<13)return;const y=waveH(R.x,R.z,T)+5+Math.sin(T*4)*.8,F=[S.cam.eye[0]-R.x,S.cam.eye[2]-R.z],l=Math.hypot(F[0],F[1])||1,q=[F[1]/l,-F[0]/l],k=hx('#ffd23a');seg([R.x,y+4,R.z],[R.x,y+1,R.z],.6,.6,k,.9,1);for(const s of[1,-1])seg([R.x+q[0]*s*1.6,y+1.8,R.z+q[1]*s*1.6],[R.x,y,R.z],.6,.6,k,.9,1);};}

/* ===== NOUVEAU MATOS DÉBLOQUÉ : sur le présentoir de la plage, à Miami, loin des vagues ===== */
{const _s=showcase;showcase=function(e){if(S.mode==='play'||S.showcase||!e)return _s.apply(this,arguments);const k={lv:S.lv,wl:S.wl,game:S.game,camp:S.camp,mode:S.mode,t:S.raceT,res:S.res,best:S.best,rk:S.rRank};S.camp=null;S.lv=0;S.wl=0;S.game='free';preview();Object.assign(S,{camp:k.camp,game:k.game,res:k.res});SCB=k;GCM.on=false;GCM.a=.05;const r=_s.apply(this,arguments);if(!S.showcase)scBack();return r;};
 const _e=showcaseEnd;showcaseEnd=function(){const r=_e.apply(this,arguments);scBack();return r;};
 const _c=showcaseCam;showcaseCam=function(dt){if(!SCB)return _c.apply(this,arguments);const q=gearCam();S.cam.eye=q[0];S.cam.tgt=q[1];S.cam.roll=0;};}
var SCB=null;
function scBack(){const k=SCB;if(!k||S.showcase)return;SCB=null;const c=k.camp;S.camp=c;S.lv=k.lv;S.wl=k.wl;S.game=k.game;resetRun();S.mode=k.mode;S.raceT=k.t;S.res=k.res;S.best=k.best;S.rRank=k.rk;}
