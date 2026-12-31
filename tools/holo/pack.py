"""python tools/holo/pack.py <raw folder>   Packs the raw points of grab.py into holo/<lesson>.bin (28,000 points), holo/<lesson>-2.bin (68,000 more, for big screens)
and holo/<lesson>-c.bin (the first 12,000 points, for the class card).
A file is gzip: the length of the head (4 bytes), the head (JSON: parts, names, view, fit), then the points as differences. js/holo-read.js reads it."""
import sys,json,base64,glob,os,gzip,struct,re,numpy as np
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','holo','');os.makedirs(OUT,exist_ok=True)
A=28000;CARD=12000
# how a machine comes apart: axis stacks (axis, spread), or outward. spin: part word -> (axis, turns a second)
HOW={'composites':('y',1.5),'torque':('y',1.5),'safety-wire':('y',1.3),'turbine':('t',0),'schematics':('x',1.1),'charts':('y',1.0),'soldering':('y',1.1),'rivets':('y',1.4),'measuring':('x',1.15),'tool-control':('z',1.6),'corrosion':('z',1.2)}
SPIN={'propeller':(0,1.1),'^Fan$':(0,.35),'Compressor$':(0,.6),'turbine':(0,.6),'shaft':(0,.6)}
def part_of(sl,ps):
    n=len(ps);c=np.array([p[2] for p in ps]);z=np.array([p[3] for p in ps]);off=c*1.05;how=HOW.get(sl)
    if how and how[0]=='t':
        T={'Fan cowl':[-.8,.12,0],'Fan':[-.55,0,0],'Compressor case':[0,.85,0],'Turbine case':[.35,.85,0],'Gearbox':[0,-.7,.2]}
        for i,p in enumerate(ps):off[i]=T.get(p[1],[c[i][0]*.8,0,0])
    elif how and n>1:
        a='xyz'.index(how[0]);r=np.argsort(np.argsort(c[:,a]+z[:,a]*.3,kind='stable'));off=c*.15;off[:,a]+=(r/(n-1)-.5)*how[1]
    out=[]
    for i,p in enumerate(ps):
        s=[-1,0]
        if sl in('how-it-flies','ground-handling','turbine'):
            for w,v in SPIN.items():
                if re.search(w,p[1]) and 'case' not in p[1] and 'vane' not in p[1]:s=list(v)
        if sl=='tool-control' and p[1] in('Fan','Spinner'):s=[2,.14]
        out.append((off[i].round(3).tolist(),s))
    return out
SAY={'weather':{'Names':None},'static':{'Middle of the board':None,'Right edge':None},'measuring':{'Vernier line 0':'Vernier scale','Vernier line 0, the upper one':None},'safety-wire':{'Nut C':'Castle nut'}}
def labels(sl,ps):
    seen=set();L=[]
    for i in sorted(range(len(ps)),key=lambda i:-np.prod(np.array(ps[i][3])+.03)):
        nm=SAY.get(sl,{}).get(ps[i][1],ps[i][1])
        if not nm or re.search(r'Set$|^-$|[a-z][A-Z]|Vernier line',nm):continue
        nm=re.sub(r', .*$','',nm);nm=re.sub(r'^(Motor|Propeller|Speed controller|Cell|Pin|Pad|Cavity|Point|Resistor|Survey drone) ?\d+$',r'\1',nm)
        if re.match(r'(Left|Right) ',nm):nm=re.sub(r'^(Left|Right) ','',nm)
        nm=nm[0].upper()+nm[1:]
        if nm.lower() in seen:continue
        seen.add(nm.lower());L.append([i,nm])
        if len(L)==7:break
    return L
# the view: how far to turn from the lesson's own camera, the tilt, and a size on top of the fit
VIEW={'how-it-flies':(.7,.34),'turbine':(.55,.2),'measuring':(.5,.3),'hydraulics':(.45,.2),'harness':(-.1,.2),'tool-control':(.55,.12),'schematics':(.35,.25),'electricity':(.45,.2),'corrosion':(.45,.15),'weather':(.2,.18),'charts':(.2,.35),'composites':(.4,.4),'rivets':(.35,.3),'nonconformance':(.4,.25),'first-article':(.45,.3),'blueprint':(.45,.3),'drone-build':(.45,.34),'safety-wire':(.2,.42),'soldering':(.35,.6),'weight-balance':(.35,.35)}
def fit(P,pid,off,yaw,tilt,ex):
    p=P+np.array(off)[pid]*ex;m=[0,0]
    for d in(-.34,-.17,0,.17,.34):
        s,c=np.sin(yaw+d),np.cos(yaw+d);x=p[:,0]*c+p[:,2]*s;z=-p[:,0]*s+p[:,2]*c;s,c=np.sin(tilt),np.cos(tilt);y=p[:,1]*c-z*s;z=p[:,1]*s+z*c;k=3.6/(3.6-np.minimum(z,2.6));m=[max(m[0],np.quantile(np.abs(x*k),.997)),max(m[1],np.quantile(np.abs(y*k),.997))]
    return[round(float(v),3) for v in m]
