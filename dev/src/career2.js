/* ===== CARRIÈRE : un type d'épreuve différent à chaque étape du début, puis des combinés ===== */
{const O=CAREER.slice(),T=STORY.slice(),AM=Object.assign({},AMB_CAR),CL=CELLC.slice();
 const WAVE={n:'PREMIÈRE VAGUE',g:'tsu',lv:TSU_LV,wl:1,goal:0,goalD:150,d:'Surfe une vague géante sur 150 mètres'};
 const FLY={n:'PREMIER VOL',g:'sky',lv:LVI('sky'),wl:1,need:3,botLv:0,d:'Sky Race sur les îles du ciel · finis sur le podium',rw:O[4].rw};
 const ORD=[0,1,WAVE,3,FLY,2,7,6,8,5,9,10,12,13,11,14,15,16,18,17,19,20,21,22];
 CAREER.length=0;STORY.length=0;for(const k of Object.keys(AMB_CAR))delete AMB_CAR[k];CELLC.length=0;
 ORD.forEach((o,i)=>{CAREER[i]=typeof o==='number'?O[o]:o;STORY[i]=typeof o==='number'?T[o]:null;if(AM[o])AMB_CAR[i]=AM[o];if(CL.includes(o))CELLC.push(i);});
 const at=c=>CAREER.indexOf(c);
 STORY[2]=[['RADIO','Avis aux baigneurs : une lame géante se forme au large de Miami. Sortez de l\'eau. Tous.'],['ROXY','Tout le monde sort ? Parfait, on aura la place. Reste devant la mousse, et va de gauche à droite.']];
 STORY[4]=[['ROXY','Bon. Celle-là, j\'ai du mal à l\'expliquer. Il y a une course… là-haut. Sur les nuages.'],['DANNY','J\'ai cru que c\'étaient les médicaments. Attrape les objets, et vise les tremplins pour passer les trous.']];
 STORY[5]=[['DANNY','La Miami Open, ta première vraie régate. Du monde autour, et une ligne de départ. Vex n\'y sera pas. Fais un podium et tout le monde saura ton nom.'],['RADIO','Flash info : Vex remporte la Coupe de Floride. Deux concurrents tombés à l\'eau dans des circonstances « troubles »…']];
 STORY[1]=[['ROXY','Ta première épreuve ! On commence tranquille : un contre-la-montre. Personne sur l\'eau à part toi.'],['DANNY','Prends tes marques, suis les bouées. Après, le circuit change tout le temps : tu vas voir du pays.']];
 STORY[7]=[['DANNY','Wissant, dans le nord de la France. Eau froide, courant, et une épreuve COMBINÉE : il faut faire le chrono… et en même temps marquer des points de figures.'],['DANNY','(lettre) Je sors dans un mois. Fais gaffe : on dit que les sponsors de Vex arrosent les juges. Gagne assez large pour que ça ne se discute pas.']];
 STORY[8]=[['NARRATEUR','Le lendemain, la houle grossit à Wissant. Battle freestyle dans les rouleaux.']].concat(T[8].slice(1));
 STORY[9]=[['NARRATEUR','Viper est battue ! Vex a balancé sa voile de rage devant les caméras.']].concat(T[5]);
 STORY[10]=T[9].slice(1);
 STORY[16]=T[15].map(l=>[l[0],l[1].replace('Trois minutes, gamin','Une minute trente, gamin')]);
 STORY[17]=T[16].map(l=>[l[0],l[1].replace('Hawaï, c\'était','Wissant, c\'était')]);
 STORY[18]=T[18].map(l=>[l[0],l[1].replace('Une invitation mystérieuse arrive : une course au-dessus des nuages','Une nouvelle invitation tombe du ciel : une course dans les nuages')]);
 STORY[19]=[['DANNY','Retour à Wissant, et aux épreuves COMBINÉES. Le vent a forci, et les juges sont devenus difficiles.'],['DANNY','Il te faut le temps ET les points. Pas l\'un ou l\'autre.']];
 STORY[22]=T[21].map(l=>[l[0],l[1].replace('je t\'attends à Hawaï','je t\'attends à Wissant')]);
 STORY[23]=T[22].map(l=>[l[0],l[1].replace('North Shore, Hawaï.','Wissant, grande marée.')]);
 {const c=CAREER[18],q=CAREER[19];void c;void q;}
 const VA={crash3d:1,lecon1:3,visite:5,lecon2:7,lecon3:9,vex:at(O[15]),retour:at(O[16])};for(const v of VIDS)if(VA[v.id])v.at=VA[v.id];
 /* les parties commencées : étoiles et étapes déjà faites gardent leur place */
 if(SAVE.cv!==2){if(SAVE.career>0){const n=SAVE.career,s=SAVE.stars||{},S2={};let mx=0;ORD.forEach((o,i)=>{if(typeof o==='number'&&o<n){S2[i]=s[o]||1;mx=i+1;}});SAVE.stars=S2;SAVE.cmax=mx;SAVE.career=0;SAVE.fails={};SAVE.help={};}SAVE.cv=2;cvSkip();saveGame();}}
