/* ================= GRAPHISMES : post-traitement néon (bloom, étalonnage synthwave, vignette, grain, aberration) =================
   + ANIMATIONS : amorti des réceptions, inclinaison dans les virages, figures groupées en l'air, respiration. */
const PP={ok:false,on:true,w:0,h:0,qw:0,qh:0,slow:0,last:0,off:false};
if(CFG.post==null)CFG.post=1;
OPTS.splice(4,0,['post','EFFETS VISUELS NÉON (bloom, couleurs)',['NON','OUI']]);
function ppSh(vs,fs){const c=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o;};
 const p=gl.createProgram();gl.attachShader(p,c(gl.VERTEX_SHADER,vs));gl.attachShader(p,c(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
 const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name);}return{p,u};}
const PP_VS=`#version 300 es
in vec2 aP;out vec2 vU;void main(){vU=aP*.5+.5;gl_Position=vec4(aP,0.,1.);}`;
const PP_BRIGHT=`#version 300 es
precision mediump float;in vec2 vU;out vec4 o;uniform sampler2D uT;uniform vec2 uPx;uniform float uTh;
void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 d=vec2(i==0||i==2?-1.:1.,i<2?-1.:1.)*uPx;c+=texture(uT,vU+d).rgb;}c*=.25;
 float l=max(c.r,max(c.g,c.b));float k=smoothstep(uTh,uTh+.25,l);o=vec4(c*k,1.);}`;
const PP_BLUR=`#version 300 es
precision mediump float;in vec2 vU;out vec4 o;uniform sampler2D uT;uniform vec2 uD;
void main(){vec3 c=texture(uT,vU).rgb*.227;c+=(texture(uT,vU+uD*1.385).rgb+texture(uT,vU-uD*1.385).rgb)*.316;c+=(texture(uT,vU+uD*3.231).rgb+texture(uT,vU-uD*3.231).rgb)*.070;o=vec4(c,1.);}`;
const PP_COMP=`#version 300 es
precision highp float;in vec2 vU;out vec4 o;uniform sampler2D uT;uniform sampler2D uB;uniform float uBl,uTime,uVig,uGrain,uAb,uSat;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 d=vU-.5;float r2=dot(d,d);vec2 off=d*uAb*r2;
 vec3 c=vec3(texture(uT,vU+off).r,texture(uT,vU).g,texture(uT,vU-off).b);
 vec3 b=texture(uB,vU).rgb*uBl;c=1.-(1.-c)*(1.-min(b,vec3(1.)));
 /* étalonnage synthwave : ombres violettes, hautes lumières chaudes, contraste doux */
 float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,uSat);
 c=c+vec3(.035,.0,.06)*(1.-smoothstep(0.,.45,l));c=c*vec3(1.03,.99,1.0);
 c=max(c,vec3(0.));c=c/(1.+c*.12);c=pow(c+1e-5,vec3(.97));
 c*=1.-uVig*smoothstep(.18,.62,r2);
 c+=(h(fract(vU*vec2(19.31,12.13))*100.+uTime)-.5)*uGrain;
 o=vec4(clamp(c,0.,1.),1.);}`;
function ppInit(){try{PP.quad=gl.createVertexArray();gl.bindVertexArray(PP.quad);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  PP.br=ppSh(PP_VS,PP_BRIGHT);PP.bl=ppSh(PP_VS,PP_BLUR);PP.co=ppSh(PP_VS,PP_COMP);for(const s of[PP.br,PP.bl,PP.co]){const l=gl.getAttribLocation(s.p,'aP');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);}
  gl.bindVertexArray(null);PP.samples=Math.min(4,gl.getParameter(gl.MAX_SAMPLES)||0);PP.ok=true;}catch(e){PP.ok=false;console.warn('post off',e);}}
function ppTex(w,h){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f};}
function ppAlloc(){const w=cv.width,h=cv.height;if(w===PP.w&&h===PP.h)return;for(const k of['scene','A','B'])if(PP[k]){gl.deleteTexture(PP[k].t);gl.deleteFramebuffer(PP[k].f);}if(PP.msF){gl.deleteFramebuffer(PP.msF);gl.deleteRenderbuffer(PP.msC);gl.deleteRenderbuffer(PP.msD);}
 PP.w=w;PP.h=h;PP.qw=Math.max(1,w>>2);PP.qh=Math.max(1,h>>2);PP.scene=ppTex(w,h);PP.A=ppTex(PP.qw,PP.qh);PP.B=ppTex(PP.qw,PP.qh);
 PP.msF=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,PP.msF);PP.msC=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,PP.msC);
 if(PP.samples>0)gl.renderbufferStorageMultisample(gl.RENDERBUFFER,PP.samples,gl.RGBA8,w,h);else gl.renderbufferStorage(gl.RENDERBUFFER,gl.RGBA8,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,PP.msC);
 PP.msD=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,PP.msD);if(PP.samples>0)gl.renderbufferStorageMultisample(gl.RENDERBUFFER,PP.samples,gl.DEPTH_COMPONENT24,w,h);else gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,PP.msD);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){PP.ok=false;}gl.bindFramebuffer(gl.FRAMEBUFFER,null);}
