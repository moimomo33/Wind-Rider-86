g=open('/home/claude/rd/gp.js').read()
def R(a,b,n=1):
    global g
    c=g.count(a)
    if c!=n: raise Exception((a[:70],c))
    g=g.replace(a,b)
R('"3 VIES · CHECKPOINTS AU 1/3 ET AUX 2/3 · ARRIVE AU BOUT"','PARC.lives + " VIES · CHECKPOINT TOUTES LES 2 PORTES · ARRIVE AU BOUT"')
R('Tu as 3 vies et 2 checkpoints.','Tu as 5 vies et un checkpoint toutes les 2 portes.')
R('Math.max(0, 3 - PARC.lives)','Math.max(0, 5 - PARC.lives)')
R('PARC.lives = Math.max(PARC.lives, 4)','PARC.lives = 6')
R('"VEX MÈNE"','RIV.name + " MÈNE"')
g=g.replace('Roxy « VIPER » Valentine','Vanessa « VIPER » Valentine')
R('{ n: "ROXY", sk: 0.5','{ n: "SPLASH", sk: 0.5')
R('parc: "💀" }, stage','parc: "💀", sky: "☁", tsu: "🌊" }, stage')
R('n = i ? t.boss ? "CHAMPION DU MONDE !"','n = i ? t.boss ? t.rname ? t.rname + " EST BATTUE !" : "CHAMPION DU MONDE !"')
R('  if (PARC.over) return;\n  if (PARC.lives--','  if (PARC.over || !LVL.chan) return;\n  if (PARC.lives--')
R('  show("#pause", 0), resetRun(), S.mode = "play", gameUI();\n}, $("#bAgain")','  show("#pause", 0), start();\n}, $("#bAgain")')
R('  show("#finish", 0), resetRun(), S.mode = "play", gameUI();\n}','  show("#finish", 0), start();\n}')
# ---- ambiances
R('look = () => S.stormFx ? STORMLOOK : LVL;','look = () => S.stormFx ? STORMLOOK : window.AMBLOOK || LVL;')
# ---- eau : reflet du ciel, paillettes, luminosité d'ambiance
R('uniform float uAlpha,uEmis,uWater,uCap,uTime,uAmp;','uniform float uAlpha,uEmis,uWater,uCap,uTime,uAmp,uLum;uniform vec3 uRefl;')
R(' vec3 c=base*(amb+sunc*dif*.85);',' vec3 c=base*(amb+sunc*dif*.85)*uLum;')
R('c=mix(uWc0,uWc1,h)*(.75+.5*dif);','c=mix(uWc0,uWc1,h)*(.75+.5*dif)*mix(1.,uLum,.5);')
R('c=mix(c,uFog*vec3(1.,.8,1.),fr*.5);','c=mix(c,mix(uFog*vec3(1.,.8,1.),uRefl,smoothstep(0.,.4,r.y)),fr*.58);')
R('c+=vec3(1.,.75,.6)*pow(max(dot(r,uSun),0.),70.)*.7;','''float rs=max(dot(r,uSun),0.);c+=vec3(1.,.75,.6)*pow(rs,70.)*.7;
  if(d<170.&&rs>.6){vec2 gp=vWP.xz*1.6;vec2 gc=floor(gp);float gh=hash(gc+floor(uTime*5.+hash(gc)*9.));vec2 gf=abs(fract(gp)-.5);c+=vec3(1.,.86,.72)*step(.9,gh)*step(gf.x+gf.y*2.2,.38)*pow(rs,9.)*.85*(1.-smoothstep(70.,170.,d));}''')
R('gl.uniform2f(U.uFogR, t.fogR[0], t.fogR[1]), (!window.DBG','gl.uniform2f(U.uFogR, t.fogR[0], t.fogR[1]), gl.uniform1f(U.uLum, t.lum || 1), gl.uniform3fv(U.uRefl, t.skyC[1]), (!window.DBG')
R(' c=mix(c,base,uEmis);',' if(uWater<.5&&uLum<.95){float sx=max(base.r,max(base.g,base.b))-min(base.r,min(base.g,base.b));c=mix(c,base*1.1,smoothstep(.42,.62,sx)*(1.-uLum)*2.2);}\n c=mix(c,base,uEmis);')
# ---- ciel : nuages striés, étoiles scintillantes, aurore, étoiles filantes
R('precision highp float;\nin vec2 vUV;uniform vec3 uR,uU,uF,uSun,uZ,uMd,uPk,uHz;uniform vec2 uTan;out vec4 o;\nvoid main(){','''precision highp float;
in vec2 vUV;uniform vec3 uR,uU,uF,uSun,uZ,uMd,uPk,uHz;uniform vec2 uTan;uniform float uT,uNt,uCl;out vec4 o;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
void main(){''')
R(' if(e>.12){vec3 q=floor(d*170.);',''' if(uCl>0.&&e>.015&&e<.7){vec2 q=d.xz/(e+.1);q=vec2(q.x*.55+uT*.012,q.y*1.5);float n=vn(q)*.55+vn(q*2.3+7.)*.3+vn(q*5.1+3.)*.15;
  float cl=smoothstep(.5,.74,n)*smoothstep(.015,.1,e)*(1.-smoothstep(.3,.68,e))*uCl;float lit=.5+.5*exp(-sd*1.6);vec3 cc=mix(uMd*1.15,mix(uPk,uHz,.55),lit*(1.-smoothstep(.05,.42,e)*.6));c=mix(c,cc,cl*.5);}
 if(uNt>0.&&e>.05){float an=atan(d.x,d.z);float w=vn(vec2(an*2.2+uT*.05,uT*.06))*.26+vn(vec2(an*6.-uT*.09,3.))*.07;float y=e-.16-w;float band=smoothstep(0.,.015,y)*exp(-y*7.);
  float ray=.55+.45*vn(vec2(an*46.+uT*.5,uT*.25));c+=mix(vec3(.1,.95,.72),vec3(.85,.16,.75),clamp(y*4.,0.,1.))*band*ray*.42*uNt;
  float k=floor(uT/5.);float ph=fract(uT/5.)*6.;if(ph<1.){float a0=h1(vec2(k,1.))*6.28;vec3 s0=normalize(vec3(cos(a0),.55+.3*h1(vec2(k,2.)),sin(a0)));vec3 dr=normalize(vec3(-sin(a0),-.35,cos(a0)));vec3 hp=normalize(s0+dr*ph*.5);vec3 dl=d-hp;float al=-dot(dl,dr);float pr=length(dl+dr*al);c+=vec3(1.,.95,1.)*step(0.,al)*exp(-al*14.)*exp(-pr*420.)*sin(ph*3.14);}}
 if(e>.12){vec3 q=floor(d*170.);''')
