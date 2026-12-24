// ---- the player: one clock, seven chapters
const EMBED=location.search==="?embed"||document.documentElement.hasAttribute("data-embed");if(EMBED)document.documentElement.dataset.embed="";
const NM=["Map","Services","Fish","Pressures","Hilsa","People","Markets"],it=s=>s.replace(/\*(.+?)\*/g,"<i>$1</i>"),cap=$("cap"),stage=$("stage");
let i=0,age=0,from=null,run=!STILL,vis=false,last=0;const dur=b=>b.d||6;
const chs=NM.map((n,c)=>{const l=BE.map((b,j)=>[b,j]).filter(x=>x[0].ch===c);return{n,a:l[0][1],b:l[l.length-1][1],len:l.reduce((s,x)=>s+dur(x[0]),0)}});
chs.forEach((c,k)=>{const b=document.createElement("button");b.innerHTML=`<i></i><span><b>${k+1}</b> ${c.n}</span>`;b.setAttribute("aria-label",`Chapter ${k+1}: ${c.n}`);b.onclick=()=>go(c.a);$("chs").append(b)});
$("read").innerHTML=chs.map((c,k)=>`<h3>${k+1}. ${c.n}</h3>`+BE.filter(b=>b.ch===k).map(b=>b.sub?`<p>${b.t}: ${b.h}</p>`:`<p><b>${it(b.h)}.</b> ${it(b.t)}. ${it(b.p)}</p>`).join("")).join("");
let ct;const IDS=["tag","hd","tx","big"];
// only the lines that change are swapped, and they wait for the picture to arrive
function words(b,quick,wait=300){clearTimeout(ct);const v=[it(b.t),it(b.h),it(b.p),b.big||""],ch=IDS.map((k,j)=>$(k)._v!==v[j]),put=()=>{tall(b);IDS.forEach((k,j)=>{if(ch[j])$(k).innerHTML=$(k)._v=v[j];$(k).classList.remove("off")});nums()};if(quick||STILL)return put();ct=setTimeout(()=>{IDS.forEach((k,j)=>ch[j]&&$(k).classList.add("off"));ct=setTimeout(put,270)},wait)}
function nums(){const b=BE[i];if($("big")._v!==(b.big||""))return;if(b.live){const v=b.live(age);cap.querySelectorAll(".live b").forEach((e,j)=>e.textContent=v[j]);return}cap.querySelectorAll("[data-n]").forEach((e,j)=>{const n=+e.dataset.n,d=(e.dataset.n.split(".")[1]||"").length;e.textContent=e.dataset.p+(n*(STILL?1:out((age-1.3-j*.2)/1.4))).toFixed(d)+e.dataset.u})}
function rail(){const k=BE[i].ch;[...$("chs").children].forEach((b,j)=>{const c=chs[j];let f=j<k?1:0;if(j===k){let s=0;for(let q=c.a;q<i;q++)s+=dur(BE[q]);f=(s+Math.min(age,dur(BE[i])))/c.len}b.firstChild.style.transform=`scaleX(${STILL&&j===k?(i-c.a+1)/(c.b-c.a+1):f})`;b.setAttribute("aria-current",j===k)});$("prev").disabled=i===0;$("next").disabled=i===BE.length-1}
const late=j=>snap||BE[j].s!==BE[from.i].s?520:120;
function step(j){from={i};snap=null;i=j;age=0;words(BE[i],0,late(j))}
function go(j){if(j<0||j>=BE.length)return;const natural=j===i+1&&age>TD;if(natural)step(j);else{if(!STILL&&BE[j].s!==BE[i].s||age<TD){snap=document.createElement("canvas");snap.width=cv.width;snap.height=cv.height;snap.getContext("2d").drawImage(cv,0,0)}else snap=null;from={i};i=j;age=0;words(BE[i],0,late(j))}setRun(true);paint();rail()}
function setRun(v){if(STILL)v=false;run=v;$("play").textContent=v?"Pause":i===BE.length-1&&age>=dur(BE[i])?"Replay":"Play"}
function paint(){render(BE[i],from,age);nums()}
$("prev").onclick=()=>go(i-1);$("next").onclick=()=>go(i+1);$("play").onclick=()=>{if(!run&&i===BE.length-1&&age>=dur(BE[i]))return go(0);setRun(!run)};
stage.addEventListener("keydown",e=>{if(e.key==="ArrowRight")go(i+1);else if(e.key==="ArrowLeft")go(i-1);else if(e.key===" "){e.preventDefault();$("play").click()}});
function colours(){const c=getComputedStyle(document.documentElement);["sea","land","nb","dist","coast","river","hill","hi","hi-soft","sand","panel","t1","t2","t3","glass","coral","paper","paper2"].forEach(k=>C[k]=c.getPropertyValue("--"+k).trim())}
const theme=t=>{document.documentElement.dataset.theme=t;$("theme").textContent=t==="light"?"Dark mode":"Light mode";colours();paint()};$("theme").onclick=()=>theme(document.documentElement.dataset.theme==="light"?"dark":"light");
// inside the portfolio the page sets the colours, the height and the chapter
const up=m=>parent.postMessage({film:1,...m},"*");
function hear(){addEventListener("message",e=>{const m=e.data;if(e.source!==parent||!m||!m.film)return;if(m.theme&&m.theme!==document.documentElement.dataset.theme)theme(m.theme);if(m.stage&&cv.style.getPropertyValue("--sh")!==m.stage+"px"){cv.style.setProperty("--sh",m.stage+"px");size()}if(m.at)seek(m.at,m.cut)});stage.tabIndex=-1;stage.addEventListener("click",()=>up({tap:1}));["wheel","touchmove"].forEach(k=>addEventListener(k,()=>up({user:1}),{passive:true}));up({ready:1,dur:BE.map(dur)})}
// the page holds the clock: it says which beat and how far in; a far jump dissolves from what was on screen
let ghost=null,gt=0,fresh=-1,wi=0,fps=16,slow=0,Q=1;
function seek([j,a],cut){if(cut){ghost=ghost||document.createElement("canvas");ghost.width=cv.width;ghost.height=cv.height;ghost.getContext("2d").drawImage(cv,0,0);gt=performance.now();ghost.on=!STILL;fresh=j}if(j!==fresh||a>TD)fresh=-1;i=j;age=a;from=j&&fresh!==j?{i:j-1}:null;if(STILL)paint2()}
function paint2(){render(BE[i],from,age);if(ghost&&ghost.on){const u=(performance.now()-gt)/800;if(u<1){g.setTransform(1,0,0,1,0,0);g.globalAlpha=1-ease(u);g.drawImage(ghost,0,0,cv.width,cv.height);g.globalAlpha=1}else ghost.on=false}
 const w=from&&age<.55&&!STILL?i-1:i;if(w!==wi){wi=w;words(BE[w],0,0)}if(w===i)nums()}