function ppPass(s,fb,w,h,tex,setU){gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,w,h);gl.useProgram(s.p);gl.bindVertexArray(PP.quad);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1i(s.u.uT,0);setU&&setU(s.u);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
{const _r=render;render=function(){const use=CFG.post&&!PP.off&&!(typeof PH!=='undefined'&&PH.on&&PH.raw);if(!use){_r();return;}if(!PP.quad)ppInit();if(!PP.ok){_r();return;}ppAlloc();if(!PP.ok){_r();return;}
 /* mesure de perf : si le téléphone rame vraiment, on coupe les effets */
 const now=performance.now();if(PP.last){const dt=now-PP.last;PP.slow=dt>38&&DCAP<=.75?PP.slow+dt/1000:Math.max(0,PP.slow-dt/2000);if(PP.slow>5){PP.off=true;pop('Effets visuels coupés pour garder la fluidité (réactivable dans les paramètres)',true);}}PP.last=now;
 const _bind=gl.bindFramebuffer.bind(gl);gl.bindFramebuffer(gl.FRAMEBUFFER,PP.msF);_r();
 gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,PP.msF);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,PP.scene.f);gl.blitFramebuffer(0,0,PP.w,PP.h,0,0,PP.w,PP.h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
 const night=LVL&&(LVL.night||window.AMBLOOK&&AMBLOOK.night||LVL.only==='sky'),th=night?.62:.80;
 ppPass(PP.br,PP.A.f,PP.qw,PP.qh,PP.scene.t,u=>{gl.uniform2f(u.uPx,1/PP.w,1/PP.h);gl.uniform1f(u.uTh,th);});
 for(let i=0;i<2;i++){ppPass(PP.bl,PP.B.f,PP.qw,PP.qh,PP.A.t,u=>gl.uniform2f(u.uD,(1+i)/PP.qw,0));ppPass(PP.bl,PP.A.f,PP.qw,PP.qh,PP.B.t,u=>gl.uniform2f(u.uD,0,(1+i)/PP.qh));}
 ppPass(PP.co,null,PP.w,PP.h,PP.scene.t,u=>{gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,PP.A.t);gl.uniform1i(u.uB,1);gl.activeTexture(gl.TEXTURE0);
  const sp=S.mode==='play'?Math.hypot(S.vel[0],S.vel[2]):0;gl.uniform1f(u.uBl,PP.dbgB!=null?PP.dbgB:(night?.75:.62));gl.uniform1f(u.uTime,(S.time*7.13)%100);gl.uniform1f(u.uVig,.27);gl.uniform1f(u.uGrain,.018);gl.uniform1f(u.uAb,.006+clamp((sp-10)/10,0,1)*.02);gl.uniform1f(u.uSat,PP.dbgS!=null?PP.dbgS:1.06);});
 gl.bindVertexArray(null);gl.bindTexture(gl.TEXTURE_2D,null);gl.viewport(0,0,cv.width,cv.height);};}
{const _a=OPTS.find(o=>o[0]==='post');}

/* ================= ANIMATIONS DU RIDER ================= */
const AN={comp:0,compV:0,lean:0,tuck:0,prevAir:false,airMax:0,br:0,wave:0};
{const _p=pose;pose=function(B,G){const P=_p(B,G);if(!P||S.mode==='menu')return P;const dt=1/60;
 /* amorti de réception : les genoux encaissent puis remontent (ressort) */
 if(AN.prevAir&&!S.air){AN.compV-=Math.min(2.2,.6+AN.airMax*.32);AN.airMax=0;}if(S.air)AN.airMax=Math.max(AN.airMax,S.airH||0);AN.prevAir=S.air;
 AN.compV+=(-90*AN.comp-11*AN.compV)*dt;AN.comp+=AN.compV*dt;AN.comp=clamp(AN.comp,-.32,.06);
 /* figures groupées en l'air (genoux ramenés), relâchées à la réception */
 const tuckT=S.air&&S.airH>1.2?Math.min(1,(S.airH-1.2)/1.5):0;AN.tuck=damp(AN.tuck,tuckT,S.air?5:12,dt);
 /* inclinaison vers l'intérieur des virages au planing */
 const lt=clamp(-S.omega*.08*Math.max(.3,S.p),-.16,.16);AN.lean=damp(AN.lean,lt,6,dt);
 /* respiration et balancement à faible vitesse */
 AN.br+=dt*(1.4+S.p*2);const breathe=Math.sin(AN.br)*.012*(1-S.p*.7);
 const down=AN.comp-AN.tuck*.22+breathe,side=V.mul(P.sR||[0,0,0],AN.lean);
 const sh=V.add([0,down,0],side),shN=V.add([0,down*.75,0],V.mul(side,1.5));
 P.hip=V.add(P.hip,sh);P.neck=V.add(P.neck,shN);if(P.head)P.head=V.add(P.head,shN);P.tdir=V.norm(V.sub(P.neck,P.hip));return P;};}
/* ================= MUSIQUES SYNTHWAVE ORIGINALES (composées pour le jeu, libres de droits) ================= */
Object.assign(TRK,{sw_neonhorizon:'Wind Rider — Neon Horizon (synthwave)',sw_miaminights:'Wind Rider — Miami Nights \'86 (synthwave)',sw_sunsetdrive:'Wind Rider — Sunset Drive (synthwave)'});
Object.assign(LG,{sw_neonhorizon:.67,sw_miaminights:.67,sw_sunsetdrive:.67});
MPOOL.cruise.push('t:sw_neonhorizon','t:sw_sunsetdrive');MPOOL.action.push('t:sw_miaminights','t:sw_neonhorizon');
{const c=[...document.querySelectorAll('#help *')].find(e=>e.children.length===0&&/toutes signées/.test(e.textContent))||[...document.querySelectorAll('#help p,#help div')].find(e=>/toutes signées/.test(e.innerHTML));if(c)c.innerHTML+=' Synthwave originales « Neon Horizon », « Miami Nights \'86 » et « Sunset Drive » composées pour le jeu (libres de droits).';}
