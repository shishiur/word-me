"""Pack the home page, the study page, their pictures, fonts and the story film into one HTML file for viewing offline.
Usage: python3 scripts/standalone.py OUTPUT.html"""
import base64,json,pathlib,re,sys
R=pathlib.Path(__file__).resolve().parent.parent; A=R/"assets/home"; ART=R/"story-sample/story/art"
MT={".webp":"image/webp",".woff2":"font/woff2"}
uri=lambda p:f"data:{MT[p.suffix]};base64,"+base64.b64encode(p.read_bytes()).decode()
pack=lambda x:json.dumps(x).replace("</","<\\/")
GA=r"<!-- Google Analytics 4 -->.*?</script>\s*<script>.*?</script>"
site="https://shishiur.github.io/word-me/"
live=lambda s:re.sub(r'href="(?:\.\./)?((?:services|academic-cv)\.html)"',lambda m:f'href="{site}{m[1]}" target="_blank" rel="noopener"',s)

css=re.sub(r"url\((fonts/[^)]+)\)",lambda m:f"url({uri(A/m[1])})",(A/"home.css").read_text())
s=(R/"index.html").read_text()
s=re.sub(GA,"",s,count=1,flags=re.S)
s=re.sub(r'<link rel="preload"[^>]*>\n?',"",s)
s=s.replace('<link rel="stylesheet" href="assets/home/home.css">',"<style>"+css+"</style>")
s=re.sub(r"<source [^>]*>","",s)
s=re.sub(r'<img src="https://api.visitorbadge[^>]*>',"",s)
s=re.sub(r"assets/home/([\w-]+\.webp)",lambda m:uri(A/m[1]),s)
film=(R/"story-sample/story/index.html").read_text().replace("<html ","<html data-embed ",1)
s=s.replace(' src="story-sample/story/index.html?embed"',"").replace(' title="Illustrated research story in seven chapters" loading="lazy"',' title="Illustrated research story in seven chapters"')
js=(A/"home.js").read_text()

# The study page is kept as text and opened over the home page. It borrows the home page's styles and the market
# painting when it opens, so neither is stored twice. Its links back to the home page close it and move the page.
BACK='document.addEventListener("click",e=>{const a=e.target.closest(\'a[href^="../index.html"]\');if(a){e.preventDefault();parent.postMessage({study:a.getAttribute("href").split("#")[1]||"home"},"*")}});'
t=(R/"thesis/index.html").read_text()
t=re.sub(GA,"",t,count=1,flags=re.S)
t=re.sub(r'<link rel="preload"[^>]*>\n?',"",t)
t=t.replace('<link rel="stylesheet" href="../assets/home/home.css">',"<style>/*HOME*/</style>").replace('<link rel="stylesheet" href="thesis.css">',"<style>"+(R/"thesis/thesis.css").read_text()+"</style>")
t=t.replace("../assets/home/market.webp","/*MARKET*/")
t=re.sub(r"\.\./story-sample/story/art/([\w-]+\.webp)",lambda m:uri(ART/m[1]),t)
t=live(t).replace('<script src="thesis.js"></script>',"<script>"+(R/"thesis/thesis.js").read_text()+BACK+"</script>")
assert "/*HOME*/" in t and "/*MARKET*/" in t and not re.search(r'(?:src|href)="(?:thesis\.|\.\./(?:assets|story-sample))',t)
OPEN='''(()=>{const box=document.getElementById("walkthrough"),fr=box.firstChild,root=document.documentElement;let made=0,hist=0,go="";
const theme=()=>fr.contentWindow.postMessage({theme:root.dataset.theme||"light"},"*");
const shut=()=>{if(box.hidden)return;box.hidden=true;root.style.overflow="";hist=0;const e=go&&document.getElementById(go);go="";if(e)setTimeout(()=>e.scrollIntoView(),90)};
const show=()=>{["play","play7"].forEach(i=>{const b=document.getElementById(i);if(b&&b.classList.contains("playing"))b.click()});
 box.hidden=false;root.style.overflow="hidden";
 if(made){fr.contentWindow.scrollTo({top:0,behavior:"instant"});theme()}else{made=1;fr.onload=theme;fr.srcdoc=JSON.parse(document.getElementById("studydata").textContent).replace("/*HOME*/",()=>document.querySelector("style").textContent).split("/*MARKET*/").join(document.querySelector(".p7v img").src)}
 try{history.pushState({study:1},"");hist=1}catch(e){}};
document.addEventListener("click",e=>{const a=e.target.closest('a[href="thesis/"]');if(a){e.preventDefault();show()}});
addEventListener("popstate",shut);
addEventListener("message",e=>{const m=e.data;if(e.source!==fr.contentWindow||!m)return;if(m.study){go=m.study;hist?history.back():shut()}else if(m.theme&&m.theme!==(root.dataset.theme||"light"))document.getElementById("theme").click()});
addEventListener("keydown",e=>{if(e.key==="Escape"&&!box.hidden){hist?history.back():shut()}});
})();'''
s=s.replace("</style>",".walkthrough{position:fixed;inset:0;z-index:90;background:var(--sky)}.walkthrough[hidden]{display:none}.walkthrough iframe{display:block;width:100%;height:100%;border:0}</style>",1)
s=s.replace('<script src="assets/home/home.js"></script>',f'<div class="walkthrough" id="walkthrough" hidden><iframe title="Walk through the study"></iframe></div>\n<script type="application/json" id="filmdata">{pack(film)}</script>\n<script type="application/json" id="studydata">{pack(t)}</script>\n<script>{js}\ndocument.getElementById("film").srcdoc=JSON.parse(document.getElementById("filmdata").textContent);\n{OPEN}</script>')
s=live(s)
assert 'id="studydata"' in s and 'src="assets/' not in s
pathlib.Path(sys.argv[1]).write_text(s); print(len(s)//1024,"KB")
