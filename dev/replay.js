/* ===== REVOIR L'INTRO : rejoue écran titre + cinématique + tuto, sans toucher à la progression ===== */
const RPL={on:false};
function replayIntro(){RPL.on=true;try{sfxUI('ok');}catch(e){}go('#title');}
$('#title').addEventListener('pointerdown',e=>{if(!RPL.on)return;e.preventDefault();e.stopImmediatePropagation();RPL.on=false;
 try{AU&&AU.ac.resume();}catch(x){}
 cineIntro(()=>{SAVE.tutoM=0;saveGame();S.firstRun=true;S.from='#menu';S.camp={i:0};S.lv=0;S.wl=1;S.game='tuto';start();});},true);
MTREE.items.splice(Math.max(0,MTREE.items.length-1),0,{t:"REVOIR L'INTRO",ic:'🎬',d:'Écran titre, cinématique et tuto comme au premier lancement. Ta progression est gardée.',img:'free',go:replayIntro});
try{mnRender();}catch(e){}
