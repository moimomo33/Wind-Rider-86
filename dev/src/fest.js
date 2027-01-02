/* ================= LES COMPÉTITIONS EN FÊTE =================
   À terre : un vrai village (gradins, camion-scène, télé, écran géant, tentes, public derrière les barrières).
   Sur l'eau : un portique de départ et d'arrivée, le bateau du comité, l'écran sur sa barge et les bateaux venus regarder.
   Modèles : SketchUp (lot « compétition »). */
/* ---------- lettres en volume plat : police 5 × 7, comme un vieux panneau d'affichage ---------- */
const PXF={A:'0E11111F111111',B:'1E11111E11111E',C:'0E11101010110E',D:'1E11111111111E',E:'1F10101E10101F',F:'1F10101E101010',G:'0E11101711110F',H:'1111111F111111',I:'0E04040404040E',J:'0702020202120C',K:'11121418141211',L:'1010101010101F',M:'111B1515111111',N:'11191513111111',O:'0E11111111110E',P:'1E11111E101010',Q:'0E11111115120D',R:'1E11111E141211',S:'0F10100E01011E',T:'1F040404040404',U:'1111111111110E',V:'11111111110A04',W:'11111115151B11',X:'11110A040A1111',Y:'11110A04040404',Z:'1F01020408101F',0:'0E11131519110E',1:'040C040404040E',2:'0E11010204081F',3:'1F02040201110E',4:'02060A121F0202',5:'1F101E0101110E',6:'0608101E11110E',7:'1F010204080808',8:'0E11110E11110E',9:'0E11110F01020C',"'":'04040800000000','-':'0000001F000000','·':'00000004000000','É':'041F101E10101F','È':'041F101E10101F','!':'04040404040004','.':'00000000000404',':':'00000400000400','/':'01010204081010','?':'0E110102040004'};
const pxCache={};
/* un texte → rectangles [x0,y0,x1,y1] (pixels, origine en bas à gauche), colonnes et lignes fusionnées */
function pxRects(t){if(pxCache[t])return pxCache[t];const R=[];let X=0;for(const ch of t){const g=PXF[ch]||PXF[ch.normalize('NFD')[0]];if(!g){X+=ch===' '?3:0;continue;}const M=[];for(let r=0;r<7;r++){const v=parseInt(g.substr(r*2,2),16);M.push([16,8,4,2,1].map(b=>v&b?1:0));}for(let r=0;r<7;r++)for(let c=0;c<5;c++)if(M[r][c]){let w=1;while(c+w<5&&M[r][c+w])w++;let h=1;for(;r+h<7;h++){let ok=1;for(let k=0;k<w;k++)if(!M[r+h][c+k])ok=0;if(!ok)break;}for(let a=0;a<h;a++)for(let k=0;k<w;k++)M[r+a][c+k]=0;R.push([X+c,7-r-h,X+c+w,7-r]);}X+=6;}R.w=Math.max(0,X-1);return pxCache[t]=R;}
/* banderole : toile tendue entre deux câbles, texte lisible des deux côtés */
function bannerM(txt,w,h,c0,c1,c2){return dynB('ban'+txt+w+c0,B=>{const z0=[0,0,0],C=dcv(c0),E=dcv(c1),T=dcv(c2||'#fff4e8'),N=14,Y=x=>-h*.16*(1-Math.pow(x/(w/2),2)),Z=x=>.10*Math.sin(x*1.3),q=(x0,x1,y0,y1,z,c,m)=>{B.quad([x0,y0+Y(x0),z+Z(x0)],[x1,y0+Y(x1),z+Z(x1)],[x1,y1+Y(x1),z+Z(x1)],[x0,y1+Y(x0),z+Z(x0)],m||MT.CLOTH,z0,c,[0,0,1]);B.quad([x1,y0+Y(x1),-z+Z(x1)],[x0,y0+Y(x0),-z+Z(x0)],[x0,y1+Y(x0),-z+Z(x0)],[x1,y1+Y(x1),-z+Z(x1)],m||MT.CLOTH,z0,c,[0,0,-1]);};
 for(let i=0;i<N;i++){const a=-w/2+w*i/N,b=-w/2+w*(i+1)/N;q(a,b,-h/2,h/2,.012,C);q(a,b,h/2,h/2+h*.10,.014,E);q(a,b,-h/2-h*.10,-h/2,.014,E);}
 const R=pxRects(txt),s=Math.min(h*.66/7,(w-h*.5)/R.w),x0=-R.w*s/2,y0=-3.5*s;for(const[a,b,c,d]of R){const u=x0+a*s,v=x0+c*s;B.quad([u,y0+b*s+Y(u),.05+Z(u)],[v,y0+b*s+Y(v),.05+Z(v)],[v,y0+d*s+Y(v),.05+Z(v)],[u,y0+d*s+Y(u),.05+Z(u)],MT.PLAIN,z0,T,[0,0,1]);B.quad([-u,y0+b*s+Y(u),-.05+Z(-u)],[-v,y0+b*s+Y(v),-.05+Z(-v)],[-v,y0+d*s+Y(v),-.05+Z(-v)],[-u,y0+d*s+Y(u),-.05+Z(-u)],MT.PLAIN,z0,T,[0,0,-1]);}});}
