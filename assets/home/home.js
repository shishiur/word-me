(()=>{"use strict";
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],root=document.documentElement,STILL=matchMedia("(prefers-reduced-motion: reduce)").matches;
root.classList.add("js");$("#year").textContent=new Date().getFullYear();

/* navigation */
const nav=$("#siteNav"),menu=$("#menu"),links=$$(".links a[href^='#']"),secs=links.map(a=>$(a.getAttribute("href")));
const where=()=>{nav.classList.toggle("solid",scrollY>40);let k=-1;secs.forEach((s,i)=>{if(s&&s.getBoundingClientRect().top<innerHeight*.35)k=i});links.forEach((a,i)=>i===k?a.setAttribute("aria-current","true"):a.removeAttribute("aria-current"))};
const open=v=>{nav.classList.toggle("open",v);menu.setAttribute("aria-expanded",v);menu.setAttribute("aria-label",v?"Close menu":"Open menu")};
menu.onclick=()=>open(!nav.classList.contains("open"));$$(".links a").forEach(a=>a.addEventListener("click",()=>open(false)));
addEventListener("keydown",e=>{if(e.key==="Escape"&&nav.classList.contains("open")){open(false);menu.focus()}});addEventListener("scroll",where,{passive:true});where();

/* The story. One clock runs the pictures and the words. Scrolling moves the clock, and play moves the scroll. */
const film=$("#film"),track=$(".track"),view=$(".view"),beats=$$(".beat"),parts=$$(".part"),tabs=$$(".rail a"),bars=tabs.map(t=>t.firstChild),playB=$("#play"),startB=$("#start"),rateB=$("#rate");let rate=1;
// part 7 is told twice: in the story, and on a screen of its own beside the thesis. Its words are kept before they are split up.
const i7=beats.indexOf($("#part-7 .beat")),cap7=beats.slice(i7).map(b=>[b.querySelector("h4").innerHTML,b.querySelector("p").innerHTML]),count=n=>["","one","two","three","four","five","six","seven","eight","nine"][n]||n;
const tell=m=>film.contentWindow&&film.contentWindow.postMessage({film:1,...m},"*"),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),soft=u=>(u=clamp(u,0,1),u*u*u*(u*(u*6-15)+10));
const GUESS=6,words=beats.map(b=>{const l=[];b.querySelectorAll("p").forEach(p=>{const w=document.createTreeWalker(p,4),t=[];while(w.nextNode())t.push(w.currentNode);t.forEach(n=>{const f=document.createDocumentFragment();n.data.split(/(\s+)/).forEach(x=>{if(!x.trim()){f.append(x);return}const e=document.createElement("span");e.className="w";e.textContent=x;l.push(e);f.append(e)});n.replaceWith(f)})});return l});
let ST=[],T0=[],X=[],K=[],KT=[],KY=[],total=0,VH=0,tau=0,vel=0,playing=false,want=false,ready=false,near=false,raf=0,then=0,on=-1,part=-1,said=-1,fresh=-1,off0=0,offT=0,offD=1,lastY=0,loWas=0,wait=0,sent="",Y=0;
// every passage lasts as long as its scenes, or as long as it takes to read, whichever is longer
function clock(d){let t=0;ST=[];T0=[];beats.forEach((b,i)=>{const a=+b.dataset.a,z=+b.dataset.b;T0.push(t);let u=0;for(let k=a;k<=z;k++){ST.push(t+u);u+=d[k]}t+=Math.max(u,(words[i].length+4)/2.8+2.4)});T0.push(total=t);$("#mins").textContent=count(Math.round(total/60));$("#mins7").textContent=count(Math.round((total-T0[i7])/60))}
clock(Array(+beats[beats.length-1].dataset.b+1).fill(GUESS));
const fit=()=>{const w=innerWidth,h=w>820?clamp((innerHeight-136)*.6,360,680):Math.min(w*1.02,Math.max(230,(innerHeight-126)*.5));root.style.setProperty("--stage",Math.round(h)+"px");return Math.round(h)};
// where the page stands at each moment: the line being read sits in the middle of the free space, and a smooth curve joins the points
function measure(){VH=view.offsetHeight;root.style.setProperty("--view",VH+"px");const y=scrollY,mid=76+VH+(innerHeight-76-VH)*.5,tr=track.getBoundingClientRect(),end=tr.bottom+y-innerHeight,at=w=>{const r=w.getBoundingClientRect();return(r.top+r.bottom)/2+y-mid};
 KT=[0];KY=[tr.top+y-75];words.forEach((l,i)=>{const a=T0[i]+1.1,z=Math.min(a+l.length/2.8,T0[i+1]-.4);KT.push(a,z);KY.push(at(l[0]),at(l[l.length-1]))});KT.push(total);KY.push(end);
 const n=KY.length-1;for(let i=1;i<n;i++)KY[i]=Math.min(Math.max(KY[i],KY[i-1]+2),end-2*(n-i));
 const d=KY.slice(1).map((v,i)=>(v-KY[i])/(KT[i+1]-KT[i]));K=KY.map((_,i)=>i===0?d[0]:i===n?d[n-1]:2*d[i-1]*d[i]/(d[i-1]+d[i]));X=T0.map(yAt)}
