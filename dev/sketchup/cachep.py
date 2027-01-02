import json,os,glob,hashlib,sys
sys.path.insert(0,'/home/claude/skp')
import skp
from multiprocessing import Pool
C='/home/claude/skp/cache';G={'Chalutier':.95}
code=hashlib.md5(open('/home/claude/skp/skp.py','rb').read()).hexdigest()[:8]
def job(a):
    k,v,g=a;return k,skp.conv(v,g)
if __name__=='__main__':
    out={};J=[];F={}
    for f in sorted(glob.glob('/home/claude/skp/*.json')):
        h=hashlib.md5(open(f,'rb').read()).hexdigest()[:10];c=f'{C}/{os.path.basename(f)}.{h}.{code}'
        if os.path.exists(c): F[f]=(c,json.load(open(c)));continue
        d=json.load(open(f));d=d.get('result',d);fs=d.get('faces',d);F[f]=(c,None)
        for k,v in fs.items():
            if isinstance(v,list) and v: J.append((f,(k,v,(d.get('ground') or {}).get(k,G.get(k)))))
    with Pool(os.cpu_count()) as p: R=p.map(job,[j for _,j in J],chunksize=1)
    N={}
    for (f,_),(k,o) in zip(J,R): N.setdefault(f,{})[k]=o
    for f,(c,o) in F.items():
        if o is None: o=N.get(f,{});json.dump(o,open(c,'w'))
        out.update(o)
    json.dump(out,open('/home/claude/v9/skp.json','w'),separators=(',',':'))
    print(len(out),'modèles',sum(o['n'] for o in out.values()),'triangles',os.path.getsize('/home/claude/v9/skp.json')//1024,'Ko')
    print(' '.join(f"{k}:{o['n']}{o['z']}" for k,o in out.items()))
