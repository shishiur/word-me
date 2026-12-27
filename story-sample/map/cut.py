"""Cut the four painted wetland blocks into a clean base and moving layers."""
import cv2,numpy as np,json,sys
im=cv2.imread(sys.argv[1]); out=sys.argv[2]; H,W=im.shape[:2]; CW,CH=955,520
O={"hakaluki":(30,20),"tanguar":(1063,20),"meghna":(30,555),"sundarbans":(1063,555)}
# name: box, faces (1 right, -1 left), keep as moving layer
L={"hakaluki":[("rohu",(172,366,422,474),1),("x",(503,348,654,410),0),("barb",(688,391,840,457),-1),("barb",(534,438,674,496),-1),("boat",(646,213,962,297),0)],
"tanguar":[("wallago",(1126,381,1468,472),1),("barb",(1523,363,1667,424),-1),("barb",(1676,408,1814,464),-1),("barb",(1558,446,1686,500),-1),("duck",(1376,250,1471,302),-1),("duck",(1567,255,1665,308),-1),("duck",(1655,219,1745,266),-1)],
"meghna":[("x",(101,876,322,966),0),("x",(300,946,530,1032),0),("x",(510,874,726,954),0),("x",(695,944,914,1032),0),("boat",(650,657,958,756),0)],
"sundarbans":[("mullet",(1124,912,1355,998),-1),("mullet",(1368,951,1599,1032),-1),("bass",(1663,912,1928,1018),-1)]}
TOP={"hakaluki":341,"tanguar":341,"meghna":871,"sundarbans":889}
def water(img,b,k,under):
    """Rebuild the water behind a box: colour from the same depth on both sides, plus real paint texture."""
    x0,y0,x1,y1=b; p=9; x0-=p;x1+=p;y0-=p;y1+=p
    if under: y0=max(y0,TOP[k])
    f=img.astype(np.float32); s=lambda a,z:cv2.GaussianBlur(np.median(f[y0:y1,a:z],axis=1)[:,None],(1,0),3) if False else cv2.GaussianBlur(np.median(f[y0:y1,a:z],axis=1)[:,None,:],(1,21),0,borderType=cv2.BORDER_REPLICATE)[:,0]
    l,r=s(x0-16,x0-2),s(x1+2,x1+16); u=np.linspace(0,1,x1-x0)[None,:,None]; u=u*u*(3-2*u); g=l[:,None]*(1-u)+r[:,None]*u
    n=cv2.GaussianBlur(np.random.default_rng(3).normal(0,1,g.shape[:2]).astype(np.float32),(0,0),1.2)*7
    o=img.copy(); o[y0:y1,x0:x1]=np.clip(g+n[...,None],0,255); return o
occ=np.zeros((H,W),np.uint8)
for v in L.values():
    for n,(x0,y0,x1,y1),f in v: occ[y0-9:y1+9,x0-9:x1+9]=1
im[395:462,1310:1326]=cv2.inpaint(im,cv2.line(np.zeros((H,W),np.uint8),(1318,403),(1318,452),255,5),4,cv2.INPAINT_NS)[395:462,1310:1326]
q=im[236:324,1338:1500][:,::-1].copy(); mk=np.zeros(q.shape[:2],np.uint8); mk[4:-4,4:-4]=255
im=cv2.seamlessClone(q,im,mk,(1211,281),cv2.NORMAL_CLONE)
base=im.copy(); M={}
for k,v in L.items():
    for i,(n,b,f) in enumerate(v):
        if n in("duck","boat"): continue
        full=water(base,b,k,b[1]>300)
        x0,y0,x1,y1=b; x0-=6;y0-=6;x1+=6;y1+=6; c=im[y0:y1,x0:x1]; A,B=[cv2.cvtColor(q[y0:y1,x0:x1],cv2.COLOR_BGR2LAB).astype(int) for q in(im,full)]
        d=cv2.GaussianBlur(np.sqrt(((A-B)**2).sum(2)).astype(np.float32),(3,3),0)
        g=np.where(d>30,cv2.GC_FGD,np.where(d>15,cv2.GC_PR_FGD,np.where(d<7,cv2.GC_BGD,cv2.GC_PR_BGD))).astype(np.uint8); g[[0,1,-1,-2]]=0; g[:,[0,1,-1,-2]]=0
        cv2.grabCut(c,g,None,np.zeros((1,65)),np.zeros((1,65)),3,cv2.GC_INIT_WITH_MASK)
        m=np.where((g==1)|(g==3),255,0).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5))); q,l,t,_=cv2.connectedComponentsWithStats(m)
        m=np.where(l==1+t[1:,4].argmax(),255,0).astype(np.uint8); cs=cv2.findContours(m,0,1)[0]; cv2.drawContours(m,cs,-1,255,-1)
        z=cv2.GaussianBlur(cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15))).astype(np.float32)/255,(9,9),0)[...,None]
        base[y0:y1,x0:x1]=np.clip(full[y0:y1,x0:x1]*z+base[y0:y1,x0:x1]*(1-z),0,255)
        if n!="x": M[k,i]=(x0,y0,m)
