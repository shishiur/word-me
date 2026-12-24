(()=>{"use strict";
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],root=document.documentElement,STILL=matchMedia("(prefers-reduced-motion: reduce)").matches;
root.classList.add("js");$("#year").textContent=new Date().getFullYear();

/* navigation */
const nav=$("#siteNav"),menu=$("#menu"),links=$$(".links a[href^='#']"),secs=links.map(a=>$(a.getAttribute("href")));
const where=()=>{nav.classList.toggle("solid",scrollY>40);let k=-1;secs.forEach((s,i)=>{if(s&&s.getBoundingClientRect().top<innerHeight*.35)k=i});links.forEach((a,i)=>i===k?a.setAttribute("aria-current","true"):a.removeAttribute("aria-current"))};
const open=v=>{nav.classList.toggle("open",v);menu.setAttribute("aria-expanded",v);menu.setAttribute("aria-label",v?"Close menu":"Open menu")};
menu.onclick=()=>open(!nav.classList.contains("open"));$$(".links a").forEach(a=>a.addEventListener("click",()=>open(false)));
addEventListener("keydown",e=>{if(e.key==="Escape"&&nav.classList.contains("open")){open(false);menu.focus()}});addEventListener("scroll",where,{passive:true});where();

/* the story film: it takes the page's colours and tells the page how tall it is */
const film=$("#film"),tell=m=>film.contentWindow&&film.contentWindow.postMessage(m,"*"),stageH=()=>Math.round(Math.min(900,Math.max(520,innerHeight-150)));
const greet=()=>tell({film:1,theme:root.dataset.theme||"light",stage:stageH()});
addEventListener("message",e=>{if(e.source!==film.contentWindow||!e.data||!e.data.film)return;if(e.data.ready)greet();if(e.data.height)film.style.height=Math.ceil(e.data.height)+"px"});
addEventListener("resize",greet);$$("[data-chapter]").forEach(a=>a.addEventListener("click",()=>tell({film:1,chapter:+a.dataset.chapter})));

/* light and dark */
const tb=$("#theme"),name=()=>tb.setAttribute("aria-label",root.dataset.theme==="dark"?"Switch to light mode":"Switch to dark mode");
const set=t=>{root.dataset.theme=t;$("meta[name=theme-color]").content=t==="dark"?"#0e2529":"#edf1ec";name();greet();try{localStorage.setItem("theme",t)}catch(e){}};
name();tb.onclick=()=>{const t=root.dataset.theme==="dark"?"light":"dark",r=tb.getBoundingClientRect();root.style.setProperty("--tx",r.x+r.width/2+"px");root.style.setProperty("--ty",r.y+r.height/2+"px");if(document.startViewTransition&&!STILL)document.startViewTransition(()=>set(t));else set(t)};

/* painted water: the picture is hung so that its waterline meets the page's */
const NAT={hilsa:1},IMG={},load=k=>IMG[k]||(IMG[k]=Object.assign(new Image,{src:$(`#art img[data-k=${k}]`).src}));
const SHOALS={hero:{wide:[["hilsa",.69,.3,.21],["hilsa",.89,.2,.13],["hilsa",.86,.5,.15],["rohu",.7,.62,.12],["tengara",.9,.76,.1],["perch",.76,.86,.07]],tall:[["hilsa",.33,-88,.4],["tengara",.76,-52,.27]]},
 contact:{wide:[["hilsa",.15,.6,.14],["hilsa",.33,.7,.1],["mullet",.24,.82,.085]],tall:[]}};
function fish(q,m,x,y,w,ph,nat){const N=32,iw=m.naturalWidth,ih=m.naturalHeight,h=w*ih/iw,s=iw/N,ww=w/N;for(let i=0;i<N;i++){const u=(nat>0?N-1-i:i)/N,a=Math.pow(Math.max(0,(u-.3)/.7),1.6);q.drawImage(m,i*s,0,s,ih,x-w/2+i*ww,y-h/2+Math.sin(ph-u*3)*a*w*.018,ww+.7,h)}}
$$(".scene").forEach(sc=>{const cv=sc.querySelector("canvas"),q=cv.getContext("2d"),pic=sc.querySelector(".paint"),set=SHOALS[sc.dataset.shoal];let W,H,wl,sh=[],see=false,t0=0,last=0;
 const size=()=>{W=sc.clientWidth;H=sc.clientHeight;wl=sc.querySelector(".above").offsetHeight;const cs=getComputedStyle(sc),f=+cs.getPropertyValue("--f"),ar=+cs.getPropertyValue("--ar"),D=Math.min(devicePixelRatio||1,1.5);sc.style.setProperty("--wl",wl+"px");sc.style.setProperty("--ih",Math.ceil(Math.max(W/ar,(H-wl)/(1-f)))+"px");cv.width=W*D;cv.height=H*D;q.setTransform(D,0,0,D,0,0);const tall=W<=820;sh=(tall?set.tall:set.wide).map((a,i)=>({m:load(a[0]),n:NAT[a[0]]||-1,x:a[1]*W,y:a[2]<0?H+a[2]:wl+a[2]*(H-wl),w:a[3]*(tall?W:Math.min(W,1800)),i}));if(STILL||!see)draw(9)};
 const draw=t=>{q.clearRect(0,0,W,H);sh.forEach(o=>{if(!o.m.naturalWidth)return;const e=STILL?1:1-Math.pow(1-Math.min(1,Math.max(0,(t-.2-o.i*.16)/2.4)),3),x=o.x-o.n*(1-e)*W*.55+Math.sin(t*.22+o.i*1.7)*W*.013;fish(q,o.m,x,o.y+Math.sin(t*.5+o.i*2.1)*7,o.w,t*(3.2+(1-e)*5)+o.i,o.n)})};
 const tick=n=>{if(!see)return;t0+=Math.min(.05,(n-last)/1000||0);last=n;draw(t0);requestAnimationFrame(tick)};
 // the wide layout sets the waterline in svh, so it is cleared before each measurement
 const again=()=>{sc.style.removeProperty("--wl");sc.style.removeProperty("--ih");size()};let ww=innerWidth;addEventListener("resize",()=>{if(innerWidth!==ww||innerWidth>820){ww=innerWidth;again()}});
 again();Promise.all(sh.map(o=>o.m.decode().catch(()=>0))).then(()=>draw(STILL?9:t0));document.fonts.ready.then(again);
 if(!STILL){new IntersectionObserver(e=>{const v=e[0].isIntersecting;if(v&&!see){see=v;last=0;requestAnimationFrame(tick)}see=v}).observe(sc);if(sc.id==="home")addEventListener("scroll",()=>{if(scrollY<H)pic.style.setProperty("--px",scrollY*.06+"px")},{passive:true})}});

/* the lens beside the eight stages */
const eyes=$$(".eye img"),steps=$$(".step");let cur=0;
const eye=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const k=steps.indexOf(e.target);if(k===cur)return;eyes.forEach((m,j)=>{m.classList.toggle("was",j===cur);m.classList.toggle("on",j===k)});cur=k}),{rootMargin:"-45% 0px -54% 0px"});steps.forEach(s=>eye.observe(s));

