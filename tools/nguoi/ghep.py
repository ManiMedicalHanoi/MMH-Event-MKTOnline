# ghép: thân B (trang phục, tóc) + mặt F (Á Đông) => hình + ảnh màu
import numpy as np,glob,os,re
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree
AV={os.path.basename(f)[:-4]:f for f in glob.glob('raw/*.npz')}
DIR={os.path.basename(os.path.dirname(os.path.dirname(l.strip()))):os.path.dirname(os.path.dirname(l.strip())) for l in open('fbx.txt')}
_c={}
def nap(n):
    if n in _c:return _c[n]
    z=np.load(AV[n],allow_pickle=True);d={k:z[k] for k in z.files};d['ten']=n
    d['names']=[str(x) for x in d['names']];d['mats']=[str(x) for x in d['mats']]
    d['ih']=[i for i,m in enumerate(d['mats']) if m.endswith('_head')][0]
    _c[n]=d;return d
def anh(n,k,size):
    f=[x for x in glob.glob(DIR[n]+'/Textures/*_%s.tga'%k)]
    if not f:return None
    im=Image.open(f[0]);im=im.convert('RGBA' if k.startswith('opacity') else 'RGB').resize((size,size),Image.LANCZOS);return np.asarray(im).astype(np.float32)/255
def lin(c):return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def srgb(c):c=np.clip(c,0,1);return np.where(c<=.0031308,c*12.92,1.055*c**(1/2.4)-.055)
M1=np.array([[.4122214708,.5363325363,.0514459929],[.2119034982,.6806995451,.1073969566],[.0883024619,.2817188376,.6299787005]])
M2=np.array([[.2104542553,.7936177850,-.0040720468],[1.9779984951,-2.4285922050,.4505937099],[.0259040371,.7827717662,-.8086757660]])
def lab(c):return np.cbrt(lin(c)@M1.T)@M2.T
def rgb(l):return srgb(((l@np.linalg.inv(M2).T)**3)@np.linalg.inv(M1).T)
S=1024
def headuv(d,i=None):
    t=d['T'][d['TM']==(d['ih'] if i is None else i)];return t
def posmap(d,vals,size=512,mi=None):
    """bản đồ UV -> giá trị (theo tam giác phần đầu)"""
    t=headuv(d,mi);uv=d['uv'];P=vals[d['LV']];o=np.full((size,size,P.shape[1]),np.nan);
    for a,b,c in t:
        q=np.array([[uv[k][0]*size-.5,(1-uv[k][1])*size-.5] for k in (a,b,c)])
        x0,y0=np.floor(q.min(0)).astype(int);x1,y1=np.ceil(q.max(0)).astype(int)
        x0=max(x0,0);y0=max(y0,0);x1=min(x1,size-1);y1=min(y1,size-1)
        if x1<x0 or y1<y0:continue
        X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1))
        D=(q[1,1]-q[2,1])*(q[0,0]-q[2,0])+(q[2,0]-q[1,0])*(q[0,1]-q[2,1])
        if abs(D)<1e-9:continue
        l0=((q[1,1]-q[2,1])*(X-q[2,0])+(q[2,0]-q[1,0])*(Y-q[2,1]))/D;l1=((q[2,1]-q[0,1])*(X-q[2,0])+(q[0,0]-q[2,0])*(Y-q[2,1]))/D;l2=1-l0-l1
        m=(l0>-.02)&(l1>-.02)&(l2>-.02)
        v=l0[...,None]*P[a]+l1[...,None]*P[b]+l2[...,None]*P[c]
        s=o[y0:y1+1,x0:x1+1];s[m]=v[m]
    k=np.isnan(o[...,0]);idx=nd.distance_transform_edt(k,return_distances=False,return_indices=True)
    return o[idx[0],idx[1]],~k
def lay(mp,uv):
    s=mp.shape[0];x=np.clip(uv[:,0]*s-.5,0,s-1.001);y=np.clip((1-uv[:,1])*s-.5,0,s-1.001);i=x.astype(int);j=y.astype(int);a=(x-i)[:,None];b=(y-j)[:,None]
    q=mp if mp.ndim==3 else mp[...,None]
    return q[j,i]*(1-a)*(1-b)+q[j,i+1]*a*(1-b)+q[j+1,i]*(1-a)*b+q[j+1,i+1]*a*b
yy,xx=np.mgrid[0:S,0:S]/S
def sm(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
VUNGMAT=np.hypot((xx-.5)/.235,(yy-.33)/.2)         # <1: vùng mặt trong ảnh đầu
DUOI=(yy>.62)&(xx<.36)                              # góc mắt, miệng
def da(d):
    """mặt nạ da của ảnh đầu (0..1) và màu da trung bình (oklab)"""
    if 'da' in d:return d['da']
    I=anh(d['ten'],'head_color',S);L=lab(I);c=(np.hypot(xx-.5,yy-.355)<.035)|(np.hypot(xx-.44,yy-.36)<.02)|(np.hypot(xx-.56,yy-.36)<.02)
    m=np.median(L[c],0);D=L-m;q=np.abs(D[...,0])<.17
    k=q&(np.hypot(D[...,1],D[...,2])<.05)&(yy<.8)&~DUOI
    # tóc nâu gần màu da nhưng nhiều sợi: độ nhám cao
    g=nd.gaussian_filter(np.abs(L[...,0]-nd.gaussian_filter(L[...,0],3)),5);k&=(g<.02)|(VUNGMAT<.62)
    k=nd.binary_opening(k,iterations=3);k=nd.binary_closing(k,iterations=14)
    lb,n=nd.label(k);k=lb==lb[int(.355*S),S//2]
    k=nd.binary_fill_holes(k);f=nd.gaussian_filter(k.astype(np.float32),5)
    d['da']=(f,m,I,L,k);return d['da']

def nhomxuong(d):
    """ảnh thân: chỗ nào là bàn chân, bàn tay, ống chân (theo xương), không đoán theo vị trí"""
    g=np.zeros((len(d['V']),3));nm=d['names']
    for k in range(4):
        for j,x in enumerate(nm):
            c=0 if re.search('Foot|Toe',x) else 1 if re.search('Hand|Finger',x) else 2 if 'Calf' in x else -1
            if c>=0:m=d['WI'][:,k]==j;g[m,c]+=d['WW'][m,k]
    bi=[i for i,m in enumerate(d['mats']) if m.endswith('_body')][0];o,k=posmap(d,g,512,bi);return np.kron(o>.5,np.ones((2,2,1)))>0,np.kron(k,np.ones((2,2)))>0