// if this device cannot keep up, draw fewer pixels rather than fewer frames
function pace(ms){fps+=(ms-fps)*.06;slow=fps>23?slow+1:0;if(slow>50&&D>.8){Q*=.8;D=Math.max(.75,D*.8);cv.width=Math.round(W*D);cv.height=Math.round(H*D);slow=0;fps=16}}

// the card's height for every beat, so labels can keep clear of it and it grows smoothly
function tall(b){cap.style.height=narrow?"":b._ch+"px"}
function caps(){const v=IDS.map(k=>$(k).innerHTML);cap.style.transition="none";cap.style.height="auto";cap.style.minHeight="0";let m=0;BE.forEach(b=>{[b.t,b.h,b.p].forEach((x,j)=>$(IDS[j]).innerHTML=it(x));$("big").innerHTML=b.big||"";b._ch=Math.max(narrow||EMBED?0:236,cap.offsetHeight);m=Math.max(m,b._ch);b._pl=null});cap.style.minHeight=narrow?m+"px":"";IDS.forEach((k,j)=>$(k).innerHTML=v[j]);tall(BE[i]);cap.offsetHeight;cap.style.transition=""}
function size(){narrow=innerWidth<=960;caps();W=cv.clientWidth;H=cv.clientHeight;D=Math.min(devicePixelRatio||1,2,Math.sqrt(3.2e6/(W*H)))*Q;cv.width=Math.round(W*D);cv.height=Math.round(H*D);const L=narrow?12:cap.offsetLeft+cap.offsetWidth+26,m=narrow?14:26,w=W-L-(narrow?12:26),h=H-2*m,ar=1.32,bw=Math.min(w,h*ar),bh=Math.min(h,narrow&&!EMBED?h:bw/1.18);B={x:L+(w-bw)/2,y:m+(h-bh)/2,w:bw,h:bh};snap=null;BE.forEach(place);paint()}
function loop(n){const dt=Math.min(.05,(n-last)/1000||0);if(EMBED&&vis&&!STILL&&last)pace(Math.min(80,n-last));last=n;if(EMBED){if(vis&&!STILL){T+=dt;paint2()}return requestAnimationFrame(loop)}if(vis&&run){T+=dt;age+=dt;if(age>TD)snap=null;if(age>=dur(BE[i])){if(i<BE.length-1)step(i+1);else setRun(false)}paint();rail()}requestAnimationFrame(loop)}
Promise.all([...Object.entries(ART).map(([k,u])=>{const m=IM[k]=new Image;m.src=u;return m.decode()}),Promise.race([Promise.all(["500 16px Newsreader","600 16px Instrument Sans","italic 600 16px Instrument Sans","500 16px Instrument Sans"].map(f=>document.fonts.load(f))),new Promise(r=>setTimeout(r,2500))])]).then(()=>{colours();words(BE[0],1);size();rail();setRun(run);if(STILL)$("play").hidden=true;addEventListener("resize",size);new IntersectionObserver(e=>vis=e[0].isIntersecting,{threshold:.05}).observe(stage);requestAnimationFrame(loop);if(EMBED)hear();
window.FILM={at:(j,a,t)=>{run=false;from=j?{i:j-1}:null;snap=null;i=j;age=a;T=t==null?j*6+a:t;words(BE[i],1);paint();rail()},place:j=>place(BE[j]).bad,box:()=>[W,H,B],n:BE.length,beats:BE,dur}});
