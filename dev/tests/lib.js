const {chromium}=require('playwright');
exports.open=async(vp)=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:vp?{width:vp.width,height:vp.height}:{width:844,height:390}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error'&&!/net::|Failed to load|ERR_/.test(m.text()))errs.push(m.text());});
 await p.route(/fonts\./,r=>r.abort());await p.goto('file://'+((vp&&vp.page)||process.env.PAGE||'/home/claude/v9/index.html'));await p.waitForTimeout(1500);if(!process.env.NODIF)await p.evaluate(()=>{if(typeof dfSet==='function'&&CFG.dif==null)dfSet(1);});return{b,p,errs};};
