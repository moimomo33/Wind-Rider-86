import numpy as np, sys
from scipy.io import wavfile
from scipy.signal import butter, lfilter
SR=44100
def lp(x,f,o=2):b,a=butter(o,f/(SR/2));return lfilter(b,a,x)
def hp(x,f,o=2):b,a=butter(o,f/(SR/2),'high');return lfilter(b,a,x)
def env(n,a,r):e=np.ones(n);A=int(a*SR);e[:A]=np.linspace(0,1,A) if A else 1;R=int(r*SR);e[-R:]*=np.linspace(1,0,R);return e
def crash(dur=26.0):
    n=int(dur*SR);t=np.arange(n)/SR;out=np.zeros(n)
    rng=np.random.default_rng(1)
    wind=lp(rng.normal(0,1,n),600)*(0.25+0.12*np.sin(2*np.pi*t/5));out+=hp(wind,60)*0.5
    # nappe sombre
    pad=np.zeros(n)
    for f in (55,82.4,110,130.8):pad+=np.sign(np.sin(2*np.pi*f*t))*0.5+np.sin(2*np.pi*f*1.003*t)
    pad=lp(pad,500)*0.05*np.clip((t-7)/3,0,1)*np.clip((26-t)/2,0,1);out+=pad
    # impact
    i0=int(12.0*SR);m=int(1.6*SR);tt=np.arange(m)/SR
    thump=np.sin(2*np.pi*(55+60*np.exp(-tt*8))*tt)*np.exp(-tt*3)*1.2
    nz=lp(rng.normal(0,1,m),3000)*np.exp(-tt*2.5)*0.8
    out[i0:i0+m]+=thump+nz
    # sirène
    a,b=int(16.8*SR),int(21*SR);ts=t[a:b]
    f=np.where((ts*1.6)%1<.5,720,960);ph=np.cumsum(2*np.pi*f/SR)
    out[a:b]+=lp(np.abs((ph/np.pi)%2-1)*2-1,2500)*0.08*np.clip((ts-16.8)/1,0,1)*np.clip((21-ts)/1,0,1)
    # bips du moniteur
    for k in np.arange(21.6,26,1.05):
        s=int(k*SR);L=int(.09*SR);out[s:s+L]+=np.sin(2*np.pi*1000*np.arange(L)/SR)*0.18*env(L,.005,.02)
    return out
def card(dur):
    n=int(dur*SR);t=np.arange(n)/SR;x=np.zeros(n)
    for f,st in ((523.25,0),(659.25,.12),(783.99,.24)):
        s=int(st*SR);L=n-s;x[s:]+=np.sin(2*np.pi*f*np.arange(L)/SR)*np.exp(-np.arange(L)/SR*2.5)*0.15
    return x
which=sys.argv[1]
y={'crash':lambda:crash(),'card':lambda:card(float(sys.argv[3]))}[which]()
y=y/max(1,np.abs(y).max()/0.9)
wavfile.write(sys.argv[2],SR,(y*32767).astype(np.int16))
