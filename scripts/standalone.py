"""Pack the home page, its pictures, fonts and the story film into one HTML file for viewing offline.
Usage: python3 scripts/standalone.py OUTPUT.html"""
import base64,json,pathlib,re,sys
R=pathlib.Path(__file__).resolve().parent.parent; A=R/"assets/home"
MT={".webp":"image/webp",".woff2":"font/woff2"}
uri=lambda p:f"data:{MT[p.suffix]};base64,"+base64.b64encode(p.read_bytes()).decode()
css=re.sub(r"url\((fonts/[^)]+)\)",lambda m:f"url({uri(A/m[1])})",(A/"home.css").read_text())
s=(R/"index.html").read_text()
s=re.sub(r"<!-- Google Analytics 4 -->.*?</script>\s*<script>.*?</script>","",s,count=1,flags=re.S)
s=re.sub(r'<link rel="preload"[^>]*>\n?',"",s)
s=s.replace('<link rel="stylesheet" href="assets/home/home.css">',"<style>"+css+"</style>")
s=re.sub(r"<source [^>]*>","",s)
s=re.sub(r'<img src="https://api.visitorbadge[^>]*>',"",s)
s=re.sub(r"assets/home/([\w-]+\.webp)",lambda m:uri(A/m[1]),s)
film=(R/"story-sample/story/index.html").read_text().replace("<html ","<html data-embed ",1)
s=s.replace(' src="story-sample/story/index.html?embed"',"").replace(' title="Illustrated research story in seven chapters" loading="lazy"',' title="Illustrated research story in seven chapters"')
data=json.dumps(film).replace("</","<\\/")
js=(A/"home.js").read_text()
s=s.replace('<script src="assets/home/home.js"></script>',f'<script type="application/json" id="filmdata">{data}</script>\n<script>{js}\ndocument.getElementById("film").srcdoc=JSON.parse(document.getElementById("filmdata").textContent);</script>')
site="https://shishiur.github.io/word-me/"
s=re.sub(r'href="((?:services|academic-cv)\.html|thesis/)"',lambda m:f'href="{site}{m[1]}" target="_blank" rel="noopener"',s)
pathlib.Path(sys.argv[1]).write_text(s); print(len(s)//1024,"KB")