const idx=(A,v)=>{let k=0;while(k<A.length-2&&A[k+1]<=v)k++;return k};
const yAt=t=>{t=clamp(t,0,total);const i=idx(KT,t),h=KT[i+1]-KT[i],u=(t-KT[i])/h,a=u*u,b=a*u;return(2*b-3*a+1)*KY[i]+(b-2*a+u)*h*K[i]+(3*a-2*b)*KY[i+1]+(b-a)*h*K[i+1]};
const passage=y=>idx(X,y),tAt=y=>{const i=idx(KY,y);return KT[i]+clamp((y-KY[i])/(KY[i+1]-KY[i]),0,1)*(KT[i+1]-KT[i])};
const beatAt=t=>{let k=0;while(k<ST.length-1&&ST[k+1]<=t)k++;return k};
function show(cut){const k=beatAt(tau),a=tau-ST[k],p=idx(T0,Math.min(tau,total-.001)),id=k+":"+a.toFixed(3);if(id!==sent||cut){sent=id;tell({at:[k,STILL?99:a],cut:!!cut})}
 if(p!==on){if(on>=0){beats[on].classList.remove("on");words[on].forEach(w=>w.classList.remove("said"))}beats[p].classList.add("on");on=p;said=-1;const n=parts.indexOf(beats[p].closest(".part"));if(n!==part){part=n;tabs.forEach((t,j)=>j===n?t.setAttribute("aria-current","true"):t.removeAttribute("aria-current"))}}
 if(playing){const l=words[p],n=Math.min(l.length,Math.floor(((tau-T0[p])-1.1)*2.8));for(;said<n-1;)l[++said].classList.add("said")}
 let q=0;parts.forEach((e,j)=>{const m=e.querySelectorAll(".beat").length,a=T0[q],z=T0[q+m];q+=m;bars[j].style.setProperty("--p",clamp((tau-a)/(z-a),0,1).toFixed(4))});playB.style.setProperty("--q",(tau/total).toFixed(4));startB.classList.toggle("off",playing||tau>T0[1]||scrollY>X[1])}
