// joueur débutant simulé : suit les mains lumineuses lentement et sans précision
const {open}=require('./lib');const noise=+(process.argv[2]||.08),spd=+(process.argv[3]||1.1);
(async()=>{const {b,p,errs}=await open();
 await p.evaluate(()=>{SAVE.intro=1;SAVE.career=0;SAVE.news=9;SAVE.tutoP=0;});await p.mouse.click(400,200);await p.waitForTimeout(800);
 await p.evaluate(()=>{window.requestAnimationFrame=()=>0;if(CINE.on&&CINE.skip)CINE.skip();toMenu();S.camp={i:0};S.firstRun=true;S.game='tuto';S.lv=0;S.wl=1;start();});await p.waitForTimeout(700);
 const r=await p.evaluate(([noise,spd])=>{const out=[];let last=-1,t0=0,t=0,nz={L:0,R:0},nl={L:0,R:0},tn=0,mx=0,mn=0,ps='';const st={L:{r:.5,l:0},R:{r:.5,l:0}};
  for(let n=0;n<60*420;n++){const dt=1/60;t+=dt;if(MS.card){out.push('  carte '+document.querySelector('#misCard').innerText.replace(/\s+/g,' ').slice(0,60));const fin=/EN ROUTE/.test(document.querySelector('#misCard').innerText);document.getElementById('mcGo').click();if(fin)break;continue;}
   if(TUT.i!==last){out.push('étape '+TUT.i+' (préc. '+(t-t0).toFixed(1)+'s, max '+mx.toFixed(1)+' min '+mn.toFixed(1)+' aide '+(T2.ease||0).toFixed(2)+') à '+t.toFixed(0)+'s');last=TUT.i;t0=t;mx=mn=0;}
   if(!T2.demo){tn-=dt;if(tn<0){tn=1.2;for(const k of'LR'){nz[k]=(Math.random()*2-1)*noise;nl[k]=(Math.random()*2-1)*noise*2;}}
    let g=(TUT.live&&!T2.bonus)?(t2Tgt()||{B:.5,F:.5,L:0}):{B:t2Ideal(),F:.5,L:0};const fk=frontKey();MAN.on=true;MAN.steer=(TUT.i===7||TUT.i===8||TUT.i===10)?(TUT.i===10?(t2Twa()>0?-1:1)*1:Math.sin(t*1.2)):0;
    for(const k of'LR'){const q=st[k],T=clamp((k===fk?g.F:g.B)+nz[k],0,1),L=clamp(g.L+nl[k]+(TUT.i===10?(thumbOf(fk)==='R'?1:-1)*.8:0),-1,1);q.r+=clamp(T-q.r,-spd*dt,spd*dt);q.l+=clamp(L-q.l,-2*dt,2*dt);const h=H[k];h.raw=h.touch=h.held=true;h.tr=q.r;h.tl=q.l;}}
   update(dt);if(window.ONCE_ER)break;const v=t2Fwd()*1.94;mx=Math.max(mx,v);mn=Math.min(mn,v);
   if(T2.bonus&&!ps){ps=1;out.push('bonus');T2.bonus.t=.5;}
  }out.push('total '+t.toFixed(0)+'s i='+TUT.i+' mode '+S.mode+' crashes '+S.crashes);return out;},[noise,spd]);
 console.log(r.join('\n'));console.log(errs.join('\n')||'no errors');await b.close();})();
