# đóng gói cho web: python goi.py <thư mục ra>
import numpy as np,sys,os,json,gzip,meshoptimizer as mo
from PIL import Image
from dung import GIU,BO
ra=sys.argv[1];os.makedirs(ra,exist_ok=True);import ctypes as ct;from meshoptimizer import simplifier as _s
_f=_s.lib.meshopt_simplifyWithAttributes;_v=ct.c_void_p;_z=ct.c_size_t;_f.restype=_z;_f.argtypes=[_v,_v,_z,_v,_z,_z,_v,_z,_v,_z,_v,_z,ct.c_float,ct.c_uint,_v]
def quat(R):
    m=R/np.linalg.norm(R,axis=0,keepdims=True);assert np.linalg.det(m)>.9,np.linalg.det(m)
    K=np.array([[m[0,0]-m[1,1]-m[2,2],0,0,0],[m[0,1]+m[1,0],m[1,1]-m[0,0]-m[2,2],0,0],[m[0,2]+m[2,0],m[1,2]+m[2,1],m[2,2]-m[0,0]-m[1,1],0],[m[2,1]-m[1,2],m[0,2]-m[2,0],m[1,0]-m[0,1],m.trace()]])/3
    w,v=np.linalg.eigh(K);q=v[:,-1];return q*(1 if q[3]>=0 else -1)
TT={}
def simp(T,P,N,U,dich,err):
    D=np.zeros(len(T)*3,np.uint32);at=np.concatenate([N,U],1).astype(np.float32).copy();ii=T.astype(np.uint32).ravel().copy();pp=P.astype(np.float32).copy();wa=np.array([.35,.35,.35,.8,.8],np.float32);n=_f(D.ctypes.data,ii.ctypes.data,len(ii),pp.ctypes.data,len(pp),12,at.ctypes.data,20,wa.ctypes.data,5,None,int(dich)*3,err,0,None);return D[:n].reshape(-1,3)