R('min(1.,(e-.12)*3.);}\n o=vec4(c,1.);','min(1.,(e-.12)*3.)*(.65+.35*sin(uT*3.+h*900.))*(1.+uNt*.8);}\n o=vec4(c,1.);')
R('gl.uniform3fv(SU.uHz, t.skyC[3]);','gl.uniform3fv(SU.uHz, t.skyC[3]), gl.uniform1f(SU.uT, a % 3600), gl.uniform1f(SU.uNt, t.aur || 0), gl.uniform1f(SU.uCl, CFG.q === 1 ? 0 : 1);')
# ---- embruns : gouttes étirées dans leur mouvement au lieu de gros carrés
R('''    const k = (1 - M.t / M.life) * 0.85, O = V.mul(g, M.s), N = V.mul(y, M.s);
    pbQuad(V.sub(V.sub(M.p, O), N), V.sub(V.add(M.p, O), N), V.add(V.add(M.p, O), N), V.add(V.sub(M.p, O), N), k);''','''    const k = (1 - M.t / M.life) * 0.8, sp = V.len(M.v) || 1, dr = V.mul(M.v, 1 / sp), O = V.mul(V.norm(V.cross(dr, V.sub(M.p, r))), M.s * 0.55), N = V.mul(dr, M.s * (0.9 + sp * 0.16));
    pbQuad(V.sub(M.p, N), V.add(M.p, O), V.add(M.p, N), V.sub(M.p, O), k);''')
