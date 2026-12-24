(()=>{"use strict";
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],root=document.documentElement,STILL=matchMedia("(prefers-reduced-motion: reduce)").matches,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
root.classList.add("js");$("#year").textContent=new Date().getFullYear();

/* navigation, and the five steps under it */
const nav=$("#siteNav"),menu=$("#menu"),bar=$("#steps"),secs=$$(".step"),tabs=$$("#steps a");let tick=0;
const where=()=>{tick=0;nav.classList.toggle("solid",scrollY>40);bar.classList.toggle("stuck",bar.getBoundingClientRect().top<=76);const m=innerHeight*.42;let k=-1;
 secs.forEach((s,i)=>{const r=s.getBoundingClientRect();if(r.top<m)k=i;tabs[i].firstChild.style.setProperty("--p",clamp((m-r.top)/r.height,0,1).toFixed(4))});tabs.forEach((a,i)=>i===k?a.setAttribute("aria-current","true"):a.removeAttribute("aria-current"))};
const open=v=>{nav.classList.toggle("open",v);menu.setAttribute("aria-expanded",v);menu.setAttribute("aria-label",v?"Close menu":"Open menu")};
menu.onclick=()=>open(!nav.classList.contains("open"));$$(".links a").forEach(a=>a.addEventListener("click",()=>open(false)));
addEventListener("keydown",e=>{if(e.key==="Escape"&&nav.classList.contains("open")){open(false);menu.focus()}});
addEventListener("scroll",()=>{if(!tick)tick=requestAnimationFrame(where)},{passive:true});addEventListener("resize",where);where();
// links inside the page move the page themselves, so they also work when the page is shown inside another one
$$("[data-to]").forEach(a=>a.addEventListener("click",e=>{const t=$(a.getAttribute("href"));if(!t)return;e.preventDefault();t.scrollIntoView({behavior:STILL?"auto":"smooth"});if(t.matches("li")){t.tabIndex=-1;t.focus({preventScroll:true})}}));

/* one quiet entrance, and charts that draw once */
const seen=m=>new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");o.unobserve(e.target)}}),{rootMargin:m});
if(!STILL){const io=seen("0px 0px -9% 0px");$$(".step .head,.stn>*,.pair>*,.read,.tally.mar,.means>*,.contact .grid>*").forEach(e=>{e.classList.add("rise");io.observe(e)})}

/* light and dark, shared with the home page */
const tb=$("#theme"),name=()=>tb.setAttribute("aria-label",root.dataset.theme==="dark"?"Switch to light mode":"Switch to dark mode");
const set=(t,quiet)=>{root.dataset.theme=t;$("meta[name=theme-color]").content=t==="dark"?"#0e2529":"#edf1ec";name();try{localStorage.setItem("theme",t)}catch(e){}if(!quiet&&parent!==window)parent.postMessage({theme:t},"*")};
name();tb.onclick=()=>{const t=root.dataset.theme==="dark"?"light":"dark",r=tb.getBoundingClientRect();root.style.setProperty("--tx",r.x+r.width/2+"px");root.style.setProperty("--ty",r.y+r.height/2+"px");if(document.startViewTransition&&!STILL)document.startViewTransition(()=>set(t));else set(t)};
addEventListener("message",e=>{if(e.source===parent&&e.data&&e.data.theme&&e.data.theme!==(root.dataset.theme||"light"))set(e.data.theme,1)});

/* Step 1. Seven samples at one cutting place: name, presumptive samples out of 22, place on the picture, outline */
const S=[["Fish skin",9,58.7,45.2,"M1271 464L1307 534L1321 573L1332 590L1335 603L1349 635L1352 635L1358 629L1367 629L1375 623L1385 623L1456 658L1517 683L1544 689L1568 689L1584 685L1580 674L1575 671L1575 665L1572 662L1572 656L1568 652L1568 648L1552 625L1543 572L1545 571L1546 553L1557 548L1560 542L1564 541L1574 530L1574 522L1581 516L1581 508L1584 507L1584 504L1592 499L1591 494L1573 486L1538 485L1536 487L1503 490L1420 511L1381 515L1373 510L1348 504L1343 499L1340 489L1323 476L1312 474L1304 469ZM1305 663L1299 641L1254 520L1239 466L1237 445L1226 444L1183 425L1175 418L1165 416L1110 384L1105 379L1074 362L1074 357L1059 352L1012 358L997 365L989 365L953 380L897 382L864 386L815 396L767 411L720 434L702 447L688 461L657 477L594 517L587 527L583 527L571 535L558 547L557 557L552 561L552 566L560 568L560 590L576 604L612 619L631 624L634 628L647 628L669 637L670 641L670 634L683 604L706 577L717 576L723 583L724 591L732 591L744 574L776 546L788 547L795 558L803 558L810 552L832 554L837 547L842 547L846 551L848 560L855 563L856 570L884 569L889 575L891 583L884 604L874 614L875 631L871 634L868 661L863 663L850 662L841 681L841 685L858 688L924 694L989 693L1014 703L1056 713L1107 716L1122 712L1122 705L1126 701L1182 691L1188 686L1193 686L1207 678L1238 677L1238 671L1247 664Z"],["Handler's hand",2,46.3,64.3,"M884 570L856 571L854 563L847 560L845 551L842 548L837 548L832 555L810 553L803 559L795 559L788 548L779 546L754 565L732 592L724 592L722 583L717 577L708 577L699 585L684 604L671 634L670 689L664 702L661 729L652 758L649 774L649 807L644 818L630 828L611 863L583 896L475 1006L440 1049L437 1059L419 1064L415 1068L409 1068L388 1083L373 1115L357 1126L349 1144L349 1151L619 1151L626 1129L634 1117L673 1010L696 966L708 935L752 878L767 863L786 857L800 849L831 816L852 800L861 777L884 753L889 733L904 715L903 706L896 701L882 702L867 710L855 710L851 706L851 696L840 690L840 681L849 662L867 661L870 634L874 631L873 614L883 604L890 587L889 577Z"],["Knife blade",6,68.3,49.5,"M1236 418L1240 466L1255 520L1300 641L1330 730L1343 732L1349 738L1354 738L1365 732L1383 730L1383 726L1373 709L1371 692L1334 603L1331 590L1320 573L1311 546L1291 502L1258 443L1240 418Z"],["Cut flesh",3,24.7,60.6,"M307 493L282 489L244 489L215 493L173 504L130 524L104 542L72 571L51 601L34 637L25 677L23 721L30 753L46 791L62 816L90 843L119 865L163 889L211 901L267 902L305 895L339 883L381 859L420 824L443 793L460 757L470 719L472 674L465 633L452 603L428 568L395 533L379 522L347 506Z"],["Bowl, tray or cutting board",5,91.8,66.9,"M1700 527H1985Q2016 530 2020 562L2046 955Q2044 995 2008 998H1722Q1688 994 1684 958L1662 566Q1664 530 1700 527Z"],["Washing water",7,88.1,20.8,"M1556 56L1536 82L1527 98L1508 144L1501 182L1501 220L1504 242L1519 289L1533 317L1548 340L1584 381L1628 415L1675 439L1730 455L1762 459L1802 459L1834 454L1882 439L1915 423L1932 412L1957 392L1978 371L2003 337L2020 303L2034 248L2035 203L2025 149L2003 101L1983 74L1951 40L1901 0L1640 0L1587 29Z"],["Viscera-associated basket surface",8,25.6,20.0,"M167 0L114 33L94 49L60 86L35 130L18 184L16 226L22 262L36 298L60 337L93 372L126 396L164 414L245 438L275 441L327 438L372 422L410 399L441 370L481 309L498 274L510 232L512 217L512 176L508 152L499 124L485 96L460 61L433 35L381 0Z"]];
const pic=$(".pic"),pins=$(".pins"),list=$("#seven"),found=$("#found"),veil=$(".veil"),edge=$(".edge"),rest=found.innerHTML;let cur=-1,sw=0;
S.forEach((s,i)=>{const p=document.createElement("button");p.type="button";p.style.left=s[2]+"%";p.style.top=s[3]+"%";p.setAttribute("aria-pressed","false");p.setAttribute("aria-label",`Sample ${i+1}: ${s[0]}, ${s[1]} of 22`);p.innerHTML=`<b>${i+1}</b>`;p.onclick=()=>choose(i);pins.append(p);
 const li=document.createElement("li");li.innerHTML=`<button type="button" aria-pressed="false"><b>${i+1}</b><span>${s[0]}</span><small>${s[1]} of 22</small><div class="dots" aria-hidden="true">${Array.from({length:22},(_,k)=>`<i${k<s[1]?` class="on" style="--d:${i*60+k*40}ms"`:""}></i>`).join("")}</div></button>`;li.firstChild.onclick=()=>choose(i);list.append(li)});
const low=t=>t[0].toLowerCase()+t.slice(1);
function choose(i){cur=cur===i?-1:i;[...pins.children].forEach((b,k)=>b.setAttribute("aria-pressed",k===cur));[...list.children].forEach((l,k)=>l.firstChild.setAttribute("aria-pressed",k===cur));
 pic.classList.remove("on");if(cur>=0){const s=S[cur];veil.setAttribute("d","M-700-50H2400V1210H-700Z"+s[4]);edge.setAttribute("d",s[4]);edge.getBoundingClientRect();pic.classList.add("on")}
 clearTimeout(sw);found.classList.add("sw");sw=setTimeout(()=>{found.innerHTML=cur<0?rest:`<strong>${S[cur][1]} of 22</strong>At ${S[cur][1]} of the 22 processing events, the sample from the ${low(S[cur][0])} was presumptive for <em>Salmonella</em> at the culture and biochemical stage.`;found.classList.remove("sw")},STILL?0:230)}
const thick=()=>pic.style.setProperty("--sw",(3.2*2386.1/pic.clientWidth).toFixed(1));thick();addEventListener("resize",thick);
addEventListener("keydown",e=>{if(e.key==="Escape"&&cur>=0)choose(cur)});

/* Step 2. One dot is one sample */
const STEP=[[154,"Seven samples at each of the 22 processing events, across 11 markets."],[62,"62 initial candidates were picked from the XLD plates."],[40,"40 were biochemically compatible with <em>Salmonella</em> and were kept for PCR and susceptibility testing."]];
const sieve=$("#sieve"),keys=$$("[data-step]");sieve.innerHTML="<i></i>".repeat(154);
const fill=n=>[...sieve.children].forEach((d,i)=>{d.style.setProperty("--d",(STILL?0:Math.min(i,153-i)%22*9)+"ms");d.classList.toggle("on",i<n)});fill(40);
keys.forEach(b=>b.onclick=()=>{const s=STEP[b.dataset.step];keys.forEach(x=>x.setAttribute("aria-pressed",x===b));fill(s[0]);$("#sieveNote").innerHTML=s[1]});

/* Steps 3 and 4. One dot is one isolate */
$("#pcrDots").innerHTML=Array.from({length:40},(_,i)=>`<i class="on" style="--d:${i*28}ms"></i>`).join("");$("#pcrDots").classList.add("w");
$("#astRows").innerHTML=[["Ampicillin",60,24],["Tetracycline",50,20],["Trimethoprim-sulfamethoxazole",37.5,15],["Cefotaxime",25,10],["Ciprofloxacin",20,8],["Amoxicillin-clavulanate",17.5,7],["Chloramphenicol",15,6],["Ceftazidime",12.5,5],["Imipenem",2.5,1]].map((a,j)=>`<li>${a[0]}<small>${a[2]} of 40, ${a[1]}%</small><div class="dots d40 w" aria-hidden="true">${Array.from({length:40},(_,i)=>`<i${i<a[2]?` class="on" style="--d:${j*60+i*22}ms"`:""}></i>`).join("")}</div></li>`).join("");
const dio=seen("0px 0px -14% 0px");$$(".draw,.seven").forEach(e=>{e.classList.add("draw");STILL?e.classList.add("in"):dio.observe(e)});
})();
