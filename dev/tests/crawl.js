const {open}=require('./lib');
(async()=>{const {b,p,errs}=await open();await p.evaluate(()=>{SAVE.intro=1;window.NOBRIEF=1;SAVE.career=CAREER.length;SAVE.cash=99999;SAVE.vids={crash:1,lecon1:1};});
 await p.mouse.click(400,200);await p.waitForTimeout(1000);await p.evaluate(()=>{if(CINE.on&&CINE.skip)CINE.skip();window.open=()=>null;window.confirm=()=>false;window.alert=()=>{};window.prompt=()=>null;});
 const check=async(name)=>{const r=await p.evaluate(()=>{const out=[];const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden';};
   for(const e of document.querySelectorAll('body *')){if(e.children.length===0&&vis(e)){const t=e.textContent.trim();if(/undefined|NaN|\[object|null/.test(t)&&!/SCRIPT|STYLE/.test(e.tagName))out.push('TXT '+t.slice(0,80));const r=e.getBoundingClientRect();if(t&&r.left<innerWidth&&(r.right>innerWidth+3)&&!/SCRIPT|STYLE/.test(e.tagName))out.push('DÉBORDE '+t.slice(0,40)+' '+Math.round(r.right));}}
   return [...new Set(out)].slice(0,6);});if(r.length)console.log('UI',name,r.join(' ; '));};
 // menu tree
 const walk=async(path)=>{const items=await p.evaluate(path=>{go('#menu');MN.stack=[];let t=MTREE;for(const i of path){MN.stack.push(t.items[i].sub);t=t.items[i].sub;}mnRender();return t.items.map((x,i)=>[i,x.t,!!x.sub,!!x.go]);},path);await check('menu '+path);
  for(const [i,t,sub,g] of items){if(sub)await walk([...path,i]);else if(g){const e0=errs.length;await p.evaluate(([path,i])=>{let t=MTREE;for(const k of path)t=t.items[k].sub;t.items[i].go();},[path,i]).catch(e=>console.log('EXC',t,e.message.slice(0,200)));await p.waitForTimeout(500);await check('→ '+t);
    const st=await p.evaluate(()=>S.mode+' '+S.game+' '+PANELS.concat(['#skyPanel','#simPanel']).filter(x=>document.querySelector(x)&&getComputedStyle(document.querySelector(x)).display!=='none').join());console.log('GO',t,'=>',st,errs.slice(e0).join('|').slice(0,300));await p.screenshot({path:'cw_'+path.join('')+i+'.png'});
    await p.evaluate(()=>{try{const o=document.querySelector('#vidOv');if(o&&o.style.display!=='none')o.querySelector('.vs').onpointerdown(new Event('x'));}catch(e){}if(S.mode!=='menu')toMenu();});await p.waitForTimeout(150);}}};
 await walk([]);
 console.log(errs.join('\n')||'no errors');await b.close();})();