/* on passe les étapes déjà réussies */
function cvSkip(){while(SAVE.career<CAREER.length&&(SAVE.stars||{})[SAVE.career]>0)SAVE.career++;}
{const _c=campResult;campResult=function(ok){const r=_c.apply(this,arguments);if(S.camp&&ok){cvSkip();saveGame();}return r;};}

/* ===== UNE FIGURE RÉUSSIE = UN PETIT COUP DE TURBO, en régate et en chrono aussi ===== */
FLOW.mini=0;FLOW.mk=0;
{const _t=trick;trick=function(n,p){const r=_t.apply(this,arguments);if(!FGX.cap&&flowOk()&&S.rig.st!=='down'&&p>=180&&FLOW.on<=0){const d=clamp(.9+p/900,1,3);if(d>FLOW.mini){if(FLOW.mini<=0)FLOW.v0=Math.hypot(S.vel[0],S.vel[2]);FLOW.mini=FLOW.mk=d;try{sfxWhoosh();tone(330,990,.22,.05,'sawtooth');}catch(e){}vib(30);}if(S.game==='race'||S.game==='chrono')flowAdd(clamp(p/60,3,18));}return r;};
 const _c=crash;crash=function(){FLOW.mini=0;return _c.apply(this,arguments);};
 const _s=start;start=function(){FLOW.mini=0;return _s.apply(this,arguments);};
 const _f=flowTick;flowTick=function(dt){_f(dt);if(FLOW.mini>0){if(!flowOk()){FLOW.mini=0;return;}FLOW.mini-=S.freeze?0:dt;const sp=Math.hypot(S.vel[0],S.vel[2]);if(!S.freeze&&!S.air&&sp>2&&S.rig.st==='up'&&FLOW.on<=0){const a=clamp(((FLOW.v0||sp)*1.28+1.2-sp)*2.2,0,4)*dt;S.vel[0]+=Math.sin(S.yaw)*a;S.vel[2]+=Math.cos(S.yaw)*a;if(Math.random()<dt*9)spawnSpray(2,false);}$('#flowBtn').classList.toggle('mini',FLOW.mini>0);}else if(FLOW.mini!==0){FLOW.mini=0;$('#flowBtn').classList.remove('mini');}};
 const _d=drawTrail;drawTrail=function(T){if(FLOW.on>0||FLOW.mini<=0)return _d.apply(this,arguments);const k0=Math.min(1,FLOW.mini*2);let p=null,i=0;for(const o of FX.trail){const k=Math.max(0,1-o.t/1.1),a=[o.p[0],waveH(o.p[0],o.p[2],T)+.14,o.p[2]];if(p&&k>0&&V.len(V.sub(a,p))<5)seg(p,a,.75*k+.08,.06,FLCOL[i%2?1:3],k*.75*k0,1);p=a;i++;}};
 const st=document.createElement('style');st.textContent='#flowBtn.mini{filter:drop-shadow(0 0 9px #ffd23a) brightness(1.5)}';document.head.appendChild(st);}

