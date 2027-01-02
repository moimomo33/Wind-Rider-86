/* ===== MENU : petit podium du défi de la semaine, en haut à droite de la liste ===== */
{const st=document.createElement('style');st.textContent=`.mleft{position:relative}
#pod{position:absolute;right:2.2vw;top:min(12px,3vh);display:none;align-items:flex-end;gap:5px;padding:0;margin:0;background:none;border:0;box-shadow:none;clip-path:none;cursor:pointer;text-align:center;letter-spacing:0}
#pod .pt{align-self:center;text-align:right;margin-right:7px;font:700 10px/1.35 'Trebuchet MS',sans-serif;color:#d9c8ea}#pod .pt b{display:block;font:900 10px/1.4 Orbitron,sans-serif;color:#18e0ff;letter-spacing:.5px}
#pod .pc{width:60px;min-width:0}#pod .pc em{display:block;font:700 11px/1.2 'Trebuchet MS',sans-serif;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#pod .pc i{display:flex;align-items:center;justify-content:center;font:700 11px/1 'Trebuchet MS',sans-serif;border-radius:4px 4px 0 0;color:#1a0b2a;margin-top:2px}
#pod .p1 i{height:27px;background:#ffd23a}#pod .p2 i{height:21px;background:#d5dbe8}#pod .p3 i{height:16px;background:#e39a5c}#pod .me em{color:#ffd23a}
@media(orientation:portrait){#pod{top:74px}}@media(orientation:landscape) and (max-width:720px){#pod .pc{width:52px}}`;document.head.appendChild(st);
const b=document.createElement('button');b.id='pod';b.setAttribute('aria-label','Podium du défi de la semaine');$('.mleft').appendChild(b);b.onclick=()=>{go('#wkP');wkUI();};}
function podUI(){const b=$('#pod'),on=!MN.stack.length&&SAVE.career>0;b.style.display=on?'flex':'none';if(!on)return;const k=weekKey(),c=wkCfg(k),R=wkBoard(k).slice(0,3),f=i=>{const r=R[i];return'<div class="pc p'+(i+1)+(r[2]?' me':'')+'"><em>'+r[0]+'</em><i>'+fmt(r[1])+'</i></div>';};b.innerHTML='<div class="pt"><b>DÉFI</b>'+c.n+'</div>'+f(1)+f(0)+f(2);}
{const _r=mnRender;mnRender=function(){const r=_r.apply(this,arguments);podUI();return r;};}
