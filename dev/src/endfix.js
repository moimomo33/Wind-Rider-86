/* ===== CHANGER D'ÉPREUVE SANS REPASSER PAR LE MENU : on éteint toujours la précédente ===== */
function modeOff(){SKY.on=false;SKY.bots=[];SKY.mines=[];SKY.arrows=[];SKY.blasts=[];SKY.item=null;SKY.fallT=SKY.go=SKY.glideT=SKY.boostT=0;SKY.fin=[];TSU.on=false;BIGW.on=0;SZ.on=false;const b=$('#itemBtn');if(b)b.style.display='none';AI.length=0;S.freeze=false;S.loop={type:0,ang:0,done:0};S.aj=null;trkReset();FGX.card=null;PARC.over=false;}
{const _l=launchStage;launchStage=function(){if(S.showcase)showcaseEnd(false);if(S.mode==='finish'||S.mode==='menu'){modeOff();S.mode='menu';}return _l.apply(this,arguments);};
 /* filet de sécurité : jamais de piste du ciel ailleurs que dans le ciel */
 const _r=resetRun;resetRun=function(){const r=_r.apply(this,arguments);if(SKY.on&&!(LVL&&LVL.chan))SKY.on=false;return r;};}

/* passer à une autre épreuve ou au menu annule les scènes de fin encore en attente */
{const _l=launchStage;launchStage=function(){SCN++;return _l.apply(this,arguments);};const _t=toMenu;toMenu=function(){SCN++;return _t.apply(this,arguments);};const _s=start;start=function(){SCN++;return _s.apply(this,arguments);};}
