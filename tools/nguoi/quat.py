import numpy as np
def quat(R):
    m=R/np.linalg.norm(R,axis=0,keepdims=True);assert np.linalg.det(m)>.9,np.linalg.det(m)
    K=np.array([[m[0,0]-m[1,1]-m[2,2],0,0,0],[m[0,1]+m[1,0],m[1,1]-m[0,0]-m[2,2],0,0],[m[0,2]+m[2,0],m[1,2]+m[2,1],m[2,2]-m[0,0]-m[1,1],0],[m[2,1]-m[1,2],m[0,2]-m[2,0],m[1,0]-m[0,1],m.trace()]])/3
    w,v=np.linalg.eigh(K);q=v[:,-1];return q*(1 if q[3]>=0 else -1)
