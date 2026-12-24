"""Research journey storyboard: nine illustrated chapters, each one a Lottie file."""
import base64, json, pathlib
D = pathlib.Path(__file__).parent; ART = D/"art"; OUT = D/"lottie"; OUT.mkdir(exist_ok=True)
W, H, OP = 664, 366, 300
CORAL, WHITE, TEAL, INK = (.90,.33,.22), (1,1,1), (.08,.47,.48), (.17,.29,.33)

# ---------- small Lottie writer ----------
EASE = {"o":{"x":[.23],"y":[1]},"i":{"x":[.32],"y":[1]}}
def st(v): return {"a":0,"k":v}
def kf(*ks):
    out=[]
    for n,(t,v) in enumerate(ks):
        k={"t":t,"s":v if isinstance(v,list) else [v]}
        if n<len(ks)-1: k.update(EASE)
        out.append(k)
    return {"a":1,"k":out}
def path(pts, closed=False, smooth=0.0):
    n=len(pts); i=[]; o=[]
    for a,p in enumerate(pts):
        q=pts[(a-1)%n] if closed or a else p; r=pts[(a+1)%n] if closed or a<n-1 else p
        t=((r[0]-q[0])*smooth/2,(r[1]-q[1])*smooth/2); i.append([-t[0],-t[1]]); o.append([t[0],t[1]])
    return {"ty":"sh","ks":st({"i":i,"o":o,"v":[list(p) for p in pts],"c":closed})}
def ell(x,y,w,h=None): return {"ty":"el","p":st([x,y]),"s":st([w,h or w]),"d":1}
def rect(x,y,w,h,r=0): return {"ty":"rc","p":st([x,y]),"s":st([w,h]),"r":st(r),"d":1}
def stroke(c,w,o=100,dash=None):
    s={"ty":"st","c":st([*c,1]),"o":st(o),"w":st(w),"lc":2,"lj":2}
    if dash: s["d"]=[{"n":"d","v":st(dash[0])},{"n":"g","v":st(dash[1])},{"n":"o","v":st(0)}]
    return s
def fill(c,o=100): return {"ty":"fl","c":st([*c,1]),"o":st(o),"r":1}
def trim(a,b,end=100): return {"ty":"tm","s":st(0),"e":kf((a,0),(b,end)),"o":st(0),"m":1}
def group(*it): return {"ty":"gr","it":[*it,{"ty":"tr","p":st([0,0]),"a":st([0,0]),"s":st([100,100]),"r":st(0),"o":st(100)}]}
def layer(nm,shapes,at=0,fade=12,p=None,s=None,a=(0,0),o=None):
    return {"ty":4,"nm":nm,"parent":1,"ip":0,"op":OP,"st":0,"bm":0,"shapes":shapes,
            "ks":{"o":o or kf((at,0),(at+fade,100)),"r":st(0),"p":p or st([*a,0]),"a":st([*a,0]),"s":s or st([100,100,100])}}
def line(nm,shape,a,b,end=100,w=3.4,dash=None):        # coral line with a white edge so it reads on any art
    if dash: return layer(nm,[group(shape,stroke(CORAL,w,100,dash)),group(shape,stroke(WHITE,w+4,85,dash))],a,30)
    return layer(nm,[group(shape,trim(a,b,end),stroke(CORAL,w)),group(shape,trim(a,b,end),stroke(WHITE,w+4,85))],a,4)
def dot(nm,x,y,at,r=13):
    return layer(nm,[group(ell(x,y,r),fill(CORAL)),group(ell(x,y,r+9),fill(WHITE,92))],at,8,a=(x,y),s=kf((at,[86,86,100]),(at+22,[100,100,100])))
def comp(n,name,layers):
    img={"ty":2,"nm":"Illustration","ind":1,"refId":"art","ip":0,"op":OP,"st":0,"bm":0,
         "ks":{"o":st(100),"r":st(0),"p":st([W/2,H/2,0]),"a":st([W/2,H/2,0]),"s":kf((0,[105,105,100]),(OP-1,[100.6,100.6,100]))}}
    for k,l in enumerate(layers): l["ind"]=k+2
    b=base64.b64encode((ART/f"p{n}.webp").read_bytes()).decode()
    j={"v":"5.12.2","fr":60,"ip":0,"op":OP,"w":W,"h":H,"nm":name,"ddd":0,
       "assets":[{"id":"art","w":W,"h":H,"u":"","p":"data:image/webp;base64,"+b,"e":1}],"layers":[*layers,img]}
    (OUT/f"{n}-{name}.json").write_text(json.dumps(j,separators=(",",":"))); return j

