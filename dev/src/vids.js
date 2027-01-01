/* ===== CINÉMATIQUES VIDÉO (MP4) : lore + leçons de Roxy, qui apparaissent au fil de la carrière ===== */
const VIDS=[
 {id:'crash3d',f:'cine/crash3d.mp4',t:'LE CRASH',d:'Neon Cup 1986 : le dernier bord de Danny.',ic:'💥',at:1},
 {id:'lecon1',f:'cine/lecon1.mp4',t:'LEÇON 1 · L\'ASPIRATION',d:'Pourquoi la voile avance.',ic:'🌬',at:2},
 {id:'visite',f:'cine/visite.mp4',t:'LA VISITE',d:'Roxy passe voir Danny à l\'hôpital.',ic:'🏥',at:3},
 {id:'lecon2',f:'cine/lecon2.mp4',t:'LEÇON 2 · LE DÉCROCHAGE',d:'Pourquoi il ne faut pas trop border.',ic:'🌀',at:4},
 {id:'lecon3',f:'cine/lecon3.mp4',t:'LEÇON 3 · LE COUPLE',d:'Comment la voile fait tourner la planche.',ic:'↻',at:6},
 {id:'vex',f:'cine/vex.mp4',t:'LA VEILLE DE LA FINALE',d:'Vex t\'attend au large, sous l\'orage.',ic:'⚡',at:15},
 {id:'retour',f:'cine/retour.mp4',t:'LE RETOUR',d:'Six mois plus tard, à l\'aube.',ic:'🌅',at:16}];
if(!SAVE.vids)SAVE.vids={};
(function(){const st=document.createElement('style');st.textContent=`#vidOv{position:fixed;inset:0;z-index:9999;background:#000;display:none;align-items:center;justify-content:center}
#vidOv video{width:100%;height:100%;object-fit:contain;background:#000}
#vidOv .vs{position:absolute;right:16px;bottom:16px;padding:8px 14px;border:2px solid #18e0ff;border-radius:8px;color:#18e0ff;font:900 12px sans-serif;background:rgba(10,4,24,.7);letter-spacing:1px}
#vidOv .vt{position:absolute;left:16px;top:14px;color:#ff2a8a;font:900 12px sans-serif;letter-spacing:2px;text-shadow:0 0 8px #000}`;document.head.appendChild(st);
 const o=document.createElement('div');o.id='vidOv';o.innerHTML='<video playsinline preload="auto"></video><div class="vt"></div><div class="vs">PASSER ▸▸</div>';document.body.appendChild(o);})();
function playVid(v,cb){const o=$('#vidOv'),el=o.querySelector('video');let done=false,mus=null;
 const fin=()=>{if(done)return;done=true;try{el.pause();}catch(e){}o.style.display='none';el.removeAttribute('src');try{el.load();}catch(e){}if(mus){try{mus.play();}catch(e){}}SAVE.vids[v.id]=1;saveGame();cb&&cb();};
 try{if(MUS.el&&!MUS.el.paused){mus=MUS.el;mus.pause();}}catch(e){}
 o.querySelector('.vt').textContent='📼 '+v.t;o.style.display='flex';el.src=v.f;el.currentTime=0;el.onended=fin;el.onerror=fin;
 const p=el.play();if(p&&p.catch)p.catch(()=>{el.muted=true;el.play().catch(fin);});
 o.querySelector('.vs').onpointerdown=e=>{e.preventDefault();e.stopPropagation();fin();};}
{const _ls=launchStage;launchStage=function(e){const v=VIDS.find(x=>x.at===e&&!SAVE.vids[x.id]);if(v){const a=arguments,self=this;playVid(v,()=>_ls.apply(self,a));return;}return _ls.apply(this,arguments);};}
/* menu : revoir les vidéos débloquées */
function vidMenu(){const list=VIDS.filter(v=>SAVE.vids[v.id]||SAVE.career>v.at);MN.stack.push({n:'VIDÉOS',t:'VIDÉOS',ic:'📼',items:list.length?list.map(v=>({t:v.t,ic:v.ic,d:v.d,img:'free',go:()=>playVid(v,null)})):[{t:'AUCUNE VIDÉO',ic:'🔒',d:'Les vidéos se débloquent au fil de la carrière.',img:'free',go:()=>{}}]});try{mnRender();}catch(e){}}
MTREE.items.splice(Math.max(0,MTREE.items.length-1),0,{t:'VIDÉOS',ic:'📼',d:'Revois les cinématiques et les leçons de Roxy débloquées.',img:'free',go:vidMenu});
try{mnRender();}catch(e){}
