import numpy as np,subprocess,sys
from scipy.io import wavfile
from scipy.signal import butter,lfilter,sosfilt
SR=44100;rng=np.random.default_rng(3)
def lp(x,f):return sosfilt(butter(2,f/(SR/2),output='sos'),x)
def hp(x,f):return sosfilt(butter(2,f/(SR/2),'high',output='sos'),x)
DUR=dict(crash=27,visite=25,vex=20,retour=24)
CAP=dict(
 crash=[(.6,4.9,'T','NEON CUP · MIAMI 1986','Finale · dernier bord'),(5.9,9.2,'N','Danny mène la course.'),(9.8,12.8,'V','VEX ne supporte pas de perdre.'),(18.9,22.1,'V','VEX ne s’est même pas retourné.'),(23.2,26.5,'N','Danny est à l’hôpital.')],
 visite=[(.7,4.2,'T','HÔPITAL DE MIAMI BEACH','Trois semaines plus tard'),(4.9,8.9,'R','ROXY','Il a fait un podium, ton gamin.'),(9.5,13.9,'D','DANNY','Il tombe, il rigole, il recommence. Je te l’avais dit.'),(14.5,18.3,'R','ROXY','Vex l’a vu courir. Il sait qui il est, maintenant.'),(19,24.2,'D','DANNY','Alors dis-lui de ne jamais regarder derrière.')],
 vex=[(.6,4.2,'T','LA VEILLE DE LA FINALE','Au large de Concarneau'),(5,9.6,'V','VEX','Ton pote volait, lui aussi. Avant.'),(10.3,14.2,'V','VEX','Demain, les juges, les vagues, la nuit… tout est à moi.'),(15,19.4,'R','ROXY (à la radio)','Ne l’écoute pas. Écoute le vent.')],
 retour=[(.6,4.6,'T','SIX MOIS PLUS TARD','Miami, au lever du jour'),(5.6,10.6,'D','DANNY','J’avais oublié le bruit que ça fait.'),(14.9,17.1,'R','ROXY','La planche ?'),(17.5,20.1,'D','DANNY','Non. Vous deux qui riez.'),(20.6,23.6,'T','SAISON 2','Le vent n’attend personne.')])
COL=dict(V='&H006E6EFF&',R='&H00B060FF&',D='&H00FFE018&',N='&H00F6ECF0&',T='&H003AD2FF&')
def ts(t):return f'{int(t//3600)}:{int(t//60)%60:02d}:{t%60:05.2f}'
def ass(n):
    h='[Script Info]\nPlayResX: 1280\nPlayResY: 720\n\n[V4+ Styles]\nFormat: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding\n'
    h+='Style: B,Inter Semi Bold,31,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,2,0,2,60,60,14,1\nStyle: T,Orb900,50,&H003AD2FF,&H00FFFFFF,&H001F0412,&H00000000,0,0,0,0,100,100,2,0,1,4,0,5,40,40,0,1\n\n[Events]\nFormat: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text\n'
    for c in CAP[n]:
        a,b,k=c[:3];fx='{\\fad(350,350)}'
        if k=='T':h+=f'Dialogue: 0,{ts(a)},{ts(b)},T,,0,0,0,,{fx}{c[3]}\\N{{\\fnOrb700\\fs21\\c&HF6ECF0&\\fsp3}}{c[4]}\n'
        elif len(c)==5:h+=f'Dialogue: 0,{ts(a)},{ts(b)},B,,0,0,0,,{fx}{{\\c{COL[k]}\\fnOrb900\\fs17}}{c[3]}\\N{{\\rB}}{c[4]}\n'
        else:h+=f'Dialogue: 0,{ts(a)},{ts(b)},B,,0,0,24,,{fx}{{\\c{COL[k]}}}{c[3]}\n'
    open(n+'.ass','w').write(h)
def music(f,t0,n):
    x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-ss',str(t0),'-i','/home/claude/v9/music/'+f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
    o=np.zeros(n);m=min(n,len(x));o[:m]=x[:m];return o