function frame(n){raf=0;const dt=Math.min(.05,(n-then)/1000||.016);then=n;let cut=false;
 if(playing){vel+=(rate-vel)*(1-Math.exp(-dt*4));tau=Math.min(total,tau+dt*vel);offT+=dt;const y=yAt(tau)+off0*(1-soft(offT/offD));if(Math.abs(scrollY-lastY)>4)return stop();scrollTo({top:y,behavior:"instant"});lastY=scrollY;if(tau>=total)stop()}
 else if(ready){const y=scrollY,p=passage(y),hi=T0[p+1]-.002,lo=clamp(tAt(y),T0[p],hi),rush=Math.abs(lo-loWas)/dt;loWas=lo;
  if(STILL){const k=beatAt(Math.min(lo,hi));tau=ST[k]}
  else if(lo-tau>9||tau-hi>9||fresh>=0&&tau<ST[fresh]+.02&&hi<ST[fresh]){wait+=dt;if(rush<20||wait>.4){const k=beatAt(Math.min(lo,hi));tau=Math.max(ST[k]+.3,Math.min(lo,ST[k]+.3));fresh=k;cut=true;vel=1;wait=0}}
  else{wait=0;const go=tau<lo?Math.min(4.5,1+(lo-tau)*1.5):tau>hi?-Math.min(4.5,.4+(tau-hi)*1.8):tau<hi?1:0;vel+=(go-vel)*(1-Math.exp(-dt*6));let t=tau+vel*dt;if(tau<=hi&&t>hi)t=hi;if(tau>hi&&t<hi)t=hi;if(t===hi)vel=0;tau=clamp(t,0,total-.002);if(fresh>=0&&tau>ST[fresh]+2.65)fresh=-1}}
 show(cut);if(near||playing)raf=requestAnimationFrame(frame)}
const wake=()=>{if(!raf){then=performance.now();raf=requestAnimationFrame(frame)}};
const face=()=>{const d=tau>=total-.01;[playB,startB].forEach(b=>{b.classList.toggle("playing",playing);b.setAttribute("aria-label",playing?"Pause the story":d?"Play the story again":"Play the story")});track.classList.toggle("telling",playing)};
function play(){if(playing)return;stop7();if(!ready){want=true;track.scrollIntoView({behavior:"smooth"});return}measure();const y=scrollY;if(tau>=total-.05||y<X[0]-innerHeight*.5)tau=0;else if(y>X[X.length-1]+innerHeight*.5)tau=0;if(tau===0){fresh=0;vel=1}off0=y-yAt(tau);offT=0;offD=clamp(Math.abs(off0)/1100,.7,2);lastY=y;playing=true;said=-1;face();wake()}
function stop(){if(!playing)return;playing=false;vel=1;loWas=tAt(scrollY);face();show();wake()}
const flip=()=>playing?stop():play();playB.onclick=startB.onclick=flip;$$("[data-play]").forEach(a=>a.addEventListener("click",e=>{if(STILL)return;e.preventDefault();play()}));
["wheel","touchmove"].forEach(k=>addEventListener(k,()=>stop(),{passive:true}));addEventListener("keydown",e=>{if(["ArrowUp","ArrowDown","PageUp","PageDown","Home","End"].includes(e.key))stop()});$$("a[href^='#']").forEach(a=>{if(!a.hasAttribute("data-play"))a.addEventListener("click",()=>stop())});
const greet=()=>{sent="";tell({theme:root.dataset.theme||"light",stage:fit()});measure();show();const h=fit7();if(ok7){sent7="";tell7({theme:root.dataset.theme||"light",stage:h});show7()}};
addEventListener("message",e=>{const m=e.data;if(e.source!==film.contentWindow||!m||!m.film)return;if(m.ready){clock(m.dur);ready=true;greet();wake();if(want){want=false;play()}}if(m.tap)flip();if(m.user)stop()});
if(STILL){playB.hidden=true;startB.hidden=true;rateB.hidden=true}fit();measure();show();
let ww=innerWidth,wh=innerHeight;addEventListener("resize",()=>{const phone=innerWidth<=820&&innerWidth===ww&&Math.abs(innerHeight-wh)<140;if(phone)return;ww=innerWidth;wh=innerHeight;greet()});
new ResizeObserver(()=>{if(!playing)measure()}).observe(document.body);new IntersectionObserver(e=>{near=e[0].isIntersecting;if(near)wake()}).observe(track);

