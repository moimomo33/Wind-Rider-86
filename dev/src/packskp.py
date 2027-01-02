"""skp.json (modèles lisibles) -> skp.pk : flux séparés, deltas, deflate, base64. Décodé par un petit inflate synchrone (pack.js)."""
import json,base64,zlib,sys,struct
import numpy as np
SRC=sys.argv[1] if len(sys.argv)>1 else 'skp.json'; OUT=sys.argv[2] if len(sys.argv)>2 else 'skp.pk'
d=json.load(open(SRC)); head={}; S={k:[] for k in ('il','ih','xl','xh','f','a')}
def zz(a): return np.where(a>=0,a*2,-a*2-1).astype(np.int64)
STEP=.004
err=0
for n,o in d.items():
    V=np.frombuffer(base64.b64decode(o['v']),np.uint16).reshape(-1,3).astype(float)*o['s']; T=np.frombuffer(base64.b64decode(o['t']),np.uint16).astype(np.int64); F=np.frombuffer(base64.b64decode(o['f']),np.uint8); A=np.frombuffer(base64.b64decode(o['a']),np.uint8)
    mx=V.max(); st=max(STEP,mx/8191) if mx>6 else max(.0015,mx/2600); Q=np.round(V/st).astype(np.int64); err=max(err,abs(Q*st-V).max())
    # sommets dans l'ordre de première apparition
    u,inv=np.unique(Q,axis=0,return_inverse=True); inv=inv.ravel(); t=inv[T]; seen={}; order=[]; idx=[]
    for q in t:
        if q not in seen: seen[q]=len(order); order.append(q)
        idx.append(seen[q])
    P=u[order]; idx=np.array(idx); hw=np.zeros(len(idx),np.int64); m=0
    for i,q in enumerate(idx):
        hw[i]=m-q
        if q==m: m+=1
    S['il'].append((hw&255).astype(np.uint8)); S['ih'].append((hw>>8).astype(np.uint8))
    D=np.diff(P,axis=0,prepend=np.zeros((1,3),np.int64)); Z=zz(D)
    for k in range(3): S['xl'].append((Z[:,k]&255).astype(np.uint8)); S['xh'].append((Z[:,k]>>8).astype(np.uint8))
    S['f'].append(np.diff(F.astype(np.int64),prepend=0).astype(np.int64)&255); a=np.round(A/255*20).astype(np.int64); last={}; pv=0; e=np.zeros(len(a),np.int64)
    for i,q in enumerate(idx):
        g=last.get(int(q),pv); e[i]=zz(np.array([a[i]-g]))[0]; last[int(q)]=pv=a[i]
    S['a'].append(e)
    head[n]={'p':o['p'],'z':[round(x,2) for x in o['z']],'o':o['o'],'s':float('%.6g'%st),'n':len(P),'t':len(idx)}
B={k:b''.join(x.astype(np.uint8).tobytes() for x in v) for k,v in S.items()}
import gzip
for k,b in B.items(): print(k,len(b),len(zlib.compress(b,9)))
raw=b''.join(B[k] for k in ('il','ih','xl','xh','f','a')); 
co=zlib.compressobj(9,zlib.DEFLATED,-15,9); z=co.compress(raw)+co.flush()
try:
    import zopfli.zlib as zo; z2=zo.compress(raw,numiterations=5)[2:-4]; print('zopfli',len(z2)); z=min(z,z2,key=len)
except Exception as e: print('zopfli',e)
hj=json.dumps({'m':head,'l':[len(B[k]) for k in ('il','ih','xl','xh','f','a')]},separators=(',',':'),ensure_ascii=False)
txt=json.dumps({'h':json.loads(hj),'d':base64.b64encode(z).decode()},separators=(',',':'),ensure_ascii=False); open(OUT,'w').write(txt)
print('erreur max %.1f mm'%(err*1000),'brut',len(raw),'deflate',len(z),'fichier',len(txt),'gz',len(gzip.compress(txt.encode(),9)))
