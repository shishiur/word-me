// One engine for the painted scenes: camera, sprites that swim or grow into place, drawn lines, labels, steps.
const REG=[];
function scene(id,C){
 const R=document.getElementById(id),q=s=>R.querySelector(s),vp=q(".vp"),wd=q(".world"),ov=q(".ov"),lb=q(".lbs"),IT={},SVG="http://www.w3.org/2000/svg";
 let cur=0,t=0,born=0,run=!STILL,vis=false,auto=!STILL,cam=C.steps[0].cam.slice(),tw=null;
 wd.style.width=C.W+"px";wd.style.height=C.H+"px";ov.setAttribute("viewBox",`0 0 ${C.W} ${C.H}`);ov.setAttribute("width",C.W);ov.setAttribute("height",C.H);
 ov.innerHTML=(C.lines||[]).map(l=>`<path class="ln" data-l="${l[0]}" d="${l[1]}" pathLength="1"/>`).join("")+(C.svg||"");
 const dots=(C.lines||[]).filter(l=>l[2]).map(l=>({k:l[0],p:ov.querySelector(`[data-l="${l[0]}"]`),c:[0,1,2].map(()=>{const c=document.createElementNS(SVG,"circle");c.setAttribute("class","fl "+l[2]);c.setAttribute("r",9);ov.append(c);return c})}));
 dots.forEach(d=>d.L=d.p.getTotalLength());
 C.items.forEach(a=>{const [k,img,x,y,w,o={}]=a,m=IM[img],r=o.block?520/955:m.naturalHeight/m.naturalWidth,h=w*r,e=document.createElement(o.fish||o.block?"canvas":"img");
  const it=IT[k]={k,img,x,y,w,h,o,e,px:x,py:y,s:1,a:0,face:o.right?1:-1,ph:Object.keys(IT).length*1.7};e.className="sp";e.style.width=w+"px";
  if(o.fish){it.pad=.12;e.width=Math.min(760,w*1.3);e.height=e.width*r*(1+2*it.pad);e.style.margin=`${-h*it.pad}px 0 0`;e.style.height=h*(1+2*it.pad)+"px"}
  else if(o.block){const z=Math.min(1.5,Math.max(.8,w/955*1.6));it.z=z;e.width=955*z;e.height=520*z;e.style.height=h+"px"}
  else{e.src=ART[img];e.alt="";e.style.height=h+"px"}
  if(o.round)e.classList.add("rd");wd.insertBefore(e,o.over?null:ov)});
 const ease=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
 function place(){const W=vp.clientWidth,H=vp.clientHeight,s=Math.min(W/cam[2],H/cam[3]);wd.style.transform=`translate(${W/2-cam[0]*s}px,${H/2-cam[1]*s}px) scale(${s})`;
  // a label hangs below its point, or stands above it, so it never covers the art when the scene is small
  [...lb.children].forEach(e=>{const x=W/2+(e._x-cam[0])*s,h=e.offsetHeight/2,w=e.offsetWidth/2+6,y=H/2+(e._y+(e._up?30:-30)-cam[1])*s+(e._up?-h:h);e.style.transform=`translate(${Math.min(W-w,Math.max(w,x))}px,${Math.min(H-h-4,Math.max(h+4,y))}px) translate(-50%,-50%)`})}
 function sprites(dt){const S=C.steps[cur],to=S.to||{},still=STILL;
  for(const k in IT){const i=IT[k],on=S.on.includes(k),T=to[k]||[i.x,i.y,1],g=still?1:1-Math.exp(-dt*(i.o.slow||2.6)),aim=on?((S.dim||[]).includes(k)?.28:1):0;
   if(on&&!i.on&&i.a<.02&&!still){const f=(S.from||{})[k]||i.o.from;i.px=f?f[0]:T[0];i.py=f?f[1]:T[1];i.s=f&&f[2]!=null?f[2]:.86;i.wait=((S.wait||{})[k]||0)}
   i.on=on;if(!on)i.wait=0;
   if(i.wait>0){i.wait-=dt;continue}
   const dx=T[0]-i.px;if(i.o.fish&&Math.abs(dx)>60)i.face=dx>0?1:-1;else if(i.o.fish&&i.o.home)i.face=i.o.home;
   i.px+=dx*g;i.py+=(T[1]-i.py)*g;i.s+=((T[2]||1)-i.s)*g;i.a+=(aim-i.a)*(still?1:1-Math.exp(-dt*5));
   const e=i.e;e.style.opacity=i.a.toFixed(3);e.style.visibility=i.a<.01?"hidden":"visible";if(i.a<.01)continue;
   const b=i.o.fish?[Math.sin(t*.55+i.ph)*8,Math.sin(t*.85+i.ph)*5]:i.o.bob?[Math.sin(t*.6+i.ph)*5,Math.sin(t*1.1+i.ph)*4]:[0,0];
   e.style.transform=`translate(${i.px+b[0]}px,${i.py+b[1]}px) scale(${i.s})`+(i.o.bob?` rotate(${Math.sin(t*.9+i.ph)*.8}deg)`:"");
   if(i.o.block)paint(i.img,e.getContext("2d"),t,9,i.z);
   if(i.o.fish){const c=e.getContext("2d"),W=e.width,m=IM[i.img],h=W*m.naturalHeight/m.naturalWidth;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,e.height);const nat=i.o.right?1:-1;if(i.face!==nat){c.translate(W,0);c.scale(-1,1)}fish(c,{f:i.img,w:W,h,d:nat},t*(Math.abs(dx)>40?7:3.4)+i.ph,0,h*i.pad)}
  }}
 function flow(){const on=C.steps[cur].ln||[];dots.forEach(d=>{const v=on.includes(d.k)&&(STILL||t-born>1.6);d.c.forEach((c,j)=>{if(!v)return c.style.opacity=0;const u=((STILL?0:t*.22)+j/3)%1,p=d.p.getPointAtLength(u*d.L);c.setAttribute("cx",p.x);c.setAttribute("cy",p.y);c.style.opacity=Math.min(1,u*6,(1-u)*6)})})}
 function counts(age){R.querySelectorAll("[data-n]").forEach((b,i)=>{const n=+b.dataset.n,d=(b.dataset.n.split(".")[1]||"").length,u=STILL?1:1-Math.pow(1-Math.min(1,Math.max(0,age-.5-i*.2)/1.3),3);b.textContent=(n*u).toFixed(d)+(b.dataset.u||"")})}
 function show(i){cur=i;const s=C.steps[i];born=t;q(".tag").textContent=s.t;q("h3").innerHTML=s.h;q(".tx").innerHTML=s.p;q(".big").innerHTML=s.big||"";[...q(".st").children].forEach((b,j)=>b.setAttribute("aria-current",j===i));
  ov.querySelectorAll("[data-l]").forEach(e=>e.classList.toggle("on",(s.ln||[]).includes(e.dataset.l)));ov.querySelectorAll("[data-g]").forEach(e=>e.classList.toggle("on",(s.g||[]).includes(e.dataset.g)));
  C.items.forEach(a=>IT[a[0]].e.style.filter=(s.tint||{})[a[0]]||"");
  lb.innerHTML="";(s.l||[]).forEach((l,j)=>{const e=document.createElement("span");e.className="lb2";e.innerHTML=l[0];e._x=l[1];e._y=l[2];e._up=l[3];e._t=1.3+j*.4;lb.append(e);if(STILL)e.classList.add("on")});
  if(STILL){cam=s.cam.slice();sprites(1);sprites(1);flow()}else tw={a:cam.slice(),b:s.cam,t:0,d:1.35};place();counts(0)}
 function frame(dt){if(!vis||!run)return;t+=dt;if(tw){tw.t+=dt;const u=Math.min(1,tw.t/tw.d),e=ease(u);cam=tw.a.map((v,i)=>i<2?v+(tw.b[i]-v)*e:v*Math.pow(tw.b[i]/v,e));if(u>=1)tw=null}
  const age=t-born;sprites(dt);place();flow();[...lb.children].forEach(e=>e.classList.toggle("on",age>e._t));if(age<4)counts(age);C.tick&&C.tick(t,age,C.steps[cur],ov);if(auto&&age>(C.steps[cur].d||6.5)&&cur<C.steps.length-1)show(cur+1)}
 C.steps.forEach((s,i)=>{const b=document.createElement("button");b.textContent=s.n;b.onclick=()=>{auto=false;setRun(true);show(i)};q(".st").append(b)});
 const pb=q(".pp"),rb=q(".rp");function setRun(v){if(STILL)return;run=v;pb.textContent=v?"Pause":"Play";R.classList.toggle("halt",!v)}
 pb.onclick=()=>setRun(!run);rb.onclick=()=>{auto=true;setRun(true);for(const k in IT)IT[k].a=0,IT[k].on=false;show(0)};if(STILL)pb.hidden=rb.hidden=true;
 new IntersectionObserver(e=>vis=e[0].isIntersecting,{threshold:.25}).observe(vp);addEventListener("resize",()=>{place()});
 REG.push(frame);show(0);if(STILL&&C.tick)C.tick(9,9,C.steps[0],ov)}
