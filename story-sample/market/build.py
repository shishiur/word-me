"""Build story-sample/market/index.html: one animated scene, not linked from the site."""
import base64,json,pathlib
H=pathlib.Path(__file__).parent; O=json.loads((H/"art/outlines.json").read_text())
b=lambda n:"data:image/webp;base64,"+base64.b64encode((H/"art"/n).read_bytes()).decode()
# name, outline, camera centre x, y, width, where the sample leaves from
I=[["Fish skin",O["fish"],1070,540,1300,1060,520],["Handler's hand",O["hand"],760,740,900,765,740],["Knife blade",O["blade"],1310,590,760,1290,570],
["Cut flesh",O["plate"],330,690,800,248,697],["Bowl, tray or board","M1700 527H1985Q2016 530 2020 562L2046 955Q2044 995 2008 998H1722Q1688 994 1684 958L1662 566Q1664 530 1700 527Z",1720,760,860,1850,770],
["Washing water",O["basin"],1680,270,900,1762,240],["Viscera basket",O["basket"],370,260,900,270,230]]
T=r'''<!doctype html><html lang="en" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>One processing event, seven samples</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Manrope:wght@600;700&display=swap" rel="stylesheet"><style>
:root{--bg:#071116;--panel:#0c1a20;--t1:#eef5f4;--t2:#b6c4c5;--t3:#8fa3a6;--line:#20353b;--hi:#3dc9be;--sand:#e0b878;--glass:#5d7a80}
[data-theme=light]{--bg:#f3f7f8;--panel:#fff;--t1:#0d2026;--t2:#3c5359;--t3:#5a6f74;--line:#d3dfe1;--hi:#0b7f78;--sand:#c98a2b;--glass:#8fa8ad}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--t2);font:16px/1.6 Inter,system-ui,sans-serif;transition:background .4s,color .4s}main{max-width:1160px;margin:auto;padding:28px 20px 60px}
h1{font:700 clamp(24px,3.2vw,34px)/1.2 Manrope,sans-serif;color:var(--t1);margin:0}.top{display:flex;justify-content:space-between;gap:14px;align-items:center;flex-wrap:wrap}.lead{margin:8px 0 18px}
button{font:600 14px Inter,system-ui,sans-serif;color:var(--t1);background:var(--panel);border:1px solid var(--line);border-radius:10px;min-height:44px;padding:0 16px;cursor:pointer}button:focus-visible{outline:3px solid var(--sand);outline-offset:2px}
#fig{position:relative;border:1px solid var(--line);border-radius:18px;overflow:hidden;background:var(--panel)}
#stage{position:relative;aspect-ratio:2048/1152;overflow:hidden;background:#b9b5aa}#world{position:absolute;left:0;top:0;width:2048px;height:1152px;transform-origin:0 0;will-change:transform}#world>*{position:absolute;display:block}
#knife{left:1200px;top:380px;will-change:transform}#water{left:1530px;top:0}#ov{left:0;top:0;pointer-events:none}
#dim{fill:#04090c;fill-rule:evenodd;opacity:0;transition:opacity .6s}#out{fill:none;stroke:#fff;stroke-width:7;stroke-linejoin:round;opacity:0}.focus #dim{opacity:.58}.focus #out{opacity:1;animation:draw 1s ease-out}@keyframes draw{from{stroke-dasharray:0 1}to{stroke-dasharray:1 0}}
#badges>g{opacity:0;transition:opacity .5s}#badges.on>g{opacity:1}#badges circle{fill:#071116;stroke:#fff;stroke-width:4}#badges text{font:700 38px Manrope,sans-serif;fill:#fff;text-anchor:middle}
#cap{position:absolute;left:18px;bottom:16px;background:#071116;color:#fff;font:700 20px/1.2 Manrope,sans-serif;padding:10px 16px;border-radius:10px;opacity:0;transition:opacity .35s}#cap.on{opacity:1}
#rack{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;padding:18px 14px 8px}.tube{background:none;border:0;padding:4px;min-height:44px;display:flex;flex-direction:column;align-items:center;gap:8px;font:500 13.5px/1.25 Inter,sans-serif;color:var(--t3)}.tube svg{width:30px;height:74px}.tube.now,.tube.full{color:var(--t1)}
.gl{fill:none;stroke:var(--glass);stroke-width:2}.capx{fill:var(--glass)}.full .capx{fill:var(--hi)}.liq{fill:var(--sand);transform:scaleY(0);transform-origin:50% 100%;transform-box:fill-box;transition:transform .8s cubic-bezier(.3,1.2,.5,1)}.full .liq{transform:none}
#drop{position:absolute;left:0;top:0;width:18px;height:18px;margin:-9px;border-radius:50%;background:var(--sand);border:3px solid #fff;opacity:0;pointer-events:none}
#sum{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:baseline;padding:14px 22px 20px;border-top:1px solid var(--line);margin-top:10px;min-height:74px}#sum b{font:700 28px Manrope,sans-serif;color:var(--t1)}#sum span{transition:opacity .6s}#sum .off{opacity:.18}
.bar{display:flex;gap:10px;margin-top:14px;align-items:center;flex-wrap:wrap}.note{font-size:13px;color:var(--t3);margin:0;flex:1 1 320px}
@media(max-width:700px){#rack{grid-template-columns:repeat(4,1fr)}.tube svg{height:54px}.tube{font-size:12.5px}#cap{font-size:16px;left:10px;bottom:10px;padding:7px 12px}#sum b{font-size:22px}}
@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
</style></head><body><main><div class="top"><h1>One seller, one processing event</h1><button id="theme">Switch to light mode</button></div><p class="lead">Seven linked samples were taken from the same place, at the same time.</p>
<div id="fig"><div id="stage"><div id="world" role="img" aria-label="Overhead view of two hands cutting a fish on a wooden board, with a viscera basket, cut flesh, washing water and a steel tray around it">
<img src="@base@" width="2048" height="1152" alt=""><canvas id="water" width="460" height="460"></canvas><img id="knife" src="@knife@" width="640" height="812" alt="">
<svg id="ov" width="2048" height="1152" viewBox="0 0 2048 1152"><path id="dim"/><path id="out" pathLength="1"/><g id="badges"></g></svg></div><div id="cap" aria-live="polite"></div></div>
<div id="rack"></div><div id="sum"><span class="off"><b>7</b> samples per event</span><span class="off">&times; <b>22</b> events in 11 markets</span><span class="off">= <b>154</b> samples</span></div><i id="drop"></i></div>
<div class="bar"><button id="play">Pause</button><button id="re">Replay</button><p class="note">AI-generated illustration of the setting, not a picture of a study site.</p></div>
</main><script>
const I=@I@,$=i=>document.getElementById(i),st=$("stage"),wd=$("world"),still=matchMedia("(prefers-reduced-motion:reduce)").matches,FULL=[1024,576,2048];
let foc=-1,amp=1,run=!still,vis=false,clock=0,last=0,cam=FULL.slice(),step=-1,free=false,queue=[],tw=null;
const pic=new Image;pic.src="@water@";const g=$("water").getContext("2d");
I.forEach((d,i)=>{const b=document.createElement("button");b.className="tube";b.innerHTML=`<svg viewBox="0 0 30 74" aria-hidden="true"><rect class="capx" x="5" y="1" width="20" height="11" rx="3"/><path class="liq" d="M8.500 34h13v28a6.500 6.500 0 0 1-13 0z"/><path class="gl" d="M7 13v49a8 8 0 0 0 16 0V13"/></svg><span>${i+1}. ${d[0]}</span>`;b.onclick=()=>pick(i);$("rack").append(b);
$("badges").insertAdjacentHTML("beforeend",`<g transform="translate(${d[5]} ${d[6]})"><g class="bd"><circle r="32"/><text y="13">${i+1}</text></g></g>`)});
const tubes=[...$("rack").children],sums=[...$("sum").children];
function place(){const w=st.clientWidth,h=st.clientHeight,s=w/cam[2],vh=h/s,x=Math.min(2048-cam[2]/2,Math.max(cam[2]/2,cam[0])),y=Math.min(1152-vh/2,Math.max(vh/2,cam[1]));wd.style.transform=`translate(${w/2-x*s}px,${h/2-y*s}px) scale(${s})`;document.querySelectorAll(".bd").forEach(e=>e.setAttribute("transform",`scale(${Math.max(1,11/(32*s))})`));return{s,x,y,w,h}}
const ease=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
function camTo(to){if(still){cam=to.slice();return place()}tw={a:cam.slice(),b:to,t:0,d:1.15}}
function focus(i){foc=i;st.classList.remove("focus");void st.offsetWidth;const d=I[i];$("dim").setAttribute("d","M-50-50H2100V1210H-50Z"+d[1]);$("out").setAttribute("d",d[1]);st.classList.add("focus");$("badges").classList.remove("on");$("cap").textContent=(i+1)+". "+d[0];$("cap").classList.add("on");tubes.forEach((t,j)=>t.classList.toggle("now",j===i));camTo([d[2],d[3],d[4]])}
let anim;function drop(i){if(still)return tubes[i].classList.add("full");const f=$("fig").getBoundingClientRect(),r=st.getBoundingClientRect(),p=place(),q=tubes[i].querySelector("svg").getBoundingClientRect(),x=r.left-f.left+p.w/2+(I[i][5]-p.x)*p.s,y=r.top-f.top+p.h/2+(I[i][6]-p.y)*p.s,X=q.left-f.left+q.width/2,Y=q.top-f.top+8;
anim=$("drop").animate([{transform:`translate(${x}px,${y}px) scale(.2)`,opacity:0},{transform:`translate(${x}px,${y}px) scale(1.25)`,opacity:1,offset:.22},{transform:`translate(${(x+X)/2}px,${Math.min(y,Y)-26+Math.abs(Y-y)*.35}px)`,opacity:1,offset:.6},{transform:`translate(${X}px,${Y}px) scale(.7)`,opacity:1,offset:.96},{transform:`translate(${X}px,${Y}px) scale(.3)`,opacity:0}],{duration:1000,easing:"ease-in-out"});anim.onfinish=()=>{tubes[i].classList.add("full");anim=null}}
function overview(){foc=-1;st.classList.remove("focus");$("cap").classList.remove("on");tubes.forEach(t=>t.classList.remove("now"));camTo(FULL)}
function finish(){overview();$("badges").classList.add("on")}
function start(){anim&&anim.cancel();anim=null;tubes.forEach(t=>t.classList.remove("full","now"));sums.forEach(s=>s.classList.add("off"));$("badges").classList.remove("on");overview();queue=[];let t=clock+1.8;I.forEach((_,i)=>{queue.push([t,()=>focus(i)],[t+1.35,()=>drop(i)]);t+=2.75});queue.push([t,finish]);sums.forEach((s,i)=>queue.push([t+1.2+i*.9,()=>s.classList.remove("off")]));queue.push([t+3.2,()=>$("play").textContent=run?"Pause":"Play"])}
function pick(i){queue=[];anim&&anim.cancel();anim=null;tubes.forEach(t=>t.classList.add("full"));sums.forEach(s=>s.classList.remove("off"));focus(i)}
function water(t){if(!pic.complete)return;const c=238,cy=232;g.drawImage(pic,0,0);for(let i=0;i<34;i++){const r=196-i*5.7,e=Math.min(1,(196-r)/40)*Math.min(1,r/30),k=1+Math.sin(r*.13-t*2.6)*.022*e;g.save();g.beginPath();g.ellipse(c,cy,r*1.02,r*.95,0,0,7);g.clip();g.translate(c,cy);g.scale(k,k);g.drawImage(pic,-c,-cy);g.restore()}}
// The blade slides along its own length and the wrist turns a little: a slow cutting stroke with a rest.
function knife(t){const c=t%3.4,u=c<2.4?Math.sin(c/2.4*Math.PI*2)*Math.sin(c/2.4*Math.PI):0,d=u*13*amp;$("knife").style.transform=`translate(${d*.37}px,${d*.93}px) rotate(${u*amp*.35}deg)`}
$("knife").style.transformOrigin="480px 700px";
function loop(n){const dt=Math.min(.05,(n-last)/1000||0);last=n;if(run&&vis){clock+=dt;if(tw){tw.t+=dt;const u=Math.min(1,tw.t/tw.d),e=ease(u);cam=tw.a.map((v,i)=>i<2?v+(tw.b[i]-v)*e:v*Math.pow(tw.b[i]/v,e));place();if(u>=1)tw=null}while(queue.length&&queue[0][0]<=clock)queue.shift()[1]();amp+=((foc===0||foc===2?0:1)-amp)*Math.min(1,dt*6);water(clock);knife(clock)}requestAnimationFrame(loop)}
function setRun(v){run=v;$("play").textContent=v?"Pause":"Play";if(anim)v?anim.play():anim.pause()}
$("play").onclick=()=>setRun(!run);$("re").onclick=()=>{if(still)return finish();setRun(true);start()};tubes.forEach(t=>t.addEventListener("click",()=>{if(!still)setRun(true)}));
$("theme").onclick=()=>{const r=document.documentElement,l=r.dataset.theme!=="light";r.dataset.theme=l?"light":"dark";$("theme").textContent=l?"Switch to dark mode":"Switch to light mode"};
addEventListener("resize",place);place();pic.decode().then(()=>water(0));
if(still){tubes.forEach(t=>t.classList.add("full"));sums.forEach(s=>s.classList.remove("off"));$("play").hidden=true;$("re").textContent="Show all";finish()}else{start();requestAnimationFrame(loop);new IntersectionObserver(e=>vis=e[0].isIntersecting,{threshold:.25}).observe(st)}
</script></body></html>'''
T=T.replace("@I@",json.dumps(I))
for n in("base","knife","water"):T=T.replace(f"@{n}@",b(n+".webp"))
(H/"index.html").write_text(T);print(len(T)//1024,"KB")
