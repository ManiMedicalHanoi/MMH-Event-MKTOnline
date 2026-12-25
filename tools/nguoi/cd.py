import bpy,sys,os
import numpy as np
from dung import GIU
C=np.array([[1,0,0,0],[0,0,1,0],[0,-1,0,0],[0,0,0,1]],float)
for f in sys.argv[1:]:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    try:bpy.ops.import_scene.fbx(filepath=f)
    except Exception as e:print('LOI',f,e);continue
    arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0];ac=arm.animation_data.action;a,b=map(int,ac.frame_range);sc=bpy.context.scene
    pb=[arm.pose.bones['Bip01 '+g] for g in GIU];n=b-a+1;b=min(b,a+1500);O=np.zeros((b-a+1,len(GIU),4,4),np.float32)
    for i,fr in enumerate(range(a,b+1)):
        sc.frame_set(fr);A=C@np.array(arm.matrix_world);
        for j,p in enumerate(pb):O[i,j]=A@np.array(p.matrix)
    k=os.path.basename(f).replace('.max.fbx','');np.save('an/%s.npy'%k,O);print(k,n,'fps',sc.render.fps,'hong',O[0,0,:3,3].round(2),O[-1,0,:3,3].round(2),flush=True)