R('S.spray.length > 130 && S.spray.splice(0, S.spray.length - 130)','S.spray.length > 240 && S.spray.splice(0, S.spray.length - 240)')
R('Math.random() < t * e * 1.8 && spawnSpray(1, false)','Math.random() < t * e * 2.4 && spawnSpray(QP > 0.6 ? 2 : 1, false)')
# ---- difficulté
R('c.sk *= a * 0.72;','c.sk *= a * 0.72 * [0.88, 1, 1.16][CFG.diff == null ? 1 : CFG.diff];')
R('target: e.rival,','target: Math.round(e.rival * [0.7, 1, 1.5][CFG.diff == null ? 1 : CFG.diff]),')
# ---- v9.1 : voile à contre en poussant (pouce voile en haut + pouce mât en bas), sans tourner autour
R('u = sheetTh(f, T), CFG.assist && !S.sim && S.asT > 0 && (u = assistTh(f)),','u = sheetTh(f, T), CFG.assist && !S.sim && S.asT > 0 && (u = assistTh(f)), S.push = 0, f === 0 && !S.air && !S.sim && (() => { const L = clamp(Math.abs(luffTheta()), 0.5, 1.75), z = S.bwEasy ? [0.5, 0.72] : [0.64, 0.86]; S.bwEasy && (u = Math.max(u, lerp(u, L, clamp((c.r - 0.84) / 0.1, 0, 1)))), S.push = clamp((c.r - r.r - z[0]) / (z[1] - z[0]), 0, 1) * clamp((c.r - 0.7) / 0.12, 0, 1), u = Math.min(2.45, lerp(u, L + 0.75, S.push)); })(),')
R('S.md === 1 && S.forcing ? 1 : 0.6)','S.md === 1 && S.forcing ? 1 : S.push > 0.3 ? 1.25 : 0.6)')
R('const t = S.rig;\n  hmapUpdate();','const t = S.rig;\n  t.st !== "up" && (S.push = 0), hmapUpdate();')
R('h && S.md === 1 ? "À CONTRE"','h && (S.md === 1 || S.push > 0.4) ? "À CONTRE"')
# ---- v9.1 : écran du tuto épuré
R('const d = Math.min(52, s * 0.15), g = n - d - 12,','const d = Math.min(52, s * 0.15), g = QUIET() ? -999 : n - d - 12,')
g=g.replace('(o >= 2 || S.game === "tuto")','(o >= 2 && !QUIET())')
R('o >= 1 && S.rig.st === "up" && (ctx.font = "700 8px "','o >= 1 && !QUIET() && S.rig.st === "up" && (ctx.font = "700 8px "')
R('if (!CFG.ghostT || S.mode !== "play"','if (!CFG.ghostT || QUIET() || S.push > 0.2 || S.mode !== "play"')
R('  if (o >= 1) {\n    const w = Math.min(210, n * 0.26);','  if (o >= 1 && !QUIET()) {\n    const w = Math.min(210, n * 0.26);')
R('if (S.game === "tuto" && TUT.i < TSTEPS.length && !TEACH.on) {','if (S.game === "tuto" && TUT.i < TSTEPS.length && !TEACH.on && !window.T2HIDE) {')
# ---- v9.2 : la régate est maintenant la 2e étape
R('e && e.i === 1 ? 18','e && e.i === 2 ? 18')
# ---- v9.2 : Miami « eau libre » pour le tuto (mêmes décors de côte, aucun obstacle au large)
R('[[-200, 150, 26, 9], [150, 170, 22, 8], [-250, -90, 26, 9], [215, -60, 22, 7]].forEach','(t.open ? [] : [[-200, 150, 26, 9], [150, 170, 22, 8], [-250, -90, 26, 9], [215, -60, 22, 7]]).forEach')
R('[[-90, 95, 0.4, "yacht"], [95, 55, 1.2, "yacht"]','(t.open ? [] : [[-90, 95, 0.4, "yacht"], [95, 55, 1.2, "yacht"]')
R('[200, 100, 0.8, "yacht"]].forEach','[200, 100, 0.8, "yacht"]]).forEach')
R('[[-100, -30, 5, 3], [100, -20, 6, 3.5]','(t.open ? [] : [[-100, -30, 5, 3], [100, -20, 6, 3.5]')
R('[-10, -95, 4, 2.5]].forEach','[-10, -95, 4, 2.5]]).forEach')
# ---- v9.3 : Sky Race, vent fixe et élastique léger
R('return { magicWind: true, id: e.id','return { magicWind: false, id: e.id')
R('c = clamp(r * [0.3, 0.45, 0.6][a], -2.8 + a * 0.5, 0.7 + a * 0.3);','c = clamp(r * [0.2, 0.24, 0.28][a], -1 + a * 0.1, 0.7 + a * 0.2);')
R('i = [5.3, 5.9, 6.6][a];','i = [5.6, 6.3, 7.3][a];')
R('< 5 && i.didS !== y && (i.didS = y,','< 5 && !i.didS && (i.didS = y,')
R('const f = (i.spd + c) * l *','const f = (i.spd + c) * skyBotK(i) * l *')
# ---- v9.3 : vague géante en relief (même formule dans le shader et dans bigH())
R('uniform vec3 uBD;uniform vec4 uGust[6];\nout vec3 vCol;out vec3 vWP;out vec2 vFo;out float vG;','uniform vec3 uBD;uniform vec4 uGust[6];uniform vec4 uBig;\nout vec3 vCol;out vec3 vWP;out vec2 vFo;out float vG;out vec2 vB;\nfloat bigH(vec2 p){float s=p.x-uBig.x,q=p.y-uBig.y;float k=q<0.?mix(.55,1.,smoothstep(-130.,-14.,q)):mix(1.,.42,smoothstep(2.,46.,q));float f=s>0.?exp(-s*s/430.):exp(-s*s/2600.);float t=(s-44.)/13.;return uBig.z*(k*f-.07*exp(-t*t));}')
R('wp.y=waveH(wp.xz,vFo);for(int i=0;i<6;i++)','wp.y=waveH(wp.xz,vFo);if(uBig.z>.01){float bh=bigH(wp.xz);wp.y+=bh;vB=vec2(bh/uBig.z,uBig.w);float s=wp.x-uBig.x,q=wp.z-uBig.y;vFo.x=max(vFo.x,smoothstep(-3.,5.,q)*smoothstep(-18.,-5.,s)*(1.-smoothstep(20.,31.,s))*(1.-smoothstep(60.,150.,q)*.5));vFo.x=max(vFo.x,(1.-smoothstep(0.,3.4,abs(s+1.5)))*smoothstep(-70.,-8.,q)*.9);}for(int i=0;i<6;i++)')
R('void main(){vec4 wp=uM*vec4(aPos,1.);vFo=vec2(0.);vG=0.;','void main(){vec4 wp=uM*vec4(aPos,1.);vFo=vec2(0.);vG=0.;vB=vec2(0.);')
R('in vec3 vCol;in vec3 vWP;in vec2 vFo;in float vG;','in vec3 vCol;in vec3 vWP;in vec2 vFo;in float vG;in vec2 vB;')
R('  float fr=pow(1.-max(dot(-vd,n),0.),3.);','  if(vB.y>.5){float b=clamp(vB.x,0.,1.);c=mix(uWc0*1.5,uWc1*1.25,b*.8)*(.62+.6*dif);c=mix(c,vec3(.16,.86,.9),smoothstep(.45,1.,b)*.55);float st=abs(fract(vB.x*7.-uTime*.12)-.5);c+=vec3(.2,.75,1.)*(1.-smoothstep(.0,.07,st))*.28*smoothstep(.08,.3,b);}\n  float fr=pow(1.-max(dot(-vd,n),0.),3.)*(vB.y>.5?.45:1.);')
R('c+=vec3(1.,.75,.6)*pow(rs,70.)*.7;','c+=vec3(1.,.75,.6)*pow(rs,70.)*(vB.y>.5?.22:.7);')
R('gl.uniform1f(U.uAmp, v);','gl.uniform1f(U.uAmp, v), gl.uniform4f(U.uBig, BIGW.x, BIGW.z, BIGW.on ? BIGW.a : 0, BIGW.on ? 1 : 0);')
R('let LVL = null, WAVES = []','const QUIET = () => S.game === "tuto" || S.game === "tsu";\nconst BIGW = { on: 0, x: 0, z: 0, a: 0, c: 0, vp: 0 };\nlet LVL = null, WAVES = []')
R('bouton rond en haut pour les utiliser','bouton rond à droite pour les utiliser')
# ---- v9.4 : courses plus courtes
R('const l = [r[0] + (c[0] - r[0]) * 0.72, r[2] + (c[1] - r[2]) * 0.72];\n        return landD0(t, l[0], l[1]) > 16 ? l : c;','for (const k of t.cf ? [t.cf] : [0.54, 0.58, 0.5, 0.63, 0.72]) {\n          const l = [r[0] + (c[0] - r[0]) * k, r[2] + (c[1] - r[2]) * k];\n          if (landD0(t, l[0], l[1]) > 16) return l;\n        }\n        return c;')
R('? 18 : e ? 26 : 22','? 18 : e ? 20 : 20')
R('for (let n = 0; n < 5; n++) {\n    const s = n * 70','for (let n = 0; n < 4; n++) {\n    const s = n * 70')
R('if (n < 4) for (let a = 1; a < 5; a++)','if (n < 3) for (let a = 1; a < 5; a++)')
R('course: [[110, 280]]','course: [[-110, 210]]')
R('for (let h = 0; h < 5; h++) {\n    const T = h % 2 ? -1 : 1;\n    t.ramps.push','for (let h = 0; h < 4; h++) {\n    const T = h % 2 ? -1 : 1;\n    t.ramps.push')
R('for (let h = 0; h < 5; h++) {\n    const T = h % 2 ? -1 : 1;\n    for (const d of [-8, 0, 8])','for (let h = 0; h < 4; h++) {\n    const T = h % 2 ? -1 : 1;\n    for (const d of [-8, 0, 8])')
R('if (h < 4) for (const d of [-6, 6])','if (h < 3) for (const d of [-6, 6])')
R('t.tm <= e.goal - 12 && n++, t.tm <= e.goal - 25','t.tm <= e.goal - 8 && n++, t.tm <= e.goal - 18')
R('"★★ : 12 s sous le temps · ★★★ : 25 s sous le temps"','"★★ : 8 s sous le temps · ★★★ : 18 s sous le temps"')
R('S.mode === "play" && S.count > 0 && pop("STYLE = BONUS','S.mode === "play" && S.game === "race" && S.count > 0 && !(S.camp && S.camp.i < 3) && pop("STYLE = BONUS')
R('S.mode === "play" && pop("STYLE = BONUS','S.mode === "play" && S.game === "chrono" && !(S.camp && S.camp.i < 3) && pop("STYLE = BONUS')
R('fmt(stage().goal), f, 146)','fmt(stage().goal), f, 117)')
R('RACE.rank + "e / "','RACE.rank + (RACE.rank === 1 ? "er / " : "e / ")')
# ---- v9.5 : sauts qu'on maîtrise (voir air.js)
R('if (S.air) L = (E * 0.6 - 0.25 * l * Math.abs(l)) / MASS, D = (R * 0.4 - 3 * f) / MASS;','if (S.air) airOn() ? (L = (E * 0.12 - 0.1 * l * Math.abs(l)) / MASS, D = -1.8 * f) : (L = (E * 0.6 - 0.25 * l * Math.abs(l)) / MASS, D = (R * 0.4 - 3 * f) / MASS);')
R('S.omega += F / (IYAW0 * o.yaw) * e, S.yaw += S.omega * e;','S.air && airOn() ? S.omega = damp(S.omega, AIRC.turn, 6, e) : S.omega += F / (IYAW0 * o.yaw) * e, S.yaw += S.omega * e;')
R('S.u = l, S.vel[1] -= 9.81 * e,','S.u = l, S.vel[1] -= 9.81 * (S.air && airOn() ? AIRC.g : 1) * e,')
R('S.airT > 0.04 && S.jumpV0 > 3 && v === "up" &&','S.airT > 0.04 && S.jumpV0 > 3 && v === "up" && airLoopOk() &&')
R('I.ang += 7.6 * o.loop * e','I.ang += (airOn() ? AIRC.loop : 7.6 * o.loop) * e')
R('Math.abs(i.vl) > 3 && i.raw','Math.abs(i.vl) > (airOn() ? 4 : 3) && i.raw')
R('const n = S.aj.t > 0.42;','const n = S.aj.t > (airOn() ? 0.18 : 0.42);')
R('if (t.type !== 0) if (6.2832 - t.ang < 1.05) t.done = t.type;','if (t.type !== 0) if (6.2832 - t.ang < (airOn() ? 1.9 : 1.05)) t.done = t.type;')
# bras étirés quand l'image saute : on lisse la main par rapport au rider, pas au monde
R('S.handPos[E] && (x = V.lerp(S.handPos[E], x, L && S.handHeld && S.handHeld[E] ? 0.85 : 0.3)), S.handPos[E] = x,','S.handPos[E] && (x = V.lerp(V.add(S.handPos[E], S.pos), x, L && S.handHeld && S.handHeld[E] ? 0.85 : 0.3)), S.handPos[E] = V.sub(x, S.pos),')
R('ctx.fillText(l.toFixed(1), 58, 26), ctx.shadowBlur = GLOW * 0, ctx.font = "700 8px " + a, ctx.fillStyle = "rgba(24,224,255,.8)", ctx.fillText("NŒUDS", 60, 44);','S.game !== "tuto" && ctx.fillText(l.toFixed(1), 58, 26), ctx.shadowBlur = GLOW * 0, ctx.font = "700 8px " + a, ctx.fillStyle = "rgba(24,224,255,.8)", S.game !== "tuto" && ctx.fillText("NŒUDS", 60, 44);')
R('if (T && (ctx.fillStyle = "#efe2c4", ctx.fillText(T, 104, 44)), ctx.font = "700 8px " + a, ctx.fillStyle = "rgba(143,207,174,.75)", ctx.fillText("💰 " + Math.round(SAVE.cash || 0), 60, 56),','if (T && T !== "STRAPS" && S.game !== "tuto" && (ctx.fillStyle = "#efe2c4", ctx.fillText(T, 104, 44)), ctx.font = "700 8px " + a, ctx.fillStyle = "rgba(143,207,174,.75)", o >= 1 && !QUIET() && ctx.fillText("💰 " + Math.round(SAVE.cash || 0), 60, 56),')
# ---- v9.5 : le meilleur réglage est juste avant le faseyement
R('r = 1.25 * Math.tanh(3.5 * a) * i,','r = (S.sim ? 1.25 * Math.tanh(3.5 * a) : 1.25 * Math.tanh(6 * a) * (a > 0.5 ? Math.max(0.86, 1 - (a - 0.5) * 0.4) : 1)) * i,')
R('const t = Math.abs(luffTheta());\n  return e === 0 ? clamp(t - 0.22, 0.15, 1.5)','const t = Math.abs(luffTheta());\n  return e === 0 ? clamp(t - (S.sim ? 0.22 : 0.11 + 0.12 * Math.min(1.6, t)), 0.12, 1.5)')
R('S.flut = i;','S.flut = i, i > 0.02 && !S.sim && n.st === "up" && (s *= 1.35);') if 'const n = S.rig, s = S.time' not in g else None
# v9.7 : la caméra suit vraiment le rider en l'air
R('const r = [S.pos[0], Math.max(S.pos[1], 0) * 0.5, S.pos[2]];','const aC = S.mode === "play" ? S.camAir || 0 : 0, r = [S.pos[0] - t[0] * aC * 1.2, Math.max(S.pos[1], 0) * (0.5 + 0.38 * aC), S.pos[2] - t[2] * aC * 1.2];')
# v9.8 : freestyle, départ en entrant dans la zone
R('S.count > 0 ? L(Math.ceil(S.count), "ÉCHAUFFEMENT — LE CHRONO DÉMARRE À ZÉRO")','S.count > 0 ? (typeof SZ < "u" && SZ.on || L(Math.ceil(S.count), "ÉCHAUFFEMENT — LE CHRONO DÉMARRE À ZÉRO"))')
R("1 min d'échauffement puis 3 minutes : ","Entre dans la zone pour démarrer, puis 3 minutes : ")
# v9.9 : lâcher une main en l'air est une figure, pas un contact perdu
R('s.st === "up" && D.held ? (x = E','s.st === "up" && D.held && !(S.mode === "play" && typeof FGX < "u" && trkFree(D)) ? (x = E')
R(': x = V.add(V.madd(R, e.Ub, -0.55), V.mul(a, 0.12)), S.handPos[E] &&',': x = S.mode === "play" && typeof FGX < "u" && trkFree(D) ? V.add(V.madd(R, e.Ub, 0.42), V.mul(i, E === "R" ? 0.46 : -0.46)) : V.add(V.madd(R, e.Ub, -0.55), V.mul(a, 0.12)), S.handPos[E] &&')
R('!s.raw && !o.raw && s.relT < 0.5','!s.raw && !o.raw && !(S.air && typeof FGX < "u" && trkOn()) && s.relT < 0.5')
# v10 : une vraie passe transparente pour les effets (faisceaux, colonnes, pluie, rubans)
R('gl.depthMask(false), SAIL_ORD.length > SAIL_OPQ && draw(SAIL','gl.depthMask(false), typeof fxDraw < "u" && fxDraw(), SAIL_ORD.length > SAIL_OPQ && draw(SAIL')
R("""      o = V.add(o, p), a = V.add(a, p);
    }
  } else if (CFG.cam === 3 && S.P) {""","""      o = V.add(o, p), a = V.add(a, p);
    } else if (window.menuCam && !CINE.on) { const q = menuCam(r); q && (o = q[0], a = q[1]); }
  } else if (CFG.cam === 3 && S.P) {""")
