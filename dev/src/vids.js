/* ===== CINÉMATIQUES : quand elles passent dans la carrière, et le menu pour les revoir. Les films eux-mêmes sont dans films.js ===== */
const VIDS=[];if(!SAVE.vids)SAVE.vids={};
/* tout a été retourné dans le moteur du jeu : chacun revoit les nouvelles versions une fois, à leur place */
if(!SAVE.vids.v2)SAVE.vids={v2:1};
function playVid(v,cb){filmPlay(v.id,()=>{if(cb)return cb();preview();MN.keep=true;go('#menu');});}
const vidOk=v=>!!SAVE.vids[v.id]||SAVE.career>v.at||v.fin&&SAVE.career>=v.at;
{const _ls=launchStage;launchStage=function(e){const v=VIDS.find(x=>x.at===e&&e>0&&!SAVE.vids[x.id]);if(v){const a=arguments,self=this;playVid(v,()=>_ls.apply(self,a));return;}return _ls.apply(this,arguments);};}
function vidMenu(){MN.stack.push({n:'CINÉMA',t:'CINÉMA',ic:'📼',items:VIDS.map(v=>vidOk(v)?{t:v.t,ic:'📼',d:v.d,img:'story',go:()=>playVid(v,null)}:{t:'PAS ENCORE VU',ic:'🔒',d:v.fin?'Se débloque en gagnant l\'étape '+v.at+'.':'Se débloque à l\'étape '+(v.at+1)+' de la carrière.',img:'story',go:()=>{try{sfxUI('back');}catch(e){}}})});try{mnRender();}catch(e){}}
MTREE.items.splice(Math.max(0,MTREE.items.length-1),0,{t:'VIDÉOS',ic:'📼',d:'Revois les cinématiques et les leçons de Roxy débloquées.',img:'free',go:vidMenu});
try{mnRender();}catch(e){}
