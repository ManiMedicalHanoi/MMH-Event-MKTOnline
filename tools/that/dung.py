"""Sự kiện MKT · dựng bộ chất liệu và mô hình thật cho phòng 3D (v9.0)
Nguồn: Poly Haven (polyhaven.com) và ambientCG (ambientcg.com), đều CC0 (dùng tự do, không cần ghi công).
  python3 tai.py acg … ; python3 tai.py t … ; python3 tai.py m …   (tải về thư mục làm việc)
  python3 dung.py <thư mục làm việc> <thư mục ra, vd. ../../that>  ⇒ *.webp, mau.bin, that.json
"""
import sys,os,json,gzip,glob
import numpy as np
from PIL import Image
L,R=sys.argv[1],sys.argv[2];os.makedirs(R,exist_ok=True)
import ctypes as ct
from meshoptimizer import simplifier as _s
_f=_s.lib.meshopt_simplifyWithAttributes;_v=ct.c_void_p;_z=ct.c_size_t;_f.restype=_z;_f.argtypes=[_v,_v,_z,_v,_z,_z,_v,_z,_v,_z,_v,_z,ct.c_float,ct.c_uint,_v]
def simp(T,P,N,U,dich,err):
    D=np.zeros(len(T)*3,np.uint32);at=np.concatenate([N,U],1).astype(np.float32).copy();ii=T.astype(np.uint32).ravel().copy();pp=P.astype(np.float32).copy();wa=np.array([.3,.3,.3,.6,.6],np.float32);n=_f(D.ctypes.data,ii.ctypes.data,len(ii),pp.ctypes.data,len(pp),12,at.ctypes.data,20,wa.ctypes.data,5,None,int(dich)*3,err,0,None);return D[:n].reshape(-1,3)