# v10.3 : sauts un peu moins hauts partout, envols extrêmes adoucis ; freestyle en 1 min 30
R('function tryJump() {','const jumpV = (e, t) => (e *= t ? 0.84 : 0.92, e > 7.2 ? 7.2 + (e - 7.2) * 0.35 : e);\nfunction tryJump() {')
R('launch((2.5 + 0.19 * S.u + Math.max(0, t) * 0.9) * (n ? 1.5 : 1) * (1 + 0.25 * Math.max(0, -S.trim) + 0.3 * S.preload), "pop")','launch(jumpV((2.5 + 0.19 * S.u + Math.max(0, t) * 0.9) * (n ? 1.5 : 1) * (1 + 0.25 * Math.max(0, -S.trim) + 0.3 * S.preload), n), "pop")')
R('launch(S.prevRate * (1.7 + 1.6 * F), F','launch(jumpV(S.prevRate * (1.7 + 1.6 * F)), F')
assert g.count('lastT: 0, t: 180, cont')==2 and g.count('"st_" +')==3
g=g.replace('lastT: 0, t: 180, cont','lastT: 0, t: 90, cont').replace('"st_" +','"s90_" +')
R('BATTLE FREESTYLE (3 min)','BATTLE FREESTYLE (1 min 30)')
R('puis 3 minutes : sauts','puis 1 min 30 : sauts')
R('"Freestyle (1 500 pts)"','"Freestyle (800 pts)"')
R('ST.score >= 1500, n = t','ST.score >= 800, n = t')
# v10.4 : le 360 carvé compte aussi pendant que la voile change de côté
R('!S.air && S.p > 0.45 && S.rig.st === "up") {\n      const n = S.omega * t;','!S.air && S.u > 2.2 && (S.rig.st === "up" || S.rig.st === "trans")) {\n      const n = S.omega * t;')
R('S.spinAcc = 0, trick("360 CARVÉ", 800)','S.spinAcc = 0, S.rig.st !== "down" && trick("360 CARVÉ", 800)')
R("o = V.madd(o, h, l === 1 ? 0.95 : 2.3);\n    }","o = V.madd(o, h, l === 1 ? 0.95 : 2.3);\n    }\n    if (l === 2 && window.gearCam) { const q = gearCam(); o = q[0], a = q[1]; }")
# v10.5 : carrière réordonnée, étapes déjà faites gardées ouvertes
R('const unlocked = () => CFG.all ? CAREER.length : SAVE.career;','const unlocked = () => CFG.all ? CAREER.length : Math.max(SAVE.career, SAVE.cmax || 0);')
R('CAREER.forEach((s, o) => {\n    const a = o < SAVE.career, i = o > t,','const tc = CFG.all ? t : SAVE.career;\n  CAREER.forEach((s, o) => {\n    const a = o < SAVE.career || (SAVE.stars || {})[o] > 0, i = o > t,')
R('(i ? " lock" : "") + (o === t ? " cur" : "")','(i ? " lock" : "") + (o === tc ? " cur" : "")')
R('(a ? "✓" : o === t ? "▶" : "")','(a ? "✓" : o === tc ? "▶" : "")')
R('o === Math.min(t, CAREER.length - 1) && (n = r)','o === Math.min(tc, CAREER.length - 1) && (n = r)')
R('100 * Math.min(t, CAREER.length) / CAREER.length + "%", $("#cTxt").textContent = "ÉTAPE " + Math.min(t + 1, CAREER.length) + " / " + CAREER.length + (t >= CAREER.length ?','100 * Math.min(SAVE.career, CAREER.length) / CAREER.length + "%", $("#cTxt").textContent = "ÉTAPE " + Math.min(SAVE.career + 1, CAREER.length) + " / " + CAREER.length + (SAVE.career >= CAREER.length ?')
R('show("#finish", 0), launchStage(S.camp.i + 1);','show("#finish", 0);\n  const e = S.camp.i + 1;\n  launchStage(e < SAVE.career && (SAVE.stars || {})[e] > 0 && SAVE.career < CAREER.length ? SAVE.career : e);')
# v10.6 : le nouveau matos se montre sur le présentoir de la plage
R('if (S.mode === "menu" && (S.editCam === 1 || S.editCam === 2) && !S.showcase) beachScene(n);','if (S.mode === "menu" && (S.editCam === 1 || S.editCam === 2 || S.showcase)) beachScene(n);')
# v10.7 : une erreur dans une image ne fige plus le jeu
R('if (last = e, S.mode !== "pause" && S.mode !== "finish") update(t * slowFactor(t));','try { if (last = e, S.mode !== "pause" && S.mode !== "finish") update(t * slowFactor(t));')
R('$("#rotate").style.display = portT > 1.5 ? "flex" : "none", requestAnimationFrame(frame);','$("#rotate").style.display = portT > 1.5 ? "flex" : "none"; } catch (n) { frameErr(n); }\n  requestAnimationFrame(frame);')
R('function frame(e) {','function frameErr(e) { frameErr.n = (frameErr.n || 0) + 1, frameErr.n < 6 && console.error("image " + e.message + " " + (e.stack || "").split("\\n")[1]); try { gl.depthMask(true), gl.disable(gl.BLEND); } catch {} }\nfunction frame(e) {')
# v11 : nouveaux personnages, planche et voile en vrai volume
R('typeof fxDraw < "u" && fxDraw(), SAIL_ORD.length > SAIL_OPQ && draw(SAIL, IDM, [1, 1, 1], 0.42, 0.3, 0, SAIL_OPQ * 6, (SAIL_ORD.length - SAIL_OPQ) * 6), DAN.on && drawRider({ x: DAN.x, z: DAN.z, y: DAN.y, yaw: DAN.yaw, sS: DAN.sS, side: DAN.side }','window.FXP = 1, typeof fxDraw < "u" && fxDraw(), typeof filmDraw < "u" && filmDraw(), DAN.on && drawRider({ x: DAN.x, z: DAN.z, y: DAN.y, yaw: DAN.yaw, sS: DAN.sS, side: DAN.side, def: ROLES.danny }')
R('spin: M ? M.spin : 0, fem: RIV.fem }','spin: M ? M.spin : 0, fem: RIV.fem, def: RIV.fem ? ROLES.viper : ROLES.vex }')
R('yaw: M.yaw, side: M.side }, [1, 1, 1], 0.3, false);','yaw: M.yaw, side: M.side, def: playerDef() }, [1, 1, 1], 0.3, false);')
R('footB: V.madd(V.madd(d, v, -0.15), y, -0.02) }, S.handPos = {}','footB: V.madd(V.madd(d, v, -0.15), y, -0.02), stand: g }, S.handPos = {}')
R('e.n, a * 0.2 * Math.sin(Math.PI * i))','e.n, a * 0.205 * Math.pow(Math.sin(Math.PI * clamp(i, 0.006, 0.994)), 0.82))')
# v11 : mer et ciel redessinés, lumière du décor tirée du ciel
R('gl.depthFunc(gl.LEQUAL), gl.depthMask(false), gl.useProgram(SKYP.p), gl.bindVertexArray(SKYQ), gl.uniform3fv(SU.uR, g)','gl.depthFunc(gl.LEQUAL), gl.depthMask(false);\n    const sky2 = Math.tan(o / 2);\n    if (window.skyPass && skyPass(g, y, p, sky2 * s, sky2, t, a)) gl.depthFunc(gl.LESS), gl.depthMask(true), gl.useProgram(PR);\n    else {\n    gl.useProgram(SKYP.p), gl.bindVertexArray(SKYQ), gl.uniform3fv(SU.uR, g)')
R('gl.uniform2f(SU.uTan, M * s, M), gl.drawArrays(gl.TRIANGLES, 0, 3), gl.depthFunc(gl.LESS), gl.depthMask(true), gl.useProgram(PR);','gl.uniform2f(SU.uTan, M * s, M), gl.drawArrays(gl.TRIANGLES, 0, 3), gl.depthFunc(gl.LESS), gl.depthMask(true), gl.useProgram(PR); }')
R('uniform vec3 uRefl;\nout vec4 o;','uniform vec3 uRefl;uniform vec3 uAmbS,uAmbG,uSunL;\nout vec4 o;')
R('vec3 amb=vec3(.42,.3,.62);vec3 sunc=vec3(1.,.72,.55);\n vec3 c=base*(amb+sunc*dif*.85)*uLum;','vec3 amb=mix(uAmbG,uAmbS,n.y*.5+.5);float wd=dot(n,uLight)*.72+.28;wd=max(wd,0.);\n vec3 c=base*(amb+uSunL*wd*wd)*1.04;')
R('gl.uniform3fv(U.uRefl, t.skyC[1]),','gl.uniform3fv(U.uRefl, t.skyC[1]), window.envPR ? envPR() : (gl.uniform3f(U.uAmbS, 0.42, 0.3, 0.62), gl.uniform3f(U.uAmbG, 0.42, 0.3, 0.62), gl.uniform3f(U.uSunL, 0.9, 0.65, 0.5)),')
R('for (const M of S.spray) {','if (!window.sprayDraw) for (const M of S.spray) {')
R('for (let M = 1; M < S.wake.length; M++) {','for (let M = 1; (typeof MER > "u" || !MER.ok) && M < S.wake.length; M++) {')
R('PB.n = 0;\n  const w = WINDS[S.wl].wf;','PB.n = 0, window.sprayDraw && sprayDraw();\n  const w = WINDS[S.wl].wf;')
R('look = () => S.stormFx ? STORMLOOK :','look = () => S.stormFx && !(LVL && LVL.ownStorm) ? STORMLOOK :')
R('seg([M[0], -1, M[1]], [M[0], 70, M[1]], 2.2, 2.2, S.cp === e.course.length - 1 ? C.beam2 : C.beam, 0.28, 1), seg([M[0], -1, M[1]], [M[0], 70, M[1]], 0.6, 0.6, C.white, 0.5, 1);','window.glowBeam ? glowBeam(M[0], M[1], 1.5, S.cp === e.course.length - 1 ? [1, 0.82, 0.35] : [0.25, 0.9, 1], 1) : seg([M[0], -1, M[1]], [M[0], 70, M[1]], 2.2, 2.2, C.beam, 0.28, 1);')
R('for (const z of e.line) seg([z[0], 0, z[1]], [z[0], 45, z[1]], 1.6, 1.6, O, 0.3, 1), seg([z[0], 0, z[1]], [z[0], 45, z[1]], 0.5, 0.5, C.white, 0.55, 1);','for (const z of e.line) window.glowBeam ? glowBeam(z[0], z[1], 1.1, O, 0.8) : seg([z[0], 0, z[1]], [z[0], 45, z[1]], 1.6, 1.6, O, 0.3, 1);')
R('seg([M[0], -1, M[1]], [M[0], 80, M[1]], 3, 3, C.beam2, 0.25, 1);','window.glowBeam ? glowBeam(M[0], M[1], 2.4, [1, 0.85, 0.45], 1) : seg([M[0], -1, M[1]], [M[0], 80, M[1]], 3, 3, C.beam2, 0.25, 1);')
# v11 : affichage
R('if (ARROW3 && M && E && S.count <= 25) {','if (ARROW3 && !window.NOARROW3 && M && E && S.count <= 25) {')
R('SKY.go > 0 && (e.font = "900 46px " + s, e.fillStyle = "#efe2c4", e.fillText(SKY.go > 0.5 ? Math.ceil(SKY.go - 0.5) : "GO !", o, n * 0.38));','SKY.go > 0 && !window.NOARROW3 && (e.font = "900 46px " + s, e.fillStyle = "#efe2c4", e.fillText(SKY.go > 0.5 ? Math.ceil(SKY.go - 0.5) : "GO !", o, n * 0.38));')
R('e.font = "900 22px " + s, e.fillStyle = "#ff2a8a", e.fillText(SKY.place + "/" + i, o, 72), e.font','window.NOARROW3 || (e.font = "900 22px " + s, e.fillStyle = "#ff2a8a", e.fillText(SKY.place + "/" + i, o, 72)), window.NOARROW3 || (e.font')
R('"  ·  " + Math.round(SKY.seg / skyN() * 100) + " %"), o, 88);','"  ·  " + Math.round(SKY.seg / skyN() * 100) + " %"), o, 88));')
R('r.length && (e.fillStyle = "#8fcfae", e.fillText(r.join("   "), o, 102));','!window.NOARROW3 && r.length && (e.fillStyle = "#8fcfae", e.fillText(r.join("   "), o, 102));')
R('if (S.mode === "menu" && (S.editCam === 1 || S.editCam === 2 || S.showcase)) beachScene(n);','if (S.mode === "menu" && (S.editCam || S.showcase)) beachScene(n);')
R('const t = [[1.05, 0.8, 36], [0.8, 0.5, 28], [1.25, 0.9, 40], [1.75, 1.2, 56]][e];','const t = [[1.2, 0.8, 36], [0.8, 0.5, 28], [1.3, 0.9, 40], [1.9, 1.2, 56]][e];')
R('DCAP < Math.min(1.4, perfCeil) && (devicePixelRatio || 1) > DCAP && (DCAP = Math.min(1.4, perfCeil, DCAP * 1.06), resize())','DCAP < Math.min(1.75, perfCeil) && (devicePixelRatio || 1) > DCAP && (DCAP = Math.min(1.75, perfCeil, DCAP * 1.06), resize())')
# v11 : les scènes différées meurent quand on passe à autre chose
R('function cineEnding(e) {','let SCN = 0;\nfunction scLater(e, t) { const n = SCN; return setTimeout(() => n === SCN && e(), t); }\nfunction cineEnding(e) {')
R('r: 11, h: 3.5, dur: 7 }] }), setTimeout(() => {\n    DAN.on = true,','r: 11, h: 3.5, dur: 7 }] }), scLater(() => {\n    DAN.on = true,')
R("cineCard(\"\", \"TOUR D'HONNEUR\", \"\"), setTimeout(() => {","cineCard(\"\", \"TOUR D'HONNEUR\", \"\"), scLater(() => {")
R("Merci d'avoir joué à Wind Rider '86 !\"), sfxVictory(), setTimeout(() => {","Merci d'avoir joué à Wind Rider '86 !\"), sfxVictory(), scLater(() => {")
R('if (e.apply(this, arguments), t && t.end2 && S.res && S.res.ok && setTimeout(() => {','if (e.apply(this, arguments), t && t.end2 && S.res && S.res.ok && scLater(() => {')
# v11 : un 360 se fait d'un seul élan (plus de faux 360 en contournant les bouées)
R('Math.abs(S.omega) > 0.4 && (S.spinAcc = 0), S.spinAcc = (S.spinAcc || 0) + n,','Math.abs(S.omega) > 0.4 && (S.spinAcc = 0), (S.spinQ = Math.abs(S.omega) < 0.4 ? (S.spinQ || 0) + t : 0) > 0.8 && (S.spinAcc = 0), S.spinAcc = (S.spinAcc || 0) + n,')
# v11.1 : les personnages jouent les dialogues
R('if (S.mode === "menu" && (S.editCam || S.showcase)) beachScene(n);','if (window.SCENE3 && SCENE3() || S.mode === "menu" && (S.editCam || S.showcase)) beachScene(n);')
R('storyTyped = Math.min(storyFull.length, storyTyped + 2)','storyTyped = Math.min(storyFull.length, storyTyped + 1)')
R('const c = $(t).querySelectorAll(".orow")[ED[t]];','const c = [...$(t).querySelectorAll(".orow")].find((i) => +i.dataset.i === ED[t]);')
R('["gl", "LUNETTES", (e) => {\n  SAVE.look.gl = SAVE.look.gl ? 0 : 1;','["gl", "ACCESSOIRE", (e) => {\n  SAVE.look.gl = cycN(SAVE.look.gl | 0, 4, e);')
R('t("e_gl", e.gl ? "OUI" : "NON");','t("e_gl", ["RIEN", "LUNETTES", "BANDEAU", "CASQUETTE"][(e.gl | 0) % 4]);')
R('$("#ucKeep").textContent = n ? "ÉQUIPER" : SAVE.cash >= price(e[0], e[1]) ? "ACHETER ET ÉQUIPER" : "PAS ASSEZ D\'ARGENT", $("#ucLater").textContent = "PLUS TARD"','$("#ucKeep").textContent = n ? "ÉQUIPER" : "ACHETER ET ÉQUIPER", $("#ucKeep").style.display = n || SAVE.cash >= price(e[0], e[1]) ? "" : "none", $("#ucLater").textContent = n || SAVE.cash >= price(e[0], e[1]) ? "PLUS TARD" : "CONTINUER"')
R('  if (!stormy()) {\n    SEGEM = 0.3;','  if (window.vieDraw) vieDraw(a, e);\n  else if (!stormy()) {\n    SEGEM = 0.3;')
R('  if (z < 1.2) {\n','  if (z < 1.2 && window.bumpLand) {\n    if (bumpLand(z, N, P)) return;\n  } else if (z < 1.2) {\n')
R("C'EST PARTI — 3 MINUTES !","C'EST PARTI !")
R('[[1, 0.5, 0.05, 0.9], [2, 0.5, -0.1, 2.2], [4, 0.55, 0.1, 1.2], [6, 0.5, -0.05, 2.6], [8, 0.45, 0.2, 0.4]]','[[1, 0.5, 0.58, 0.9], [2, 0.5, -0.56, 2.2], [4, 0.55, 0.6, 1.2], [6, 0.5, -0.58, 2.6], [8, 0.45, 0.55, 0.4]]')
R('[3, 0.55, 0, 2.6], [3, 0.85','[3, 0.55, 0, 1.6], [3, 0.85')
R('[5, 0.6, 0, 2.4], [5, 0.85','[5, 0.6, 0, 1.6], [5, 0.85')
R('[7, 0.65, 0, 2.6], [8, 0.3','[7, 0.65, 0, 1.6], [8, 0.3')
R('  render(), drawHUD(t), perfTick(t), Hh > W','  (S.mode === "finish" || S.mode === "pause") && MP.on && m2Idle(t), render(), drawHUD(t), perfTick(t), Hh > W')