/* Part 7 once more, beside the thesis: a second screen that reads the same clock */
const f7=$("#film7"),box7=$("#seven"),v7=$(".p7v"),k7=$$(".p7r nav button"),say7=$("#say7"),play7=$("#play7"),start7=$("#start7"),rate7=$("#rate7"),post7=+box7.dataset.poster;
let t7=-1,run7=false,ok7=false,want7=null,raf7=0,then7=0,on7=-2,sent7="",sw7=0;
const tell7=m=>f7.contentWindow&&f7.contentWindow.postMessage({film:1,...m},"*");
const fit7=()=>{const w=v7.clientWidth,h=Math.round(innerWidth>820?clamp(w*.47,330,Math.max(330,Math.min(580,innerHeight-250))):clamp(w*.9,240,Math.max(240,innerHeight*.52)));root.style.setProperty("--stage7",h+"px");return h};
// before the first play the screen rests on the whole cutting place, like the cover of a video
function show7(cut){if(!ok7)return;const idle=t7<0,t=Math.min(t7,total-.001),k=idle?post7:beatAt(t),a=idle||STILL?99:t7-ST[k],p=idle?-1:idx(T0,t)-i7,id=k+":"+a.toFixed(3);
 if(id!==sent7||cut){sent7=id;tell7({at:[k,a],cut:!!cut})}
 if(p!==on7){on7=p;k7.forEach((b,j)=>j===p?b.setAttribute("aria-current","true"):b.removeAttribute("aria-current"));if(p>=0){clearTimeout(sw7);say7.classList.add("sw");sw7=setTimeout(()=>{say7.innerHTML="<h4>"+cap7[p][0]+"</h4><p>"+cap7[p][1]+"</p>";say7.classList.remove("sw")},STILL?0:270)}}
 k7.forEach((b,j)=>b.firstChild.style.setProperty("--p",idle?0:clamp((t7-T0[i7+j])/(T0[i7+j+1]-T0[i7+j]),0,1).toFixed(4)));play7.style.setProperty("--q",idle?0:((t7-T0[i7])/(total-T0[i7])).toFixed(4));start7.classList.toggle("off",!idle)}
function frame7(n){raf7=0;const dt=Math.min(.05,(n-then7)/1000||.016);then7=n;if(run7){t7=Math.min(total,t7+dt*rate);if(t7>=total){run7=false;face7()}}show7();if(run7)raf7=requestAnimationFrame(frame7)}
const wake7=()=>{if(!raf7){then7=performance.now();raf7=requestAnimationFrame(frame7)}};
const face7=()=>{const d=t7>=total-.01;[play7,start7].forEach(b=>{b.classList.toggle("playing",run7);b.setAttribute("aria-label",run7?"Pause part 7":d?"Play part 7 again":"Play part 7")})};
const load7=()=>{if(f7.dataset.on)return;f7.dataset.on=1;if(film.srcdoc)f7.srcdoc=film.srcdoc;else f7.src=film.getAttribute("src")};
function go7(j){if(!ok7){want7=j==null?-1:j;load7();return}stop();let cut=false;if(j!=null){t7=STILL?T0[i7+j+1]-.01:T0[i7+j];cut=true}else if(t7<0||t7>=total-.05){t7=T0[i7];cut=true}run7=!STILL;face7();show7(cut);wake7()}
function stop7(){if(run7){run7=false;face7()}}
const flip7=()=>run7?stop7():go7();play7.onclick=start7.onclick=flip7;k7.forEach((b,j)=>b.onclick=()=>go7(j));$$("[data-seven]").forEach(a=>a.addEventListener("click",()=>{if(!STILL)go7(0)}));
addEventListener("message",e=>{const m=e.data;if(e.source!==f7.contentWindow||!m||!m.film)return;if(m.ready){if(!ready){clock(m.dur);measure()}ok7=true;sent7="";tell7({theme:root.dataset.theme||"light",stage:fit7()});show7();setTimeout(()=>v7.classList.add("live"),STILL?0:240);if(want7!=null){const j=want7;want7=null;go7(j<0?null:j)}}if(m.tap)flip7()});
new IntersectionObserver(e=>{if(e[0].isIntersecting)load7()},{rootMargin:"1400px 0px"}).observe(box7);new IntersectionObserver(e=>{if(!e[0].isIntersecting)stop7()},{threshold:.2}).observe(v7);fit7();
/* speed: the film, the scroll and the words all follow the same clock, so one number changes all of them */
const rates=[rateB,rate7];rates.forEach(b=>b.onclick=()=>{rate={1:1.5,1.5:2,2:1}[rate];rates.forEach(x=>{x.textContent=rate+"x";x.setAttribute("aria-label","Playing speed "+rate+"x");x.classList.toggle("fast",rate>1)})});
if(STILL){play7.hidden=true;start7.hidden=true;rate7.hidden=true}

