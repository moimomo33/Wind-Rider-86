/* ===== FREESTYLE : la compète démarre quand on entre dans la zone dorée, droit devant ===== */
const SZ={on:false,x:0,z:0,r:10,a:0};
function szPlace(){const up=Math.atan2(-S.wind[0],-S.wind[2]),p=S.pos;let best=null;
 /* un cap facile (vent de côté), sans terre ni bateau sur la route, le plus proche de la direction de départ */
 for(const d of[75,60,48])for(const sd of[1,-1])for(const t of[1.6,1.85,1.35,2.1]){const h=up+sd*t;let ok=true;for(let k=8;k<=d+26&&ok;k+=6){const x=p[0]+Math.sin(h)*k,z=p[2]+Math.cos(h)*k;if(landD(x,z)<9||Math.hypot(x,z)>LVL.zone-35)ok=false;for(const m of LVL.mobs||[])if(Math.abs(Math.hypot(m.cx-x,m.cz-z)-m.r)<7)ok=false;}
  if(!ok)continue;const c=Math.abs(wrapA(h-S.yaw))+(75-d)*.02+Math.abs(t-1.6)*.3;if(!best||c<best.c)best={c,h,d};}
 const b=best||{h:S.yaw,d:55};SZ.x=p[0]+Math.sin(b.h)*b.d;SZ.z=p[2]+Math.cos(b.h)*b.d;SZ.ok=!!best;
 /* le joueur la regarde en face */S.yaw=b.h;const R=[-Math.cos(S.yaw),0,Math.sin(S.yaw)];if(S.rig.st==='down'){S.side=S.wsRaw=-(S.wind[0]*R[0]+S.wind[2]*R[2])>=0?1:-1;S.sS=S.side;}
 try{const F=[Math.sin(S.yaw),Math.cos(S.yaw)];S.cam.eye=V.add(S.pos,[-F[0]*8,4,-F[1]*8]);S.cam.tgt=V.add(S.pos,[0,1,0]);}catch(e){}}
function szGo(){if(!SZ.on)return;SZ.on=false;S.count=.001;juBurst(30,['#ffd23a','#ff2a8a','#8fffb0']);vib([40,40,80]);}
{const _s=start;start=function(){SZ.on=false;const r=_s.apply(this,arguments);if(S.game==='style'&&!(typeof MP!=='undefined'&&MP.on)&&S.count>0){szPlace();SZ.on=true;SZ.a=0;S.count=999;gameUI();}return r;};}
{const _t=toMenu;toMenu=function(){SZ.on=false;return _t.apply(this,arguments);};}
{const _k=skipCount;skipCount=function(){if(SZ.on){szGo();return;}return _k.apply(this,arguments);};}
{const _u=update;update=function(dt){if(SZ.on&&S.game!=='style')SZ.on=false;if(SZ.on&&S.mode==='play'){S.count=999;SZ.a=Math.min(1,SZ.a+dt);if(Math.hypot(S.pos[0]-SZ.x,S.pos[2]-SZ.z)<SZ.r)szGo();}return _u.apply(this,arguments);};}
{const _g=gameUI;gameUI=function(){const r=_g.apply(this,arguments);if(SZ.on&&S.mode==='play'&&!TEACH.on)$('#skipBtn').textContent='COMMENCER ICI ▸';return r;};}
{const _d=skyDraw;skyDraw=function(T){_d(T);if(!SZ.on||S.mode==='menu')return;const g=hx('#ffd23a'),k=hx('#ff2a8a'),y=waveH(SZ.x,SZ.z,S.time),N=28;
 for(let i=0;i<N;i++){const a=i/N*6.2832+T*.35,b=a+6.2832/N*.72,P=q=>{const x=SZ.x+Math.sin(q)*SZ.r,z=SZ.z+Math.cos(q)*SZ.r;return[x,waveH(x,z,S.time)+.35,z];};seg(P(a),P(b),.55,.4,i%2?k:g,1,1);}
 for(let i=0;i<10;i++){const a=i/10*6.2832-T*.5,x=SZ.x+Math.sin(a)*SZ.r,z=SZ.z+Math.cos(a)*SZ.r;seg([x,y,z],[x,y+3+1.2*Math.sin(T*2+i),z],.16,.03,g,.5,1);}
 if(Math.hypot(S.pos[0]-SZ.x,S.pos[2]-SZ.z)>26)seg([SZ.x,y+14,SZ.z],[SZ.x,y+60,SZ.z],.9,.9,g,.3,1);
 /* flèche qui rebondit au-dessus de la zone */const h=y+11+Math.sin(T*4)*1.1,F=[S.cam.eye[0]-SZ.x,S.cam.eye[2]-SZ.z],l=Math.hypot(F[0],F[1])||1,R=[F[1]/l,-F[0]/l];seg([SZ.x,h+5,SZ.z],[SZ.x,h+1.6,SZ.z],.9,.9,k,1,1);for(const s of[1,-1])seg([SZ.x+R[0]*s*2.3,h+2.4,SZ.z+R[1]*s*2.3],[SZ.x,h,SZ.z],.9,.9,k,1,1);};}
{const _h=skyHUD;skyHUD=function(c,w,h,OR){_h(c,w,h,OR);if(!SZ.on||S.mode!=='play'||TEACH.on)return;const d=Math.max(0,Math.hypot(S.pos[0]-SZ.x,S.pos[2]-SZ.z)-SZ.r);c.save();c.textAlign='center';c.globalAlpha=SZ.a;const tx=(t,y,f,col,lw)=>{c.font=f;c.lineWidth=lw;c.strokeStyle='rgba(18,4,31,.88)';c.strokeText(t,w/2,y);c.fillStyle=col;c.fillText(t,w/2,y);};
 {const y=h*.13,q=.5+.5*Math.sin(S.time*5);c.strokeStyle='rgba(18,4,31,.88)';c.lineWidth=9;c.beginPath();c.ellipse(w/2,y,34,12,0,0,7);c.stroke();c.strokeStyle='#ffd23a';c.lineWidth=5;c.beginPath();c.ellipse(w/2,y,34,12,0,0,7);c.stroke();c.fillStyle='#ff2a8a';c.beginPath();const a=y-16-q*6;c.moveTo(w/2-9,a-9);c.lineTo(w/2+9,a-9);c.lineTo(w/2,a+5);c.fill();c.fillRect(w/2-3.5,a-22,7,14);}tx(Math.round(d)+' M',h*.13+38,'900 20px '+OR,'#ffd23a',6);c.restore();
 const q=mpProj([SZ.x,8,SZ.z],w,h);if(!q||q[0]<w*.06||q[0]>w*.94)edgeMark(c,w,h,[SZ.x,8,SZ.z],Math.round(d)+' M','#ffd23a',OR);};}
