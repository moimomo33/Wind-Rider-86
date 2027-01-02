/* ===== ÉCRAN TITRE ET MENU : voile gonflée, au travers, rider au vent et ventre de la voile sous le vent ===== */
{const _k=kinematics;kinematics=function(){if(S.mode==='menu'&&!CINE.on&&!S.editCam&&S.rig.st==='up'){const n=S.side=S.sS=1,w=S.wind&&Math.hypot(S.wind[0],S.wind[2])>.1?S.wind:WB,l=Math.hypot(w[0],w[2])||1,g=.5+.5*Math.sin(S.time*.9);
 S.yaw=Math.atan2(-w[0],-w[2])+1.62;S.sa=.45;S.fsgn=-n;S.force=[w[0]/l*(520+90*g),0,w[2]/l*(520+90*g)];S.rig.psi=.13+.03*g;S.rig.phi=-.06;S.rig.th=.5+.04*g;S.hike=.35+.15*g;}return _k.apply(this,arguments);};}
/* la caméra se balance doucement côté sous le vent, rider décalé à droite du titre */
window.menuCam=function(r){if(S.rig.st!=='up')return null;const a=S.yaw+Math.PI+.62+.3*Math.sin(S.time*.13),d=7.4,e=[r[0]+Math.sin(a)*d,r[1]+1.5,r[2]+Math.cos(a)*d],c=V.add(r,[0,1.9,0]),s=V.norm(V.cross(V.sub(c,e),UP)),k=W>Hh?-.62*d*Math.tan(.4538)*W/Hh:0;return[V.madd(e,s,k),V.madd(c,s,k)];};
{const st=document.createElement('style');st.textContent='@media(orientation:landscape){#title{padding-right:21vw;box-sizing:border-box}#title h1.big{font-size:min(6.5vw,66px)}}';document.head.appendChild(st);}