J={}
def alpha(c,ty):
    d=255-c.min(axis=2).astype(int); sat=c.max(axis=2).astype(int)-c.min(axis=2); near=((d<16)&(sat<9)).astype(np.uint8)
    p=cv2.copyMakeBorder(near,1,1,1,1,cv2.BORDER_CONSTANT,value=1); n,l,s,_=cv2.connectedComponentsWithStats(p,connectivity=4); o=l[0,0]
    bg=(l==o)[1:-1,1:-1]
    top=np.zeros_like(bg); top[:ty]=1; sat2=sat<20; soft=np.where(top&sat2,np.clip((d-14)/60,0,1),1.)
    hills=ty==90; pale=top&(sat<(12 if hills else 45)); a=np.where(bg,0,np.where(pale,np.clip((d-22)/95,0,1),1.))
    e=(cv2.dilate(bg.astype(np.uint8),np.ones((5,5)))>0)&~bg; a[e]=np.minimum(a[e],np.clip((d[e]-12)/80,0,1))
    # edge pixels take the colour of the nearest solid paint, so no white rim shows on a dark page
    solid=(a>.97)&~e&(d>(25 if hills else 70))|((a>.97)&(top==0)); _,lab=cv2.distanceTransformWithLabels((~solid).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
    ys,xs=np.where(solid); cy=np.zeros(lab.max()+1,int); cx=cy.copy(); cy[lab[ys,xs]]=ys; cx[lab[ys,xs]]=xs
    q=np.where(solid[...,None],c,c[cy[lab],cx[lab]]); return np.dstack([q,a*255]).astype(np.uint8)
for k,(ox,oy) in O.items():
    cv2.imwrite(f"{out}/{k}.webp",alpha(base[oy:oy+CH,ox:ox+CW],{"hakaluki":162,"tanguar":90,"meghna":118,"sundarbans":120}[k]),[cv2.IMWRITE_WEBP_QUALITY,88]); J[k]=[]
    for i,(n,b,f) in enumerate(L[k]):
        if (k,i) not in M: continue
        x,y,m=M[k,i]; h,w=m.shape; a=cv2.GaussianBlur(cv2.erode(m,np.ones((2,2))),(3,3),0)
        cv2.imwrite(f"{out}/{k}-{i}.webp",np.dstack([im[y:y+h,x:x+w],a]),[cv2.IMWRITE_WEBP_QUALITY,90]); J[k].append(dict(n=n,f=f"{k}-{i}",x=x-ox,y=y-oy,w=w,h=h,d=f))
b=next(q for q in J["hakaluki"] if q["f"]=="hakaluki-2"); J["hakaluki"].append({**b,"x":480,"y":326,"s":.96})
hl=cv2.imread(sys.argv[3],-1); hl=cv2.resize(hl,(460,182),interpolation=cv2.INTER_AREA); cv2.imwrite(out+"/hilsa.webp",hl,[cv2.IMWRITE_WEBP_QUALITY,90])
for x,y,w,d in((74,318,225,1),(278,392,215,1),(490,322,205,1),(664,398,228,1)): J["meghna"].append(dict(n="hilsa",f="hilsa",x=x,y=y,w=w,h=round(w*.3958),d=d))
json.dump(J,open(out+"/layers.json","w"))
prev=[]
for k in O:
    r=[]
    for col in((38,26,12),(255,255,255)):
        t=np.full((CH,CW,3),col,float)
        def put(p,x,y,w,h):
            p=cv2.resize(p,(w,h)); X,Y=max(x,0),max(y,0); p=p[Y-y:min(h,CH-y),X-x:min(w,CW-x)]; a=p[...,3:]/255.; s=t[Y:Y+p.shape[0],X:X+p.shape[1]]; s[:]=s*(1-a)+p[...,:3]*a
        put(cv2.imread(f"{out}/{k}.webp",-1),0,0,CW,CH)
        if col[0]==255:
            for q in J[k]: put(cv2.imread(f"{out}/{q['f']}.webp",-1),q["x"],q["y"],q["w"],q["h"])
        r.append(t)
    prev.append(np.hstack(r))
cv2.imwrite(sys.argv[4],np.vstack(prev))
