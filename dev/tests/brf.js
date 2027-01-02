const {open}=require('./lib');(async()=>{const {b,p,errs}=await open();await p.evaluate(()=>{SAVE.intro=1;SAVE.news=106;SAVE.career=CAREER.length;});await p.mouse.click(400,200);await p.waitForTimeout(700);await p.evaluate(()=>{if(CINE.on&&CINE.skip)CINE.skip();toMenu();});
const ks=(process.argv[2]||Object.keys({race:1,style:1}).join()).split(',');const fs=[];
for(const k of ks){const n=await p.evaluate(k=>{const i={race:2,chrono:1,combo:6,style:3,boss:8,parc:7,sky:17,tsu:12}[k];S.camp=i?{i}:null;S.game=k;if(i){S.lv=CAREER[i].lv;}playBrief(k,()=>{});cancelAnimationFrame(BR.raf);return BRIEFS[k].sc.length;},k);
 for(let i=0;i<=n;i++)for(const u of(process.argv[3]||'.7').split(',')){if(i===n&&u!==(process.argv[3]||'.7').split(',')[0])continue;const f='br_'+k+'_'+i+'_'+u+'.png';await p.evaluate(([k,i,u])=>{cancelAnimationFrame(BR.raf);BR.i=i;const s=BRIEFS[k].sc[i];BR.t=s?Math.max(s.d*u,0):3;BR.t2=BR.t;brUI();brDraw();},[k,i,+u]);await p.screenshot({path:f});fs.push(f);}
 await p.evaluate(()=>brEnd());}
require('fs').writeFileSync('brl.txt',fs.join(' '));console.log(errs.join('\n')||'ok',fs.length);await b.close();})();
