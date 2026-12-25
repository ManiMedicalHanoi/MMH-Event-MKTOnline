from PIL import ImageDraw
from ghep import *
import json,sys
from multiprocessing import Pool
def hx(h):h=h.lstrip('#');return np.array([int(h[i:i+2],16)/255 for i in (0,2,4)],np.float32)
def H(h):return lab(hx(h)[None])[0]
DA={'sang':'#e0b699','vua':'#d2a485','ngam':'#bd8c6b','nusang':'#eac5ab','nuvua':'#ddb294'}
# mã: thân, mặt [(nguồn, trọng số)], độ ghép hình, da, kiểu trang phục, tuỳ chọn
BO=[
 ('m1','Business_Male_01',[('Business_Male_02',1)],.95,'sang',dict(vest=1,cavat='#1d2733')),
 ('m2','Business_Male_03',[('Male_Adult_10',.8),('Business_Male_02',.2)],.9,'vua',dict(vest=1,cavat='#20242a')),
 ('m3','Business_Male_02',[('Business_Male_02',1)],0,'vua',dict(vest=1,cavat='#6d1f25')),
 ('m4','Male_Adult_03',[('Male_Adult_09',.62),('Male_Adult_03',.38)],.65,'vua',dict(bac=.55)),
 ('m5','Business_Male_06',[('Male_Adult_09',1)],.9,'sang',{}),
 ('m6','Male_Adult_08',[('Business_Male_02',.75),('Male_Adult_08',.25)],.8,'vua',{}),
 ('m7','Male_Adult_14',[('Male_Adult_10',.7),('Male_Adult_14',.3)],.75,'vua',dict(hoi=1)),
 ('m8','Business_Male_07',[('Business_Male_02',.55),('Business_Male_07',.45)],.6,'vua',dict(bac=.75)),
 ('m9','Male_Adult_11',[('Male_Adult_10',1)],.9,'ngam',{}),
 ('m10','Male_Adult_07',[('Male_Adult_09',.8),('Male_Adult_07',.2)],.85,'vua',{}),
 ('f1','Business_Female_01',[('Sports_Female_02',1)],.9,'nusang',dict(vest=1)),
 ('f2','Business_Female_04',[('Female_Adult_11',.8),('Business_Female_04',.2)],.85,'nuvua',dict(vest=1)),
 ('f3','Business_Female_03',[('Sports_Female_02',.7),('Business_Female_03',.3)],.8,'nusang',dict(vest=1)),
 ('f4','Business_Female_02',[('Female_Adult_03',.6),('Sports_Female_02',.4)],.85,'nusang',dict(vest=1)),
 ('f5','Female_Adult_02',[('Female_Adult_11',.75),('Sports_Female_02',.25)],.9,'nuvua',{}),
 ('f6','Female_Adult_05',[('Sports_Female_02',.8),('Female_Adult_05',.2)],.85,'nusang',{}),
 ('f7','Female_Adult_14',[('Female_Adult_11',1)],.9,'nuvua',{}),
 ('f8','Female_Adult_09',[('Sports_Female_02',.6),('Female_Adult_11',.4)],.9,'nuvua',{}),
 ('f9','Female_Adult_15',[('Female_Adult_03',.8),('Sports_Female_02',.2)],.85,'nusang',{}),
 ('f10','Female_Adult_11',[('Female_Adult_11',1)],0,'nuvua',{}),
]
GIU=['Pelvis','Spine','Spine1','Spine2','Neck','Head','MJaw','LEyeBlinkTop','REyeBlinkTop']+[s+' '+b for s in 'LR' for b in ('Clavicle','UpperArm','Forearm','Hand','Finger0','Finger01','Finger1','Finger11','Finger2','Finger21','Thigh','Calf','Foot','Toe0')]
def ve(b):
    b=b.replace('Bip01 ','')
    if b in GIU:return b
    if b in('MBottomLip','MTongue','LMouthBottom','RMouthBottom'):return 'MJaw'
    m=re.match(r'([LR]) Finger(\d)(\d?)$',b)
    if m:
        s,f,k=m.groups()
        if f in '01':return s+' Finger'+f+('1' if k else '')
        return s+' Finger2'+('1' if k else '')
    return 'Head'