im=lambda p:Image.open(p).convert('RGB')
def luu(i,n,s,q=80):
    i=i.resize((s,s),Image.LANCZOS) if i.size!=(s,s) else i;i.save(f'{R}/{n}.webp',quality=q,method=6);print(n,s,os.path.getsize(f'{R}/{n}.webp')//1024,'KB')
A=lambda k,m:im(glob.glob(f'{L}/acg/{k}/*_{m}.jpg')[0]);H=lambda k,m:im(f'{L}/ph/t_{k}/{m}.jpg')
def xam(i,tb=.62,k=1):   # đưa ảnh màu về xám quanh mức tb để nhuộm màu bất kỳ
    a=np.asarray(i).astype(np.float32)/255;g=a.mean(2);g=np.clip(tb+(g-g.mean())*k,0,1);return Image.fromarray((np.stack([g]*3,2)*255).astype(np.uint8))
# ── chất liệu
luu(A('WoodFloor051','Color'),'san_d',1024,82);luu(A('WoodFloor051','NormalGL'),'san_n',768,80);luu(A('WoodFloor051','Roughness'),'san_r',512,72)
luu(A('Marble021','Color'),'da_d',1024,84)
luu(H('rough_linen','n'),'vai_n',512,82);luu(H('velour_velvet','n'),'nhung_n',512,80);luu(xam(H('velour_velvet','d'),.8,1.2),'nhung_d',512,74)
luu(H('european_walnut_veneer_04','d'),'go_d',768,82)
luu(H('hessian_230','d'),'coi_d',512,82);luu(H('hessian_230','n'),'coi_n',512,80)
luu(xam(A('Carpet012','Color'),.7,1.6),'tham_d',512,78);luu(A('Carpet012','NormalGL'),'tham_n',512,78)
# ── ánh sáng môi trường: ảnh cầu 512 x 256, nén độ sáng v/(1+v) rồi căn bậc 2
def hdr(p):
    f=open(p,'rb').read();i=f.index(b'\n\n')+2;j=f.index(b'\n',i);_,h,_,w=f[i:j].split();h,w=int(h),int(w);b=np.frombuffer(f,np.uint8,offset=j+1);o=np.zeros((h,w,4),np.uint8);k=0
    for y in range(h):
        k+=4
        for c in range(4):
            x=0
            while x<w:
                n=int(b[k]);k+=1
                if n>128:n-=128;o[y,x:x+n,c]=b[k];k+=1
                else:o[y,x:x+n,c]=b[k:k+n];k+=n
                x+=n
    e=np.ldexp(1.,o[...,3].astype(int)-136);return o[...,:3]*e[...,None]*(o[...,3:]>0)
for t in (sys.argv[3].split(',') if len(sys.argv)>3 else ['ballroom']):
    h=hdr(f'{L}/hdr_{t}.hdr');h=h.reshape(256,2,512,2,3).mean((1,3));h=h*(h.mean()/h.mean((0,1)))**.9;h/=np.exp(np.log(h.mean(2)+1e-4).mean())/.35;v=np.sqrt(np.clip(h/(1+h),0,1));n='mt' if len(sys.argv)<4 or ',' not in sys.argv[3] else 'mt_'+t;Image.fromarray((v*255).astype(np.uint8)).save(f'{R}/{n}.webp',quality=90,method=6);print(n,os.path.getsize(f'{R}/{n}.webp')//1024,'KB')
# ── mô hình
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32};SO={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def gltf(k):
    d=f'{L}/ph/{k}';j=json.load(open(f'{d}/{k}.gltf'));B=[open(f"{d}/{b['uri']}",'rb').read() for b in j['buffers']]
    def acc(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t=CT[a['componentType']];n=SO[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);s=v.get('byteStride') or 0;b=B[v['buffer']]
        if s and s!=n*np.dtype(t).itemsize:return np.stack([np.frombuffer(b,t,n,o+q*s) for q in range(a['count'])])
        return np.frombuffer(b,t,a['count']*n,o).reshape(-1,n)
    out=[]
    def di(i,M):
        n=j['nodes'][i];m=np.eye(4)
        if 'matrix' in n:m=np.array(n['matrix']).reshape(4,4).T
        else:
            x,y,z,w=n.get('rotation',[0,0,0,1]);r=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]);m[:3,:3]=r*np.array(n.get('scale',[1,1,1]));m[:3,3]=n.get('translation',[0,0,0])
        M=M@m
        if 'mesh' in n:
            for p in j['meshes'][n['mesh']]['primitives']:
                a=p['attributes'];P=acc(a['POSITION']).astype(np.float64);N=acc(a['NORMAL']).astype(np.float64);U=acc(a['TEXCOORD_0']).astype(np.float64);I=acc(p['indices']).reshape(-1,3).astype(np.int64);P=(M[:3,:3]@P.T).T+M[:3,3];N=(np.linalg.inv(M[:3,:3]).T@N.T).T;N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9;out.append((n.get('name',''),p.get('material',0),P,N,U,I))
        for c in n.get('children',[]):di(c,M)
    for i in j['scenes'][0]['nodes']:di(i,np.eye(4))
    def tep(mi):
        m=j['materials'][mi];u=lambda t:f"{d}/{j['images'][j['textures'][t['index']]['source']]['uri']}" if t else None;p=m.get('pbrMetallicRoughness',{});return dict(d=u(p.get('baseColorTexture')),n=u(m.get('normalTexture')),r=u(p.get('metallicRoughnessTexture')),cat=m.get('alphaMode','OPAQUE')!='OPAQUE')
    return out,[tep(i) for i in range(len(j['materials']))]
META={};RAW=b''
def mau(ten,k,dich=6000,loc=None,tex=512,cao=None,q=80,nor=False,err=.02,giu=False):
    global RAW
    out,mt=gltf(k)
    if loc:out=[o for o in out if loc(o[0])]
    for mi in sorted({o[1] for o in out}):
        P=[];N=[];U=[];I=[];n=0
        for o in out:
            if o[1]!=mi:continue
            P.append(o[2]);N.append(o[3]);U.append(o[4]);I.append(o[5]+n);n+=len(o[2])
        P,N,U,I=map(np.concatenate,(P,N,U,I));META.setdefault(ten,{'p':[]})
        META[ten].setdefault('_',[]).append((mi,P,N,U,I))
    al=np.concatenate([x[1] for x in META[ten]['_']]);lo,hi=al.min(0),al.max(0);c=np.array([(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2]);s=1 if not cao else cao/(hi[1]-lo[1]);tong=sum(len(x[4]) for x in META[ten]['_']);META[ten]['cao']=round(float((hi[1]-lo[1])*s),4);META[ten]['rong']=round(float(max(hi[0]-lo[0],hi[2]-lo[2])*s),4)
    for (mi,P,N,U,I) in META[ten].pop('_'):
        d=max(60,int(dich*len(I)/tong))
        if len(I)>d*1.1:I=simp(I,P,N,U,d,err)
        us=np.unique(I);m=np.zeros(len(P),np.int64);m[us]=np.arange(len(us));I=m[I];P,N,U=(P[us]-c)*s,N[us],U[us];k2=np.abs(P).max();t=mt[mi]
        p16=np.round(P/k2*32000).astype('<i2');uv=np.round(U*4096).clip(-32768,32767).astype('<i2');n8=np.round(N*127).astype('i1');i32=I.astype('<u2' if len(P)<65536 else '<u4')
        while len(RAW)%4:RAW+=b'\0'
        o=len(RAW);RAW+=np.c_[p16,np.zeros(len(P),'<i2')].tobytes()+uv.tobytes()+np.c_[n8,np.zeros(len(P),'i1')].tobytes()+i32.tobytes()
        nm=f'm_{ten}'+('' if len(mt)<2 else str(mi));td=Image.open(t['d']);
        al=None
        if t['cat']:
            if td.mode=='RGBA':al=td.getchannel('A')
            else:
                g=[x for x in glob.glob(f'{L}/ph/{k}/textures/*') if 'alpha' in x.lower() or 'opacity' in x.lower()];al=Image.open(g[0]).convert('L') if g else None
        td=td.convert('RGB').resize((tex,tex),Image.LANCZOS)
        if al:td.putalpha(al.resize((tex,tex),Image.LANCZOS))
        if not os.path.exists(f'{R}/{nm}.webp') or 1:td.save(f'{R}/{nm}.webp',quality=q,method=6)
        e=dict(o=o,nv=len(P),ni=int(I.size),k=round(float(k2),6),d=nm);e.update(cat=1) if t['cat'] else None
        if i32.dtype==np.dtype('<u4'):e['i4']=1
        if nor and t['n']:im(t['n']).resize((tex,tex),Image.LANCZOS).save(f'{R}/{nm}_n.webp',quality=78,method=6);e['n']=1
        META[ten]['p'].append(e);print(ten,mi,'tam giac',len(I),'/',tong,'anh',os.path.getsize(f'{R}/{nm}.webp')//1024,'KB','cao',META[ten]['cao'],'rong',META[ten]['rong'],'trong suot' if t['cat'] else '')
if __name__=='__main__':
    mau('cay','pachira_aquatica_01',14000,lambda n:n.endswith('_a'),tex=1024,cao=1.75,q=78,err=.05)
    mau('cay2','calathea_orbifolia_01',6000,lambda n:n.endswith('_a'),tex=768,cao=.95,q=78,err=.05)
    mau('hoa','anthurium_botany_01',4200,lambda n:n.endswith('01_a'),tex=512,cao=.5)
    mau('sung','croissant',1000,tex=256,cao=None)
    mau('banh','carrot_cake',1500,tex=384)
    mau('dau','strawberry_chocolate_cake',2600,tex=384)
    mau('tao','food_apple_01',500,tex=256)
    mau('vai','food_lychee_01',420,tex=256)
    mau('tach','tea_set_01',900,lambda n:n in('tea_set_01_cup_small_01',),tex=512)
    mau('dia','tea_set_01',500,lambda n:n=='tea_set_01_saucer_circular_03',tex=512)
    mau('am','tea_set_01',2600,lambda n:'teapot' in n,tex=512)
    mau('thung','cardboard_box_01',900,tex=512)
    b=gzip.compress(RAW,9);open(f'{R}/mau.bin','wb').write(b);json.dump(META,open(f'{R}/that.json','w'),separators=(',',':'));print('mau.bin',len(b)//1024,'KB','tong',sum(os.path.getsize(x) for x in glob.glob(R+'/*'))//1024,'KB')
