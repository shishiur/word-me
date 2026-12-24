"""Build story-sample/story/index.html: the whole research story in one self-contained file."""
import base64,json,pathlib,re
H=pathlib.Path(__file__).parent; P=H.parent
uri=lambda p:"data:image/webp;base64,"+base64.b64encode(p.read_bytes()).decode()
def parts(f):
    h=(P/f/"index.html").read_text(); return re.search(r"<style>(.*?)</style>",h,re.S)[1],re.search(r"<main>(.*?)</main>",h,re.S)[1],re.search(r"</main><script>(.*?)</script>",h,re.S)[1]
def scope(css,pre):
    def block(s,indent=""):
        r="";k=0
        while k<len(s):
            j=s.find("{",k)
            if j<0: break
            sel=s[k:j].strip(); d=1; e=j+1
            while d: d+={"{":1,"}":-1}.get(s[e],0); e+=1
            body=s[j+1:e-1]
            if sel.startswith("@keyframes"): r+=f"{sel}{{{body}}}"
            elif sel.startswith("@media"): r+=f"{sel}{{{block(body)}}}"
            elif not re.match(r"(:root|\[data-theme|\*|body|main|h1)",sel): r+=",".join(f"{pre} {x.strip()}" for x in sel.split(","))+f"{{{body}}}"
            k=e
        return r
    return block(css)