/* thesis counts: one dot is one sample */
$("#evRows").innerHTML=[["Fish skin",9],["Viscera-associated basket surface",8],["Washing water",7],["Knife blade",6],["Bowl or tray",5],["Cut flesh",3],["Handler's hand",2]].map((r,j)=>`<li>${r[0]}<small>${r[1]} of 22</small><div class="dots" aria-hidden="true">${Array.from({length:22},(_,i)=>`<i${i<r[1]?` class="on" style="--d:${j*70+i*45}ms"`:""}></i>`).join("")}</div></li>`).join("");
$("#evAst").innerHTML=[["Ampicillin",60,24],["Tetracycline",50,20],["Trimethoprim-sulfamethoxazole",37.5,15],["Cefotaxime",25,10],["Ciprofloxacin",20,8],["Amoxicillin-clavulanate",17.5,7],["Chloramphenicol",15,6],["Ceftazidime",12.5,5],["Imipenem",2.5,1]].map((a,j)=>`<li>${a[0]}<small>${a[1]}%, ${a[2]} of 40</small><div class="bar" aria-hidden="true"><i style="--w:${a[1]}%;--d:${j*70}ms"></i></div></li>`).join("");
$("#shoal").innerHTML=Array.from({length:165},(_,i)=>`<svg viewBox="0 0 30 14"${i<35?` class="th" style="--d:${i*22}ms"`:""}><use href="#fishmark"/></svg>`).join("");
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{rootMargin:"0px 0px -18% 0px"});$$(".draw").forEach(e=>STILL?e.classList.add("in"):io.observe(e));

/* Google Scholar figures, refreshed from the synced file */
fetch("data/scholar.json",{cache:"no-store"}).then(r=>r.ok?r.json():null).then(d=>{if(!d)return;const m=d.metrics||{},put=(k,v)=>{if(v!=null&&v!=="")$$(`[data-s=${k}]`).forEach(n=>n.textContent=v)};put("works",m.works);put("cites",m.citations_display??m.citations);put("h",m.h_index);put("i10",m.i10_index);const t=new Date(d.last_updated_utc);if(!isNaN(t))$("#sync").textContent=`Google Scholar, synced ${new Intl.DateTimeFormat("en",{day:"numeric",month:"short",year:"numeric"}).format(t)}.`}).catch(()=>{});

/* link analytics, unchanged from the earlier page */
document.addEventListener("click",ev=>{const a=ev.target.closest("a");if(!a||typeof gtag!=="function")return;const h=a.getAttribute("href")||"",n=h.includes("academic-cv.html")?"cv_click":h.includes("scholar.google.com")?"scholar_click":h.includes("services.html")?"services_click":h.includes("doi.org/")?"publication_click":h.startsWith("mailto:")?"email_click":h.includes("linkedin.com/")?"linkedin_click":"";if(n)gtag("event",n,{link_url:h,link_text:a.textContent.trim().replace(/\s+/g," ").slice(0,120),page_path:location.pathname})},{passive:true});
})();