MAT_MAT=None
def dau(d,F,w):
    """trả về vị trí đỉnh mới (toàn thân) và ảnh đầu mới (chưa chỉnh tông)"""
    V=d['V'].copy();hB=d['names'].index('Bip01 Head');cB=d['R'][hB][:3,3]
    fB,mB,IB,LB,kB=da(d);uvh=d['uv'];t=headuv(d);lv=np.unique(d['LV'][t]);
    # uv đại diện từng đỉnh đầu
    uv1=np.zeros((len(V),2));uv1[d['LV'][t].ravel()]=uvh[t.ravel()]
    PB,kpB=posmap(d,V)
    k512=lambda k:k[::2,::2]
    tong=np.zeros_like(PB);LF=np.zeros_like(LB);kAll=k512(kB).copy()
    for n,q in F:
        e=nap(n);fF,mF,IF,Lf,kF=da(e);PF,kpF=posmap(e,e['V']);ks=k512(kB)&k512(kF)&kpF&kpB
        A=PF[ks];Bq=PB[ks];ca=A.mean(0);cb=Bq.mean(0);U,s,Vt=np.linalg.svd((A-ca).T@(Bq-cb));R=(U@Vt).T
        if np.linalg.det(R)<0:R=Vt.T@np.diag([1,1,-1])@U.T
        sc=np.clip(s.sum()/((A-ca)**2).sum(),.94,1.06);tong+=q*((PF-ca)@R.T*sc+cb);LF+=q*(Lf-mF);kAll&=k512(kF)&kpF
    m=nd.distance_transform_edt(kAll);m=sm(0,18,m)              # lớn dần từ mép mặt vào trong
    # cổ không đổi hình
    yy2=yy[::2,::2];m=m*(1-sm(.44,.52,yy2))
    D=(tong-PB)*m[...,None]*w
    dl=lay(D,uv1[lv]);ml=lay(m,uv1[lv])[:,0]
    trongmat=(np.abs(uv1[lv][:,0]-.5)<.5)&(1-uv1[lv][:,1]<.6);co=trongmat&(ml>.02)
    T=cKDTree(d['V'][lv[co]]);DV=np.zeros_like(V);DV[lv[co]]=dl[co]
    tatca=np.unique(d['LV'][d['T'][np.isin(d['TM'],[i for i,q in enumerate(d['mats']) if not q.endswith('_body')])]]);con=np.setdiff1d(tatca,lv[co])
    ds,ix=T.query(d['V'][con],k=8);g=np.exp(-(ds/.012)**2)+1e-9;x=(DV[lv[co]][ix]*g[...,None]).sum(1)/g.sum(1)[:,None];x*=np.exp(-(ds[:,0]/.03)**2)[:,None]
    # nhãn cầu: dời cứng
    eu=np.hypot(uv1[:,0]-.264,1-uv1[:,1]-.932)<.09;DV[con]=x
    for s in (-1,1):
        q=np.array([i for i in lv if eu[i] and (d['V'][i][0]-cB[0])*s>0]);
        if len(q):DV[q]=DV[q].mean(0)
    return V+DV,LF,fB,mB,LB,kB
def thapuv(d,cao):
    """vùng ảnh thân của mọi mặt nằm sát sàn (giày)"""
    ib=[i for i,m in enumerate(d['mats']) if m.endswith('_body')][0];im=Image.new('L',(S,S));dr=ImageDraw.Draw(im)
    for t,m in zip(d['T'],d['TM']):
        if m!=ib or d['V'][d['LV'][t]][:,1].max()>cao:continue
        u=d['uv'][t];u=u-np.floor(u.min(0));dr.polygon([(float(q[0]*S),float((1-q[1])*S)) for q in u],fill=255)
    return nd.binary_dilation(np.asarray(im)>0,iterations=3)
def vaidau(d,f):
    """giá trị f(điểm 3D) của từng mặt đầu trải lên ảnh đầu"""
    im=Image.new('F',(S,S),-1);dr=ImageDraw.Draw(im)
    for t,m in zip(d['T'],d['TM']):
        if m!=d['ih']:continue
        u=d['uv'][t];u=u-np.floor(u.min(0));dr.polygon([(float(q[0]*S),float((1-q[1])*S)) for q in u],fill=float(f(d['V'][d['LV'][t]].mean(0))),outline=float(f(d['V'][d['LV'][t]].mean(0))))
    return np.asarray(im)