let last=0;function loop(n){const dt=Math.min(.05,(n-last)/1000||0);last=n;REG.forEach(f=>f(dt));requestAnimationFrame(loop)}

const nums=a=>`<div class="ns">${a.map(x=>`<div><b data-n="${x[0]}" data-u="${x[2]||""}">${x[0]}${x[2]||""}</b><span>${x[3]?`(${x[3].trim()}) `:""}${x[1]}</span></div>`).join("")}</div>`;
READY.then(()=>{
// 2. ecosystem services
const all2=["haor","provision","regulate","culture","support"],full2=[800,450,1640,960];
scene("s2",{W:1600,H:900,items:[["haor","hakaluki",430,240,740,{block:1}],["provision","provision",30,40,370,{from:[640,480,.1]}],["regulate","regulate",1200,30,370,{from:[1040,330,.1]}],["culture","culture",30,640,370,{from:[960,390,.1]}],["support","support",1200,660,370,{from:[520,500,.1]}]],
lines:[["a","M640 520C520 520 420 420 260 260","f"],["b","M1040 330C1120 300 1140 220 1230 190","f"],["c","M700 430C560 560 440 640 330 700","f"],["d","M1000 560C1100 640 1140 700 1240 740","f"]],
steps:[
{n:"The wetland",t:"Hakaluki Haor and the Surma River",h:"One wetland, four kinds of benefit",p:"Household surveys, focus groups and key informant interviews ran from June 2023 to September 2024.",cam:[800,450,860,560],on:["haor"]},
{n:"Food and water",t:"Provisioning services",h:"What people take home",p:"Fish, fresh water and the genetic material that breeding depends on.",cam:[400,300,820,640],on:["haor","provision"],dim:["haor"],ln:["a"],l:[["Fish",120,262],["Fresh water",335,262]]},
{n:"Protection",t:"Regulating services",h:"What the wetland quietly does",p:"Plants and roots hold sediment, filter the water and help steady the banks.",cam:[1230,240,820,640],on:["haor","regulate"],dim:["haor"],ln:["b"],l:[["Muddy water",1240,262],["Roots hold sediment",1385,5,1],["Clearer water",1530,262]]},
{n:"Culture",t:"Cultural services",h:"What people share",p:"Fishing festivals and shared harvests keep local knowledge alive.",cam:[400,640,820,640],on:["haor","culture"],dim:["haor"],ln:["c"],l:[["Bamboo fish traps",200,850]]},
{n:"Nursery",t:"Supporting services",h:"What everything else rests on",p:"Shelter for young fish, routes for migrating ones, and the cycling of nutrients.",cam:[1200,650,820,640],on:["haor","support"],dim:["haor"],ln:["d"],l:[["Young fish and eggs among the roots",1385,880]]},
{n:"Together",t:"60 fish species recorded at these sites",h:"Fish run through all four",p:"They are food and income, part of festivals, and part of how the wetland works.",cam:full2,on:all2,ln:["a","b","c","d"],l:[["Provisioning",215,270],["Regulating",1385,255],["Cultural",215,860],["Supporting",1385,875]]}]});

// 3. fish diversity
const F3=[["snakehead",90,120,420],["tengara",600,70,360],["seabass",1080,110,430],["mullet",80,500,400],["rohu",590,560,400],["perch",1120,560,330],["hilsa",560,320,430]];
scene("s3",{W:1600,H:900,items:F3.map(f=>[f[0],f[0],f[1],f[2],f[3],f[0]==="hilsa"?{fish:1,right:1,home:-1,from:[1800,f[2],1]}:{fish:1,home:-1,from:[1750+f[1]*.3,f[2],1]}]).concat([["b1","hakaluki",60,560,440,{block:1}],["b2","meghna",580,560,440,{block:1}],["b3","sundarbans",1100,560,440,{block:1}]]),
svg:`<g data-g="bars">${[[81,280],[95,800],[104,1320]].map(a=>`<rect class="bar" x="${a[1]-90}" y="${540-a[0]*3.6}" width="180" height="${a[0]*3.6}" rx="10"/>`).join("")}</g>`,
steps:[
{n:"The survey",t:"Field surveys, January 2023 to June 2024",h:"What lives in these waters",p:"Fish were identified across the three wetland systems and checked against the IUCN Red List.",big:nums([[165,"fish species"]]),cam:[800,430,1640,900],on:F3.map(f=>f[0]),wait:{snakehead:.1,tengara:.35,seabass:.2,mullet:.6,rohu:.45,perch:.75,hilsa:0}},
{n:"Sylhet",t:"Sylhet floodplain",h:"81 species",p:"People here said two familiar fish have become less common as wetlands turn into farms.",cam:[800,470,1240,800],on:["snakehead","tengara","b1"],to:{snakehead:[270,130],tengara:[880,120],b1:[500,440,1.35]},l:[["Spotted snakehead, <i>Channa punctata</i>",480,310],["Tengara, <i>Mystus tengara</i>",1060,310]]},
{n:"Meghna",t:"Meghna River basin",h:"95 species",p:"Seventy percent of fish dealers here reported a substantial fall in hilsa catches.",cam:[800,470,1240,800],on:["hilsa","b2"],to:{hilsa:[585,130],b2:[500,440,1.35]},l:[["Hilsa, <i>Tenualosa ilisha</i>",800,355]]},
{n:"Sundarbans",t:"Sundarbans mangrove",h:"104 species",p:"Fisheries officials said fish that can live in salt water, like these two, are becoming more common.",cam:[800,470,1240,800],on:["seabass","mullet","b3"],to:{seabass:[270,110],mullet:[880,140],b3:[500,440,1.35]},l:[["Asian seabass, <i>Lates calcarifer</i>",485,335],["Grey mullet, <i>Mugil cephalus</i>",1080,310]]},
{n:"Compare",t:"165 species in total",h:"Three waters, three communities",p:"Many species occur in more than one system, so the three counts add up to more than 165. Species stood in for genetic resources; no new genetic test was run in this survey.",cam:[800,470,1640,900],on:["b1","b2","b3"],g:["bars"],l:[["Sylhet 81",280,215,1],["Meghna 95",800,165,1],["Sundarbans 104",1320,130,1]]}]});

// 4. drivers of change
const mud="sepia(.55) saturate(.8) brightness(.82)";
scene("s4",{W:4500,H:1000,items:[["b1","hakaluki",450,300,640,{block:1}],["b2","meghna",1950,300,640,{block:1}],["b3","sundarbans",3450,300,640,{block:1}],
["paddy","paddy",60,120,380,{from:[-420,60,.9]}],["sprayer","sprayer",130,600,270,{from:[-320,700,.9]}],["dry","dry",1100,400,340,{from:[1700,400,.9]}],
["factory","factory",1560,190,380,{from:[1100,90,.9]}],["net","net",2590,330,390,{from:[2700,-320,.9]}],["y1","hilsa",2990,430,95,{fish:1,right:1,home:-1}],["y2","hilsa",3010,520,85,{fish:1,right:1,home:-1}],
["stumps","stumps",3070,390,370,{from:[2700,700,.9]}],["sea","seabass",4110,360,250,{fish:1,home:-1,from:[4600,360,1]}],["mul","mullet",4130,560,230,{fish:1,home:-1,from:[4640,560,1]}]],
lines:[["r1","M400 700C500 690 520 620 620 600","m"],["r2","M1760 440C1880 480 1930 500 2060 560","m"],["s","M4420 660C4300 700 4180 700 3990 620","s"]],
steps:[
{n:"Before",t:"Three systems, three sets of pressure",h:"What is changing these waters",p:"Fishers, traders, officers and community members described what they see. Each place has its own problem.",cam:[2270,470,2520,1100],on:["b1","b2","b3"],to:{b1:[1130,250],b2:[1950,250],b3:[2770,250]},l:[["Sylhet floodplain",1450,670],["Meghna basin",2270,670],["Sundarbans",3090,670]]},
{n:"Sylhet",t:"Sylhet floodplain",h:"The wetland is being farmed",p:"Land turned to agriculture, runoff from pesticide and fertiliser, and flooding that no longer follows its old season.",cam:[760,490,1460,920],on:["b1","paddy","sprayer","dry"],wait:{paddy:.8,sprayer:1.8,dry:2.8},ln:["r1"],tint:{b1:"saturate(.72) sepia(.22)"},l:[["Wetland turned to farmland",250,360],["Pesticide and fertiliser runoff",265,840],["Changed seasonal flooding",1275,650]]},
{n:"Meghna",t:"Meghna River basin",h:"Waste comes in, young fish go out",p:"Industrial pollution and overfishing were named first, including nets that take fish before they mature.",cam:[2270,470,1480,920],on:["b2","factory","net","y1","y2"],wait:{factory:.8,net:1.9,y1:2.5,y2:2.7},ln:["r2"],to:{y1:[2740,440],y2:[2790,500]},tint:{b2:mud},l:[["Industrial waste",1750,530],["Overfishing and young fish caught",2785,640]]},
{n:"Sundarbans",t:"Sundarbans mangrove",h:"More salt, fewer mangroves",p:"People described mangrove loss and rising salinity, which favour salt tolerant fish over those that need fresh water.",cam:[3740,490,1480,920],on:["b3","stumps","sea","mul"],wait:{stumps:.8,sea:2,mul:2.4},ln:["s"],tint:{b3:"saturate(.7) hue-rotate(12deg)"},l:[["Mangrove loss",3255,650],["Salt water moving in",4230,745],["Salt tolerant fish",4240,335,1]]},
{n:"In their words",t:"What the interviews showed",h:"People on the water noticed first",p:"Shares of respondents or dealers who raised each concern. These are perceptions, not measured trends.",big:nums([[75,"in Sylhet: worried about habitat degradation","%","more than "],[70,"of Meghna fish dealers: hilsa catch has fallen","%"],[60,"in the Sundarbans: salt water is changing the fish","%","almost "]]),cam:[2270,470,2520,1100],on:["b1","b2","b3"],to:{b1:[1130,250],b2:[1950,250],b3:[2770,250]},tint:{b1:"saturate(.72) sepia(.22)",b2:mud,b3:"saturate(.7) hue-rotate(12deg)"},l:[["Habitat degradation",1450,670],["Falling hilsa catch",2270,670],["Salt water",3090,670]]}]});

// 5. hilsa: two waters, one marker
const H5=[["h1",150,450],["h2",350,520],["h3",120,585],["k1",1180,450],["k2",1330,520],["k3",1150,585]],hs=H5.map(h=>h[0]);
const tick=[...Array(11)].map((_,i)=>`<rect class="vs" x="${340+i*88}" y="440" width="6" height="90"/>`).join("");
scene("s5",{W:1600,H:900,items:[["haor","p_haor",60,120,560,{round:1}],["river","p_river",980,120,560,{round:1}],...H5.map((h,i)=>[h[0],"hilsa",h[1],h[2],190,{fish:1,right:1,home:i<3?1:-1,from:[i<3?-260:1700,h[2],1]}]),
["tube","tube",250,300,150,{over:1,from:[340,500,.2]}],["strip","strip",560,370,440,{over:1,from:[400,420,.3]}],["dna","dna",1090,360,420,{over:1,from:[900,420,.3]}]],
lines:[["g","M632 420H968"],["p1","M410 460H550","s"],["p2","M1010 460H1080","s"]],
svg:`<g data-g="seq"><rect class="sq" x="300" y="440" width="1000" height="90" rx="12"/>${tick}</g>`,
steps:[
{n:"Two waters",t:"<i>Tenualosa ilisha</i>".replace(/<.?i>/g,""),h:"Hilsa in a haor and a river",p:"The published comparison rests on six fish, three from each site, collected by the project team.",cam:[800,430,1600,900],on:["haor","river",...hs],l:[["Hakaluki Haor",340,160],["Surma River",1260,160]]},
{n:"Tissue to DNA",t:"Mitochondrial cytochrome b",h:"A small piece of tissue, one gene",p:"DNA is extracted from tissue, the gene is copied by PCR, then read in both directions.",cam:[840,440,1420,800],on:["tube","strip","dna"],wait:{strip:1.2,dna:2.4},ln:["p1","p2"],l:[["Tissue",325,690],["PCR",780,600],["DNA",1300,540]]},
{n:"Read the gene",t:"1114 bases compared",h:"Nearly every base is the same",p:"Eleven positions differed. The marks show how many, not where they sit on the gene.",big:nums([[11,"variable positions"],[4,"haplotypes"]]),cam:[800,470,1240,700],on:["dna"],to:{dna:[480,180,1.5]},g:["seq"],l:[["Cytochrome b, 1114 bases",800,590]]},
{n:"The finding",t:"Pairwise divergence 0.000 to 0.008",h:"Low differentiation between Hakaluki Haor and the Surma River",p:"This is consistent with a connected stock.",cam:[800,430,1600,900],on:["haor","river",...hs],ln:["g"],l:[["Low differentiation",800,365,1],["Hakaluki Haor",340,160],["Surma River",1260,160]]},
{n:"The limit",t:"What this cannot tell us",h:"Six fish and one marker are a start",p:"One gene passed down by mothers cannot settle how the population is structured. That needs more fish and nuclear markers.",cam:[800,430,1600,900],on:["haor","river",...hs],dim:["haor","river"],l:[["Three fish",340,745],["Three fish",1260,745]]}]});

// 6. V2V field visit
const wave=[...Array(21)].map((_,i)=>`<rect class="wv" x="${545+i*17}" y="300" width="9" height="120" rx="4"/>`).join("");
const wr=[...Array(6)].map((_,i)=>`<path class="wl" style="--i:${i}" pathLength="1" d="M${1010+i*-3} ${325+i*44}q14 -12 28 0t28 0t28 0t28 0t28 0${i%2?"":"t28 0"}"/>`).join("");
const th=["M629 266C690 340 760 390 812 428","M994 268C940 340 870 390 812 428","M629 266C740 215 880 215 994 268"].map(d=>`<path class="th" pathLength="1" d="${d}"/>`).join("");
scene("s6",{W:1600,H:900,items:[["haor","tanguar",300,170,1000,{block:1}],["paddy","paddy",880,330,620,{from:[880,900,.8]}],["boat","boat",560,265,330,{bob:1,slow:.9,from:[1180,300,.55]}],["recorder","recorder",330,230,170,{from:[330,900,.8]}],["notebook","notebook",930,220,520,{from:[1000,900,.8]}],["board","board",430,150,760,{from:[430,-500,.9]}],["photo","photo",380,110,840,{round:1,from:[700,350,.3]}]],
lines:[["dry","M730 400H870","s"]],
svg:`<g data-g="wave">${wave}</g><g data-g="write">${wr}</g><g data-g="th">${th}</g>`,
tick(t,age,s,ov){if((s.g||[]).includes("wave"))ov.querySelectorAll(".wv").forEach((e,i)=>e.style.transform=`scaleY(${(.18+.8*Math.abs(Math.sin(t*3.1+i*.9)*Math.sin(t*1.3+i*.37))).toFixed(3)})`)},
steps:[
{n:"The visit",t:"Tanguar Haor, 8 November 2026",h:"A field day on a moving commons",p:"Part of Making Commons Dynamic, a workshop at Sylhet Agricultural University from 6 to 10 November, with the Vulnerability to Viability partnership led from the University of Waterloo. I worked in Team Hijol.",d:9,cam:[800,430,1300,800],on:["haor","boat"],l:[["Tanguar Haor",800,740]]},
{n:"Listen",t:"Conversations in the haor",h:"Start by listening",p:"We talked with residents, a boatman and conservation staff about seasonal work, fishing, farming, tourism and access to services.",cam:[840,430,1300,800],on:["recorder","notebook"],wait:{notebook:.6},g:["wave","write"],l:[["Recorded conversation",722,470],["Field notes",1190,640]]},
{n:"Same ground",t:"One place, two seasons",h:"Water in the monsoon, rice in the dry months",p:"Residents travel by boat in the monsoon. From about mid October to mid May the bed is dry enough to farm, and they grow boro rice.",d:8,cam:[800,450,1560,860],on:["haor","boat","paddy"],to:{haor:[90,250,.63],boat:[270,300,.62]},wait:{paddy:1.4},ln:["dry"],l:[["Monsoon",400,620],["Dry season",1190,710]]},
{n:"Compare",t:"Team discussion",h:"Keep the accounts that disagree",p:"We set our observations side by side, returned to the contrasts, and organised them into linked areas.",cam:[810,400,1180,760],on:["board"],g:["th"]},
{n:"The question",t:"What we were left with",h:"Can fixed rules govern a moving commons?",p:"This is a reflection from a short field visit. It does not represent the whole haor.",cam:[800,430,1240,800],on:["photo"],l:[["Field photograph",800,700]]}]});

// 7c. laboratory and results
const grid=(x,n,c)=>[...Array(40)].map((_,i)=>`<circle class="iso ${i<n?c:""}" style="--i:${i}" cx="${x+i%8*62}" cy="${260+(i/8|0)*62}" r="22"/>`).join("");
scene("s9",{W:1600,H:900,items:[["broth","broth",140,180,340,{from:[-300,200,.9]}],["xld","xld",620,170,470,{from:[900,900,.8]}],["pick","xld",190,200,400,{from:[190,-420,.8]}],["strip","strip",680,300,620,{from:[900,900,.8]}],["ast","ast",520,150,560,{from:[560,900,.8]}]],
lines:[["a","M490 420H610","s"],["b","M605 420H672","s"]],
svg:`<g data-g="ga">${grid(190,24,"am")}</g><g data-g="gt">${grid(910,20,"te")}</g>`,
steps:[
{n:"Grow",t:"154 samples from 11 markets",h:"Look for Salmonella".replace("Salmonella","<i>Salmonella</i>"),p:"Samples are enriched in broth and spread on selective agar, where likely colonies turn black at the centre.",cam:[640,420,1240,760],on:["broth","xld"],wait:{xld:1.2},ln:["a"],l:[["Enrichment broth",260,672],["Colonies with black centres",855,680]]},
{n:"Confirm",t:"<i>invA</i> PCR".replace(/<.?i>/g,""),h:"Check the gene, not only the colour",p:"PCR for the <i>invA</i> gene was used to confirm isolates.",big:nums([[40,"confirmed isolates"]]),cam:[800,420,1240,760],on:["pick","strip"],wait:{strip:1},ln:["b"],l:[["Presumptive colonies",390,650],["PCR for <i>invA</i>",990,560]]},
{n:"Test",t:"Kirby-Bauer disc diffusion",h:"Which antibiotics still work?",p:"Each disc holds one antibiotic. A clear ring means growth was stopped. No ring means the bacteria grew anyway.",big:nums([[12,"antibiotics tested"]]),cam:[800,430,1100,760],on:["ast"],l:[["Clear ring: growth stopped",560,270],["No ring: growth continues",1060,640]]},
{n:"Result",t:"40 isolates",h:"Ampicillin and tetracycline resistance were most common",p:"Each dot is one isolate. The two panels count separately, so matching positions are not the same isolate.",big:nums([[60,"resistant to ampicillin","%"],[50,"resistant to tetracycline","%"],[0.267,"mean MAR index"]]),d:9,cam:[800,430,1500,760],on:[],g:["ga","gt"],l:[["Ampicillin, 24 of 40",407,190,1],["Tetracycline, 20 of 40",1127,190,1]]}]});
requestAnimationFrame(loop)});
