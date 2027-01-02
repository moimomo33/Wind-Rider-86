/* ================= VRAIS SONS : la foule, la toile qui claque, la planche qui tape, les gerbes =================
   Enregistrements CC0 (rubberduck, Kenney, Wyzowl, Soundza), 240 Ko en tout, chargés un par un après la musique.
   Tant qu'un son n'est pas là, le son de synthèse d'origine prend le relais. */
const FXK=['gerbe1','gerbe2','gerbe3','gerbe4','toile1','toile2','toile3','planche1','planche2','foule1','foule2','eau','declic'];
const FXS={go:0,eau:null,air:0,h:0};
function fxLoad(){if(FXS.go||!AU||location.protocol==='file:'&&!/Android/.test(navigator.userAgent))return;FXS.go=1;const K=FXK.slice(),G=u=>new Promise((ok,no)=>{const x=new XMLHttpRequest();x.open('GET',u);x.responseType='arraybuffer';x.onload=()=>x.response&&x.response.byteLength>900&&(x.status===200||x.status===0)?ok(x.response):no(0);x.onerror=()=>no(0);x.send();}),nx=()=>{const k=K.shift();if(!k||!AU)return;G('music/fx_'+k+'.mp3').then(b=>new Promise((ok,no)=>{const p=AU.ac.decodeAudioData(b,ok,no);p&&p.catch&&p.catch(()=>{});})).then(b=>{SND['fx_'+k]=b;if(k==='eau')fxEau();}).catch(()=>{}).then(()=>setTimeout(nx,90));};setTimeout(nx,1500);}
/* un son au hasard dans une liste, hauteur un peu différente à chaque fois */
const fxR=(a,v,r)=>smp('fx_'+a[Math.floor(Math.random()*a.length)],v,r||rnd(.90,1.12));
/* l'eau qui file sous la planche */
function fxEau(){const c=AU.ac,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=SND.fx_eau;s.loop=true;s.loopStart=.06;s.loopEnd=Math.max(1,s.buffer.duration-.09);f.type='lowpass';f.frequency.value=2400;g.gain.value=0;s.connect(f);f.connect(g);g.connect(AU.sfx);s.start(0,Math.random()*4);FXS.eau={s,f,g};}
{const _s=startAudio;startAudio=function(){const r=_s.apply(this,arguments);fxLoad();return r;};
 const _u=updateAudio;updateAudio=function(e){const r=_u.apply(this,arguments),E=FXS.eau;if(!AU||!E)return r;const n=AU.ac.currentTime,sp=Math.hypot(S.vel[0],S.vel[2]),on=S.mode==='play'&&!S.freeze&&!S.air&&S.rig.st==='up';E.g.gain.setTargetAtTime(on?clamp((sp-2.2)/9,0,1)*.42:0,n,.14);E.s.playbackRate.setTargetAtTime(clamp(.78+sp*.034,.7,1.5),n,.2);E.f.frequency.setTargetAtTime(1300+sp*270,n,.2);return r;};
 /* gerbes : grosses ou petites */
 const _p=sfxSplash;sfxSplash=function(e){e=e??1;if(!SND.fx_gerbe1||!SND.fx_gerbe4)return _p.apply(this,arguments);const big=e>.75;fxR(big?['gerbe1','gerbe2']:['gerbe3','gerbe4'],Math.min(1,.55*e+.05),rnd(.82,1.12));tone(110,45,.2,.17*e);if(big)for(let t=0;t<2;t++)sfxBubble(.2+t*.09,.04*e);};
 const _c=sfxCrash;sfxCrash=function(){const r=_c.apply(this,arguments);fxR(['planche1','planche2'],.75,rnd(.78,.95));return r;};
 /* la voile qui passe de l'autre côté claque */
 const _f=flipSail;flipSail=function(){const r=_f.apply(this,arguments);if(r&&S.mode==='play')fxR(['toile1','toile2'],.6);return r;};
 /* atterrissage : la planche tape l'eau */
 const _t=update;update=function(dt){const a=S.air,h=S.airH||0,r=_t.apply(this,arguments);if(S.mode==='play'){if(S.air)FXS.h=Math.max(FXS.h,S.airH||h);else if(a){if(FXS.h>.7&&S.rig.st==='up')fxR(['planche1','planche2'],clamp(FXS.h/9,.10,.55),rnd(.92,1.1));FXS.h=0;}}return r;};
 /* la foule : un vrai stade, des applaudissements par-dessus */
 const _k=sfxCrowd;sfxCrowd=function(v,d){if(!AU||!SND.fx_foule1)return _k.apply(this,arguments);const c=AU.ac,t=c.currentTime,g=c.createGain();d=d||3;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*4.4,t+.45);g.gain.setValueAtTime(v*4.4,t+Math.max(.5,d-1));g.gain.linearRampToValueAtTime(0,t+d+.3);g.connect(AU.sfx);const pl=(k,w,rt)=>{if(!SND[k])return;const s=c.createBufferSource(),q=c.createGain();s.buffer=SND[k];s.loop=d>s.buffer.duration-.6;q.gain.value=w;s.playbackRate.value=rt;s.connect(q);q.connect(g);s.start(t,s.loop?Math.random()*2:0);s.stop(t+d+.4);};pl('fx_foule1',1,rnd(.94,1.06));if(d>2)pl('fx_foule2',.55,rnd(.95,1.05));};}