# ---------- the nine scenes (first layer in a list is on top) ----------
import math
hexa=lambda x,y,r:[(x+r*math.cos(math.radians(60*k+30)),y+r*math.sin(math.radians(60*k+30))) for k in range(6)]
blob=[(482,160),(505,140),(528,150),(533,172),(545,188),(566,186),(585,196),(588,222),(562,240),(525,236),(494,226),(476,196)]
S={}
S[1]=("molecule",[
  layer("Ligand",[group(path(hexa(553,171,12),True),stroke(CORAL,4)),group(path([(563,165),(576,157)]),stroke(CORAL,4))],40,14,p=kf((40,[44,-26,0]),(150,[0,0,0]))),
  layer("Protein pocket",[group(path(blob,True,.55),trim(10,80),stroke(TEAL,4)),group(path(blob,True,.55),fill(TEAL,14))],10,20)])
def frame(k,at): 
    w,h=110+k*165,62+k*92
    return layer(f"View {k+1}",[group(rect(332,190,w,h,8),stroke(WHITE,3.2,95 if k==3 else 80))],at,14,a=(332,190),s=kf((at,[80,80,100]),(at+50,[100,100,100])))
S[2]=("wetland",[layer("Start",[group(rect(332,190,26,15,4),stroke(CORAL,4))],8,12)]+[frame(k,30+k*32) for k in range(4)])
S[3]=("tissue-to-tube",[
  layer("Tube fills",[group(rect(166,93,13,22,5),fill(CORAL,72))],150,10,a=(166,104),s=kf((150,[100,8,100]),(215,[100,100,100]))),
  line("Sample to tube",path([(322,150),(260,128),(196,132),(168,112)],False,.8),70,150),
  line("Tissue sample",ell(338,158,34),20,70)])
S[4]=("closed-season",[
  line("Closed water",path([(20,88),(644,88)]),60,170,dash=None,w=3.4),
  *[dot(f"Float {k+1}",40+k*117,88,90+k*16,11) for k in range(6)]])
S[5]=("interview-notes",[
  layer(f"Line {k+1}",[group(path([(372-k*4,264+k*14),(376-k*4,268+k*14),(383-k*4,259+k*14)]),trim(30+k*34,48+k*34),stroke(CORAL,3)),
                       group(path([(392-k*4,264+k*14),(425-k*4+[0,18,30,44][k],265+k*14)]),trim(42+k*34,74+k*34),stroke(INK,2.6,85))],30+k*34,4) for k in range(4)])
F=[(190,72),(490,78),(190,172),(495,188),(200,272),(505,300)]
S[6]=("many-species",[dot(f"Species {k+1}",*p,16+k*18) for k,p in enumerate(F)]+[
  layer("Links",[group(path([F[a],F[b]]),trim(120+n*10,165+n*10),stroke(WHITE,2.6,88)) for n,(a,b) in enumerate([(0,1),(0,2),(1,3),(2,3),(2,4),(3,5),(4,5)])],118,4)])
M=[(250,190),(300,225),(352,196),(402,222),(330,240),(280,206)]
S[7]=("unfinished-question",[
  line("Unfinished circle",ell(332,214,268,118),30,190,end=70,w=4),
  *[layer(f"Microbe {k+1}",[group(rect(x,y,15,7,3.5),fill(WHITE,95))],110+k*14,16,p=kf((110+k*14,[0,8,0]),(170+k*14,[0,0,0]))) for k,(x,y) in enumerate(M)]])
P=[(170,272),(245,196),(95,112),(290,120),(412,118),(588,118)]
glow={"ty":"gf","o":st(100),"r":1,"t":2,"s":st([428,42]),"e":st([428,180]),"g":{"p":2,"k":st([0,1,.86,.5,1,1,.86,.5,0,.75,1,0])}}
S[8]=("market-samples",[dot(f"Sample point {k+1}",*p,30+k*22) for k,p in enumerate(P)]+[
  layer("Bulb",[group(ell(428,42,276),glow)],0,1,o=kf((0,25),(90,75),(180,45),(299,65)))])
T=[434,476,522,571,611]
S[9]=("gut-candidates",[
  line("Question still open",ell(190,170,176,76),40,220,end=84,w=4),
  *[layer(f"Growth {k+1}",[group(rect(x-1,306,19,74,8),fill((.93,.84,.58),[78,34,58,20,66][k]))],70+k*14,10,a=(x-1,343),s=kf((70+k*14,[100,6,100]),(180+k*14,[100,[96,60,82,44,90][k],100]))) for k,x in enumerate(T)]])
LOT=[comp(n,*S[n]) for n in range(1,10)]

