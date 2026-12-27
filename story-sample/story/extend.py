"""Two backgrounds: the market table with more floor on its left, and a watercolour paper wash for the laboratory. args: hero.jpg outdir (hero.jpg is the painting used by wide.py)"""
import cv2,numpy as np,sys,pathlib
R=pathlib.Path(__file__).parent.parent/"market/art/base.webp"; b=cv2.imread(str(R)).astype(np.float32); H,W=b.shape[:2]; E=640; rng=np.random.default_rng(4)
src=b[6:150,620:1500]; low=cv2.GaussianBlur(src,(0,0),40); det=src-low; n,o=128,40; out=np.zeros((H+n,E+n,3),np.float32); wt=np.zeros((H+n,E+n,1),np.float32)
r=np.minimum(np.arange(n)+1,n-np.arange(n)); m=np.clip(r/o,0,1); m=(m[:,None]*m[None])[...,None]
for y in range(0,H,n-o):                                    # quilt the floor's own grain
    for x in range(0,E,n-o):
        sy,sx=rng.integers(0,det.shape[0]-n),rng.integers(0,det.shape[1]-n); p=det[sy:sy+n,sx:sx+n]; p=p[:,::-1] if rng.random()<.5 else p
        out[y:y+n,x:x+n]+=p*m; wt[y:y+n,x:x+n]+=m**2
q=(out/np.sqrt(np.maximum(wt,1e-3)))[:H,:E]; edge=cv2.GaussianBlur(b[:,:10].mean(1,keepdims=True),(1,0),0) if False else cv2.GaussianBlur(np.repeat(b[:,2:9].mean(1,keepdims=True),3,1),(3,151),40)[:,1:2]
ext=np.clip(q+edge,0,255); f=np.concatenate([ext,b],1); k=26; mir=b[:,:k][:,::-1]; a=np.linspace(0,1,k)[None,:,None]; f[:,E-k:E]=f[:,E-k:E]*(1-a)+mir*a
cv2.imwrite(f"{sys.argv[2]}/m_base.webp",f.astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,84])
h=cv2.imread(sys.argv[1])[4:300,20:920].astype(np.float32); h=cv2.resize(h,(1600,1000),interpolation=cv2.INTER_CUBIC); d=h-cv2.GaussianBlur(h,(0,0),60); y,x=np.mgrid[0:1000,0:1600]; v=np.clip(np.hypot((x-850)/1050,(y-460)/760),0,1)[...,None]**1.6
wash=np.array([228,240,240],np.float32)*(1-v)+np.array([176,192,170],np.float32)*v+d*1.25; cv2.imwrite(f"{sys.argv[2]}/wash.webp",np.clip(wash,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,82])