/* eight stages: one thread. Every stage reads as it stands; the detail opens in place, for one stage or for all eight */
const th=$("#thread"),sts=[...th.children],oa=$("#openall"),allOpen=()=>sts.every(x=>x.classList.contains("open"));
const unfold=(li,on)=>{li.classList.toggle("open",on);const b=li.querySelector(".tog");b.setAttribute("aria-expanded",on);b.firstElementChild.textContent=on?"Show less":"Read more";oa.textContent=allOpen()?"Back to the short version":"Read all eight in full"};
sts.forEach(li=>li.querySelector(".tog").onclick=()=>unfold(li,!li.classList.contains("open")));
oa.onclick=()=>{const on=!allOpen();sts.forEach(li=>unfold(li,on))};
/* the line fills and each picture takes its colour as the reader reaches it */
if(STILL)sts.forEach(li=>{li.classList.add("lit");li.style.setProperty("--f",1)});else{let due=0;
 const reach=()=>{due=0;const r=th.getBoundingClientRect();if(r.bottom<-300||r.top>innerHeight+300)return;const m=sts[0].firstElementChild.firstElementChild.offsetHeight,y0=sts[0].offsetTop,p=innerHeight*.72-r.top;
  sts.forEach((li,k)=>{const t=li.offsetTop-y0,n=sts[k+1];li.classList.toggle("lit",p>=t+m/2);if(n)li.style.setProperty("--f",Math.max(0,Math.min(1,(p-t-m)/(n.offsetTop-y0-t-m))).toFixed(3))})};
 addEventListener("scroll",()=>{if(!due)due=requestAnimationFrame(reach)},{passive:true});addEventListener("resize",reach);new ResizeObserver(reach).observe(th);reach()}
/* methods: cards of different heights pack into columns, so no card is stretched to match its neighbour */
const tl=$(".tools");let tw=0;
const pack=()=>{const w=tl.clientWidth;if(w===tw)return;tw=w;const cards=[...tl.children];tl.classList.remove("m");cards.forEach(a=>a.style.gridRowEnd="");
 const cs=getComputedStyle(tl);if(cs.gridTemplateColumns.split(" ").length<2)return;const g=parseFloat(cs.columnGap)||20;tl.classList.add("m");
 cards.map(a=>a.offsetHeight).forEach((hh,i)=>cards[i].style.gridRowEnd="span "+Math.ceil(hh+g))};
pack();new ResizeObserver(pack).observe(tl);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{tw=0;pack()});

/* one quiet entrance for headings, cards and pictures */
if(!STILL){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{rootMargin:"0px 0px -9% 0px"});
$$(".about>*,.study>*,.sec .head,.thread>li,.strands>div,.join>*,.now,.p7,.work,.paper>*,.species>*,.course>*,.jobs li,.tools>*,.pubs li,#publications .tally,.help>*,.contact .grid>*").forEach(e=>{e.classList.add("rise");const k=[...e.parentNode.children].indexOf(e);if(e.matches(".study>*,.tools>*,.about>*,.paper>*,.course>*,.contact .grid>*,.strands>div"))e.style.setProperty("--w",(k%3)*110+"ms");io.observe(e)})}