/* ---------- quand y a-t-il fête ? ---------- */
function festOn(){const l=LEVELS[S.lv];if(!l||l.only&&l.only!=='bay'||l.chan||!l.start||l.id==='gauntlet'||l.id==='goulet')return false;return['race','chrono','style'].includes(S.game);}
const FSN={miami:'MIAMI OPEN 86',wissant:'WISSANT 86',concarneau:'CONCARNEAU 86',leman:'COUPE DU LÉMAN 86'};
const festName=()=>{const i=S.camp?S.camp.i:-1;return i===1?'MIAMI CHRONO 86':i===3?'MIAMI JAM 86':i===8?'VIPER · LE DUEL':i===13||i===9?'CHRONO DU PORT 86':i===14?'WAVE CLASSIC 86':i===15?'GRANDE RÉGATE 86':i===16?'NEON CUP 86 · FINALE':i===17?'LA REVANCHE 87':i===23?'NEON CUP 87 · FINALE':i>=17?(FSN[LVL.id]||'NEON CUP 86').replace('86','87'):FSN[LVL.id]||'NEON CUP 86';};
/* ---------- le village, à terre : [modèle, x, z, cap, échelle, teintes] ---------- */
const PIh=Math.PI/2,FTI=[null,{'ff2a8a':'18b8e0'},{'ff2a8a':'ffb02a'},{'ff2a8a':'8a5ae0'},{'ff2a8a':'3fc86a'}];
const FSL={
 miami:{T:[['Camion_Scene',31,-279,-PIh,1.05],['Ecran_Geant',88,-284,0,1.15],['Tribune',108,-277,0,1.12],['Tribune',132,-277,0,1.12],['Camion_TV',10,-282,2.4,1],['Food_Truck',50,-283,-PIh,1.1],['Tente_VIP',66,-277,0,1],['Tente_VIP',73,-278,0,1,1],['Tente_VIP',-4,-272,0,1,2],['Tente_VIP',-11.5,-272,0,1],['Tente_VIP',-19,-272,0,1,1],['Tour_Jury',92,-262,0,1.1],['Mats_Drapeaux',16,-268,0,1],['Rack_Voiles',-34,-264,.2,1],['Rack_Voiles',-46,-265,-.1,1],['Podium',-27,-281,0,1.5],['Banderole',-2,-265,0,1.1],['Arche',116,-256,0,.8]],
  sun:[-14,-284,.25,1.35],bar:[[70,136,-264],[14,46,-268.5]],ori:[-60,40,-255.5,10,84,140,-255.5,10],pub:[[98,-266],[104,-266.3],[110,-266],[116,-266.2],[123,-266],[130,-266.4],[20,-271],[26,-271.6],[33,-271],[39,-271.4],[-8,-267],[56,-278.5]]},
 wissant:{T:[['Camion_Scene',30,-279,-PIh,1.05],['Ecran_Geant',2,-284,.05,1.2],['Tribune',-62,-270,0,1.12],['Tribune',-86,-270,0,1.12],['Camion_TV',54,-281,.5,1],['Food_Truck',-20,-274,-PIh,1.1],['Tente_VIP',-31,-271,0,1],['Tente_VIP',-38.5,-271.5,0,1,1],['Tente_VIP',-46,-271,0,1,2],['Tour_Jury',-74,-252,0,1.1],['Mats_Drapeaux',-36,-262,0,1],['Rack_Voiles',-98,-254,.1,1],['Banderole',-62,-257,0,1.15],['Podium',-106,-268,.1,1.5]],
  sun:[-20,-288,.15,1.45],bar:[[-98,-44,-259.5]],ori:[-106,-40,-247.5,9],pub:[[-94,-262],[-87,-262.3],[-80,-262],[-70,-262.2],[-60,-262],[-52,-262.4],[22,-271.5],[29,-272],[36,-271.6],[-20,-270]]},
 concarneau:{T:[['Camion_Scene',-22,263.6,PIh,.95],['Ecran_Geant',-44,264.6,Math.PI,1.0],['Camion_TV',86,262,2.2,1],['Food_Truck',72,263.5,PIh,1.05],['Tente_VIP',24,261.5,Math.PI,.92],['Tente_VIP',31,261.5,Math.PI,.92,1],['Tente_VIP',38,261.5,Math.PI,.92,2],['Tribune',-66,262.6,Math.PI,.9],['Podium',10,263,Math.PI,1],['Mats_Drapeaux',-4,257.5,Math.PI,.9],['Rack_Voiles',104,259,Math.PI,1],['Banderole',54,258.5,Math.PI,.85]],
  sun:[116,263,2.9,1.15],qy:2.5,bar:[[-58,-10,256.2],[18,46,256.2]],ori:[-76,-60,255.8,8,62,110,255.8,8],pub:[[-50,257.6],[-43,257.9],[-36,257.6],[-27,258],[-19,257.6],[20,257.4],[27,257.8],[34,257.4],[70,259.5]]},
 leman:{T:[],pub:[]}};
