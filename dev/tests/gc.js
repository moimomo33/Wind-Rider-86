const {open}=require('./lib');(async()=>{const {b,p,errs}=await open({width:800,height:360});await p.evaluate(()=>{SAVE.intro=1;SAVE.news=101;SAVE.career=6;});await p.mouse.click(400,200);await p.waitForTimeout(700);await p.evaluate(()=>{if(CINE.on&&CINE.skip)CINE.skip();PP.off=true;toMenu();$('#mCustom').click();$('#cuGear').click();});const L=[];
const sh=async n=>{await p.waitForTimeout(300);await p.screenshot({path:n+'.png'});L.push(n+'.png');};
for(let i=0;i<5;i++){await p.evaluate(i=>{GCM.a=.3+i*1.2566;},i);await sh('gc'+i);}
for(let i=0;i<3;i++){await p.evaluate(i=>{ED['#gearList']=2+i%2;GCM.a=.3+i*2.1;for(let q=0;q<80;q++)update(1/60);},i);await sh('gd'+i);}
await p.evaluate(()=>{ED['#gearList']=0;SAVE.gear.sail=2;SAVE.gear.board=0;SAVE.gear.sdes=5;applyLook();for(let q=0;q<80;q++)update(1/60);});await sh('ge');
console.log(errs.slice(0,3).join('\n')||'ok');require('child_process').execSync('montage '+L.join(' ')+' -tile 3x -geometry 640x+3+3 gc.jpg');await b.close();})();
