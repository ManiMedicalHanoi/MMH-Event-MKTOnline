import numpy as np,json,gzip,sys,os
from quat import quat
ra=sys.argv[1];J=json.load(open(ra+'/nguoi.json'));par=J['par'];B=len(par)
#  tên: (đoạn gốc, số khung gốc tối thiểu, tối đa, bước, lặp)
D=dict(di=('walk_neutral',0,0,1,1),dao=('walk_stroll_01',0,0,1,1),dung=('idle_neutral_01',150,300,2,1),dung2=('idle_neutral_03',180,300,2,1),tho=('idle_breathe_01',120,240,2,1),nhin=('idle_look_around_01',120,260,2,1),cho=('idle_waiting_01',150,300,2,1),
 nghe=('gestic_listen_accept_01',90,220,2,1),nghe2=('gestic_listen_neutral_01',120,260,2,1),nghi=('gestic_thoughtful_01',90,240,2,1),noi=('gestic_talk_neutral_01',180,330,2,1),noi2=('gestic_talk_neutral_02',180,330,2,1),noi3=('gestic_talk_relaxed_01',150,300,2,1),noi4=('gestic_talk_excited_01',120,280,2,1),cuoi=('gestic_laugh_low',80,200,2,1),
 gtt=('gestic_presentation_left_01',90,260,2,1),gtp=('gestic_presentation_right_01',90,260,2,1),dan=('moderate_01',150,300,2,1),dt=('cell_phone_textmessage',90,240,2,1),doc=('documents_idle',90,220,2,1),doc2=('documents_check',90,240,2,1),bao=('newspaper_hand_idle',90,220,2,1),ly=('drink_idle',90,220,2,1),uong=('drink_drinking',0,0,2,0),chup=('take_picture',0,0,2,0),votay=('claphands_01',50,120,2,1),
 ngoi=('sit_chair_idle_neutral_01',180,320,2,1),ngoi2=('sit_chair_idle_neutral_02',180,320,2,1),ngoinhin=('sit_chair_idle_look_around',120,260,2,1),gai=('sit_chair_idle_scratch_head',0,0,2,0),ban=('sit_table_idle_neutral_01',180,320,2,1),ban2=('sit_table_idle_relaxed_01',180,320,2,1),bannghi=('sit_table_gestic_thoughtful',120,260,2,1),lamban=('work_table',120,300,2,1),lamgiua=('work_mid',120,300,2,1),xach=('hold_bag_idle',90,220,2,1),vay=('wave_01',0,0,2,0),moi=('invite_sit',0,0,2,0),ngoixuong=('sit_down_chair_01',0,0,1,0),dungday=('sit_stand_up_chair_01',0,0,1,0))
out=[];bang={};o=0;hong=[0,0]
for g in 'mf':
    for k,(t,a,b,bu,lap) in D.items():
        f=f'an/{g}_{t}.npy'
        if not os.path.exists(f):f=f'an/{g}_{t}_01.npy'
        if not os.path.exists(f):print('thiếu',g,t);continue
        M=np.load(f).astype(float);n=len(M);R=M[:,:,:3,:3];R/=np.linalg.norm(R,axis=2,keepdims=True);P=M[:,0,:3,3].copy();st=0
        Lc=np.array([R[:,j] if par[j]<0 else np.einsum('nji,njk->nik',R[:,par[j]],R[:,j]) for j in range(B)]).transpose(1,0,2,3)
        i,m=0,n
        if k in('di','dao'):
            st=P[-1,2]-P[0,2];
            if k=='dao' or n>60: # tìm một chu kỳ
                best=None
                for L in range(26,60):
                    for s in range(0,n-L-1,2):
                        e=((Lc[s]-Lc[s+L])**2).sum()
                        if best is None or e<best[0]:best=(e,s,L)
                e,i,L=best;m=L+1;st=P[i+L,2]-P[i,2]
            m-=1;sl=st/m;P=P[i:i+m+1].copy();P[:,2]-=P[0,2]+sl*np.arange(len(P));P[:,0]-=P[:,0].mean();P[:,2]-=P[:,2].mean();Lc=Lc[i:i+m];P=P[:m]
        elif lap:
            b=min(b,n-2);a=min(a,b);w=np.ones(B);X=(Lc*w[None,:,None,None]).reshape(n,-1);X=np.c_[X,P*6];V=np.gradient(X,axis=0)*4;Y=np.c_[X,V];best=None
            for L in range(a,b+1,2):
                d=((Y[:n-L:3]-Y[L::3])**2).sum(1);s=d.argmin();c=d[s]+.0006*(b-L)
                if best is None or c<best[0]:best=(c,s*3,L)
            c,i,m=best;Lc=Lc[i:i+m];P=P[i:i+m].copy()
            P[:,[0,2]]-=P[:,[0,2]].mean(0)
            # khép vòng: rải chênh lệch cuối-đầu
        else:
            P[:,[0,2]]-=P[0,[0,2]] if k!='dungday' else P[-1,[0,2]]
        Lc=Lc[::bu];P=P[::bu];N=len(Lc);q=np.array([[quat(Lc[x,j]) for j in range(B)] for x in range(N)])
        r=np.concatenate([np.round(q[...,:3]*32767).reshape(N,-1),np.round(P*10000)],1).astype('<i2');out.append(r.ravel());bang[g+'_'+k]=dict(o=o,n=N,f=30/bu,l=int(lap),**({'b':round(float(st),3)} if st else {}));o+=r.size
        if k=='dung':hong['mf'.index(g)]=0
        print(g,k,N,'khung',round(N*bu/30,1),'s',st and round(st,2),'lệch' if lap else '',lap and round(float(np.abs(Lc[0]-Lc[-1]).max()),2),'hông',P[:,1].min().round(2),flush=True)
raw=np.concatenate(out).tobytes();open(ra+'/dong.bin','wb').write(gzip.compress(raw,9));J['dong']=bang
z=[np.load('ra/%s.npz'%x)['R'][0][1,3] for x in('m1','f1')];J['hong']=[round(float(x),4) for x in z];json.dump(J,open(ra+'/nguoi.json','w'),separators=(',',':'));print(len(raw)//1024,'KB ->',os.path.getsize(ra+'/dong.bin')//1024,J['hong'])