# ---- v11.5 : décors lissés, avec matières (voir deco.js)
R('in vec3 aPos;in vec3 aCol;\nuniform mat4 uVP,uM;','in vec3 aPos;in vec4 aCol;in vec4 aNor;\nuniform mat4 uVP,uM;')
R('out vec3 vCol;out vec3 vWP;out vec2 vFo;out float vG;out vec2 vB;','out vec3 vCol;out vec3 vWP;out vec2 vFo;out float vG;out vec2 vB;out vec3 vN;out vec3 vOP;out float vAo;flat out float vMt;')
R('void main(){vec4 wp=uM*vec4(aPos,1.);vFo=vec2(0.);','void main(){vec3 q0=aPos;vMt=floor(aNor.w*127.+.5);vAo=aCol.a;vN=mat3(uM)*aNor.xyz;vOP=aPos;vec4 wp=uM*vec4(q0,1.);if(vMt==8.){float k=1.-aCol.a;vAo=1.;float a=wp.x*.07+wp.z*.05;wp.x+=(sin(uTime*1.25+a)+.45*sin(uTime*2.9+a*3.))*k*.34;wp.z+=cos(uTime*1.05+a*1.3)*k*.26;wp.y+=sin(uTime*1.6+a*2.)*k*.14;}vFo=vec2(0.);')
R('vWP=wp.xyz;vCol=aCol;gl_Position=uVP*wp;','vWP=wp.xyz;vCol=aCol.rgb;gl_Position=uVP*wp;')
R('in vec3 vCol;in vec3 vWP;in vec2 vFo;in float vG;in vec2 vB;','in vec3 vCol;in vec3 vWP;in vec2 vFo;in float vG;in vec2 vB;in vec3 vN;in vec3 vOP;in float vAo;flat in float vMt;uniform sampler2D uDet,uDetN;uniform vec3 uRimC;uniform vec2 uNi;')
R('float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}\nvoid main(){\n vec3 n=normalize(cross(dFdx(vWP),dFdy(vWP)));\n vec3 vd=normalize(vWP-uCam);\n if(dot(n,vd)>0.)n=-n;\n','float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}\n/*DECOFN*/\nvoid main(){\n vec3 n=normalize(cross(dFdx(vWP),dFdy(vWP)));\n vec3 vd=normalize(vWP-uCam);\n if(dot(n,vd)>0.)n=-n;\n if(uWater<.5){o=decor(n,vd);return;}\n')
DEC_FN = open('deco.glsl').read()
R('/*DECOFN*/',DEC_FN)
R('return addModel(e, "liner", 0, -1.2, 0, 0, 18 / mdlLen("liner")) ? e.mesh() : null;','return e.obox(0, 0, 0, 5, 4, 16, 0, hx("#ffffff")), e.mesh();')
R('if (!addModel(e, "arrow", 0, 0, 0, 0, 1)) return null;','e.obox(0, 0, 0, 0.6, 0.2, 1.6, 0, hx("#18e0ff"));')
R('c = persp(o, s, 0.12, 2800);','c = persp(o, s, n ? 0.12 : 0.28, 2800);')
R('    draw(BOX, basisM([r * i, 0, -c * i], [0, i, 0], [c * i, 0, r * i], [o.x - c * i / 2, l - 0.7, o.z - r * i / 2]), hx("#ff2a8a"), 0.85, 0.9);','    window.box3 ? box3(o.x, l, o.z, a) : draw(BOX, basisM([r * i, 0, -c * i], [0, i, 0], [c * i, 0, r * i], [o.x - c * i / 2, l - 0.7, o.z - r * i / 2]), hx("#ff2a8a"), 0.85, 0.9);')
R('    draw(BOX, basisM([r * i, 0, -c * i], [0, i * 0.8, 0], [c * i, 0, r * i], [o.x - c * i / 2, 0.2 + Math.sin(e * 2 + o.ph) * 0.3, o.z - r * i / 2]), hx("#7a6a72"), 1, 0.05);','    window.rock3 ? rock3(o, e) : draw(BOX, basisM([r * i, 0, -c * i], [0, i * 0.8, 0], [c * i, 0, r * i], [o.x - c * i / 2, 0.2 + Math.sin(e * 2 + o.ph) * 0.3, o.z - r * i / 2]), hx("#7a6a72"), 1, 0.05);')
R('      seg([o.x, 0, o.z], [o.x, r, o.z], 1.1, 1.1, hx("#dff6ff"), 0.5, 1);','      window.gey3 ? gey3(o, r, a) : seg([o.x, 0, o.z], [o.x, r, o.z], 1.1, 1.1, hx("#dff6ff"), 0.5, 1);')
R('  const s = t.chan;\n  if (s && s.edge) {\n    const o = s.edge, a = QP < 0.7 ? 28 : 60;','  const s = t.chan;\n  if (!window.box3 && s && s.edge) {\n    const o = s.edge, a = QP < 0.7 ? 28 : 60;')
R('const M = e.chan, k = M.cl.length;\n    SEGEM = 1;\n    for (let O = 1; O < k; O++) {\n','const M = e.chan, k = M.cl.length;\n    SEGEM = 1;\n    for (let O = 1; O < k; O++) {\n      if (window.gate3) { gate3(O, k, S.game === "parc" ? PARC.gate : 1, a, e); continue; }\n')
R('e.ib ? gl.drawElements(gl.TRIANGLES, e.n, gl.UNSIGNED_INT, 0) : gl.drawArrays(gl.TRIANGLES, i || 0, r ?? e.n);','e.ib ? gl.drawElements(gl.TRIANGLES, e.n, gl.UNSIGNED_INT, 0) : e.ch ? dcCh(e, t) : gl.drawArrays(gl.TRIANGLES, i || 0, r ?? e.n);')
R('mesh() {\n    return mkMesh(new Float32Array(this.p), new Float32Array(this.c));\n  }','mesh() {\n    if (window.dcFinish) return dcFinish(this);\n    const e = mkMesh(new Float32Array(this.p), new Float32Array(this.c));\n    return e.raw = this, e;\n  }')
R("""(show("#finish", 0), story(ENDING2, () => {
        cineCard("SAISON 2", "DOUBLE CHAMPION DU MONDE", "Merci d'avoir joué à Wind Rider '86 !"), sfxVictory(), scLater(() => {
          $("#cineCard").classList.remove("on"), show("#finish", 1);
        }, 3500);
      }));""","""(show("#finish", 0), filmPlay("retour", () => show("#finish", 1)));""")
