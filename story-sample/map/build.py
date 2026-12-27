"""Build story-sample/map/index.html: a decision sample, not linked from the site."""
import base64, json, pathlib
H = pathlib.Path(__file__).parent
D = json.loads((H / "data/map.json").read_text())
b64 = lambda p: "data:image/webp;base64," + base64.b64encode((H / "art" / p).read_bytes()).decode()
LAY = json.loads((H / "art/layers.json").read_text())
ART = {k: b64(k + ".webp") for k in {*LAY, *(q["f"] for v in LAY.values() for q in v)}}
HTML = r'''<!doctype html><html lang="en" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Map story sample</title>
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
.wet{grid-template-columns:.82fr 1fr;position:relative}.wet .map{height:660px}.wet .side{padding:24px 26px;gap:10px;position:relative}
#pics{position:relative;flex:1;display:grid;place-items:center;min-height:320px}.block{position:absolute;inset:0;margin:auto;width:100%;aspect-ratio:955/520;height:max-content;opacity:0;visibility:hidden;will-change:transform,opacity}.block.on{opacity:1;visibility:visible}
.block canvas{width:100%;height:auto;display:block}.lb{position:absolute;transform:translate(-50%,-50%);background:#071116;color:#fff;font:600 13px/1.2 Inter,sans-serif;padding:6px 10px;border-radius:8px;white-space:nowrap;opacity:0;transition:opacity .5s}.lb.on{opacity:1}
#trio{display:none;grid-template-columns:repeat(3,1fr);gap:14px;width:100%;align-self:center}#trio.on{display:grid}#trio img{width:100%;display:block}#trio b{display:block;font:700 34px/1.1 Manrope,sans-serif;color:var(--t1);margin-top:10px}#trio.nonum b{display:none}#trio span{font-size:13.5px;color:var(--t3)}
@media(max-width:820px){.stage,.wet{grid-template-columns:1fr}.map,.wet .map{height:340px}#pics{min-height:0;aspect-ratio:955/560}.lb{font-size:11px;padding:4px 7px}#trio b{font-size:26px}#city{height:280px}.side{padding:20px}}
@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
</style></head><body><main>
<div class="top"><h1>Map story sample</h1><button id="theme" aria-pressed="false">Switch to light mode</button></div>
<section><h2>Three wetland systems, one survey</h2><p class="lead">Fish genetic resources were compared across the Sylhet floodplain, the Meghna River basin and the Sundarbans mangrove.</p>
<div class="stage wet"><div class="map"><svg id="bd" role="img" aria-label="Map of Bangladesh showing the three wetland systems of the survey">
<defs><linearGradient id="fade" gradientUnits="userSpaceOnUse" x1="0" y1="850" x2="0" y2="885"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="soft" maskUnits="userSpaceOnUse" x="0" y="800" width="600" height="400"><rect x="0" y="800" width="600" height="400" fill="url(#fade)"/></mask></defs><path class="nb" d="@nb@"/><path class="land" d="@land@"/><path class="dist" d="@districts@"/>
<path class="area" data-a="sylhet" d="@sylhetdiv@"/><path class="area" data-a="chand" d="@chand@"/><g mask="url(#soft)"><path class="area" data-a="sund" d="@sund@"/></g>
<path class="riv" d="@rivers@"/><g id="pa"></g></svg></div>
<div class="side"><p class="tag" id="at"></p><h3 id="ah"></h3><p id="ap"></p><div id="pics"><div id="trio"></div></div><div class="nav"><div id="an" style="display:contents"></div><button id="wp">Pause</button><button id="wr">Replay</button></div></div></div>
<p class="credit">Boundaries: geoBoundaries (CC BY 4.0), from Bangladesh Bureau of Statistics. Rivers: Natural Earth. Haor markers show approximate centres, and the Sundarbans shading is approximate. Wetland pictures are AI-generated illustrations, not photographs of the sites.</p></section>
<section><h2>Eleven wet markets in Sylhet</h2><p class="lead">At each processing event, seven linked samples came from one seller.</p>
<div class="stage"><div class="map" id="city"><svg id="sy" role="img" aria-label="Map of Sylhet city showing the eleven sampled wet markets"><path d="@hills@" fill="var(--hill)"/><path d="@water@" fill="var(--river)"/><g id="pb"></g></svg></div>
<div class="side"><div class="count"><b id="c1">0</b><b id="c2">0</b><b id="c3">0</b><span>markets</span><span>processing events</span><span>samples</span></div><ol id="ml"></ol><div class="nav"><button id="bp">Pause</button><button id="br">Replay</button></div></div></div>
<p class="credit">Market positions and base map traced from the thesis study area map. Map data: OpenStreetMap contributors, OpenMapTiles.</p></section>
</main><script>
const NS="http://www.w3.org/2000/svg",$=i=>document.getElementById(i),still=matchMedia("(prefers-reduced-motion:reduce)").matches;
const el=(n,a,p,t)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);if(t!=null)e.textContent=t;p&&p.append(e);return e};
function pin(g,x,y,label,dx,dy,anchor){const p=el("g",{class:"pin"},g);p._x=x;p._y=y;el("circle",{class:"ring",r:8},p);el("circle",{class:"d",r:6},p);el("text",{x:dx,y:dy,"text-anchor":anchor},p,label);return p}
const views={};function setView(s,v){views[s.id]=v;const w=s.clientWidth,h=s.clientHeight;let[cx,cy,vw,vh]=v;const k=Math.max(vw/w,vh/h);s.setAttribute("viewBox",[cx-w*k/2,cy-h*k/2,w*k,h*k]);s.querySelectorAll(".pin").forEach(p=>p.setAttribute("transform",`translate(${p._x} ${p._y}) scale(${k})`))}
let raf;function fly(s,to){cancelAnimationFrame(raf);const a=views[s.id];if(!a||still)return setView(s,to);const t0=performance.now(),D=1500;(function f(t){let u=Math.min(1,Math.max(0,(t-t0)/D));u=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;setView(s,a.map((v,i)=>i<2?v+(to[i]-v)*u:v*Math.pow(to[i]/v,u)));if(u<1)raf=requestAnimationFrame(f)})(t0)}
const P=@P@,bd=$("bd"),A=[["hakaluki","Hakaluki Haor",-13,5,"end"],["tanguar","Tanguar Haor",13,5,"start"],["chandpur","Meghna at Chandpur",13,5,"start"],["sundarbans","Sundarbans",13,5,"start"]].map(a=>pin($("pa"),...P[a[0]],a[1],a[2],a[3],a[4]));
const all=[430,617,900,1260],steps=[
{n:"Overview",t:"Bangladesh",h:"Three wetland systems",p:"A freshwater floodplain, a river to estuary corridor and a brackish mangrove forest.",v:all,a:["sylhet","chand","sund"],q:[]},
{n:"Hakaluki",k:"hakaluki",l:[["Swamp trees",25,34],["Reeds",84,28],["Water lilies",16,53]],t:"Ecologically Critical Area, 1999",h:"Hakaluki Haor",p:"Sylhet floodplain. Nearest survey site: Fenchuganj Bazar.",v:[690,400,300,330],a:["sylhet"],q:[0]},
{n:"Tanguar",k:"tanguar",l:[["Meghalaya hills",76,19],["Lotus",87,40],["Waterfowl",44,58]],t:"Ramsar site, 2000. Ecologically Critical Area, 1999",h:"Tanguar Haor",p:"Sylhet floodplain. Nearest survey site: Uttor Sreepur, Sunamganj.",v:[650,350,300,330],a:["sylhet"],q:[1]},
{n:"Meghna",k:"meghna",l:[["Sandbar",22,36],["Fishing boat",80,42],["Hilsa",45,92]],t:"National hilsa sanctuary, Shatnol to Char Alexander",h:"Meghna River at Chandpur",p:"River to estuary corridor. Survey sites: Tarpor Chandi and Borostation.",v:[510,700,300,300],a:["chand"],q:[2]},
{n:"Sundarbans",k:"sundarbans",l:[["Mangrove trees",22,30],["Breathing roots",24,61],["Nipa palm",56,22]],t:"Largest contiguous mangrove forest in the world",h:"Sundarbans",p:"Ramsar site since 1992, World Heritage since 1997. Six survey sites across Khulna, Bagerhat and Satkhira.",v:[285,930,330,330],a:["sund"],q:[3]},
{n:"Together",t:"165 fish species recorded",h:"What each system held",p:"Sylhet floodplain 81, Meghna basin 95, Sundarbans 104. Many species occur in more than one system.",v:all,a:["sylhet","chand","sund"],q:[0,1,2,3]}];
const LAY=@LAY@,ART=@ART@,IM={};const ready=Promise.all(Object.keys(ART).map(k=>{const m=IM[k]=new Image;m.src=ART[k];return m.decode()}));
const SC=1.6,WL={hakaluki:314,tanguar:314,meghna:307,sundarbans:326},BL={};
Object.keys(LAY).forEach(k=>{const d=document.createElement("div");d.className="block";const c=document.createElement("canvas");c.width=955*SC;c.height=520*SC;c.setAttribute("role","img");const s=steps.find(s=>s.k===k);c.setAttribute("aria-label","Illustration of "+s.h);d.append(c);s.l.forEach(l=>{const e=document.createElement("span");e.className="lb";e.textContent=l[0];e.style.left=l[1]+"%";e.style.top=l[2]+"%";d.append(e)});$("pics").append(d);BL[k]={d,g:c.getContext("2d")}});
$("trio").innerHTML=[["hakaluki","Sylhet floodplain",81],["meghna","Meghna basin",95],["sundarbans","Sundarbans",104]].map(a=>`<div><canvas data-t="${a[0]}" width="764" height="416" style="width:100%;display:block"></canvas><b data-n="${a[2]}">${a[2]}</b><span>${a[1]}</span></div>`).join("");
// Tail beat: the rear third of the fish sways and shortens a little, the head stays steady.
function fish(g,q,T,x,y){const m=IM[q.f],N=44,W=m.naturalWidth,H=m.naturalHeight,s=W/N,w=q.w/N,right=q.d===1;g.save();g.translate(x,y);let cx=right?q.w:0;for(let i=0;i<N;i++){const j=right?N-1-i:i,u=(i+.5)/N,a=Math.pow(Math.max(0,(u-.3)/.7),1.6),ph=T-u*3,ww=w*(1-a*.15*(1-Math.cos(ph)));if(right)cx-=ww;g.drawImage(m,j*s,0,s,H,cx-.3,Math.sin(ph)*a*q.w*.012,ww+.6,q.h);if(!right)cx+=ww}g.restore()}
function paint(k,g,t,enter,sc){g.setTransform(sc,0,0,sc,0,0);g.clearRect(0,0,955,520);g.drawImage(IM[k],0,0);g.save();g.beginPath();g.rect(8,WL[k],939,190);g.clip();LAY[k].forEach((q,i)=>{const p=i*1.9,e=1-Math.pow(1-Math.min(1,Math.max(0,(enter-i*.16)/1.7)),3),off=q.d===1?-(q.x+q.w+20):955-q.x+20;fish(g,q,t*(q.w>200?3:4.2)+p,q.x+off*(1-e)+Math.sin(t*.5+p)*7,q.y+Math.sin(t*.8+p)*4)});g.restore()}
let cur=0,wt=0,born=0,wrun=!still,wvis=false,due=null,opened=true,wl=0;
function open_(i){opened=true;const s=steps[i];if(!s.k)return;const b=BL[s.k],p=A[s.q[0]].querySelector(".d").getBoundingClientRect(),r=$("pics").getBoundingClientRect(),dx=p.left+p.width/2-r.left-r.width/2,dy=p.top+p.height/2-r.top-r.height/2;born=wt;paint(s.k,b.g,wt,still?9:0,SC);b.d.classList.add("on");const L=[...b.d.querySelectorAll(".lb")];if(still)return L.forEach(e=>e.classList.add("on"));b.d.animate([{transform:`translate(${dx}px,${dy}px) scale(.03)`,opacity:0},{opacity:1,offset:.25},{transform:"none",opacity:1}],{duration:1100,easing:"cubic-bezier(.22,.8,.25,1)"})}
function show(i){cur=i;const s=steps[i];$("at").textContent=s.t;$("ah").textContent=s.h;$("ap").textContent=s.p;document.querySelectorAll("[data-a]").forEach(e=>e.classList.toggle("on",s.a.includes(e.dataset.a)));A.forEach((p,j)=>{p.classList.toggle("on",s.q.includes(j));p.classList.toggle("now",s.q[0]===j&&i<5)});[...$("an").children].forEach((b,j)=>b.setAttribute("aria-current",j===i));Object.values(BL).forEach(b=>{b.d.classList.remove("on");b.d.querySelectorAll(".lb").forEach(e=>e.classList.remove("on"))});$("trio").classList.toggle("on",!s.k);$("trio").classList.toggle("nonum",i===0);born=wt;opened=!s.k;fly(bd,s.v);due=wt+(s.k?8:i?1e9:3.6);if(still)open_(i)}
function frame(n){const dt=Math.min(.05,(n-wl)/1000||0);wl=n;if(wvis&&wrun){wt+=dt;const s=steps[cur],age=wt-born;if(!opened&&age>1.45)open_(cur);else if(s.k&&opened){paint(s.k,BL[s.k].g,wt,age-.5,SC);BL[s.k].d.querySelectorAll(".lb").forEach((e,i)=>e.classList.toggle("on",age>2.3+i*.45))}else if(!s.k){tri(age)}if(auto&&wt>due&&cur<5)show(cur+1)}requestAnimationFrame(frame)}
function tri(age){document.querySelectorAll("[data-t]").forEach((c,i)=>paint(c.dataset.t,c.getContext("2d"),wt,still?9:age-i*.35,.8));if(cur)document.querySelectorAll("[data-n]").forEach((b,i)=>b.textContent=Math.round(b.dataset.n*(still?1:1-Math.pow(1-Math.min(1,Math.max(0,age-.6-i*.35)/1.4),3))))}
let auto=!still;$("wp").onclick=()=>{wrun=!wrun;$("wp").textContent=wrun?"Pause":"Play"};$("wr").onclick=()=>{auto=!still;wrun=true;$("wp").textContent="Pause";show(0)};
steps.forEach((s,i)=>{const b=document.createElement("button");b.textContent=s.n;b.onclick=()=>{auto=false;if(!still){wrun=true;$("wp").textContent="Pause"}show(i)};$("an").append(b)});
const M=[["Kazir Bazar",173,623,2,-12,-10,"end"],["Lal Bazar",271,612,2,-13,-9,"end"],["Major Tila Bazar",513,565,2,13,5,"start"],["Madina Market",136,491,3,0,-14,"middle"],["Shibganj Fish Market",403,588,2,8,24,"start"],["Sadarghat / Keane Bridge",250,640,2,0,26,"middle"],["Shahi Eidgah Bazar",332,514,2,0,-14,"middle"],["Baluchar Natun Bazar",431,492,1,13,5,"start"],["Ambarkhana Bazar",271,524,2,-13,5,"end"],["Boteswar Bazar",974,306,2,0,-14,"middle"],["Jalal Bazar",277,612,2,12,-6,"start"]];
const sy=$("sy"),B=M.map(m=>pin($("pb"),m[1],m[2],"",m[4],m[5],m[6]));M.forEach((m,i)=>{const l=document.createElement("li");l.innerHTML=`<span>${m[0]}</span><span>${m[3]} ${m[3]>1?"events":"event"}</span>`;$("ml").append(l)});
let mi=-1,tm,run=!still;function city(){const n=mi+1,e=M.slice(0,n).reduce((a,m)=>a+m[3],0);$("c1").textContent=n;$("c2").textContent=e;$("c3").textContent=e*7;const done=mi===M.length-1;B.forEach((p,i)=>{p.classList.toggle("on",i<=mi);p.classList.toggle("now",i===mi&&!still);p.lastChild.textContent=i===mi?M[i][0]:"";$("ml").children[i].className=(i<=mi?"on":"")+(i===mi?" now":"")});if(done)$("bp").textContent="Finished"}
function tick(){clearTimeout(tm);if(!run||mi>=M.length-1)return;mi++;city();tm=setTimeout(tick,1300)}
$("bp").onclick=()=>{if(mi>=M.length-1)return;run=!run;$("bp").textContent=run?"Pause":"Play";run?tick():clearTimeout(tm)};
$("br").onclick=()=>{clearTimeout(tm);if(still){mi=M.length-1;return city()}mi=-1;run=true;$("bp").textContent="Pause";tick()};
$("theme").onclick=()=>{const r=document.documentElement,l=r.dataset.theme!=="light";r.dataset.theme=l?"light":"dark";$("theme").setAttribute("aria-pressed",l);$("theme").textContent=l?"Switch to dark mode":"Switch to light mode"};
const cv=()=>innerWidth>820?[575,435,1010,820]:[555,425,1060,840];addEventListener("resize",()=>{setView(bd,steps[cur].v);setView(sy,cv())});
setView(bd,all);setView(sy,cv());ready.then(()=>{show(0);if(still){$("wp").hidden=$("wr").hidden=true;tri(9)}else{requestAnimationFrame(frame);new IntersectionObserver(e=>wvis=e[0].isIntersecting,{threshold:.2}).observe(bd)}});if(still){mi=M.length-1;city()}else{city();new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();tick()}},{threshold:.3}).observe($("city"))}
</script></body></html>'''
for k, v in D.items(): HTML = HTML.replace(f"@{k}@", json.dumps(v) if k == "P" else v)
HTML = HTML.replace("@LAY@", json.dumps(LAY)).replace("@ART@", json.dumps(ART))
(H / "index.html").write_text(HTML); print(round(len(HTML) / 1024), "KB")