/* le lac : tout flotte entre les pontons du village. [modèle, rang entre deux pontons, échelle, nombre de radeaux, teinte] */
const FLK=[['Tente_VIP',.5,1,2,1],['Mats_Drapeaux',-.5,.85,2,0],['Ecran_Geant',1.5,1,3,0],['Tente_VIP',-1.5,1,2,2],['Tente_VIP',2.5,1,2,0],['Soleil_Gonflable',-2.5,1.1,2,0],['Tribune',4.6,.95,5,0],['Camion_Scene',-4.7,.9,5,0]];
festBuild=function(l){const e=new GB(),id=BUILD_ID;BUILD_ID=l.id;l.fpub=[];l.fsun=null;l.fscr=[];try{const F=FSL[l.id];if(F&&l.beach){const n=l.beach.n,Y=(x,z)=>F.qy||bchY(l.id,-n[1]*x+n[0]*z,n[0]*x+n[1]*z-l.beach.off),f=Math.atan2(n[0],n[1]),put=(m,x,z,a,s,t,dy)=>M3(e,t?skpTint(m,t):m,x,Y(x,z)-.06+(dy||0),z,a,s);
  for(const[m,x,z,a,s,t]of F.T){put(m,x,z,a,s,FTI[t||0]);if(m==='Ecran_Geant')l.fscr.push([{x,z,a,s},Y(x,z)-.06]);}
  for(const[a,b,z]of F.bar||[])for(let x=a;x<=b;x+=2.46)put('Barriere',x,z,f,1,FTI[Math.round(x/2.46)%3===0?1:0]);
  for(let k=0;k<(F.ori||[]).length;k+=4){const[a,b,z,d]=F.ori.slice(k,k+4);let i=0;for(let x=a;x<=b;x+=d)put('Oriflamme',x,z,f+PIh*.15,1.12,FTI[i++%5]);}
  l.fpub=F.pub.map(([x,z],i)=>[x,Y(x,z)-.04,z,f+(i%3-1)*.22,i]);if(F.sun){const[x,z,a,s]=F.sun;l.fsun=[x,Y(x,z)-.1,z,a,s];}}
  if(l.id==='leman')for(const[m,k,s,w,t]of FLK){const A=3.7+k*.07,r=lakeRho(l.lake,A)-13,x=Math.cos(A)*r,z=Math.sin(A)*r,a=Math.atan2(-x,-z)+(m==='Camion_Scene'?-PIh:0),f=Math.atan2(-x,-z),c=Math.cos(f),q=Math.sin(f);for(let i=0;i<w;i++){const o=(i-(w-1)/2)*3.05*1.05;M3(e,'Ponton_Flottant',x+c*o,.06,z-q*o,f,1.05);}if(m==='Soleil_Gonflable')l.fsun=[x,.44,z,a,s];else M3(e,t?skpTint(m,FTI[t]):m,x,.44,z,a,s);if(m==='Ecran_Geant')l.fscr.push([{x,z,a,s},.44]);if(m==='Ecran_Geant'||m==='Camion_Scene')for(const u of[-3.4,3.4])l.fpub.push([x+c*u+q*2.2,.44,z-q*u+c*2.2,f+Math.PI,l.fpub.length]);}
 }catch(x){console.error('fête '+x.message);}BUILD_ID=id;let m;if(window.clgMk)window.CLGT=l.clgF=clgMk();try{m=e.mesh();}finally{window.CLGT=null;}l.clm=null;return m;};
