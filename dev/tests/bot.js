// pilote automatique de test, injecté dans la page
module.exports=`
window.BOT={log:[],stuck:0};
window.botLook=(d)=>{const c=LVL.chan,n=chanNear(S.pos[0],S.pos[2]);let i=n.i,t=n.t;const N=c.cl.length-1;while(d>0){const a=c.cl[i],b=c.cl[(i+1)%c.cl.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);const r=L*(1-t);if(d<r){t+=d/L;break;}d-=r;t=0;if(i+1>=N){if(LVL.laps>1)i=0;else{t=1;i=N-1;break;}}else i++;}const p=chanAt(LVL,i,t);return [p.x,p.z];};
window.botTarget=()=>{try{if(typeof SZ!=='undefined'&&SZ.on)return[SZ.x,SZ.z];if((SKY&&SKY.on||S.game==='parc')&&LVL.chan)return botLook(S.game==='parc'?22:13);
 if(S.game==='chrono'||S.game==='race'){if(S.game==='race'&&(!RACE.started)){const L=LVL,s=L.start.pos;const l=lineST(S.pos[0],S.pos[2])[0];const d=(S.count>6||RACE.ocs)?-28:(S.count>0?-10:12);return [s[0]+L.lineD[0]*d,s[2]+L.lineD[1]*d];}return LVL.course[Math.min(S.cp,LVL.course.length-1)];}
 if(S.game==='parc'&&LVL.chan){const c=LVL.chan.cl;return c[Math.min(PARC.gate,c.length-1)];}
 }catch(e){}return null;};
window.botStep=(dt)=>{const up=Math.atan2(-S.wind[0],-S.wind[2]);const t=botTarget();let h;
 if(t){const dx=t[0]-S.pos[0],dz=t[1]-S.pos[2];h=Math.atan2(dx,dz);let r=wrapA(h-up);BOT.tk=BOT.tk||1;BOT.tkT=(BOT.tkT||0)+dt;
  if(Math.abs(r)<.85){if(BOT.tk*r<-.6&&BOT.tkT>7||BOT.tkT>25){BOT.tk=-BOT.tk;BOT.tkT=0;}h=up+BOT.tk*.95;}else BOT.tk=r>0?1:-1;}
 else {const R=Math.hypot(S.pos[0],S.pos[2]);if(R>LVL.zone*.6)BOT.home=1;if(R<LVL.zone*.25)BOT.home=0;BOT.s=BOT.s||1;h=BOT.home?Math.atan2(-S.pos[0],-S.pos[2]):up+BOT.s*1.7;const r=wrapA(h-up);if(Math.abs(r)<.85)h=up+(r>=0?1:-1)*1.0;}
 if(S.game==='parc'){let bg=0,bc=1e9;for(let g=-1.4;g<=1.4;g+=.1){let c=Math.abs(g)*1.5;for(const d of[5,10,16,23]){const L=landD(S.pos[0]+Math.sin(h+g)*d,S.pos[2]+Math.cos(h+g)*d);if(L<3.5)c+=(3.5-L)*(30/d);}const r=Math.abs(wrapA(h+g-up));if(r<.8)c+=(.8-r)*20;if(c<bc){bc=c;bg=g;}}h+=bg;}
 else if(!LVL.chan)for(const g of[0,.6,-.6,1.2,-1.2,1.8,-1.8]){if(landD(S.pos[0]+Math.sin(h+g)*16,S.pos[2]+Math.cos(h+g)*16)>5){h+=g;break;}}
 const e=wrapA(h-S.yaw),tw=wrapA(S.yaw-up),sd=tw>=0?1:-1;
 const fk=frontKey(),F=HA(fk),B=HA(fk==='R'?'L':'R'),l=thumbOf(fk)==='R'?1:-1;MAN.on=true;for(const q of[H.L,H.R])q.raw=q.touch=q.held=true;
 const Fh=[Math.sin(S.yaw),0,Math.cos(S.yaw)],Rh=[-Math.cos(S.yaw),0,Math.sin(S.yaw)],vx=S.va[0]*Rh[0]+S.va[2]*Rh[2],vz=S.va[0]*Fh[0]+S.va[2]*Fh[2],awa=Math.atan2(Math.abs(vx),-vz);
 const th=clamp(awa-.33,.03,1.5);F.tr=.45;B.tr=clamp((th+.05)/1.25,0,1);F.tl=B.tl=clamp(e*sd*2.2,-1,1)*l;MAN.steer=clamp(-e*2.5,-1,1);
 if(SKY.on&&SKY.item&&SKY.go<=0)skyUse();if(SKY.on&&!S.air){const g=skyGapNear();if(g){try{tryJump();}catch(x){}}}
 if(BOT.jump&&!LVL.chan&&S.p>.7&&!S.air&&Math.random()<dt*.35){try{tryJump();}catch(x){BOT.log.push('tryJump '+x.message);}if(Math.random()<.5)S.loopReq=Math.random()<.5?1:-1;}
};
window.botRun=(sec,o={})=>{const dt=1/60;let n=0,t0=S.time,ev=[],mx=0;BOT.jump=o.jump;const P=window._pops=[];
 while(n<sec*60){if(S.mode!=='play')break;if(S.count>8&&S.game!=='race'){S.count=.1;}botStep(dt);update(dt);if(TEACH.on){TEACH.on=false;S.freeze=false;}n++;
  const bad=[...S.pos,...S.vel,S.yaw,S.omega,S.rig.th,S.rig.phi,S.p,...S.cam.eye].some(v=>!isFinite(v));if(bad){ev.push('NaN à '+(n*dt).toFixed(1)+'s');break;}
  mx=Math.max(mx,Math.hypot(S.vel[0],S.vel[2]));}
 return {sim:+(n/60).toFixed(0),mode:S.mode,cp:S.cp,gate:PARC.gate,rt:+S.raceT.toFixed(0),sky:SKY.on?+SKY.prog.toFixed(1):undefined,crash:S.crashes,vmaxKn:+(mx*1.944).toFixed(0),rank:RACE.rank,score:Math.round(ST.score),fT:S.mode==='finish'?$('#fT').textContent+' / '+$('#fbest').textContent:'',ev};};
`;
