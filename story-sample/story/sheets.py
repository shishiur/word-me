"""Cut the painted sheets into sprites on a transparent ground. args: services pressures lab fish9 outdir check.png"""
import cv2,numpy as np,sys
G=lambda xs,ys,n:{k:(xs[c],ys[r],xs[c+1],ys[r+1]) for r,row in enumerate(n) for c,k in enumerate(row) if k}
S=[G([0,.492,1],[0,.492,1],[["provision","regulate"],["culture","support"]]),
 G([0,.342,.662,1],[0,.5,1],[["paddy","sprayer","factory"],["net","stumps","dry"]]),
 G([0,.29,.625,1],[0,.425,1],[["tube","strip","dna"],["xld","ast","broth"]]),
 {**G([0,.3373,.674,1],[0,.3,.6076],[["snakehead","tengara","seabass"],["mullet","rohu","perch"]]),"recorder":(0,.62,.0928,1),"notebook":(.0928,.62,.322,1),"boat":(.322,.62,.7,1),"board":(.7,.62,1,1)}]
def alpha(c,k):
    c=c.astype(int); d=255-c.min(2); sat=c.max(2)-c.min(2)
    if k=="net":                                  # mesh: every pale pixel lets the ground through
        a=np.clip((d-10)/85,0,1); return np.dstack([np.clip((c-(1-a[...,None])*250)/np.maximum(a[...,None],.08),0,255),a*255]).astype(np.uint8)
    near=((d<46)&(sat<14)).astype(np.uint8) if k in("provision","boat","sprayer") else ((d<20)&(sat<12)).astype(np.uint8)
    if k=="provision": near[:int(near.shape[0]*.72)]=((d<16)&(sat<12))[:int(near.shape[0]*.72)]
    p=cv2.copyMakeBorder(near,1,1,1,1,cv2.BORDER_CONSTANT,value=1); n,l,s,_=cv2.connectedComponentsWithStats(p,connectivity=4); bg=(l==l[0,0])[1:-1,1:-1]
    a=np.where(bg,0,1.)
    if k in("culture","support","regulate"): a=np.where((d<16)&(sat<9)&(s[l][...,4][1:-1,1:-1]>8)&(np.arange(c.shape[0])[:,None]<c.shape[0]*(.33 if k in("support","regulate") else 1)),0,a)
    e=(cv2.dilate(bg.astype(np.uint8),np.ones((5,5)))>0)&~bg; a[e]=np.clip((d[e]-10)/70,0,1)
    solid=(a>.97)&~e; _,lab=cv2.distanceTransformWithLabels((~solid).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
    y,x=np.where(solid); cy=np.zeros(lab.max()+1,int); cx=cy.copy(); cy[lab[y,x]]=y; cx[lab[y,x]]=x
    m=cv2.connectedComponentsWithStats((a>.05).astype(np.uint8)); a=np.where(m[2][m[1]][...,4]<c.size/3*.0006,0,a)
    return np.dstack([np.where(solid[...,None],c,c[cy[lab],cx[lab]]),a*255]).astype(np.uint8)
out,tiles=sys.argv[5],[]
for f,g in zip(sys.argv[1:5],S):
    im=cv2.imread(f); H,W=im.shape[:2]
    if W<1600: im=cv2.resize(im,(1680,round(1680*H/W)),interpolation=cv2.INTER_CUBIC); H,W=im.shape[:2]
    for k,(x0,y0,x1,y1) in g.items():
        q=alpha(im[round(y0*H)+2:round(y1*H)-2,round(x0*W)+2:round(x1*W)-2],k); y,x=np.where(q[...,3]>60); q=q[max(y.min()-2,0):y.max()+3,max(x.min()-2,0):x.max()+3]
        cv2.imwrite(f"{out}/{k}.webp",q,[cv2.IMWRITE_WEBP_QUALITY,88]); s=min(300/q.shape[1],190/q.shape[0]); q=cv2.resize(q,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
        t=np.zeros((200,310,3)); t[:]=(38,26,12) if len(tiles)%2 else (255,255,255); a=q[...,3:]/255.; t[:q.shape[0],:q.shape[1]]=t[:q.shape[0],:q.shape[1]]*(1-a)+q[...,:3]*a; tiles.append(t); print(k,q.shape[1],q.shape[0],end="; ")
while len(tiles)%6: tiles.append(np.zeros((200,310,3)))
cv2.imwrite(sys.argv[6],np.vstack([np.hstack(tiles[i:i+6]) for i in range(0,len(tiles),6)]))
