# logo MANI: dò viền chữ từ ảnh gốc bản lớn rồi nắn thành đường cong (Path2D)
import numpy as np
from PIL import Image
import potrace
P='/root/.claude/plugins/synced/2c01791e-502f-4961-b64e-379b87be02ae_b569fe49-4aa2-4b62-8a6c-901a599bc19c/mmh-ppt-layout~g2/skills/mmh-ppt-layout/assets/hinh/logo-mani.png'
im=Image.open(P).convert('RGBA');a=np.asarray(im).astype(int);print('mau nen',a[5,5]);W,H=im.size
g=np.asarray(im.convert('L').resize((W*2,H*2),Image.LANCZOS));from scipy import ndimage as nd
g=nd.gaussian_filter(g.astype(float),2.2);m=g<110
ys,xs=np.where(m);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1;print('khung chu',x0,x1,y0,y1,'ti le',(x1-x0)/(y1-y0),'le ngang',x0/(W*2),'le doc',y0/(H*2),(H*2-y1)/(H*2))
t=potrace.Bitmap(np.pad(~m[y0:y1,x0:x1],4,constant_values=True)).trace(turdsize=60,alphamax=1.0,opttolerance=1.6);k=1000/(x1-x0);f=lambda p:f"{(p.x-4)*k:.1f} {(p.y-4)*k:.1f}";s=''
for c in t:
    s+='M'+f(c.start_point)
    for q in c.segments:s+=('L'+f(q.c)+'L'+f(q.end_point)) if q.is_corner else ('C'+f(q.c1)+' '+f(q.c2)+' '+f(q.end_point))
    s+='Z'
h=(y1-y0)*k;print(len(s),h);open('logo.txt','w').write(s)
open('logo.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-130 -90 1260 {h+180:.0f}"><rect x="-130" y="-90" width="1260" height="{h+180:.0f}" fill="#ffe100"/><path d="{s}" fill="#000" fill-rule="evenodd"/></svg>')
