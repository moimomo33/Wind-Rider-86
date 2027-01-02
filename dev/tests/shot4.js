const {open}=require('./lib'),bot=require('./bot');(async()=>{const {b,p,errs}=await open({width:800,height:360});await p.evaluate(()=>{SAVE.intro=1;window.NOBRIEF=1;SAVE.news=101;SAVE.career=23;});await p.mouse.click(400,200);await p.waitForTimeout(700);await p.evaluate(bot);await p.evaluate(()=>{if(CINE.on&&CINE.skip)CINE.skip();PP.off=true;});
const L=[];const go=async(n,f,a)=>{await p.evaluate(f,a);await p.waitForTimeout(250);await p.screenshot({path:'s4_'+n+'.png'});L.push('s4_'+n+'.png');};
const st=([i,sec])=>{toMenu();const c=CAREER[i];S.camp={i};S.lv=c.lv;S.wl=c.wl;S.game=c.g;start();botRun(sec);};
await go('bay',st,[1,6]);await go('bay2',st,[1,20]);await go('open0',st,[2,10]);await go('open',st,[2,40]);await go('jam',st,[3,80]);await go('fjord',st,[7,15]);await go('boss',st,[8,100]);await go('port',st,[5,12]);
await go('fin',()=>{toMenu();const c=CAREER[1];S.camp={i:1};S.lv=c.lv;S.wl=1;S.game='chrono';start();botRun(200);});await p.waitForTimeout(1500);await p.screenshot({path:'s4_fin.png'});
await go('menu',()=>{toMenu();});await go('career',()=>{go('#career');careerUI();});
await go('sky1',()=>{toMenu();skyStart('sky',false);botRun(20);});
require('fs').writeFileSync('s4l.txt',L.join(' '));console.log(errs.join('\n')||'ok',await p.evaluate(()=>[5,6,13,17].map(i=>CAREER[i].d).join(' / ')));await b.close();})();
