"""Build story-sample/map/index.html: a decision sample, not linked from the site."""
import base64, json, pathlib
H = pathlib.Path(__file__).parent
D = json.loads((H / "data/map.json").read_text())
b64 = lambda p: "data:image/webp;base64," + base64.b64encode((H.parent / "src" / p).read_bytes()).decode()
HTML = r'''<!doctype html><html lang="en" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Map and theme sample</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Manrope:wght@600;700&display=swap" rel="stylesheet">
<style>
:root{--bg:#071116;--panel:#0c1a20;--sea:#091920;--land:#1a3035;--nb:#0e2026;--dist:#24393e;--coast:#3f6367;--river:#3f93a8;--hill:#1b3632;--hi:#3dc9be;--hi-soft:rgba(61,201,190,.26);--sand:#e0b878;--t1:#eef5f4;--t2:#b6c4c5;--t3:#8fa3a6;--line:#20353b;--halo:#071116}
[data-theme=light]{--bg:#f3f7f8;--panel:#fff;--sea:#dcebf0;--land:#fff;--nb:#eaf0f0;--dist:#dbe5e6;--coast:#93adb1;--river:#5aa9c0;--hill:#dcebe0;--hi:#0b7f78;--hi-soft:rgba(11,127,120,.2);--sand:#99610f;--t1:#0d2026;--t2:#3c5359;--t3:#5a6f74;--line:#d3dfe1;--halo:#fff}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--t2);font:16px/1.6 Inter,system-ui,sans-serif;transition:background .4s,color .4s}
main{max-width:1160px;margin:auto;padding:28px 20px 64px}h1,h2,h3{font-family:Manrope,Inter,sans-serif;color:var(--t1);line-height:1.2;margin:0}
h1{font-size:clamp(24px,3.4vw,34px)}h2{font-size:clamp(21px,2.6vw,28px);margin-bottom:8px}
.top{display:flex;gap:16px;justify-content:space-between;align-items:center;flex-wrap:wrap}
button{font:600 14px Inter,system-ui,sans-serif;min-height:44px;padding:0 16px;border-radius:10px;border:1px solid var(--line);background:var(--panel);color:var(--t1);cursor:pointer}
button:focus-visible{outline:3px solid var(--sand);outline-offset:2px}button[aria-current=true]{border-color:var(--hi);color:var(--hi)}
section{margin-top:52px}.lead{margin:0 0 18px;max-width:68ch}
.stage{display:grid;grid-template-columns:1.45fr 1fr;border:1px solid var(--line);border-radius:18px;overflow:hidden;background:var(--panel)}
.map{position:relative;background:var(--sea);height:560px}.map svg{width:100%;height:100%;display:block}#city{background:var(--land)}
.side{padding:26px;display:flex;flex-direction:column;gap:14px}.side h3{font-size:24px}.side p{margin:0}
.tag{color:var(--sand);font-weight:600}.nav{display:flex;flex-wrap:wrap;gap:8px;margin-top:auto}
.nb{fill:var(--nb)}.land{fill:var(--land);stroke:var(--coast);stroke-width:1.3}.dist{fill:none;stroke:var(--dist);stroke-width:.8}.riv{fill:none;stroke:var(--river);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.land,.dist,.riv,.area{vector-effect:non-scaling-stroke}.area{fill:var(--hi-soft);stroke:var(--hi);stroke-width:1.6;opacity:0;transition:opacity .7s}.area.on{opacity:1}
.pin{opacity:0;transition:opacity .5s}.pin.on{opacity:1}.pin circle.d{fill:var(--sand);stroke:var(--halo);stroke-width:2}.ring{fill:none;stroke:var(--sand);stroke-width:1.5;opacity:0}
.now .ring{animation:r 1.8s ease-out infinite}@keyframes r{0%{r:8px;opacity:.9}100%{r:30px;opacity:0}}
text{font:600 14px Inter,system-ui,sans-serif;fill:var(--t1);paint-order:stroke;stroke:var(--halo);stroke-width:4px;stroke-linejoin:round}text.big{font:700 26px Manrope,sans-serif}
.count{display:grid;grid-template-columns:repeat(3,auto);gap:4px 22px;justify-content:start}.count b{font:700 30px Manrope,sans-serif;color:var(--t1);font-variant-numeric:tabular-nums}.count span{font-size:13px;color:var(--t3)}
ol{list-style:none;margin:0;padding:0;font-size:14px}ol li{display:flex;justify-content:space-between;gap:10px;padding:3px 8px;border-radius:6px;opacity:.45;transition:opacity .4s}ol li.on{opacity:1}ol li.now{background:var(--hi-soft);color:var(--t1)}
.credit{font-size:12.5px;color:var(--t3);margin:10px 0 0}
.art{display:grid;grid-template-columns:1fr 1fr;gap:20px}.art figure{margin:0;border:1px solid var(--line);border-radius:18px;overflow:hidden;background:var(--panel)}.art figcaption{padding:14px 18px;font-size:14px}
.pic{height:300px;display:grid;place-items:center;background:var(--sea);overflow:hidden}.pic.w{background:#fff}.pic img{display:block}.pic .full{width:100%;height:100%;object-fit:cover;object-position:50% 40%}.pic .cut{width:74%}
@media(max-width:820px){.stage,.art{grid-template-columns:1fr}.map{height:400px}#city{height:280px}.side{padding:20px}}
@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
</style></head><body><main>
<div class="top"><h1>Map and theme sample</h1><button id="theme" aria-pressed="false">Switch to light mode</button></div>
<section><h2>Three wetland systems, one survey</h2><p class="lead">Fish genetic resources were compared across the Sylhet floodplain, the Meghna River basin and the Sundarbans mangrove.</p>
<div class="stage"><div class="map"><svg id="bd" role="img" aria-label="Map of Bangladesh showing the three wetland systems of the survey">
<defs><linearGradient id="fade" gradientUnits="userSpaceOnUse" x1="0" y1="850" x2="0" y2="885"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="soft" maskUnits="userSpaceOnUse" x="0" y="800" width="600" height="400"><rect x="0" y="800" width="600" height="400" fill="url(#fade)"/></mask></defs><path class="nb" d="@nb@"/><path class="land" d="@land@"/><path class="dist" d="@districts@"/>
<path class="area" data-a="sylhet" d="@sylhetdiv@"/><path class="area" data-a="chand" d="@chand@"/><g mask="url(#soft)"><path class="area" data-a="sund" d="@sund@"/></g>
<path class="riv" d="@rivers@"/><g id="pa"></g></svg></div>
<div class="side"><p class="tag" id="at"></p><h3 id="ah"></h3><p id="ap"></p><div class="nav" id="an"></div></div></div>
<p class="credit">Boundaries: geoBoundaries (CC BY 4.0), from Bangladesh Bureau of Statistics. Rivers: Natural Earth. Haor markers show approximate centres, and the Sundarbans shading is approximate.</p></section>
<section><h2>Eleven wet markets in Sylhet</h2><p class="lead">At each processing event, seven linked samples came from one seller.</p>
<div class="stage"><div class="map" id="city"><svg id="sy" role="img" aria-label="Map of Sylhet city showing the eleven sampled wet markets"><path d="@hills@" fill="var(--hill)"/><path d="@water@" fill="var(--river)"/><g id="pb"></g></svg></div>
<div class="side"><div class="count"><b id="c1">0</b><b id="c2">0</b><b id="c3">0</b><span>markets</span><span>processing events</span><span>samples</span></div><ol id="ml"></ol><div class="nav"><button id="bp">Pause</button><button id="br">Replay</button></div></div></div>
<p class="credit">Market positions and base map traced from the thesis study area map. Map data: OpenStreetMap contributors, OpenMapTiles.</p></section>
<section><h2>Painted art in both modes</h2><p class="lead">The same picture files, not redrawn. Only the surface behind them changes.</p><div class="art">
<figure><div class="pic w"><img class="full" alt="Painted scene of a seasonal haor wetland" src="@haor@"></div><figcaption>A full scene keeps its own light background, like a figure in a journal.</figcaption></figure>
<figure><div class="pic"><img class="cut" alt="Painted hilsa" src="@hilsa@"></div><figcaption>A cut-out object sits directly on the theme colour.</figcaption></figure></div></section>
</main><script>
const NS="http://www.w3.org/2000/svg",$=i=>document.getElementById(i),still=matchMedia("(prefers-reduced-motion:reduce)").matches;
const el=(n,a,p,t)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);if(t!=null)e.textContent=t;p&&p.append(e);return e};
function pin(g,x,y,label,dx,dy,anchor){const p=el("g",{class:"pin"},g);p._x=x;p._y=y;el("circle",{class:"ring",r:8},p);el("circle",{class:"d",r:6},p);el("text",{x:dx,y:dy,"text-anchor":anchor},p,label);return p}
const views={};function setView(s,v){views[s.id]=v;const w=s.clientWidth,h=s.clientHeight;let[cx,cy,vw,vh]=v;const k=Math.max(vw/w,vh/h);s.setAttribute("viewBox",[cx-w*k/2,cy-h*k/2,w*k,h*k]);s.querySelectorAll(".pin").forEach(p=>p.setAttribute("transform",`translate(${p._x} ${p._y}) scale(${k})`))}
let raf;function fly(s,to){cancelAnimationFrame(raf);const a=views[s.id];if(!a||still)return setView(s,to);const t0=performance.now(),D=1500;(function f(t){let u=Math.min(1,Math.max(0,(t-t0)/D));u=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;setView(s,a.map((v,i)=>i<2?v+(to[i]-v)*u:v*Math.pow(to[i]/v,u)));if(u<1)raf=requestAnimationFrame(f)})(t0)}
const P=@P@,bd=$("bd"),A=[["hakaluki","Hakaluki Haor",-13,5,"end"],["tanguar","Tanguar Haor",13,5,"start"],["chandpur","Meghna at Chandpur",13,5,"start"],["sundarbans","Sundarbans",13,5,"start"]].map(a=>pin($("pa"),...P[a[0]],a[1],a[2],a[3],a[4]));
const all=[430,617,900,1260],steps=[
{n:"Overview",t:"Bangladesh",h:"Three wetland systems",p:"A freshwater floodplain, a river to estuary corridor and a brackish mangrove forest.",v:all,a:["sylhet","chand","sund"],q:[]},
{n:"Hakaluki",t:"Ecologically Critical Area, 1999",h:"Hakaluki Haor",p:"Sylhet floodplain. Nearest survey site: Fenchuganj Bazar.",v:[720,395,330,330],a:["sylhet"],q:[0]},
{n:"Tanguar",t:"Ramsar site, 2000. Ecologically Critical Area, 1999",h:"Tanguar Haor",p:"Sylhet floodplain. Nearest survey site: Uttor Sreepur, Sunamganj.",v:[610,335,330,330],a:["sylhet"],q:[1]},
{n:"Meghna",t:"National hilsa sanctuary, Shatnol to Char Alexander",h:"Meghna River at Chandpur",p:"River to estuary corridor. Survey sites: Tarpor Chandi and Borostation.",v:[510,700,300,300],a:["chand"],q:[2]},
{n:"Sundarbans",t:"Largest contiguous mangrove forest in the world",h:"Sundarbans",p:"Ramsar site since 1992, World Heritage since 1997. Six survey sites across Khulna, Bagerhat and Satkhira.",v:[285,930,330,330],a:["sund"],q:[3]},
{n:"Together",t:"165 fish species recorded",h:"What each system held",p:"Sylhet floodplain 81, Meghna basin 95, Sundarbans 104. Many species occur in more than one system.",v:all,a:["sylhet","chand","sund"],q:[0,1,2,3]}];
let cur=0;function show(i){cur=i;const s=steps[i];$("at").textContent=s.t;$("ah").textContent=s.h;$("ap").textContent=s.p;document.querySelectorAll("[data-a]").forEach(e=>e.classList.toggle("on",s.a.includes(e.dataset.a)));A.forEach((p,j)=>{p.classList.toggle("on",s.q.includes(j));p.classList.toggle("now",s.q[0]===j&&i<5)});[...$("an").children].forEach((b,j)=>b.setAttribute("aria-current",j===i));fly(bd,s.v)}
steps.forEach((s,i)=>{const b=document.createElement("button");b.textContent=s.n;b.onclick=()=>show(i);$("an").append(b)});
const M=[["Kazir Bazar",173,623,2,-12,-10,"end"],["Lal Bazar",271,612,2,-13,-9,"end"],["Major Tila Bazar",513,565,2,13,5,"start"],["Madina Market",136,491,3,0,-14,"middle"],["Shibganj Fish Market",403,588,2,8,24,"start"],["Sadarghat / Keane Bridge",250,640,2,0,26,"middle"],["Shahi Eidgah Bazar",332,514,2,0,-14,"middle"],["Baluchar Natun Bazar",431,492,1,13,5,"start"],["Ambarkhana Bazar",271,524,2,-13,5,"end"],["Boteswar Bazar",974,306,2,0,-14,"middle"],["Jalal Bazar",277,612,2,12,-6,"start"]];
const sy=$("sy"),B=M.map(m=>pin($("pb"),m[1],m[2],"",m[4],m[5],m[6]));M.forEach((m,i)=>{const l=document.createElement("li");l.innerHTML=`<span>${m[0]}</span><span>${m[3]} ${m[3]>1?"events":"event"}</span>`;$("ml").append(l)});
let mi=-1,tm,run=!still;function city(){const n=mi+1,e=M.slice(0,n).reduce((a,m)=>a+m[3],0);$("c1").textContent=n;$("c2").textContent=e;$("c3").textContent=e*7;const done=mi===M.length-1;B.forEach((p,i)=>{p.classList.toggle("on",i<=mi);p.classList.toggle("now",i===mi&&!still);p.lastChild.textContent=i===mi?M[i][0]:"";$("ml").children[i].className=(i<=mi?"on":"")+(i===mi?" now":"")});if(done)$("bp").textContent="Finished"}
function tick(){clearTimeout(tm);if(!run||mi>=M.length-1)return;mi++;city();tm=setTimeout(tick,1300)}
$("bp").onclick=()=>{if(mi>=M.length-1)return;run=!run;$("bp").textContent=run?"Pause":"Play";run?tick():clearTimeout(tm)};
$("br").onclick=()=>{clearTimeout(tm);if(still){mi=M.length-1;return city()}mi=-1;run=true;$("bp").textContent="Pause";tick()};
$("theme").onclick=()=>{const r=document.documentElement,l=r.dataset.theme!=="light";r.dataset.theme=l?"light":"dark";$("theme").setAttribute("aria-pressed",l);$("theme").textContent=l?"Switch to dark mode":"Switch to light mode"};
const cv=()=>innerWidth>820?[575,435,1010,820]:[555,425,1060,840];addEventListener("resize",()=>{setView(bd,steps[cur].v);setView(sy,cv())});
setView(bd,all);setView(sy,cv());show(0);if(still){mi=M.length-1;city()}else{city();new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();tick()}},{threshold:.3}).observe($("city"))}
</script></body></html>'''
for k, v in D.items(): HTML = HTML.replace(f"@{k}@", json.dumps(v) if k == "P" else v)
HTML = HTML.replace("@haor@", b64("haor.webp")).replace("@hilsa@", b64("hilsa.webp"))
(H / "index.html").write_text(HTML); print(round(len(HTML) / 1024), "KB")