def mot(b):
    ma=b[0];z=np.load('ra/%s.npz'%ma);P,N,U,J,W,T,R,cut,moc=[z[k] for k in('P','N','U','J','W','T','R','cut','moc')];nu=ma[0]=='f'
    hd=GIU.index('Head');sp=GIU.index('Spine2')
    part=np.zeros(len(P),int)
    # lọn tóc rời (tấm mỏng): lấy pháp tuyến của da đầu ngay bên dưới và hướng ra ngoài, để sáng đều với phần tóc còn lại khi nhìn từ trên xuống
    k1=np.flatnonzero(cut==1);dau_=np.flatnonzero((cut==0)&(((J==hd)*W).sum(1)>.5))
    if len(k1) and len(dau_):
        from scipy.spatial import cKDTree
        c0=P[dau_].mean(0);_,ix=cKDTree(P[dau_]).query(P[k1],k=8);n1=N[dau_][ix].mean(1);n2=P[k1]-c0;n2/=np.linalg.norm(n2,axis=1,keepdims=True)+1e-9;n1=n1*.6+n2*.7;N=N.copy();N[k1]=n1/(np.linalg.norm(n1,axis=1,keepdims=True)+1e-9)
    # kính gọng mảnh: hai mắt kính bo góc, cầu mũi, hai càng ra tai
    e0,e1,mu=moc[0],moc[1],moc[2];cg=(e0+e1)/2;half=abs(e0[0]-e1[0])/2;zf=max(e0[2],e1[2])+.0135
    KP=[];KN=[];KT=[]
    def ong(path,r,kin):
        path=np.array(path);m=len(path);s=len(KP);seg=4
        for i in range(m):
            a_=path[(i-1)%m] if kin or i else path[0];b_=path[(i+1)%m] if kin or i<m-1 else path[-1];t=b_-a_;t/=np.linalg.norm(t)+1e-9;up=np.array([0,0,1.]) if abs(t[2])<.8 else np.array([0,1.,0]);u=np.cross(t,up);u/=np.linalg.norm(u);v=np.cross(u,t)
            for k in range(seg):
                an=2*np.pi*k/seg+np.pi/4;n_=u*np.cos(an)+v*np.sin(an);KP.append(path[i]+n_*r);KN.append(n_)
        for i in range(m if kin else m-1):
            for k in range(seg):
                a1=s+i*seg+k;b1=s+i*seg+(k+1)%seg;c1_=s+((i+1)%m)*seg+k;d1=s+((i+1)%m)*seg+(k+1)%seg;KT.append([a1,b1,c1_]);KT.append([b1,d1,c1_])
    rx,ry=.0245,.0172
    for sg in(1,-1):
        cx_=cg[0]+sg*(half+.0005);vong=[]
        for k in range(18):
            an=2*np.pi*k/18;c_,s_=np.cos(an),np.sin(an);p=.62;x=rx*np.sign(c_)*abs(c_)**p;y=ry*np.sign(s_)*abs(s_)**p;vong.append([cx_+x,cg[1]-.004+y,zf-.012*((abs(cx_+x-cg[0])/.06)**2)])
        ong(vong,.00105,True);xo=cx_+sg*rx;ong([[xo,cg[1]+.004,zf-.012*((abs(xo-cg[0])/.06)**2)],[xo+sg*.012,cg[1]+.005,zf-.032],[xo+sg*.0165,cg[1]+.004,zf-.07],[xo+sg*.015,cg[1]-.004,zf-.1]],.0011,False)
    ong([[cg[0]-(half-rx),cg[1]+.001,zf],[cg[0],cg[1]+.004,zf+.002],[cg[0]+(half-rx),cg[1]+.001,zf]],.0011,False)
    KP=np.array(KP);KN=np.array(KN);c1=cg;n0=len(P)
    P=np.concatenate([P,KP]);N=np.concatenate([N,KN]);U=np.concatenate([U,np.tile([1530/1664,690/1024],(len(KP),1))]);J=np.concatenate([J,np.tile([hd,0,0,0],(len(KP),1))]);W=np.concatenate([W,np.tile([1.,0,0,0],(len(KP),1))]);part=np.concatenate([part,np.full(len(KP),1)]);TK=np.array(KT)+n0
    # bảng tên: lưới 6x3 ép theo mặt ngực trái
    body=T[cut[T[:,0]]==0];A,B,C=P[body[:,0]],P[body[:,1]],P[body[:,2]];wd,ht=.084,.042;cx,cy=(.112,1.345) if not nu else (.1,1.27)
    def chieu(x,y):
        d=(B[:,1]-C[:,1])*(A[:,0]-C[:,0])+(C[:,0]-B[:,0])*(A[:,1]-C[:,1]);d=np.where(np.abs(d)<1e-12,1e-12,d)
        l0=((B[:,1]-C[:,1])*(x-C[:,0])+(C[:,0]-B[:,0])*(y-C[:,1]))/d;l1=((C[:,1]-A[:,1])*(x-C[:,0])+(A[:,0]-C[:,0])*(y-C[:,1]))/d;l2=1-l0-l1
        k=(l0>=-1e-6)&(l1>=-1e-6)&(l2>=-1e-6);zz=l0*A[:,2]+l1*B[:,2]+l2*C[:,2];zz=np.where(k,zz,-9);i=zz.argmax();return zz[i],body[i]
    gx,gy=7,4;pt=[];jj=[];ww=[];uu=[]
    for a in range(gy):
        for q in range(gx):
            u,v=q/(gx-1),a/(gy-1);x=cx+(u-.5)*wd;y=cy+(.5-v)*ht;zz,t=chieu(x,y);pt.append([x,y,zz]);jj.append([sp,0,0,0]);ww.append([1.,0,0,0]);uu.append([(1424+u*224)/1664,(896+v*112)/1024])
    pt=np.array(pt);ok=pt[:,2]>-1;M=np.c_[pt[:,0]-cx,pt[:,1]-cy,np.ones(len(pt))];k,*_=np.linalg.lstsq(M[ok],pt[ok,2],rcond=None);ph=M@k;pt[:,2]=ph+max(0,(pt[ok,2]-ph[ok]).max())*.92;lech=.0045;nn=np.array([-k[0],-k[1],1]);nn/=np.linalg.norm(nn);pt+=nn*lech
    n1=len(P);TB=np.array([[n1+a*gx+q,n1+(a+1)*gx+q,n1+a*gx+q+1] for a in range(gy-1) for q in range(gx-1)]+[[n1+a*gx+q+1,n1+(a+1)*gx+q,n1+(a+1)*gx+q+1] for a in range(gy-1) for q in range(gx-1)])
    P=np.concatenate([P,pt]);N=np.concatenate([N,np.tile(nn,(len(pt),1))]);U=np.concatenate([U,np.array(uu)]);J=np.concatenate([J,np.array(jj)]);W=np.concatenate([W,np.array(ww)]);part=np.concatenate([part,np.full(len(pt),2)])
    da=T[cut[T[:,0]]==0];tr=T[cut[T[:,0]]==1]if ma!='m4' else T[:0];Pf=P.copy();lash=np.linalg.norm(P[tr].mean(1)-c1,axis=1)<.05 if len(tr) else np.zeros(0,bool)
    # chi tiết 0: gần; 1: thường; 2: xa
    L0=da.astype(np.uint32);L1=simp(da,P,N,U,2300,.02);L2=simp(da,P,N,U,950,.05)
    LOD=[np.concatenate([L0,tr,TK,TB]),np.concatenate([L1,tr[~lash],TK,TB]),np.concatenate([L2,tr[~lash][::2] if len(tr) else tr,TB])]
    # chỉ giữ đỉnh được dùng
    us=np.unique(np.concatenate([x.ravel() for x in LOD]));mp=np.zeros(len(P),int);mp[us]=np.arange(len(us));LOD=[mp[x] for x in LOD];P,N,U,J,W,part=[x[us] for x in(P,N,U,J,W,part)]
    LOD=[x.ravel() for x in LOD]
    nv=len(P);w8=np.round(W*255).astype(int);w8[:,0]+=255-w8.sum(1);p16=np.concatenate([np.round(P*15000).clip(-32767,32767),part[:,None]],1).astype('<i2');n8=np.concatenate([np.round(N*127),np.zeros((nv,1))],1).astype('i1');u16=np.round(U.clip(0,1)*65535).astype('<u2')
    RQ=np.array([quat(R[i][:3,:3]) for i in range(len(GIU))]);RP=R[:,:3,3];rest=np.concatenate([RQ,RP],1).astype('<f4')
    ix=np.concatenate(LOD).astype('<u2');raw=rest.tobytes()+p16.tobytes()+u16.tobytes()+n8.tobytes()+J.astype('u1').tobytes()+w8.astype('u1').tobytes()+ix.tobytes();open(f'{ra}/{ma}.bin','wb').write(gzip.compress(raw,9))
    im=Image.open(f'ra/{ma}.png');im.save(f'{ra}/{ma}.webp',quality=80,method=6,exact=True);Image.open(f'ra/{ma}_m.png').save(f'{ra}/{ma}m.webp',quality=70,method=6)
    # độ sáng trung bình của áo, quần (tuyến tính) để đổi màu lúc chạy
    a=np.asarray(im.convert('RGB').resize((832,512))).astype(float)/255;m=np.asarray(Image.open(f'ra/{ma}_m.png')).astype(float)/255;lum=(np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)@[.2126,.7152,.0722]);act=a.max(-1)>.03
    tb=[round(float((lum*m[...,i]*act).sum()/max(1e-6,(m[...,i]*act).sum())),4) if (m[...,i]*act).sum()>400 else 0 for i in(0,1)]
    print(ma,nv,[len(x)//3 for x in LOD],tb,os.path.getsize(f'{ra}/{ma}.bin')//1024,'KB',os.path.getsize(f'{ra}/{ma}.webp')//1024,os.path.getsize(f'{ra}/{ma}m.webp')//1024,flush=True)
    return ma,dict(nu=int(nu),nv=nv,lod=[int(len(x)) for x in LOD],lum=tb)
if __name__=='__main__':
    from multiprocessing import Pool
    ch=set(sys.argv[2:]);TT=json.load(open(ra+'/nguoi.json'))['loai'] if ch else {}
    with Pool(4) as p:
        for a_,b_ in p.imap_unordered(mot,[b for b in BO if not ch or b[0] in ch]):TT[a_]=b_
    J0=json.load(open(ra+'/nguoi.json')) if os.path.exists(ra+'/nguoi.json') else {}
    J0.update(xuong=GIU,par=[int(x) for x in np.load('ra/m1.npz')['par']],loai={b[0]:TT[b[0]] for b in BO if b[0] in TT});json.dump(J0,open(ra+'/nguoi.json','w'),separators=(',',':'))