/* ---------- la flotte, autour de la ligne ---------- */
let FSEA=null;
function legD(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz||1,t=clamp(((x-a[0])*dx+(z-a[1])*dz)/l,0,1);return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);}
function festSea(c){const l=LVL;FSEA=null;if(!l||!S.fest||!festOn()||!l.line||!l.lineD)return;const st=S.game==='style',M0=c||[(l.line[0][0]+l.line[1][0])/2,(l.line[0][1]+l.line[1][1])/2],I=[],R=rng(l.seed+17),cr=l.course.map(q=>[q[0],q[1]]),La=cr[cr.length-1],loop=Math.hypot(La[0]-M0[0],La[1]-M0[1])<60,path=loop||st?[M0,...cr,M0]:[M0,...cr],G=[{M:M0,D:l.lineD,T:l.lineT}];
 if(!loop&&!st){const a=cr[cr.length-2],d=V.norm([La[0]-a[0],0,La[1]-a[1]]);G.push({M:La,D:[d[0],d[2]],T:[-d[2],d[0]],end:1});}
 G.forEach((g,gi)=>{const{M,D,T}=g,yw=(t,d)=>Math.atan2(T[0]*t+D[0]*d,T[1]*t+D[1]*d);
 /* place libre la plus proche du point voulu : loin des bords, du parcours et des autres bateaux */
 const ok=(x,z,r,t,d,m)=>{if(landD0(l,x,z)<r+(l.lake?5:7)||Math.hypot(x,z)>(l.zone||300)-12)return false;for(const q of I)if(Math.hypot(q.x-x,q.z-z)<q.r+r+4)return false;if(st)return Math.hypot(x-M[0],z-M[1])>r+34;if(Math.abs(t)<30+r&&d>-64&&d<46)return false;for(let i=0;i<path.length-1;i++){const near=Math.hypot(path[i][0]-M[0],path[i][1]-M[1])<1||Math.hypot(path[i+1][0]-M[0],path[i+1][1]-M[1])<1;if(legD(x,z,path[i],path[i+1])<r+(near?15:m||17))return false;}return true;};
 const add=(n,t,d,a,s,r,o)=>{for(let k=0;k<70;k++){const q=Math.sqrt(k)*5.2,u=k*2.4,tt=t+Math.cos(u)*q*(t>0?1:-1),dd=d+Math.sin(u)*q,x=M[0]+T[0]*tt+D[0]*dd,z=M[1]+T[1]*tt+D[1]*dd;if(ok(x,z,r,tt,dd,k>45?9:17)){const i=Object.assign({n,x,z,a:typeof a==='function'?a(tt,dd):a,s,r,ph:R()*6.28,t:tt,d:dd},o||{});I.push(i);return i;}}return null;};
 const face=(t,d)=>yw(-t,-d-(st?0:10)),side=s=>(t,d)=>yw(0,1)+s*.25,two=!loop&&!st;
 if(!st){add('Bateau_Comite',35,0,side(0),1.05,3.2,{l:5});add('Zodiac',-34,-2,side(.6),1,1.8,{l:1.6});}else add('Bateau_Comite',42,8,face,1.05,3.2,{l:5});
 add('Ecran_Geant',st?-44:52,st?18:20,face,1.25,6.4,{pon:4,y:.55,scr:1,l:0});
 if(!two||gi)add('Tribune',-52,st?-16:14,face,1.0,8.6,{pon:5,y:.55,l:0});
 add('Catamaran_Public',st?48:50,st?-20:-14,(t,d)=>yw(.15,1),1,4.4,{l:4.4});
 if(!two)add('Catamaran_Public',st?10:-58,st?-52:-22,(t,d)=>yw(-.3,1),1,4.4,{l:4.4,tint:{'ff2a8a':'18b8e0','18e0ff':'ff7a3a'}});
 const V7=['Vedette','Voilier','Vedette','Voilier','Vedette','Zodiac','Voilier'],TV=[null,{'ff2a8a':'18b8e0'},{'ff2a8a':'ffb02a','22386e':'7a2a5a'},null,{'ff2a8a':'3fc86a'},null,{'ff2a8a':'8a5ae0'}];
 V7.forEach((n,i)=>{if(two&&i>3)return;const s=i%2?1:-1,t=s*(st?46+i*4:66+i*5),d=st?(i-3)*17:-18+(i>>1)*19;add(n,t,d,(t,d)=>yw(.3*s,1)+(R()-.5)*.5,n==='Voilier'?.95:1,n==='Zodiac'?1.8:2.3,{l:n==='Zodiac'?1.6:3.4,tint:TV[i],pub:n==='Vedette'?i:0});});});
 FSEA={I,G,M:M0,st,name:festName(),caps:I.map(q=>{const L=q.l||0,sx=Math.sin(q.a)*L,sz=Math.cos(q.a)*L;return q.pon?[q.x-Math.cos(q.a)*q.pon*1.2,q.z+Math.sin(q.a)*q.pon*1.2,q.x+Math.cos(q.a)*q.pon*1.2,q.z-Math.sin(q.a)*q.pon*1.2,3.4,q.scr?9.6:8]:[q.x-sx,q.z-sz,q.x+sx,q.z+sz,q.n==='Catamaran_Public'?3.2:q.n==='Zodiac'?1.3:2.0,{Catamaran_Public:4.6,Bateau_Comite:4.6,Vedette:3.2,Voilier:2.4}[q.n]||2.2];}),t0:S.time,cr:0};
 if(!st)for(const g of G)for(const q of[-1,1])FSEA.caps.push([g.M[0]+g.T[0]*29.2*q,g.M[1]+g.T[1]*29.2*q,g.M[0]+g.T[0]*29.2*q,g.M[1]+g.T[1]*29.2*q,1.2,10.6]);}
{const _l=loadLevel;loadLevel=function(){if(!(typeof FM!=='undefined'&&FM.on)&&festOn())S.fest=true;const r=_l.apply(this,arguments);festSea();return r;};
 const _d=landD;landD=function(x,z,n){let d=_d(x,z,n);const F=FSEA;if(F)for(const c of F.caps){const i=capD(c,x,z);if(i<d)d=i;}return d;};
 const _z=szPlace;szPlace=function(){const r=_z.apply(this,arguments);if(FSEA&&FSEA.st)festSea([SZ.x,SZ.z]);return r;};}