def audio(n):
    D=DUR[n];N=D*SR;t=np.arange(N)/SR;o=np.zeros(N);ramp=lambda a,b:np.clip((t-a)/(b-a),0,1)
    nz=rng.normal(0,1,N);sea=hp(lp(nz,900),70)*(.16+.07*np.sin(2*np.pi*t/5.3))
    def add(x,s,g=1):
        i=int(s*SR);m=min(len(x),N-i);o[i:i+m]+=x[:m]*g
    def boom(d=2.4,f=48):q=np.arange(int(d*SR))/SR;return np.sin(2*np.pi*(f+70*np.exp(-q*9))*q)*np.exp(-q*2.1)+lp(rng.normal(0,1,len(q)),2600)*np.exp(-q*3)*.7
    def thunder(d=3.5):q=np.arange(int(d*SR))/SR;return lp(rng.normal(0,1,len(q)),240)*np.exp(-q*1.1)*(1+.6*np.sin(q*17))*2.4
    def beep(f=980,d=.1):q=np.arange(int(d*SR))/SR;return np.sin(2*np.pi*f*q)*np.minimum(1,(d-q)*40)*.13
    if n=='crash':
        o+=sea*(1-ramp(22.3,22.9))*1.1;m=music('sw_neonhorizon.ogg',40,N);o+=m*.42*(1-ramp(13,13.35))*ramp(0,1)
        add(boom(),13.3,1.15);add(lp(rng.normal(0,1,SR*3),1400)*np.exp(-np.arange(SR*3)/SR*1.4)*.5,13.6)
        dr=sum(np.sin(2*np.pi*f*t*(1+.0008*np.sin(t))) for f in(55,82.5,110.3))*.05;o+=dr*ramp(13.2,15)*(1-ramp(25.5,27))
        for b in np.arange(22.9,26.9,.95):add(beep(),b)
    if n=='visite':
        for b in np.arange(.5,24.6,.98):add(beep(980,.07),b,.55)
        o+=lp(nz,220)*.05;ch=[(110,164.8,220,277.2),(98,146.8,196,246.9),(87.3,130.8,174.6,220),(98,146.8,196,293.7)]
        for k in range(6):
            a=k*4.2;env=np.clip((t-a)/1.6,0,1)*np.clip((a+5.2-t)/1.6,0,1)
            for f in ch[k%4]:o+=env*(np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t+.3*np.sin(5*t)))*.026
        for k in range(20):
            f=ch[(k//4)%4][k%4]*2;q=np.arange(int(1.8*SR))/SR;add(np.sin(2*np.pi*f*q)*np.exp(-q*3)*.05,1.2+k*1.05)
        for b in(.59,1.18,1.77,2.37,2.96,3.6,3.95):
            q=np.arange(int(.14*SR))/SR;add((np.sin(2*np.pi*(95-120*q)*q)*.5+lp(rng.normal(0,1,len(q)),900)*.5)*np.exp(-q*38),b,.17)
    if n=='vex':
        o+=sea*1.5+hp(lp(nz,5200),1600)*.035
        for a in(2.1,7.2,11.9,16.5):add(thunder(),a+.35,.55)
        o+=sum(np.sin(2*np.pi*f*t) for f in(41.2,61.7,82.1))*.075*ramp(0,3);o+=music('sw_miaminights.ogg',62,N)*.3*ramp(4.4,6)*(1-ramp(18.5,20))
        q=np.arange(int(4.2*SR))/SR;add(hp(lp(rng.normal(0,1,len(q)),3400),1300)*.045,15)
    if n=='retour':
        o+=sea*.9;o+=music('sw_sunsetdrive.ogg',48,N)*.46*ramp(0,2)*(1-ramp(22,24));add(lp(rng.normal(0,1,SR),2200)*np.exp(-np.arange(SR)/SR*5)*.45,14.3);add(lp(rng.normal(0,1,SR//2),2600)*np.exp(-np.arange(SR//2)/SR*9)*.25,19.3)
        for a in(1.5,3.1,12.4):
            q=np.arange(int(.5*SR))/SR;f=1900+500*np.sin(q*22)-900*q;add(np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-q*5)*.045,a)
    o*=ramp(0,.4)*(1-ramp(D-.9,D));p=np.abs(o).max();o=np.tanh(o/max(p,.9)*1.15)*.86
    wavfile.write(n+'.wav',SR,(o*32767).astype(np.int16))
for n in sys.argv[1:]:
    ass(n);audio(n);D=DUR[n]
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',n+'_raw.mp4','-i',n+'.wav','-filter_complex',f"[0:v]drawbox=0:0:1280:66:black:fill,drawbox=0:ih-82:1280:82:black:fill,ass={n}.ass:fontsdir=fonts,fade=t=in:d=0.5,fade=t=out:st={D-.7}:d=0.7[v]",'-map','[v]','-map','1:a','-c:v','libx264','-crf','25','-preset','slow','-pix_fmt','yuv420p','-movflags','+faststart','-c:a','aac','-b:a','112k','-shortest',n+'.mp4'],check=True)
    print(n,'ok')