# ---------- the story ----------
SCALE=["Molecule","Population","Ecosystem","Community","Host and microbe"]
CH=[ # question, text, carried forward, scale index, note under the picture
("Can a molecule stop a fungus?","I began at a computer. A study of <i>Magnaporthe oryzae</i>, the fungus behind rice blast, took me through docking and molecular dynamics. I learned much of the software on my own, as the project demanded it.","One result is rarely enough.",0,"The shape on the screen is a schematic of docking."),
("What is this knowledge for?","<i>A Life on Our Planet</i> made conservation feel urgent. I had been fascinated by Hilsa for a long time, and that urgency now had one species to build around.","A focal species.",1,"The view widens from one point to a whole floodplain."),
("Do two waters hold different fish?","I helped extract Hilsa DNA. The study found low differentiation between Hakaluki Haor and the Surma River, consistent with a connected stock. It rests on three fish from each water, so it is a cautious answer.","Genetics shows a pattern. It does not explain it.",1,"Tissue sample to tube. Schematic."),
("Why would a fishing ban fail?","A ban can be right for the fish and still fail for the people who live by fishing. Livelihoods, ecosystem services and policy turned out to be parts of the same problem.","Systems thinking.",2,"Boats ashore, water closed."),
("What do people say about it?","So I went and asked. Community field research showed me how interventions and livelihoods look once they leave the clean structure of a paper.","Evidence has a human side.",3,"Interview notes."),
("Is it the same everywhere?","A comparison of the Sylhet haors, the Meghna basin and the Sundarbans recorded 165 fish species, 35 of them threatened. One fish had opened a question about a whole country.","Biodiversity assessment.",2,"The fish stand for variety. They are not species records."),
("What is happening inside the fish?","I wanted to study the Hilsa gut microbiome. Sequencing access, preservation and budget made it unworkable. A smaller, culture-based version could not be completed either.","A good question still has to be doable.",4,"The circle stays open because the study did."),
("What can I finish, and finish well?","My thesis went to 11 wet markets in Sylhet and took 154 samples from fish, water, handlers, tools and surfaces. It confirmed 40 <i>Salmonella</i> isolates by <i>invA</i> PCR. Fourteen of the 40 had a MAR index of 0.333 or higher.","Say what the data show, and what they cannot.",4,"Dots mark some of the places sampled."),
("Can the fish’s own bacteria help it?","The open question came back in a form I can work on. I now help screen gut bacteria from pabda (<i>Ompok pabda</i>) for acid and bile tolerance. They are candidates, not proven probiotics.","The question I want to take further: how do environment and microbes shape the health of fish?",4,"Ongoing work. Tube colours are illustrative, not results."),
]
steps="".join(f'''<li class="step" data-i="{n}"><h3>{q}</h3><p>{t}</p><p class="keep"><b>{"Next" if n==8 else "What I kept"}</b> {k}</p></li>''' for n,(q,t,k,s,c) in enumerate(CH))
html=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Research journey storyboard</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,400;0,500;0,600;1,400&family=Manrope:wght@600;700&display=swap"><style>
*{{box-sizing:border-box}}body{{margin:0;background:#071116;color:#b6c4c5;font:400 1.06rem/1.65 Inter,system-ui,sans-serif}}
.shell{{max-width:1160px;margin:0 auto;padding:0 20px}}
header{{padding:clamp(56px,10vh,110px) 0 0}}h1,h3{{font-family:Manrope,Inter,sans-serif;color:#f4f7f6;letter-spacing:-.03em;text-wrap:balance}}
h1{{margin:0 0 18px;font-size:clamp(2.1rem,5vw,3.6rem);line-height:1.06;font-weight:700}}header p{{margin:0;max-width:54ch;font-size:1.15rem}}
.tale{{display:grid;grid-template-columns:minmax(0,1.32fr) minmax(0,1fr);gap:clamp(28px,5vw,64px)}}
.pin{{position:sticky;top:0;height:100vh;display:flex;flex-direction:column;justify-content:center}}
.stage{{position:relative;aspect-ratio:{W}/{H};border-radius:16px;overflow:hidden;background:#dfe9e6}}
.sc{{position:absolute;inset:0;opacity:0;transition:opacity .7s ease}}.sc.on{{opacity:1}}.sc svg{{display:block}}
.cap{{display:flex;justify-content:space-between;gap:16px;align-items:center;margin-top:10px;min-height:44px;font-size:.84rem;line-height:1.45;color:#8fa1a4}}
.cap button{{flex:none;min-height:44px;padding:0 16px;border-radius:999px;border:1px solid rgba(117,201,195,.4);background:none;color:#f4f7f6;font:500 .88rem Inter,sans-serif;cursor:pointer}}.cap button:focus-visible{{outline:3px solid #3dc9be;outline-offset:2px}}
.scale{{list-style:none;margin:18px 0 0;padding:0;display:grid;grid-template-columns:repeat(5,1fr);position:relative}}
.scale:before{{content:"";position:absolute;left:10%;right:10%;top:7px;height:2px;background:#21363b}}
.scale li{{position:relative;padding-top:24px;text-align:center;font-size:.84rem;line-height:1.3;color:#8fa1a4;transition:color .4s}}
.scale li:before{{content:"";position:absolute;left:50%;top:0;width:12px;height:12px;margin-left:-8px;border-radius:50%;border:2px solid #3a5358;background:#071116;transition:.4s}}
.scale .seen:before{{background:#2a6f6d;border-color:#2a6f6d}}.scale .now{{color:#f4f7f6}}.scale .now:before{{background:#e8623f;border-color:#e8623f;transform:scale(1.35)}}
.steps{{list-style:none;margin:0;padding:0 0 10vh}}.step{{min-height:88vh;display:flex;flex-direction:column;justify-content:center;opacity:.32;transition:opacity .5s}}.step.on{{opacity:1}}
.step h3{{margin:0 0 14px;font-size:clamp(1.55rem,2.6vw,2.15rem);line-height:1.15;font-weight:700}}.step p{{margin:0;max-width:46ch}}.step .keep{{margin-top:18px;color:#f4f7f6}}.keep b{{display:block;font-weight:500;font-size:.88rem;color:#91e2dc}}
@media(max-width:820px){{.tale{{display:block}}.pin{{height:auto;top:0;z-index:2;background:#071116;padding:12px 0 12px;margin-top:24px}}.stage{{border-radius:12px}}.cap{{margin-top:4px}}.scale{{margin-top:4px}}.scale li{{font-size:.72rem;padding-top:20px}}.step{{min-height:62vh;justify-content:flex-start;padding-top:28px}}.steps{{padding-bottom:30vh}}}}
@media(prefers-reduced-motion:reduce){{.sc,.step,.scale li,.scale li:before{{transition:none}}#again{{display:none}}}}
</style></head><body><div class="shell"><header><h1>How one question led to the next.</h1><p>Six steps took me outward, from a molecule to the wetlands of a whole country. The next ones brought me back inside the fish.</p></header>
<section class="tale"><div class="pin"><div class="stage" id="stage" aria-hidden="true">{"".join('<div class="sc"></div>' for _ in CH)}</div>
<div class="cap"><span><span id="note"></span> AI-generated illustration.</span><button type="button" id="again">Replay</button></div>
<ol class="scale" aria-label="Scale of the question">{"".join(f"<li>{s}</li>" for s in SCALE)}</ol></div>
<ol class="steps">{steps}</ol></section></div>
<script>{(ART/"lottie_light.min.js").read_text()}</script><script>
(function(){{var D={json.dumps(LOT,separators=(",",":"))},N={json.dumps([c[4] for c in CH])},K={json.dumps([c[3] for c in CH])};
var still=matchMedia('(prefers-reduced-motion: reduce)').matches,sc=document.querySelectorAll('.sc'),st=document.querySelectorAll('.step'),li=document.querySelectorAll('.scale li'),A=[],cur=-1;
function get(i){{ if(!A[i]&&D[i]) A[i]=lottie.loadAnimation({{container:sc[i],renderer:'svg',loop:false,autoplay:false,animationData:D[i],rendererSettings:{{preserveAspectRatio:'xMidYMid slice'}}}}); return A[i]; }}
function play(i){{var a=get(i); still?a.goToAndStop({OP-1},true):a.goToAndPlay(0,true);}}
function show(i){{ if(i===cur) return; if(A[cur]) A[cur].pause(); cur=i; play(i); get(i+1); document.getElementById('note').textContent=N[i];
 sc.forEach(function(e,k){{e.classList.toggle('on',k===i);}}); st.forEach(function(e,k){{e.classList.toggle('on',k===i);}});
 li.forEach(function(e,k){{e.classList.toggle('now',k===K[i]); e.classList.toggle('seen',k!==K[i]&&K.slice(0,i+1).indexOf(k)>=0);}}); }}
function pick(){{ var y=innerWidth>820?innerHeight*.5:document.querySelector('.pin').getBoundingClientRect().bottom+120,b=0; st.forEach(function(e,k){{ if(e.getBoundingClientRect().top<y) b=k; }}); show(b); }}
addEventListener('scroll',pick,{{passive:true}}); addEventListener('resize',pick); document.getElementById('again').onclick=function(){{play(cur);}}; window.__A=A; pick(); }})();
</script></body></html>'''
(D/"index.html").write_text(html); print(len(html)//1024,"KB page;",[f.name for f in sorted(OUT.iterdir())])