/* ---------- le dessin ---------- */
/* ne dessiner que ce qui est devant la caméra */
function inView(x,z,r){const e=S.cam.eye,t=S.cam.tgt,fx=t[0]-e[0],fy=t[1]-e[1],fz=t[2]-e[2],l=Math.hypot(fx,fz);if(l<Math.abs(fy)*1.2)return true;const dx=x-e[0],dz=z-e[2],f=(dx*fx+dz*fz)/l,s=Math.abs(dx*fz-dz*fx)/l;return f>-r&&s<(f+r)*(W>Hh?1.45:.9)+r;}
/* un radeau et ce qu'il porte : un seul maillage */
const bargeM=(n,w,s)=>DYN['barge'+n+w]||(DYN['barge'+n+w]=(()=>{const g=new GB(),p=skp('Ponton_Flottant'),m=skp(n);if(!p||!m)return null;for(let i=0;i<w;i++)g.put(p,(i-(w-1)/2)*3.05,-.37,0,0,1);g.put(m,0,0,0,0,s);return dcFinish(g);})());
const FI1=[1,1,1];
function festDraw(){const l=LVL,T=S.time,e=S.cam.eye,dist=(x,z)=>Math.hypot(x-e[0],z-e[2]);
 if(l.fsun&&dist(l.fsun[0],l.fsun[2])<300&&inView(l.fsun[0],l.fsun[2],8)){const[x,y,z,a,s]=l.fsun;draw(dynM('Soleil_Gonflable'),yawM(a+.05*Math.sin(T*.7),x,y,z,s*(1+.012*Math.sin(T*2.1)),.035*Math.sin(T*1.1),.02*Math.sin(T*.9)),FI1,1,.10);}
 for(const[x,y,z,a,i]of l.fpub||[]){const d=dist(x,z);if(d<170&&inView(x,z,4))draw(dynM(i%2?'Public_B':'Public_A'),yawM(a,x,y+(d<90?Math.abs(Math.sin(T*(4.2+i%3*.5)+i))*.10:0),z,1.02),FI1,1,.06);}
 const F=FSEA;if(!F||typeof FM!=='undefined'&&FM.on)return;
 for(const q of F.I){const d=dist(q.x,q.z);if(d>380||!inView(q.x,q.z,q.r+5))continue;if(q.pon){const y=waveH(q.x,q.z,T)*.35+.42;draw(bargeM(q.n,q.pon,q.s),yawM(q.a,q.x,y,q.z,1,.012*Math.sin(T*1.1+q.ph)),FI1,1,q.scr?.10:.06);if(q.scr&&(!F.scr||d<F.scr[2]))F.scr=[q,y,d];continue;}
  const s=Math.sin(q.a),c=Math.cos(q.a),h=waveH(q.x,q.z,T),f=waveH(q.x+s*3,q.z+c*3,T),r=waveH(q.x+c*1.6,q.z-s*1.6,T),pi=clamp((f-h)/3*.6,-.16,.16),ro=clamp((r-h)/1.6*.35,-.14,.14);draw(dynM(q.n,q.tint),yawM(q.a,q.x,h*.9,q.z,q.s,ro,pi),FI1,1,.06);
  if(q.pub&&d<90)draw(dynM('Public_B'),yawM(q.a+PIh,q.x-s*2.6,h*.9+1.24,q.z-c*2.6,.92,ro,pi),FI1,1,.06);}
 if(!F.st)for(const g of F.G){if(dist(g.M[0],g.M[1])>330||!inView(g.M[0],g.M[1],34))continue;/* portique */const W=29.2,gy=Math.atan2(-g.D[0],-g.D[1]);let y=0;for(const q of[-1,1]){const x=g.M[0]+g.T[0]*W*q,z=g.M[1]+g.T[1]*W*q,h=waveH(x,z,T)*.55;y+=h/2;draw(dynM('Pylone',g.end?{'ff2a8a':'18b8e0'}:null),yawM(gy+q*.3,x,h-.1,z,1.12,Math.sin(T*1.1+q)*.018),FI1,1,.16);}
  const X=[g.T[0],0,g.T[1]],Z=[-g.D[0],0,-g.D[1]],sg=V.dot(V.cross(X,UP),Z)>0?-1:1,X2=V.mul(X,-sg),top=10.9+y,bw=9.6,sw=.16*Math.sin(T*1.7);draw(bannerM(g.end?'ARRIVÉE':F.name,bw*2,2.3,g.end?'#18a0d8':'#ff2a8a','#ffd23a'),basisM(X2,[0,1,0],V.norm([Z[0],sw*.25,Z[2]]),[g.M[0],top-1.45,g.M[1]]),FI1,1,.16);
  for(const q of[-1,1]){const a=[g.M[0]+X[0]*W*q,top+.2,g.M[1]+X[2]*W*q],b=[g.M[0]+X[0]*bw*q,top-.25,g.M[1]+X[2]*bw*q],m=V.lerp(a,b,.5),u=V.mul(V.sub(b,a),.5);draw(fanM(),basisM(u,[0,1.0,0],Z,m),FI1,1,.14);seg(b,[b[0],b[1]-2.6,b[2]],.05,.05,hx('#fff4e8'),.6,1);}}}
{const _s=skyDraw;skyDraw=function(T){_s(T);if(S.fest&&LVL&&(!LVL.only||LVL.only==='bay'))try{festDraw();}catch(e){if(!window.FEER){window.FEER=1;console.error('fête '+e.message+' '+(e.stack||'').split('\n')[1]);}}};}
/* ---------- l'écran géant : des lettres lumineuses, en direct ---------- */
function ledTxt(P,t,x,y,s,c,a){const R=pxRects(t);for(const[u,v,w,h]of R)glQ(P(x+u*s,y+v*s),P(x+w*s,y+v*s),P(x+w*s,y+h*s),P(x+u*s,y+h*s),c,a,a,a,a);return R.w*s;}
function festScreen(){const F=FSEA,film=FM.on,e=S.cam.eye;if(film?!(FM.sh&&FM.fx!==undefined):S.mode==='menu'&&!CINE.on&&!TR.on)return;let B0=null,bd=170;const see=(q,y)=>{const d=Math.hypot(q.x-e[0],q.z-e[2]);if(d<bd&&(e[0]-q.x)*Math.sin(q.a)+(e[2]-q.z)*Math.cos(q.a)>0){bd=d;B0=[q,y];}};if(F&&F.scr&&!film){see(F.scr[0],F.scr[1]);F.scr=null;}for(const q of LVL.fscr||[])see(q[0],q[1]);if(!B0)return;const[q,y0]=B0,d=bd,s=Math.sin(q.a),c=Math.cos(q.a),k=q.s,nm=F?F.name:festName();
 const P=(u,v)=>[q.x+c*u*k+s*.20*k,y0+v*k,q.z-s*u*k+c*.20*k],T=S.time,al=clamp((170-d)/60,0,1),W0=[1,1,1],Y=[1,.80,.22],K=[1,.25,.58],B=[.3,.9,1],cen=(t,y,z,col,a)=>{const w=pxRects(t).w*z;ledTxt(P,t,-w/2,y,z,col,(a||.95)*al);};
 glQ(P(-3.38,2.5),P(3.38,2.5),P(3.38,2.9),P(-3.38,2.9),K,.35*al,.35*al,.2*al,.2*al);const fin=S.mode==='finish',pg=Math.floor(T/3.2)%2,idle=film||S.mode==='menu'||!F;
 if(idle){const L=nm.split(' ').filter(w=>w!=='·'),z=Math.min(.16,6.0/Math.max(...L.map(w=>pxRects(w).w)));L.length>2?L.forEach((w,i)=>cen(w,5.1-i*1.02-(3-L.length)*.5,Math.min(.115,z),[W0,Y,K][i%3])):L.forEach((w,i)=>cen(w,4.55-i*1.45,z,[W0,Y][i]));}
 else if(fin){cen('BRAVO !',4.2,.135,Y,.75+.25*Math.sin(T*8));cen(nm,2.62,Math.min(.05,6.2/pxRects(nm).w),W0);}
 else if(S.game==='race'&&!RACE.started){const t=Math.max(0,Math.ceil(S.count>0&&S.count<900?S.count:-(S.raceT||0)));cen('DÉPART',5.05,.115,W0);if(t>0&&t<100)cen(String(t),3.25,.20,Y);cen(nm,2.62,Math.min(.05,6.2/pxRects(nm).w),W0);}
 else if(S.game==='race'){const L=[...AI.filter(a=>a.name).map(a=>[a.name,a.fin?0:1,a]),['TOI',1,null]].length;cen('EN DIRECT',5.45,.08,K,.6+.4*Math.sin(T*4));const p=S.rRank||RACE.rank||1;cen('TOI : '+p+(p===1?'ER':'E')+' / '+L,4.15,.105,Y);cen(fmt(Math.max(0,S.raceT||0)).slice(0,4),3.1,.11,W0);}
 else if(S.game==='style'){cen('EN DIRECT',5.45,.08,K,.6+.4*Math.sin(T*4));cen(Math.round(ST.score)+' PTS',4.0,.13,Y);cen(RIV.on?RIV.name+' '+Math.round(RIV.score):'FREESTYLE',3.05,.085,B);}
 else{cen(pg?'CHRONO':'EN DIRECT',5.3,.09,K);cen(fmt(Math.max(0,S.raceT||0)).slice(0,4),3.5,.20,Y);}
 /* petite onde sonore en bas */for(let i=0;i<26;i++){const h=.06+.26*Math.abs(Math.sin(T*(3+i%5)+i*1.7)),x=-3.2+i*.25;glQ(P(x,2.54),P(x+.16,2.54),P(x+.16,2.54+h),P(x,2.54+h),B,.5*al,.5*al,.8*al,.8*al);}}
{const _f=filmDraw;filmDraw=function(){if(S.fest&&LVL&&(FSEA||LVL.fscr))try{festScreen();}catch(e){if(!window.FEE2){window.FEE2=1;console.error('écran '+e.message);}}return _f.apply(this,arguments);};}
/* ---------- la foule : clameur près de la ligne, corne et confettis ---------- */
{const _u=update;update=function(dt){const r=_u.apply(this,arguments),F=FSEA;if(!F||FM.on||S.mode!=='play'&&S.mode!=='finish')return r;let d=1e9,g=F.G[0];for(const q of F.G){const e=Math.hypot(S.pos[0]-q.M[0],S.pos[2]-q.M[1]);if(e<d){d=e;g=q;}}F.cr-=dt;if(F.cr<=0&&d<95){F.cr=2.6;try{sfxCrowd(.030*(1-d/95)+.004,3.4);}catch(e){}}
 const go=S.game==='race'?RACE.started:S.count<=0;if(go&&!F.go){F.go=1;if(S.mode==='play'&&d<90&&!F.st)festPop(.7,g);}
 if(S.mode==='finish'&&!F.fin){F.fin=1;if(!F.st&&d<90)festPop(1.2,g);}return r;};}
function festPop(k,g){try{sfxCrowd(.07*k,2.6);}catch(e){}for(const q of[-1,1])fmConf(g.M[0]+g.T[0]*26*q,8.5,g.M[1]+g.T[1]*26*q,Math.round(34*k),7);}
/* les dialogues et les films de compétition se jouent dans le village */
Object.assign(FMP,{orageF:{lv:'concarneau',storm:1,fest:1}});
for(const[k,v]of[['wissant','wissantF'],['wissantV','wissantF'],['wissantM','wissantF'],['quai','quaiF'],['ponton','lemanF'],['quaiO','orageF']])if(typeof LX!=='undefined'&&LX[k])LX[k].on=v;
