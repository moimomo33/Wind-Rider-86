/* ===== REVOIR L'INTRO : rejoue écran titre + cinématique + tuto, sans toucher à la progression ===== */
const RPL={on:false,first:null};
/* « comme au premier lancement » : une sauvegarde vierge en mémoire, la vraie n'est jamais touchée et revient au menu */
function firstOn(){if(RPL.first)return;RPL.first=JSON.stringify(SAVE);const D={camp:{race:0,style:0},sails:[1],boards:[0],sdes:[0,1,5,7],bdes:[0,1,2,7],gear:{sail:1,board:0,sdes:0,bdes:0},look:{skin:0,hair:0,style:0,sp:0,gl:1},chal:{},best:{}},keep=['uiv','skyv','crsv','news'];for(const k of Object.keys(SAVE)){if(keep.includes(k))continue;if(k in D)SAVE[k]=D[k];else{const v=SAVE[k];if(Array.isArray(v))SAVE[k]=[];else if(v&&typeof v==='object')SAVE[k]={};else if(typeof v==='number')SAVE[k]=0;else delete SAVE[k];}}try{applyLook();}catch(e){}}
function firstOff(){if(!RPL.first)return;const o=JSON.parse(RPL.first);for(const k of Object.keys(SAVE))delete SAVE[k];Object.assign(SAVE,o);RPL.first=null;try{applyLook();}catch(e){}saveGame();}
{const _s=saveGame;saveGame=function(){if(RPL.first)return;return _s.apply(this,arguments);};}
{const _t=toMenu;toMenu=function(){firstOff();return _t.apply(this,arguments);};const _g=go;go=function(t){if(t==='#menu')firstOff();return _g.apply(this,arguments);};}
function replayIntro(){RPL.on=true;try{sfxUI('ok');}catch(e){}go('#title');}
$('#title').addEventListener('pointerdown',e=>{if(!RPL.on)return;e.preventDefault();e.stopImmediatePropagation();RPL.on=false;show('#title',0);
 try{AU&&AU.ac.resume();}catch(x){}
 cineIntro(()=>{firstOn();SAVE.tutoP=0;S.firstRun=true;S.from='#menu';S.camp={i:0};S.lv=0;S.wl=1;S.game='tuto';start();});},true);
MTREE.items.splice(Math.max(0,MTREE.items.length-1),0,{t:"REVOIR L'INTRO",ic:'🎬',d:'Écran titre, cinématique et tuto, comme au tout premier lancement. Ta progression revient dès que tu repasses au menu.',img:'free',go:replayIntro});
try{mnRender();}catch(e){}

/* ===== INTRO : voix off + vent ===== */
const VO={v:null};
function voPick(){try{const vs=speechSynthesis.getVoices().filter(v=>/^fr/i.test(v.lang));VO.v=vs.find(v=>/thomas|male|homme|paul|henri/i.test(v.name))||vs.find(v=>/fr-FR/i.test(v.lang))||vs[0]||null;}catch(e){}}
try{if(window.speechSynthesis){voPick();speechSynthesis.onvoiceschanged=voPick;}}catch(e){}
function say(t){return;try{if(!window.speechSynthesis||CFG.voice===0)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='fr-FR';if(VO.v)u.voice=VO.v;u.rate=.9;u.pitch=.75;u.volume=1;speechSynthesis.speak(u);}catch(e){}}
const WAMB={src:null,g:null};
function windAmb(on){try{if(!AU)return;const c=AU.ac;if(on&&!WAMB.src){const s=c.createBufferSource();s.buffer=AU.white;s.loop=true;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=420;f.Q.value=.6;const f2=c.createBiquadFilter();f2.type='lowpass';f2.frequency.value=1400;const g=c.createGain();g.gain.value=0;s.connect(f);f.connect(f2);f2.connect(g);g.connect(AU.sfx);s.start();
  const t=c.currentTime;g.gain.linearRampToValueAtTime(.16,t+1.5);for(let i=0;i<14;i++){const tt=t+1.5+i*1.6;g.gain.linearRampToValueAtTime(.08+Math.random()*.16,tt+.8);f.frequency.linearRampToValueAtTime(300+Math.random()*450,tt+.8);}WAMB.src=s;WAMB.g=g;}
 if(!on&&WAMB.src){const t=c.currentTime;WAMB.g.gain.cancelScheduledValues(t);WAMB.g.gain.setValueAtTime(WAMB.g.gain.value,t);WAMB.g.gain.linearRampToValueAtTime(0,t+1.2);const s=WAMB.src;setTimeout(()=>{try{s.stop();}catch(e){}},1400);WAMB.src=null;}}catch(e){}}
{const _e=cineEnd;cineEnd=function(){try{window.speechSynthesis&&speechSynthesis.cancel();}catch(e){}windAmb(false);return _e.apply(this,arguments);};}
cineIntro=function(cb){preview();S.yaw=LVL.start.yaw;const fin=()=>{SAVE.intro=1;saveGame();cineEnd();preview();cb();};windAmb(true);
 cineStart({sail:7,skip:fin,done:fin,shots:[
  {k:'sky',dur:6,cap:'MIAMI BEACH · ÉTÉ 1986',sub:'Le soleil plonge dans l\'Atlantique…',fn:()=>{sfxGull(1.3);setTimeout(()=>say('Miami Beach. Été 1986. Le soleil plonge dans l\'Atlantique.'),500);}},
  {k:'skim',dur:4.6,cap:'UNE PLANCHE. UNE VOILE. LE VENT.',fn:()=>say('Une planche. Une voile. Le vent.')},
  {k:'chase',dur:5,cap:'Ton pote Danny est à l\'hôpital.',sub:'Et celui qui l\'a envoyé là-bas court toujours : VEX.'},
  {k:'sky',dur:5,cap:'Roxy, sa meilleure amie, va t\'apprendre à rider.',sub:'On va montrer à VEX qu\'on ne se laisse pas faire.'},
  {k:'orbit',a0:1,dur:5.5,fn:()=>{cineCard('PRÉSENTE',"WIND RIDER '86","Le vent n'attend personne.");setTimeout(()=>say('Wind Rider 86. Le vent n\'attend personne.'),400);}}]});};
/* cinématiques : voile gonflée (pas de physique pendant les plans, on simule une voile bien réglée) */
{const _ct=cineTick;cineTick=function(e){_ct.apply(this,arguments);if(CINE.on&&S.mode!=='play'&&S.rig.st==='up'){const wl=Math.hypot(S.wind[0],S.wind[2])||1;S.sa=.45;S.fsgn=-(S.side||1);S.force=[S.wind[0]/wl*380,0,S.wind[2]/wl*380];S.rig.psi=damp(S.rig.psi,.22,2,e);}};}
