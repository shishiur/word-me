"""Full-frame versions of the four wetland paintings: sky from the big haor painting, slanted sides filled. args: hero.jpg outdir"""
import cv2,numpy as np,sys,pathlib
R=pathlib.Path(__file__).parent.parent/"map/art"; hero=cv2.imread(sys.argv[1]); out=sys.argv[2]; TOP=70
cv2.imwrite(f"{out}/hero.webp",hero[:1146],[cv2.IMWRITE_WEBP_QUALITY,84])
for n,(x0,x1,sat) in {"tanguar":(14,916,1),"meghna":(12,938,.45),"sundarbans":(16,930,.8)}.items():
    im=cv2.imread(str(R/f"{n}.webp"),-1).astype(np.float32); im=cv2.copyMakeBorder(im,TOP,0,0,0,cv2.BORDER_CONSTANT,value=(0,0,0,0))[:TOP+508,x0:x1]
    h,w=im.shape[:2]; c,a=im[...,:3],im[...,3:]/255
    for y in range(TOP+145,h):                       # fill the slanted sides from the nearest painted pixel, mirrored
        ok=np.where(a[y,:,0]>.98)[0]; l,r=ok[0]+3,ok[-1]-3
        if l>3: c[y,:l]=c[y,l:2*l][::-1]
        if r<w-4: k=w-1-r; c[y,r+1:]=c[y,r-k:r][::-1][:k]
        a[y]=1
    sky=cv2.resize(hero[0:330,0:1000],(w,h-150),interpolation=cv2.INTER_CUBIC).astype(np.float32); sky=np.vstack([sky,np.repeat(sky[-1:],150,0)])
    g=sky.mean(2,keepdims=True); sky=g+(sky-g)*sat
    f=np.clip(c*a+sky*(1-a),0,255).astype(np.uint8); f=cv2.resize(f,None,fx=2,fy=2,interpolation=cv2.INTER_LANCZOS4); f=cv2.addWeighted(f,1.45,cv2.GaussianBlur(f,(0,0),2),-.45,0)
    cv2.imwrite(f"{out}/w_{n}.webp",f,[cv2.IMWRITE_WEBP_QUALITY,80]); print(n,f.shape,x0)