/* ===== FLÈCHES SUR L'EAU : bien visibles au début, puis discrètes mais toujours là, avec un aperçu de la bouée d'après ===== */
{const o=OPTS.find(x=>x[0]==='chev');if(o){o[1]='FLÈCHES SUR L\'EAU VERS LA BOUÉE';o[2]=['NON','DISCRÈTES','BIEN VISIBLES'];}
 const big=()=>CFG.chev===2||S.camp&&S.camp.i<=2;
 const _r=rkOn;rkOn=q=>q==='chev'?rkGame()&&CFG.chev===2||rkGame()&&CFG.chev===1&&!!S.camp&&S.camp.i<=2:q==='sailg'&&S.camp&&CFG.sailg===1?rkGame()&&S.camp.i<=5:_r(q);
 const chev=(c,F,sz,w,k,a,T)=>{const R=[-F[2],0,F[0]],y=(u,v)=>{const p=V.add(c,V.add(V.mul(R,u*sz),V.mul(F,v*sz)));p[1]=waveH(p[0],p[2],T)+.16;return p;},m=y(0,1.1);seg(y(-1.5,-.9),m,w,.08,k,a,1);seg(y(1.5,-.9),m,w,.08,k,a,1);};
 const _d=skyDraw;skyDraw=function(T){_d(T);if(!rkGame()||!CFG.chev||PH.on||S.count>0&&S.game==='race'&&S.count>12)return;const W0=hx('#ffd23a');
  if(!big()&&!S.air){const q=rkHead();if(q&&q.d>16){const F=[Math.sin(q.h),0,Math.cos(q.h)],L=Math.min(q.z?40:58,q.d-9),off=(T*7)%8.5;for(let s=7+off;s<L;s+=8.5){const a=Math.min(1,(s-6)/6)*Math.min(1,(L-s)/10)*.6;if(a>.02)chev(V.add(S.pos,V.mul(F,s)),F,1.15,.3,W0,a,T);}}}
  /* de la prochaine bouée vers la suivante */
  if(S.game==='chrono'||RACE.started){const A=LVL.course[S.cp],B=LVL.course[S.cp+1];if(A&&B){const dx=B[0]-A[0],dz=B[1]-A[1],d=Math.hypot(dx,dz),F=[dx/d,0,dz/d],me=Math.hypot(A[0]-S.pos[0],A[1]-S.pos[2]);if(me<150){const k=clamp((150-me)/50,0,1),n=Math.min(5,Math.floor((d-20)/11));for(let i=0;i<n;i++){const a=(.65-i*.08)*k*(.6+.4*Math.sin(T*4-i*1.1));chev([A[0]+F[0]*(12+i*11),0,A[1]+F[2]*(12+i*11)],F,1.1,.3,hx('#ff8ac4'),a,T);}}}}};}

/* ===== LA DERNIÈRE FIGURE S'EFFACE TOUJOURS ===== */
{const _t=trkTick;trkTick=function(dt){const c=FGX.card;if(c&&!c.end&&!S.air&&!FGX.cap){c.gd=(c.gd||0)+dt;if(c.gd>.12){if(c.names.length&&S.rig.st==='up')Object.assign(c,{end:1,a:0,life:1.4,q:c.q||0,mute:1});else FGX.card=null;}}return _t.apply(this,arguments);};}
/* ===== COUP DE POUCE DE ROXY : aussi pour la vague, les fjords et le ciel ===== */
Object.assign(HELPG,{tsu:'J\'ai négocié avec la vague. Elle sera un peu moins longue.',parc:'J\'ai glissé trois vies de plus dans ta combi.',sky:'J\'ai raconté une histoire au pilote de tête. Il dort.'});
{const _h=helpOn;helpOn=function(){const r=_h.apply(this,arguments);if(!r)return r;const c=CAREER[S.camp.i];if(c.g==='tsu'){c._o.goalD=c.goalD;c.goalD=Math.round(c.goalD*.07)*10;}if(c.g==='sky'){c._o.need=c.need;c.need=Math.min(4,c.need+1);}return r;};
 const _s=start;start=function(){const r=_s.apply(this,arguments);if(S.camp&&S.game==='parc'&&SAVE.help[S.camp.i])PARC.lives+=3;return r;};}
/* la course du ciel dit aussi si l'étape est réussie (pour les étoiles à portée et le coup de pouce) */
{const _f=skyFinish;skyFinish=function(){const r=_f.apply(this,arguments);if(S.camp&&CAREER[S.camp.i].g==='sky')S.res={ok:S.rRank<=CAREER[S.camp.i].need,rank:S.rRank};return r;};}