mc,mh,mj=parts("map"); kc,kh,kj=parts("market")
secs=re.findall(r"<section>.*?</section>",mh,re.S); wet=re.search(r'<div class="stage wet">.*(?=<p class="credit">)',secs[0],re.S)[0]; city=re.search(r'<div class="stage">.*(?=<p class="credit">)',secs[1],re.S)[0]
fig=re.search(r'<div id="fig">.*(?=<p class="note">)',kh,re.S)[0]+"</div>"
# theme button lives in the page header now
mj=re.sub(r'\$\("theme"\)\.onclick=.*?;\n(?=const cv)',"",mj,flags=re.S).replace("ready.then(()=>{show(0)","window.PAINT={IM,fish,paint,ready};ready.then(()=>{show(0)")
kj=re.sub(r'\$\("theme"\)\.onclick=.*?;\n(?=addEventListener)',"",kj,flags=re.S)
extra={p.stem:uri(p) for p in sorted((H/"art").glob("*.webp"))}
S=lambda i,n,h,l,body,cr="":f'<section id="ch{i}" class="ch"><header><span class="no">{n}</span><div><h2>{h}</h2><p class="lead">{l}</p></div></header>{body}{f"<p class=credit>{cr}</p>" if cr else ""}</section>'
E=lambda k,lab:f'<div class="sc" id="{k}"><div class="vp" role="img" aria-label="{lab}"><div class="world"><svg class="ov" aria-hidden="true"></svg></div><div class="lbs"></div></div><div class="pn"><p class="tag"></p><h3></h3><p class="tx"></p><div class="big"></div><div class="nav"><div class="st"></div><button class="pp">Pause</button><button class="rp">Replay</button></div></div></div>'
LIM='<a href="https://www.mdpi.com/2300-7575/25/2/20">Limnological Review, 2025, 25(2), 20</a>'; OCE='<a href="https://doi.org/10.3390/oceans7030038">Oceans, 2026, 7(3), 38</a>'
body="".join([
S(1,1,"Three wetland systems, one survey","The work begins with a map: a freshwater floodplain, a great river and a mangrove coast.",f'<div class="m">{wet}</div>',f"Source: {LIM}. Boundaries: geoBoundaries (CC BY 4.0), from Bangladesh Bureau of Statistics. Rivers: Natural Earth. Haor markers show approximate centres, and the Sundarbans shading is approximate."),
S(2,2,"What a wetland gives","People depend on these waters in more ways than a catch can show.",E("s2","A haor with four kinds of ecosystem service growing out of it"),f"Source: {OCE}. Collaborative work."),
S(3,3,"What lives in them","Each water holds its own mix of fish.",E("s3","Fish of the three wetland systems and their species counts"),f"Source: {LIM}. Collaborative work."),
S(4,4,"What is changing them","The same places are under pressure, and not from one cause.",E("s4","The pressures on each of the three wetland systems"),f"Source: {LIM}. Collaborative work."),
S(5,5,"One fish, two waters","Hilsa moves between river and haor. Its DNA can help ask whether the two are linked.",E("s5","Hilsa from Hakaluki Haor and the Surma River compared with one gene"),f"Source: {OCE}. Collaborative work."),
S(6,6,"Listening to the haor","Counts and genes leave out the people who live with the water.",E("s6","A field visit to Tanguar Haor, from conversations to a shared question"),"Source: Team Hijol working paper, Can Fixed Rules Govern a Moving Commons?, 2026. Written by a team of seven."),
S(7,7,"From the water to the market","My thesis follows the fish to where people buy it.",f'<h3 class="sub">Eleven wet markets in Sylhet</h3><div class="m">{city}</div><h3 class="sub">One seller, one processing event, seven samples</h3><div class="k">{fig}</div><h3 class="sub">What the laboratory found</h3>{E("s9","Laboratory steps from enrichment broth to antibiotic resistance results")}',"Thesis results, not yet published. A linked surface does not show where contamination began. Market positions and base map traced from the thesis study area map. Map data: OpenStreetMap contributors, OpenMapTiles.")])
CSS=r'''
:root{--bg:#071116;--panel:#0c1a20;--sea:#091920;--land:#1a3035;--nb:#0e2026;--dist:#24393e;--coast:#3f6367;--river:#3f93a8;--hill:#1b3632;--hi:#3dc9be;--hi-soft:rgba(61,201,190,.26);--sand:#e0b878;--t1:#eef5f4;--t2:#b6c4c5;--t3:#8fa3a6;--line:#20353b;--halo:#071116;--glass:#5d7a80;--coral:#ef8a72}
[data-theme=light]{--bg:#f3f7f8;--panel:#fff;--sea:#dcebf0;--land:#fff;--nb:#eaf0f0;--dist:#dbe5e6;--coast:#93adb1;--river:#5aa9c0;--hill:#dcebe0;--hi:#0b7f78;--hi-soft:rgba(11,127,120,.2);--sand:#99610f;--t1:#0d2026;--t2:#3c5359;--t3:#5a6f74;--line:#d3dfe1;--halo:#fff;--glass:#8fa8ad;--coral:#c4513a}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:76px}body{margin:0;background:var(--bg);color:var(--t2);font:16px/1.6 Inter,system-ui,sans-serif;transition:background .4s,color .4s}
main{max-width:1200px;margin:auto;padding:0 20px 72px}h1,h2,h3{font-family:Manrope,Inter,sans-serif;color:var(--t1);line-height:1.2;margin:0;text-wrap:balance}a{color:var(--hi)}
.bar0{position:sticky;top:0;z-index:9;background:var(--bg);border-bottom:1px solid var(--line)}.bar0>div{max-width:1200px;margin:auto;padding:8px 20px;display:flex;gap:14px;align-items:center;justify-content:space-between}
.toc{display:flex;gap:4px}.toc a{display:grid;place-items:center;min-width:44px;height:44px;border-radius:10px;font:600 15px Manrope,sans-serif;color:var(--t3);text-decoration:none}.toc a[aria-current=true]{color:var(--t1);background:var(--hi-soft)}
button{font:600 14px Inter,system-ui,sans-serif;min-height:44px;padding:0 15px;border-radius:10px;border:1px solid var(--line);background:var(--panel);color:var(--t1);cursor:pointer}
button:focus-visible,a:focus-visible{outline:3px solid var(--sand);outline-offset:2px}button[aria-current=true]{border-color:var(--hi);color:var(--hi)}
.intro{padding:56px 0 8px;max-width:760px}.intro h1{font-size:clamp(30px,5vw,50px);letter-spacing:-.01em}.intro p{font-size:18px;margin:14px 0 0}
.ch{margin-top:72px}.ch>header{display:flex;gap:18px;margin-bottom:18px}.no{flex:none;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:var(--hi-soft);color:var(--t1);font:700 18px Manrope,sans-serif}.ch h2{font-size:clamp(24px,3.2vw,34px)}.lead{margin:6px 0 0;max-width:64ch}.sub{font-size:20px;margin:34px 0 14px!important}
.credit{font-size:13px;color:var(--t3);margin:10px 0 0}
.sc{display:grid;grid-template-columns:1.62fr 1fr;border:1px solid var(--line);border-radius:18px;overflow:hidden;background:var(--panel)}.vp{position:relative;overflow:hidden;height:510px;background:var(--panel)}
.world{position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform}.sp{position:absolute;left:0;top:0;transform-origin:0 0;opacity:0;visibility:hidden;max-width:none;display:block;transition:filter 1.6s}.rd{border-radius:28px}.ov{position:absolute;left:0;top:0;overflow:visible}
.ln{fill:none;stroke:var(--hi);stroke-width:4;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1;opacity:0}.ln.on{opacity:.75;stroke-dashoffset:0;transition:stroke-dashoffset 1.3s .5s ease-in-out,opacity .2s .5s}.fl{fill:var(--sand);opacity:0}.fl.m{fill:#a4713c}.fl.s{fill:var(--hi)}
.lbs{position:absolute;inset:0;pointer-events:none}.lb2{position:absolute;left:0;top:0;background:#071116;color:#fff;font:600 13.5px/1.25 Inter,sans-serif;padding:7px 11px;border-radius:8px;white-space:nowrap;opacity:0;transition:opacity .5s}.lb2.on{opacity:1}
.pn{padding:26px;display:flex;flex-direction:column;gap:12px;border-left:1px solid var(--line)}.pn p{margin:0}.pn h3{font-size:25px}.tag{color:var(--sand);font-weight:600}.nav{display:flex;flex-wrap:wrap;gap:8px;margin-top:auto;padding-top:8px}.st{display:contents}
.ns{display:grid;gap:10px;margin-top:4px}.ns div{display:flex;gap:12px;align-items:baseline}.ns b{font:700 34px/1 Manrope,sans-serif;color:var(--t1);font-variant-numeric:tabular-nums;min-width:2.6em}.ns div:only-child b{min-width:0;font-size:46px}.ns span{font-size:14px;color:var(--t3)}
[data-g]{opacity:0;transition:opacity .6s}[data-g].on{opacity:1}.bar{fill:var(--hi);opacity:.85;transform:scaleY(0);transform-box:fill-box;transform-origin:50% 100%}.on .bar{transform:none;transition:transform 1.2s .7s cubic-bezier(.2,.8,.2,1)}
.sq{fill:var(--hi-soft);stroke:var(--hi);stroke-width:3}.vs{fill:var(--coral);transform:scaleY(0);transform-box:fill-box;transform-origin:50% 50%}.on .vs{transform:none;transition:transform .5s 1.6s}
.wv{fill:var(--hi);transform-box:fill-box;transform-origin:50% 50%;transform:scaleY(.4)}.wl,.th{fill:none;stroke:#33505a;stroke-width:4;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1}.th{stroke:#c4513a;stroke-width:5}.on .wl{stroke-dashoffset:0;transition:stroke-dashoffset .9s calc(1.6s + var(--i)*.7s) linear}.on .th{stroke-dashoffset:0;transition:stroke-dashoffset 1.4s 1.8s ease-in-out}
.iso{fill:none;stroke:var(--glass);stroke-width:3}.am,.te{transition:fill .3s calc(.6s + var(--i)*.05s)}.on .am{fill:var(--coral);stroke:var(--coral)}.on .te{fill:var(--sand);stroke:var(--sand)}
.fin{margin-top:64px;border-top:1px solid var(--line);padding-top:20px;font-size:14px;color:var(--t3);max-width:76ch}
@media(max-width:820px){.sc{grid-template-columns:1fr}.vp{height:auto;aspect-ratio:1.18}.pn{border-left:0;border-top:1px solid var(--line);padding:20px}.pn h3{font-size:21px}.lb2{font-size:12px;padding:5px 8px;white-space:normal;width:max-content;max-width:36vw;text-align:center}.ch{margin-top:56px}.toc a{min-width:32px}.bar0>div{padding:6px 10px;gap:6px}.toc{gap:1px}.ns b{font-size:28px}.ch>header{gap:12px}#theme{padding:0 11px}}
'''
JS0='const STILL=matchMedia("(prefers-reduced-motion:reduce)").matches;const TH=document.getElementById("theme");TH.onclick=()=>{const r=document.documentElement,l=r.dataset.theme!=="light";r.dataset.theme=l?"light":"dark";TH.textContent=l?"Dark mode":"Light mode"};const TOC=[...document.querySelectorAll(".toc a")];const CO=new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting)TOC.forEach(a=>a.setAttribute("aria-current",a.hash==="#"+x.target.id))}),{rootMargin:"-45% 0px -50% 0px"});document.querySelectorAll(".ch").forEach(c=>CO.observe(c));'
names=["Map","Services","Fish","Pressures","Hilsa","Workshop","Markets"]
T=f'''<!doctype html><html lang="en" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Research story: from wetlands to fish markets</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,400;0,500;0,600;1,600&family=Manrope:wght@600;700&display=swap" rel="stylesheet"><style>{CSS}{scope(mc,".m")}{scope(kc,".k")}
.m .wet .side{{min-width:0}}.k #fig{{background:var(--panel)}}@media(prefers-reduced-motion:reduce){{*{{transition:none!important;animation:none!important;scroll-behavior:auto!important}}}}</style></head><body>
<div class="bar0"><div><nav class="toc" aria-label="Chapters">{"".join(f'<a href="#ch{i+1}" title="{n}" aria-label="Chapter {i+1}: {n}">{i+1}</a>' for i,n in enumerate(names))}</nav><button id="theme">Light mode</button></div></div>
<main><div class="intro"><h1>From Bangladesh's wetlands to its fish markets</h1><p>The research of Md Shishir Bhuyian in seven chapters: the waters, the fish, the people, and what reaches the market.</p></div>{body}
<p class="fin">Illustrations are AI-generated and show settings and organisms in general, not particular study sites, fish or plates. Numbers come from the sources named under each chapter.</p></main>
<script>{JS0}</script><script>(()=>{{{mj}}})();</script><script>(()=>{{{kj}}})();</script>
<script>const {{IM,fish,paint}}=PAINT;const ART={json.dumps(extra)};const READY=Promise.all([PAINT.ready,...Object.keys(ART).map(k=>{{const m=IM[k]=new Image;m.src=ART[k];return m.decode()}})]);
{(H/"scenes.js").read_text()}</script></body></html>'''
(H/"index.html").write_text(T); print(len(T)//1024,"KB")