/* copy the address */
$("#copy").onclick=async()=>{let t="Address copied.";try{await navigator.clipboard.writeText("shishirbhuyian@gmail.com")}catch(e){t="Copying is blocked here. The address is written above."}$("#copied").textContent=t};

/* light and dark */
const tb=$("#theme"),name=()=>tb.setAttribute("aria-label",root.dataset.theme==="dark"?"Switch to light mode":"Switch to dark mode");
const set=t=>{root.dataset.theme=t;$("meta[name=theme-color]").content=t==="dark"?"#0e2529":"#edf1ec";name();greet();try{localStorage.setItem("theme",t)}catch(e){}};
name();tb.onclick=()=>{const t=root.dataset.theme==="dark"?"light":"dark",r=tb.getBoundingClientRect();root.style.setProperty("--tx",r.x+r.width/2+"px");root.style.setProperty("--ty",r.y+r.height/2+"px");if(document.startViewTransition&&!STILL)document.startViewTransition(()=>set(t));else set(t)};

/* thesis counts: one dot is one sample */
$("#evRows").innerHTML=[["Fish skin",9],["Viscera-associated basket surface",8],["Washing water",7],["Knife blade",6],["Bowl, tray or cutting board",5],["Cut flesh",3],["Handler's hand",2]].map((r,j)=>`<li>${r[0]}<small>${r[1]} of 22</small><div class="dots" aria-hidden="true">${Array.from({length:22},(_,i)=>`<i${i<r[1]?` class="on" style="--d:${j*70+i*45}ms"`:""}></i>`).join("")}</div></li>`).join("");
$("#evAst").innerHTML=[["Ampicillin",60,24],["Tetracycline",50,20],["Trimethoprim-sulfamethoxazole",37.5,15],["Cefotaxime",25,10],["Ciprofloxacin",20,8],["Amoxicillin-clavulanate",17.5,7],["Chloramphenicol",15,6],["Ceftazidime",12.5,5],["Imipenem",2.5,1]].map((a,j)=>`<li>${a[0]}<small>${a[1]}%, ${a[2]} of 40</small><div class="bar" aria-hidden="true"><i style="--w:${a[1]}%;--d:${j*70}ms"></i></div></li>`).join("");
$("#shoal").innerHTML=Array.from({length:165},(_,i)=>`<svg viewBox="0 0 30 14"${i<35?` class="th" style="--d:${i*22}ms"`:""}><use href="#fishmark"/></svg>`).join("");
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{rootMargin:"0px 0px -18% 0px"});$$(".draw").forEach(e=>STILL?e.classList.add("in"):io.observe(e));

/* Google Scholar figures, refreshed from the synced file */
fetch("data/scholar.json",{cache:"no-store"}).then(r=>r.ok?r.json():null).then(d=>{if(!d)return;const m=d.metrics||{},put=(k,v)=>{if(v!=null&&v!=="")$$(`[data-s=${k}]`).forEach(n=>n.textContent=v)};put("works",m.works);put("cites",m.citations_display??m.citations);put("h",m.h_index);put("i10",m.i10_index);const t=new Date(d.last_updated_utc);if(!isNaN(t))$("#sync").textContent=`Google Scholar, synced ${new Intl.DateTimeFormat("en",{day:"numeric",month:"short",year:"numeric"}).format(t)}.`}).catch(()=>{});

/* link analytics, unchanged from the earlier page */
document.addEventListener("click",ev=>{const a=ev.target.closest("a");if(!a||typeof gtag!=="function")return;const h=a.getAttribute("href")||"",n=h.includes("academic-cv.html")?"cv_click":h.includes("scholar.google.com")?"scholar_click":h.includes("services.html")?"services_click":h.includes("doi.org/")?"publication_click":h.startsWith("mailto:")?"email_click":h.includes("linkedin.com/")?"linkedin_click":"";if(n)gtag("event",n,{link_url:h,link_text:a.textContent.trim().replace(/\s+/g," ").slice(0,120),page_path:location.pathname})},{passive:true});
})();