def tomau(L,m,da2,manh):return L-m+da2
def lam(b):
    ma,B,F,w,tong,o=b;d=nap(B);T=H(DA[tong]);nu=ma[0]=='f'
    V,LF,fB,mB,LB,kB=dau(d,F,w)
    fm=np.ones((S,S))
    for n,q in F:fm=np.minimum(fm,da(nap(n))[0])
    fm=np.minimum(fm,fB);rg=11 if o.get('hoi') else 4;fm=nd.gaussian_filter(sm(.55,1,nd.gaussian_filter(fm,rg)),rg)*(1-sm(.42,.5,yy));wm=.35+.65*(w>0)
    # da còn lại của thân: tai, cổ
    dagan=sm(.40,.52,LB[...,0])*sm(.012,.03,np.hypot(LB[...,1],LB[...,2]))*(1-sm(.16,.24,np.hypot(LB[...,1]-mB[1],LB[...,2]-mB[2])))*(LB[...,1]>-.01)
    nham=nd.gaussian_filter(np.abs(LB[...,0]-nd.gaussian_filter(LB[...,0],4)),7);tai=(np.hypot((np.abs(xx-.5)-.245)/.05,(yy-.345)/.075)<1)
    duoico=(yy>.40)&(np.abs(xx-.5)<.5)
    dagan=dagan*np.maximum(tai,duoico*(1-sm(.018,.03,nham)));dagan=nd.gaussian_filter(dagan,1.5)
    if o.get('hoi'):dagan=np.maximum(dagan,(yy<.35)*sm(.5,.6,LB[...,0])*(1-sm(.02,.034,nham)));dagan=np.where(yy<.35,nd.gaussian_filter(dagan,9),dagan)
    if ma in('m4','m8'):   # tóc hoa râm mỏng: phần trên trán vẫn là tóc, không nhận nhầm thành da
        o3,k3=posmap(d,d['V'],512,d['ih']);o3=nd.zoom(o3,(S/512,S/512,1),order=1);ck=sm(.05,.066,d['V'][:,1].max()-o3[...,1]);fB=fB*ck;fm=fm*ck;dagan=dagan*ck
    toc=1-np.maximum(dagan,fB);
    L=LB-mB+T
    # tóc đen
    LH=LB.copy();hl=np.median(LB[...,0][(yy<.18)&(toc>.8)&(LB[...,0]>.08)]) if ((yy<.18)&(toc>.8)).any() else .3
    bac=o.get('bac',0);dich=.215+.2*bac;vt=(yy<.45)&(toc>.8)&(LB[...,0]>.08);sd=LB[...,0][vt].std();hl=np.median(LB[...,0][vt]);kh=min(.8,(.05+.05*bac)/max(sd,.02));tt=np.clip(dich+(LB[...,0]-hl)*kh,.05,.62);LH=np.stack([tt,LB[...,1]*.12+.003,LB[...,2]*.1+.004],-1)
    s=np.maximum(dagan,fB)[...,None]
    L=L*s+LH*(1-s)
    if o.get('hoi'):L[...,1:]=L[...,1:]*(1-.6*s)+T[1:]*.6*s
    Lm=LF+T;L=L*(1-fm[...,None])+Lm*fm[...,None]
    I=rgb(L);
    # góc mắt + miệng: lấy của mẫu gốc, tròng mắt nâu
    mm=da(nap('Business_Male_02'))[2];mk=((yy>.61)&(xx<.165))|(np.hypot(xx-.264,yy-.932)<.095)|((yy>.8)&(xx<.2));I[mk]=mm[mk]
    # ── ảnh thân
    J=anh(B,'body_color',S);LJ=lab(J);Y=yy;X=xx
    tay=((X<.25)|(X>.75))&(Y>.83) if not nu else ((X<.2)|(X>.8))&(Y<.25)
    if B in('Male_Adult_08','Male_Adult_11'):tay|=((X<.29)|(X>.71))&(Y>.75)
    md=np.median(LJ[tay&(LJ[...,0]>.4)],0);skin=(1-sm(.04,.075,np.hypot(LJ[...,1]-md[1],(LJ[...,2]-md[2])*.8)))*(1-sm(.22,.34,np.abs(LJ[...,0]-md[0])))
    chan=((X<.32)|(X>.68))&((Y>.6) if nu else (Y>.6));co=(np.abs(X-.5)<.07)&(Y>.4)&(Y<.62)&(B in('Business_Female_03','Business_Female_04','Female_Adult_09','Female_Adult_15','Female_Adult_11'))&((B!='Business_Female_03')|((np.abs(X-.5)<.028)&(Y<.545)))
    skin=skin*(tay|chan|co|(((X<.32)|(X>.68))&(Y<.27)&nu));skin=nd.gaussian_filter(nd.binary_opening(skin>.5,iterations=2).astype(np.float32),1.5)
    if nu: duoi=((X<.325)|(X>.675))&(Y>.505)
    else: duoi=((X<.315)|(X>.685))&(Y<.435)
    NX,_=nhomxuong(d);giay=NX[...,0]|(NX[...,2]&(B in('Female_Adult_11','Female_Adult_15')))
    if not nu:giay=giay|thapuv(d,.115)
    if nu and B in('Female_Adult_11','Female_Adult_15'):duoi&=Y<.75
    zd=duoi&~giay&(skin<.5);zt=~duoi&~giay&(skin<.5)&~tay
    if not nu:zt&=Y<.845
    act=LJ[...,0]>.05
    base=np.median(LJ[zt&act&(((X<.29)|(X>.71))|(np.abs(X-.5)<.12)&(Y<.3))],0);dt=np.hypot(np.hypot(LJ[...,1]-base[1],LJ[...,2]-base[2])*1.6,(LJ[...,0]-base[0])*.55)
    n0,n1=(.07,.13)
    if B in('Business_Male_06','Male_Adult_08','Male_Adult_14','Business_Male_07','Male_Adult_11','Female_Adult_15'):
        n0,n1=(.5,.6);zt=~duoi&~giay&(skin<.5)&(LJ[...,0]>.05)
        if B=='Male_Adult_08':zt&=~((Y>.9)&(np.abs(X-.5)<.12))
        if B=='Business_Male_07':zt&=~((Y>.82)&(np.abs(X-.5)<.22))
    if B=='Female_Adult_05':n0,n1=(.2,.26);zt&=~((np.abs(X-.5)<.075)&(Y<.8)&(Y>.4)&(LJ[...,1]<.02))
    ztop=zt*(1-sm(n0,n1,dt));zbot=zd.astype(float)
    if B=='Business_Male_07':   # đỉnh vai áo sơ mi lấn sang nền đen cạnh gấu quần: trả lại màu áo
        net8=((Y>.436)&(Y<.5)&((X<.31)|(X>.69))&(LJ[...,0]<.72))|((LJ[...,0]<.3)&(Y>.08)&(Y<.7)&(np.abs(X-.5)<.215))|((LJ[...,0]<.02)&(Y>.45)&(Y<.7));LJ=np.where(net8[...,None],np.median(LJ[(Y>.5)&(Y<.6)&(np.abs(X-.15)<.08)],0),LJ);giay=giay&~(net8|((Y>.44)&(Y<.5)))
    L2=LJ.copy();L2=np.where(skin[...,None]>0,(LJ-md+T)*skin[...,None]+LJ*(1-skin[...,None]),L2)
    # giày, bốt: đen, trơn
    g_=nd.gaussian_filter((giay&((skin<.4)|(not nu))).astype(float),1)[...,None];L2=L2*(1-g_)+np.stack([np.clip(.17+(LJ[...,0]-.3)*.35,.08,.34),LJ[...,1]*.15,LJ[...,2]*.15],-1)*g_
    if o.get('vest'):
        den=np.maximum(ztop,zbot);b2=np.median(LJ[(ztop>.5)&act],0);bq=np.median(LJ[(zbot>.5)&act],0)
        for z,bz in((ztop,b2),(zbot,bq)):
            q=np.stack([np.clip(.215+(LJ[...,0]-bz[0])*(1.15 if bz[0]>.25 else 1.5),.07,.55),np.full((S,S),0.),np.full((S,S),-.004)],-1);L2=L2*(1-z[...,None])+q*z[...,None]
        if o.get('cavat'):
            c=(Y>.872)&(X>.35)&(X<.63)&(LJ[...,0]>.12)&~giay&~thapuv(d,.16);t=H(o['cavat']);mc=np.median(LJ[c],0) if c.any() else 0;L2[c]=t+(LJ[c]-mc)*[.8,.3,.3]
        giua=nd.gaussian_filter(((np.abs(X-.5)<.085)&(Y>.42)&(Y<.70)).astype(float),2)
        if nu:
            than=(np.abs(X-.5)<.2)&(Y<.8)|(Y>.27)&(Y<.53)
            if B=='Business_Female_03':trong_=np.zeros((S,S));nen_=than&(skin<.5)&(LJ[...,0]<.9)
            elif B=='Business_Female_04':trong_=giua*((LJ[...,0]>.5));trong_=nd.gaussian_filter(nd.binary_closing(trong_>.5,iterations=3).astype(float),2);nen_=np.zeros((S,S),bool)
            elif B=='Business_Female_02':trong_=np.zeros((S,S));nen_=than&(LJ[...,1]>.02)
            else:trong_=np.zeros((S,S));nen_=np.zeros((S,S),bool)
            z=nd.gaussian_filter((nen_&(ztop<.9)).astype(float),1.5);q=np.stack([np.clip(.215+(LJ[...,0]-nd.gaussian_filter(LJ[...,0],14)),.08,.5),np.zeros((S,S)),np.full((S,S),-.004)],-1);L2=L2*(1-z[...,None])+q*z[...,None]
            q=np.stack([np.clip(.93+(LJ[...,0]-nd.gaussian_filter(LJ[...,0],10))*.5,.75,.98),np.zeros((S,S)),np.full((S,S),-.006)],-1);L2=L2*(1-trong_[...,None])+q*trong_[...,None];skin=skin*(1-trong_)
        ztop=ztop*0;zbot=zbot*0
    K=rgb(L2)
    mask=np.stack([ztop,zbot,skin],-1);mdau=np.stack([np.zeros((S,S)),np.zeros((S,S)),np.maximum(fm,dagan*(yy<.62))],-1)
    # ── tấm trong suốt: lông mi, sợi tóc
    op=anh(B,'opacity_color',512)
    if op is not None:
        a=op[...,3:];lo=lab(op[...,:3]);al=op[...,3]>.4;om=np.median(lo[...,0][al]);osd=lo[...,0][al].std();lo=np.stack([np.clip(dich-.012+(lo[...,0]-om)*min(.8,(.045+.05*bac)/max(osd,.02)),.07,.6),lo[...,1]*.12+.003,lo[...,2]*.1+.004],-1);op=np.concatenate([rgb(lo),a],-1)
    # ── ghép ảnh chung 1664 x 1024: thân 1024, đầu 640, trong suốt 384
    A=np.zeros((1024,1664,4),np.float32);A[...,3]=1;A[:,:1024,:3]=K
    rs=lambda q,s:np.asarray(Image.fromarray((np.clip(q,0,1)*255).astype(np.uint8)).resize((s,s),Image.LANCZOS)).astype(np.float32)/255
    def dem(I,k):   # lấp nền đen quanh mảng ảnh cho khỏi viền đen
        ix=nd.distance_transform_edt(~k,return_distances=False,return_indices=True);return I[ix[0],ix[1]]
    _,kp=posmap(d,V,1024);I=dem(I,nd.binary_erosion(kp,iterations=1));A[:640,1024:,:3]=rs(I,640)
    if op is not None:A[640:,1024:1408]=rs(op,384)
    M=np.zeros((1024,1664,3),np.float32);M[:,:1024]=mask;M[:640,1024:]=rs(mdau,640)
    A[:640,1024:,3]=1;A[640:,1408:,3]=1
    # bảng tên MANI: nền trắng, chữ đen, ở góc còn trống (1424..1648, 900..1000)
    im=Image.fromarray((np.clip(A,0,1)*255).round().astype(np.uint8),'RGBA');lg=Image.open('logo.png').convert('RGBA').resize((224,112),Image.LANCZOS);im.paste(lg,(1424,896))
    im.paste((26,27,30,255),(1424,660,1640,720));im.paste((150,155,160,255),(1424,730,1640,790));im.paste((245,246,248,255),(1424,800,1640,860))
    os.makedirs('ra',exist_ok=True);im.save('ra/%s.png'%ma);Image.fromarray((np.clip(M,0,1)*255).astype(np.uint8)).resize((832,512),Image.LANCZOS).save('ra/%s_m.png'%ma)
    # ── hình: tách đỉnh theo (đỉnh, uv, pháp tuyến)
    names=d['names']
    def keo(bs,v):
        for b_ in bs:
            i=names.index('Bip01 '+b_);w_=((d['WI']==i)*d['WW']).sum(1)[:,None];sg=1 if b_[0]=='L' else -1;V[:]+=w_*np.array([v[0]*sg,v[1],v[2]])
    keo(['LMouthCorner','RMouthCorner'],[.0035,.0052,-.0008]);keo(['LCheek','RCheek'],[.0006,.0022,.0012]);keo(['LInnerEyebrow','RInnerEyebrow'],[.0005,.0016,0]);keo(['LOuterEyebrow','ROuterEyebrow'],[0,.0008,0]);keo(['LUpperlip','RUpperlip'],[.0008,.0008,0])
    mp=[GIU.index(ve(x)) for x in names];W=np.zeros((len(V),len(GIU)))
    for k in range(4):np.add.at(W,(np.arange(len(V)),np.array(mp)[d['WI'][:,k]]),d['WW'][:,k])
    def pt(P):
        t=d['LV'][d['T']];n=np.cross(P[t[:,1]]-P[t[:,0]],P[t[:,2]]-P[t[:,0]]);o=np.zeros_like(P)
        for k in range(3):np.add.at(o,t[:,k],n)
        return o/(np.linalg.norm(o,axis=1,keepdims=True)+1e-12)
    dn=(pt(V)-pt(d['V']))[d['LV']];LN=d['LN']+dn;LN/=np.linalg.norm(LN,axis=1,keepdims=True)+1e-9
    uv=d['uv'].copy();uv2=np.zeros_like(uv);loai=np.zeros(len(uv),int)
    for i,mn in enumerate(d['mats']):
        l=np.unique(d['T'][d['TM']==i]);u=uv[l,0]%1.0000001;v=1-(uv[l,1]%1.0000001)
        if mn.endswith('_body'):x,y=u*1024,v*1024
        elif mn.endswith('_head'):x,y=1024+u*640,v*640
        elif mn.endswith('_opacity'):x,y=1024+u*384,640+v*384;loai[l]=1
        elif mn.endswith('_glasses'):x,y=u*0+1530,v*0+690;loai[l]=2
        else:x,y=u*0+1530,v*0+760;loai[l]=3
        uv2[l]=np.stack([x/1664,y/1024],-1)
    keep=np.isin(loai[d['T'][:,0]],[0,1]);t=d['T'][keep]
    key=np.round(np.concatenate([d['LV'][:,None]*1.0,uv2*4096,LN*32],1)).astype(np.int64);us,ix,inv=np.unique(key[np.unique(t)],axis=0,return_index=True,return_inverse=True);ll=np.unique(t);rep=ll[ix];m=np.zeros(len(uv),int);m[ll]=inv.ravel();t=m[t]
    vv=d['LV'][rep];R=d['R'];G=np.array([R[names.index('Bip01 '+g)] for g in GIU]);par=[-1]+[None]*(len(GIU)-1)
    for i,g in enumerate(GIU):
        j=d['par'][names.index('Bip01 '+g)]
        while j>=0 and names[j].replace('Bip01 ','') not in GIU:j=d['par'][j]
        par[i]=GIU.index(names[j].replace('Bip01 ','')) if j>=0 else -1
    for s,g in ((1,'LEyeBlinkTop'),(-1,'REyeBlinkTop')):pass
    ws=np.argsort(-W[vv],1)[:,:4];ww=np.take_along_axis(W[vv],ws,1);ww/=ww.sum(1,keepdims=True)
    # điểm mốc: mắt, sống mũi, ngực áo trái
    pm,_=posmap(d,V);mk=lambda u,v:pm[int(v*512),int(u*512)]
    np.savez_compressed('ra/%s.npz'%ma,P=V[vv],N=LN[rep],U=uv2[rep],J=ws,W=ww,T=t,R=G,par=par,cut=loai[rep],moc=np.array([mk(.425,.285),mk(.575,.285),mk(.5,.27),mk(.29,.35),mk(.71,.35)]))
    g=[i for i,mn in enumerate(d['mats']) if mn.endswith('_glasses')]
    if g:
        t=d['T'][d['TM']==g[0]];l=np.unique(t);m=np.zeros(len(uv),int);m[l]=np.arange(len(l));np.savez('ra/kinh.npz',P=d['V'][d['LV'][l]],N=d['LN'][l],T=m[t],moc=np.array([mk(.425,.285),mk(.575,.285),mk(.5,.27)]))
    return ma,len(rep),len(t)
if __name__=='__main__':
    ch=set(sys.argv[1:]);L=[b for b in BO if not ch or b[0] in ch]
    with Pool(4) as p:
        for r in p.imap_unordered(lam,L):print(*r,flush=True)