def zz(d):return np.where(d>=0,d*2,-d*2-1).astype(np.uint16)
def morton(q):
    m=np.zeros(len(q),np.uint64)
    for b in range(12):
        for a in range(3):m|=((q[:,a].astype(np.uint64)>>np.uint64(b))&np.uint64(1))<<np.uint64(3*b+a)
    return m
def octa(n):
    n=n/np.maximum(np.abs(n).sum(1,keepdims=True),1e-6);x,y,z=n.T;w=z<0
    X=np.where(w,(1-np.abs(y))*np.where(x>=0,1,-1),x);Y=np.where(w,(1-np.abs(x))*np.where(y>=0,1,-1),y);return np.stack([X,Y],1)
MOST=34   # js/holo.js draws this many parts (MAX)
def fewer(P,ps):
    "Joins the smallest part to the one nearest to it, until js/holo.js can draw them all."
    ps=[list(p) for p in ps];P=P.copy();t=P[:,6].astype(np.uint8);pid=(t&127).astype(int);ed=t&128
    while len(ps)>MOST:
        s=min(range(len(ps)),key=lambda i:np.prod(np.array(ps[i][3])+.01));c=np.array(ps[s][2]);to=min((i for i in range(len(ps)) if i!=s),key=lambda i:np.linalg.norm(np.maximum(np.abs(np.array(ps[i][2])-c)-np.array(ps[i][3]),0)))
        pid[pid==s]=to;pid[pid>s]-=1;ps.pop(s)
    P[:,6]=pid|ed;return P,ps
tot=[0,0,0]
for f in sorted(glob.glob(os.path.join(sys.argv[1],'*.json'))):
    sl=os.path.basename(f)[:-5];r=json.load(open(f));P=np.frombuffer(base64.b64decode(r['d']),'<i2').reshape(-1,7).astype(float);ps=r['parts'];P,ps=fewer(P,ps) if len(ps)>MOST else (P,ps);pi=part_of(sl,ps)
    # sizes are kept to the middle, so every model fills its frame the same
    ya,ti=VIEW.get(sl,(.25,max(.25,min(.6,r['cam'][1]))));ya=round(ya-r['cam'][0],3);pid0=P[:,6].astype(np.uint8)&127;of=[x[0] for x in pi];F=fit(P[::9,:3]/32000,pid0[::9],of,ya,ti,0)+fit(P[::9,:3]/32000,pid0[::9],of,ya,ti,1)
    for k,(a,b) in enumerate(((0,A),(A,len(P)),(0,CARD))):
        S=P[a:b];q=((S[:,:3]/32000+1)*2047.5).round().clip(0,4095).astype(np.int64);t=S[:,6].astype(np.uint8);pid=t&127;ed=t>>7
        o=np.lexsort((morton(q),1-ed,pid));q,pid,ed,N=q[o],pid[o],ed[o],S[o,3:6]
        runs=[[int(((pid==i)&(ed==1)).sum()),int(((pid==i)&(ed==0)).sum())] for i in range(len(ps))]
        d=zz(np.diff(q,axis=0,prepend=0));nn=((octa(N[ed==0])+1)*31.5).round().clip(0,63).astype(np.int64);nd=(np.diff(nn,axis=0,prepend=0)&63).astype(np.uint8)
        body=b''.join([(d[:,j]&255).astype(np.uint8).tobytes()+(d[:,j]>>8).astype(np.uint8).tobytes() for j in range(3)])+nd[:,0].tobytes()+nd[:,1].tobytes()
        H={'n':len(q),'r':runs}
        if k!=1:H.update(v=[ya,ti],f=F,p=[[*[round(x,3) for x in p[2]],*x[0],*x[1]] for p,x in zip(ps,pi)],l=labels(sl,ps))
        h=json.dumps(H,separators=(',',':')).encode();h+=b' '*(-len(h)%4);z=gzip.compress(struct.pack('<I',len(h))+h+body,9,mtime=0);open(OUT+sl+('','-2','-c')[k]+'.bin','wb').write(z);tot[k]+=len(z)
        if k==0:print(f"{sl:16}{len(z)//1024:4} KB  {len(ps):3} parts  {', '.join(x[1] for x in H['l'])}")
print('first parts',tot[0]//30720,'KB each, second',tot[1]//30720,'KB each, cards',tot[2]//30720,'KB each, all',sum(tot)//1024,'KB')
