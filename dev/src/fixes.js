/* ===== chasse aux bugs v9.3 ===== */
/* « MENU », « PHOTO » et « PAUSE » appelaient d'anciennes versions des fonctions : la vague ou le tuto pouvaient rester actifs au menu */
$('#bMenu').onclick=()=>toMenu();$('#bMenu2').onclick=()=>toMenu();$('#pauseBtn').onclick=()=>pause();$('#bPhoto').onclick=()=>photoOn();$('#phOut').onclick=()=>photoOff();
/* touche retour : ferme d'abord ce qui est ouvert par-dessus la pause */
{const _g=goBack;goBack=function(){const vis=e=>e&&getComputedStyle(e).display!=='none';if(PH.on){photoOff();return true;}
 if(S.mode==='pause')for(const q of PANELS){if(q==='#pause')continue;const e=$(q);if(vis(e)){const b=[...e.querySelectorAll('button')].find(x=>/RETOUR|^OK$|FERMER/.test(x.textContent.trim())&&vis(x));if(b)b.click();else go('#pause');return true;}}
 return _g.apply(this,arguments);};}
/* revoir l'explication depuis la pause */
{const b=document.createElement('button');b.id='bBrief';b.className='small alt';b.textContent='📼 EXPLICATION';$('#bPhoto').after(b);b.onclick=()=>{const k=briefKey();if(k)playBrief(k,()=>{});};const _g=go;go=function(t){const r=_g.apply(this,arguments);if(t==='#pause')b.style.display=briefKey()?'':'none';return r;};}
