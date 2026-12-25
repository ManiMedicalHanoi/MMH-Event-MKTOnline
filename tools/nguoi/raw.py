import bpy,sys,os,glob
import numpy as np
C=np.array([[1,0,0,0],[0,0,1,0],[0,-1,0,0],[0,0,0,1]],float)
def one(f,out):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.fbx(filepath=f,use_custom_normals=True)
    arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]
    me=max([o for o in bpy.data.objects if o.type=='MESH'],key=lambda o:len(o.data.vertices))
    W=C@np.array(me.matrix_world);A=C@np.array(arm.matrix_world)
    d=me.data;d.calc_loop_triangles()
    V=np.array([v.co[:] for v in d.vertices]);V=(W[:3,:3]@V.T).T+W[:3,3]
    N3=np.linalg.inv(W[:3,:3]).T
    LN=np.array([l.normal[:] for l in d.loops]) if not hasattr(d,'corner_normals') else np.array([c.vector[:] for c in d.corner_normals])
    LN=(N3@LN.T).T;LN/=np.linalg.norm(LN,axis=1,keepdims=True)+1e-9
    uv=np.array([u.uv[:] for u in d.uv_layers[0].data])
    T=np.array([t.loops[:] for t in d.loop_triangles]);LV=np.array([l.vertex_index for l in d.loops]);TM=np.array([t.material_index for t in d.loop_triangles])
    names=[b.name for b in arm.data.bones];par=[names.index(b.parent.name) if b.parent else -1 for b in arm.data.bones]
    R=np.array([A@np.array(b.matrix_local) for b in arm.data.bones])
    gi={g.index:names.index(g.name) for g in me.vertex_groups if g.name in names}
    WI=np.zeros((len(V),4),int);WW=np.zeros((len(V),4))
    for i,v in enumerate(d.vertices):
        g=sorted([(x.weight,gi[x.group]) for x in v.groups if x.group in gi],reverse=True)[:4]
        s=sum(q[0] for q in g) or 1
        for k,q in enumerate(g):WI[i,k]=q[1];WW[i,k]=q[0]/s
    np.savez_compressed(out,V=V,LN=LN,uv=uv,T=T,LV=LV,TM=TM,R=R,par=par,names=names,WI=WI,WW=WW,mats=[m.name for m in d.materials])
    print(os.path.basename(out),len(V),len(T),[m.name for m in d.materials],'cao',V[:,1].min().round(3),V[:,1].max().round(3))
for f in sys.argv[1:]:
    one(f,'raw/'+os.path.basename(f)[:-4]+'.npz')
