# Modèles Trimble SketchUp -> format léger du jeu : sommets quantifiés, triangles, palette (couleur + matière), occlusion cuite
import json,sys,glob,base64,math,re
import numpy as np, mapbox_earcut as ec
MT=dict(plain=17,rock=1,grass=2,sand=3,wall=4,tile=5,wood=6,glass=7,leaf=8,snow=9,hull=10,city=11,cloth=12,chalk=13,stone=14,fall=15,cloud=16,glow=18,metal=10)
AUTO=[(r'vitre|fenetre|ouverture|hublot|lanterne|verre',7),(r'^toit|toiture|coupole|ardoise',5),(r'pont$|plancher|banc|plateforme|rampe|interieur|mat$|deck|avirons|bois',6),(r'voile|drapeau|store|auvent_toile|bache|toile',12),(r'coque|pavois|timonerie|liston|plat_bord|capot',10),(r'soubassement|marches|pierre|rempart',14),(r'fut|mur|facade|cabine|porte|encorbellement',4)]
def mat_of(part,col):
    m=re.search(r'#(\w+)',part)
    if m: return MT.get(m.group(1),17)
    p=part.lower()
    for r,v in AUTO:
        if re.search(r,p): return v
    return 17
def tri(loops):
    P=[np.array(l,float) for l in loops];A=P[0]
    if len(A)<3: return []
    n=np.zeros(3)
    for i in range(len(A)): a,b=A[i],A[(i+1)%len(A)];n+=np.cross(a,b)
    L=np.linalg.norm(n)
    if L<1e-9: return []
    n/=L;k=int(np.argmax(abs(n)));ax=[i for i in range(3) if i!=k]
    if len(A)==3 and len(P)==1: return [(A[0],A[1],A[2])]
    allp=np.concatenate(P);v2=allp[:,ax];rings=np.cumsum([len(p) for p in P]).astype(np.uint32)
    t=ec.triangulate_float64(v2,rings);out=[]
    for i in range(0,len(t),3):
        a,b,c=allp[t[i]],allp[t[i+1]],allp[t[i+2]]
        if np.dot(np.cross(b-a,c-a),n)<0: b,c=c,b
        out.append((a,b,c))
    return out
