"""Split the painted scene into a still base, a moving knife hand and exact outlines."""
import cv2,numpy as np,json,sys
im=cv2.imread(sys.argv[1]); out=sys.argv[2]; H,W=im.shape[:2]
def gc(poly,inner=9,outer=13,it=4,holes=()):
    m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.array(poly)],255)
    a=cv2.erode(m,np.ones((inner*2+1,)*2)); b=cv2.dilate(m,np.ones((outer*2+1,)*2))
    g=np.full((H,W),cv2.GC_BGD,np.uint8); g[b>0]=cv2.GC_PR_BGD; g[m>0]=cv2.GC_PR_FGD; g[a>0]=cv2.GC_FGD
    for h in holes: cv2.fillPoly(g,[np.array(h)],cv2.GC_BGD)
    ys,xs=np.where(b>0); y0,y1,x0,x1=max(ys.min()-30,0),ys.max()+30,max(xs.min()-30,0),xs.max()+30
    s=g[y0:y1,x0:x1].copy(); cv2.grabCut(im[y0:y1,x0:x1],s,None,np.zeros((1,65)),np.zeros((1,65)),it,cv2.GC_INIT_WITH_MASK)
    r=np.zeros((H,W),np.uint8); r[y0:y1,x0:x1]=np.where((s==1)|(s==3),255,0)
    r=cv2.morphologyEx(r,cv2.MORPH_OPEN,np.ones((5,5))); r=cv2.morphologyEx(r,cv2.MORPH_CLOSE,np.ones((9,9)))
    n,l,st,_=cv2.connectedComponentsWithStats(r); return np.where(l==1+st[1:,4].argmax(),255,0).astype(np.uint8)
def path(m,e=1.6):
    r=""
    for c in cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0]:
        if cv2.contourArea(c)>4000: r+="M"+"L".join(f"{x} {y}" for x,y in cv2.approxPolyDP(c,e,True)[:,0])+"Z"
    return r
def round_(cx,cy,rx,ry):
    a=np.linspace(0,2*np.pi,80); q=np.stack([cx+rx*np.cos(a),np.maximum(cy+ry*np.sin(a),0)],1).astype(int).tolist()
    m=gc(q,16,16); c=max(cv2.findContours(m,0,1)[0],key=cv2.contourArea); h=cv2.convexHull(c); r=np.zeros((H,W),np.uint8); cv2.fillPoly(r,[h],255); return r
blade=[(1236,410),(1262,450),(1310,555),(1362,665),(1378,726),(1345,742),(1322,705),(1290,630),(1258,530),(1238,440)]
arm=[(1340,740),(1390,730),(1368,665),(1385,660),(1425,715),(1490,755),(1535,820),(1550,905),(1590,960),(1665,1070),(1740,1090),(1790,1151),(1575,1151),(1545,1090),(1500,1000),(1478,1012),(1430,1020),(1390,945),(1360,905),(1345,860),(1320,810),(1318,782),(1345,780)]
left=[(700,580),(725,600),(770,545),(800,555),(835,540),(850,560),(885,575),(880,610),(838,690),(835,745),(890,700),(905,715),(880,770),(830,830),(760,870),(700,960),(640,1060),(600,1151),(350,1151),(380,1080),(440,1055),(500,980),(590,880),(640,820),(660,740),(675,640)]
fish=[(552,575),(600,515),(700,450),(790,405),(950,380),(1080,352),(1180,410),(1340,490),(1420,515),(1590,487),(1530,590),(1582,690),(1400,625),(1300,660),(1120,715),(980,690),(830,690),(700,640),(570,605)]
Mb=gc(blade,5,7); Ma=gc(arm); Ml=gc(left); Mf=gc(fish)
K=cv2.morphologyEx(cv2.bitwise_or(Mb,Ma),cv2.MORPH_CLOSE,np.ones((15,15)))
hand=Ml.copy(); hand[900:]=0
P={"fish":path(cv2.bitwise_and(Mf,cv2.bitwise_not(cv2.bitwise_or(K,Ml)))),"hand":path(Ml),"blade":path(Mb),"plate":path(round_(248,697,224,208)),"basin":path(round_(1768,228,266,231)),"basket":path(round_(265,218,248,222))}
json.dump(P,open(out+"/outlines.json","w"))
fill=cv2.inpaint(im,cv2.dilate(K,np.ones((21,21))),7,cv2.INPAINT_TELEA)
cv2.imwrite(out+"/base.webp",fill,[cv2.IMWRITE_WEBP_QUALITY,84])
pad=40; k=cv2.copyMakeBorder(im,0,pad,0,0,cv2.BORDER_REFLECT); a=cv2.copyMakeBorder(cv2.GaussianBlur(cv2.erode(K,np.ones((3,3))),(3,3),0),0,pad,0,0,cv2.BORDER_REFLECT)
x0,x1,y0=1200,1840,380; cv2.imwrite(out+"/knife.webp",np.dstack([k,a])[y0:,x0:x1],[cv2.IMWRITE_WEBP_QUALITY,88])
cv2.imwrite(out+"/water.webp",im[0:460,1530:1990],[cv2.IMWRITE_WEBP_QUALITY,86])
v=im.copy()
for m,c in((K,(0,0,255)),(Ml,(255,0,0)),(Mf,(0,200,0)),(Mb,(0,255,255))): cv2.drawContours(v,cv2.findContours(m,0,2)[0],-1,c,4)
t=np.full((H,W,3),(40,30,20),np.uint8); q=np.dstack([K]*3)>0; t[q]=im[q]
cv2.imwrite(sys.argv[3],cv2.resize(np.vstack([np.hstack([v,fill]),np.hstack([t,t*0])]),None,fx=.45,fy=.45,interpolation=cv2.INTER_AREA))
