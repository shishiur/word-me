import json,cv2,numpy as np,math,sys
from shapely.geometry import shape,box,LineString,MultiLineString
from shapely.ops import unary_union,linemerge
S,OUT,SLIDE=sys.argv[1:4]
g=json.load(open(S+"/pk/package/src/data/bangladesh.geojson"))
K=math.cos(math.radians(23.7))
def P(x,y): return (round((x-88)*K*200,1), round((26.7-y)*200,1))
def ring(r): 
    p=[P(*c[:2]) for c in r]; return "M"+"L".join(f"{a} {b}" for a,b in p)+"Z"
def path(geom,tol):
    geom=geom.simplify(tol); 
    gs=[geom] if geom.geom_type=="Polygon" else [q for q in geom.geoms if q.geom_type=="Polygon"]
    return "".join(ring(q.exterior.coords)+"".join(ring(i.coords) for i in q.interiors if i.length>.05) for q in gs if q.area>2e-5)
F=[(f["properties"],shape(f["geometry"]).buffer(0)) for f in g["features"]]
country=unary_union([s.buffer(.0015) for _,s in F]).buffer(-.0015)
D={}
for p,s in F: D.setdefault(p["district_name"],[]).append(s)
from shapely.geometry import MultiPolygon
dl={k:unary_union([x.buffer(.0015) for x in v]) for k,v in D.items()}
def up(*n): return unary_union([s.buffer(.001) for p,s in F if p["name"] in n])
out={"land":path(country,.004),"districts":"".join(path(x,.012) for _,x in F)}
sund=up("Dacope","Koyra","Mongla","Sarankhola","Shyamnagar").intersection(box(89.0,21.5,89.92,22.45))
out["sund"]=path(sund,.003)
T=("Sylhet","Sunamganj","Maulvibazar","Habiganj"); X=("Companiganj","Dakshin Sunamganj","Golabganj","Jaintiapur","Maulvi Bazar Sadar")
out["sylhetdiv"]=path(unary_union([x.buffer(.002) for p,x in F if (p["district_name"] in T or p["name"] in X) and x.centroid.y>23.9]),.005)
nb=shape({"type":"GeometryCollection","geometries":[]})
ln=[]
for f in json.load(open(S+"/land.json"))["features"]:
    gg=f["geometry"]["coordinates"]; gg=gg if f["geometry"]["type"]=="MultiPolygon" else [gg]
    for q in gg:
        xs=[c[0] for c in q[0]]; ys=[c[1] for c in q[0]]
        if max(xs)>82 and min(xs)<98 and max(ys)>17 and min(ys)<29:
            from shapely.geometry import Polygon
            ln.append(Polygon(q[0],q[1:]).buffer(0).intersection(box(82,17,98,29)))
nb=unary_union(ln)
sea=box(89.1,17,92.33,22.0).difference(country.buffer(.03))
out["nb"]=path(nb.difference(box(89.08,17,92.2,22.9)),.01)
out["chand"]=path(up("Chandpur Sadar","Matlab Uttar","Matlab Dakshin","Haimchar"),.003)
r=json.load(open(S+"/rivers.json")); L=[]
bb=box(88,20.5,92.8,26.7)
for f in r["features"]:
    if not f["geometry"]: continue
    s=shape(f["geometry"])
    if not s.intersects(bb): continue
    s=s.intersection(country.buffer(.01))
    if s.is_empty: continue
    for q in (s.geoms if hasattr(s,"geoms") else [s]):
        if q.geom_type=="LineString" and q.length>.03: L.append("M"+"L".join("%s %s"%P(*c[:2]) for c in q.simplify(.004).coords))
out["rivers"]="".join(L)
q={k:unary_union([s for p,s in F if p["name"]==k]).centroid for k in("Fenchuganj","Chandpur Sadar")}
print({k:(round(v.x,3),round(v.y,3)) for k,v in q.items()}, "districts",len(dl))
out["P"]={k:P(*v) for k,v in {"hakaluki":(92.067,24.66),"tanguar":(91.09,25.175),"chandpur":(90.64,23.23),"sundarbans":(89.5,22.05)}.items()}
# city map traced from the thesis study-area slide
im=cv2.imread(SLIDE); H,W=im.shape[:2]; k=W/2576
c=im[int(361*k):int(1210*k),int(1239*k):int(2455*k)].copy()
c[int(620*k):,int(985*k):int(1190*k)]=(255,255,255)   # inset
sm=cv2.medianBlur(c,9).astype(int)
def near(bgr,t): return (np.abs(sm-np.array(bgr)).max(axis=2)<t).astype("uint8")*255
x,y=int(80*k),int(560*k)
def trace(m,area,close,eps):
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(close,close)))
    cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); o=""
    for q in cs:
        if cv2.contourArea(q)<area: continue
        q=cv2.approxPolyDP(q,eps,True)[:,0]/k
        if len(q)>2:o+="M"+"L".join(f"{a:.1f} {b:.1f}" for a,b in q)+"Z"
    return o
wm=near((0xDE,0xD8,0xC5),9)
a=slice(int(620*k),int(665*k)),slice(int(215*k),int(285*k))
wm[a]=cv2.morphologyEx(wm[a],cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(91,91)))
out["water"]=trace(wm,500,25,2.2)
out["hills"]=trace(near((0xDE,0xE2,0xDD),4),9000,31,3)
json.dump(out,open(OUT+"/map.json","w"),separators=(",",":"))
print({a:len(b) for a,b in out.items()}, out["P"])