def conv(faces,ground=None,unit=.0254,opts=None):
    opts=opts or {}
    T=[];Pal=[];pi={};F=[]
    for path,col,loops in faces:
        part=path.split('/')[-1].split('@')[0];seg=[q.split('@')[0] for q in path.split('/')]
        if not col:
            ms=re.findall(r'@(\S+?)(?:/|$)',path);col=ms[-1] if ms else 'WR_cccccc'
        h=re.search(r'([0-9a-fA-F]{6})',col);h=h.group(1).lower() if h else 'cccccc'
        m=mat_of(part,h)
        if m==17:
            for q in reversed(seg):
                if '#' in q: m=mat_of(q,h);break
        key=(h,m)
        if key not in pi: pi[key]=len(Pal);Pal.append([h,m])
        for t in tri(loops): T.append(t);F.append(pi[key])
    V=np.array(T).reshape(-1,3)*unit;V=np.stack([V[:,0],V[:,2],-V[:,1]],1)
    q=np.round(V*200).astype(np.int64);u,inv=np.unique(q,axis=0,return_inverse=True);inv=inv.reshape(-1);I=inv.reshape(-1,3);keep=(I[:,0]!=I[:,1])&(I[:,1]!=I[:,2])&(I[:,0]!=I[:,2]);I=I[keep];F=np.array(F)[keep];U=u/200.
    # orientation cohérente
    from collections import defaultdict,deque
    E=defaultdict(list)
    for f,(a,b,c) in enumerate(I):
        for x,y in((a,b),(b,c),(c,a)): E[(min(x,y),max(x,y))].append((f,x<y))
    seen=[0]*len(I);flip=[False]*len(I)
    for s in range(len(I)):
        if seen[s]: continue
        comp=[s];seen[s]=1;dq=deque([s]);closed=True
        while dq:
            f=dq.popleft();a,b,c=I[f]
            for x,y in((a,b),(b,c),(c,a)):
                L=E[(min(x,y),max(x,y))]
                if len(L)!=2: closed=False;continue
                (f0,d0),(f1,d1)=L;g,dg,df=(f1,d1,d0) if f0==f else (f0,d0,d1)
                if g==f: continue
                want=flip[f]^(dg==df)
                if not seen[g]: seen[g]=1;flip[g]=want;comp.append(g);dq.append(g)
        if closed and len(comp)>3:
            vol=0
            for f in comp:
                a,b,c=U[I[f]];
                if flip[f]: b,c=c,b
                vol+=np.dot(a,np.cross(b,c))
            if vol<0:
                for f in comp: flip[f]=not flip[f]
    for f in range(len(I)):
        if flip[f]: I[f]=I[f][[0,2,1]]
    # occlusion ambiante par coin
    A,B,C=U[I[:,0]],U[I[:,1]],U[I[:,2]];N=np.cross(B-A,C-A);nl=np.linalg.norm(N,axis=1,keepdims=True);N=N/np.maximum(nl,1e-12);e1,e2=B-A,C-A;size=float(np.linalg.norm(U.max(0)-U.min(0)));R=min(size*.6,opts.get('ao_r',4.))
    rng=np.random.default_rng(3);ns=40;z=(np.arange(ns)+.5)/ns;ph=np.arange(ns)*2.399963;loc=np.stack([np.sqrt(1-z)*np.cos(ph),np.sqrt(1-z)*np.sin(ph),np.sqrt(z)],1)
    ao=np.ones((len(I),3));cen=(A+B+C)/3;gy=ground if ground is not None else U[:,1].min()
    if len(I)<6000:
        for f in range(len(I)):
            n=N[f];t=np.cross(n,[0,1,0] if abs(n[1])<.9 else [1,0,0]);t/=np.linalg.norm(t);b=np.cross(n,t);D=loc[:,:1]*t+loc[:,1:2]*b+loc[:,2:3]*n
            for k in range(3):
                p=U[I[f][k]];o=p+(cen[f]-p)*min(.12,.25/max(1e-6,np.linalg.norm(cen[f]-p)))+n*.012;hit=np.zeros(ns)
                h=np.cross(D[:,None,:],e2[None]);a=np.einsum('ij,rij->ri',e1,h);ok=abs(a)>1e-9;inv_=np.where(ok,1/np.where(ok,a,1),0);s=o-A;uu=inv_*np.einsum('ij,rij->ri',s,h);qv=np.cross(s,e1);vv=inv_*np.einsum('rj,ij->ri',D,qv);tt=inv_*np.einsum('ij,ij->i',e2,qv)[None];h1=ok&(uu>=0)&(vv>=0)&(uu+vv<=1)&(tt>.004)&(tt<R);tm=np.where(h1,tt,1e9).min(1);
                tg=np.where(D[:,1]<-1e-4,(gy-o[1])/np.where(D[:,1]<-1e-4,D[:,1],-1),1e9);tg=np.where((tg>0)&(tg<R),tg,1e9);tm=np.minimum(tm,tg);hit=np.where(tm<1e8,1-(tm/R)**.7,0);ao[f,k]=1-hit.mean()
    ao=np.clip(ao*1.12,0,1)
    mn=U.min(0);mx=U.max(0);sc=float((mx-mn).max())/65000;Q=np.round((U-mn)/sc).astype(np.uint16)
    b=lambda a:base64.b64encode(a.tobytes()).decode()
    return dict(o=[round(float(x),4) for x in mn],s=sc,v=b(Q),t=b(I.astype(np.uint16)),f=b(F.astype(np.uint8)),a=b(np.round(ao*255).astype(np.uint8)),p=Pal,n=len(I),z=[round(float(x),2) for x in (mx-mn)])
if __name__=='__main__':
    out={};G={'Chalutier':.95,'Flobart':0.,'Phare':0.}
    for f in sorted(glob.glob('/home/claude/skp/*.json')):
        d=json.load(open(f));d=d.get('result',d);fs=d.get('faces',d)
        for k,v in fs.items():
            if isinstance(v,list) and v: out[k]=conv(v,(d.get('ground') or {}).get(k,G.get(k)))
    json.dump(out,open('/home/claude/v9/skp.json','w'),separators=(',',':'))
    import os
    print(len(out),'modèles',sum(o['n'] for o in out.values()),'triangles',os.path.getsize('/home/claude/v9/skp.json')//1024,'Ko');
    for k,o in out.items(): print(' ',k,o['n'],o['z'],len(o['p']))