# le vent se voit dans le ciel, jamais par-dessus la mer
R('const n = Math.round((22 + 26 * WINDS[S.wl].wf) * QP), s = S.cam.eye;','const n = Math.round((9 + 13 * WINDS[S.wl].wf) * QP), s = S.cam.eye;')
R('S.streaks.push({ p: [c, 1 + Math.random() * 7.5, l]','S.streaks.push({ p: [c, s[1] + 1.4 + Math.random() * 8.5, l]')
R('const k = Math.sin(Math.PI * M.t / M.life) * 0.5 * clamp(M.m, 0.5, 1.25)','const k = Math.sin(Math.PI * M.t / M.life) * 0.34 * clamp(M.m, 0.5, 1.25) * clamp((M.p[1] - r[1] - .5) / .9, 0, 1)')
# la mer, et rien d'autre : ni grille, ni petites étoiles
import re as _re
g,_n=_re.subn(r"  if\(d<170\.&&rs>\.6\)\{vec2 gp=vWP\.xz\*1\.6;.*?\n","",g,count=1);assert _n==1
g,_n=_re.subn(r"  vec2 gq=abs\(fract\(vWP\.xz/12\.\)-\.5\);.*?c\+=uGrid\*ln\*\.16\*\(1\.-smoothstep\(25\.,120\.,d\)\);\n","",g,count=1,flags=_re.S);assert _n==1
open('game.src.js','w').write(g)
