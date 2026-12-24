"""Scene 1 sample: two illustrated panels, live text, code-driven motion."""
import base64, pathlib
V=pathlib.Path(__file__).parent
u=lambda f:"data:image/webp;base64,"+base64.b64encode((V/f).read_bytes()).decode()
def panel(k,img,name,kind,alt):
    return f'''<figure class="panel {k}"><div class="view" role="img" aria-label="{alt}"><img class="bg" src="{u(img)}" alt="" width="966" height="1012">
<div class="rays"></div><i class="bub"></i><i class="bub b2"></i><i class="bub b3"></i>
<div class="fish"><img src="{u('hilsa-water.webp')}" alt=""><canvas width="900" height="356"></canvas></div></div>
<figcaption><b>{name}</b></figcaption></figure>'''
html=f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>Scene 1 sample: Two waters, one fish</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,400;0,500;0,600;1,500&display=swap">
<style>
body{{margin:0;background:#071116;color:#b6c4c5;font:400 16px/1.6 Inter,system-ui,sans-serif}}
.wrap{{max-width:1160px;margin:0 auto;padding:36px 20px}}
.card{{background:#fff;color:#22303c;border-radius:18px;padding:clamp(18px,3vw,36px)}}
.card h2{{margin:0;color:#14666b;font-size:clamp(1.5rem,3.1vw,2.2rem);font-weight:600;line-height:1.15;letter-spacing:-.025em}}
.card .sp{{margin:4px 0 clamp(14px,2vw,24px);font-size:clamp(1rem,1.7vw,1.2rem);font-weight:500}}
.pair{{display:grid;grid-template-columns:1fr 1fr;gap:clamp(14px,2.4vw,28px)}}
.panel{{margin:0;min-width:0}}.view{{position:relative;overflow:hidden;border-radius:12px;aspect-ratio:966/990;isolation:isolate}}
.bg{{position:absolute;left:0;bottom:0;width:100%;height:auto;display:block}}
.fish{{position:absolute;width:63%;aspect-ratio:900/356;top:57%}}.river .fish{{left:28%}}.haor .fish{{left:4%;top:56%}}
.fish img,.fish canvas{{position:absolute;inset:0;width:100%;height:100%}}.fish canvas{{display:none}}.live .fish img{{visibility:hidden}}.live .fish canvas{{display:block}}
.rays{{position:absolute;left:0;right:0;top:46%;bottom:0;opacity:.35;mix-blend-mode:soft-light;background:repeating-linear-gradient(104deg,transparent 0 7%,rgba(255,255,255,.75) 10%,transparent 14% 21%);-webkit-mask:linear-gradient(#000,transparent 85%);mask:linear-gradient(#000,transparent 85%)}}
.bub{{position:absolute;left:52%;bottom:14%;width:1.5%;aspect-ratio:1;border-radius:50%;border:1.5px solid rgba(255,255,255,.8);background:rgba(255,255,255,.2);opacity:0}}
  .b2{{left:55%;width:1%;animation-delay:2.6s!important}}.b3{{left:93%;width:1.2%;animation-delay:4.4s!important}}
.haor .bub{{left:58%}}.haor .b2{{left:61%}}.haor .b3{{left:6%}}
figcaption{{display:flex;flex-wrap:wrap;gap:0 12px;align-items:baseline;margin-top:12px;font-size:clamp(1.05rem,1.8vw,1.3rem)}}figcaption b{{font-weight:600}}figcaption span{{font-size:.82em;color:#56666f}}
.under{{display:flex;gap:24px;justify-content:space-between;align-items:center;margin-top:16px}}.under p{{margin:0;font-size:.85rem;color:#8fa1a4;max-width:70ch}}
.under button{{flex:none;min-height:44px;padding:0 20px;border-radius:999px;border:1px solid rgba(117,201,195,.45);background:none;color:#f4f7f6;font:500 15px Inter,system-ui,sans-serif;cursor:pointer}}.under button:focus-visible{{outline:3px solid #3dc9be;outline-offset:2px}}
@media(prefers-reduced-motion:no-preference){{.bub{{animation:up 7s linear infinite}}.rays{{animation:ray 9s ease-in-out infinite alternate}}.paused .bub,.paused .rays{{animation-play-state:paused}}}}
@keyframes up{{0%{{opacity:0;transform:none}}15%,70%{{opacity:.85}}100%{{opacity:0;transform:translate(8px,-1500%) translateY(-60px)}}}}
@keyframes ray{{from{{opacity:.2;transform:translateX(-3%)}}to{{opacity:.5;transform:translateX(3%)}}}}
@media(max-width:640px){{.wrap{{padding:16px}}.pair{{grid-template-columns:1fr;gap:20px}}.under{{flex-direction:column;align-items:flex-start}}}}
@media(prefers-reduced-motion:reduce){{#pause{{display:none}}}}
</style></head><body><div class="wrap"><div class="card" id="scene">
<h2>Two waters, one fish</h2><p class="sp">Hilsa (<i>Tenualosa ilisha</i>)</p><div class="pair">
{panel('river','river.webp','Surma River','river','A hilsa in a cutaway view of a river with a silt bank, trees and a small boat')}
{panel('haor','haor.webp','Hakaluki Haor','haor wetland','A hilsa in a cutaway view of a flooded wetland with a swamp tree, reeds, water lilies and a covered boat')}
</div></div>
<div class="under"><p>Hilsa sampled from a haor wetland and a river in the Sylhet region. AI-generated illustration of the setting, not a picture of the study sites.</p><button type="button" id="pause">Pause</button></div></div>
<script>
(function(){{
 if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
 var W=900,H=356,N=150,run=true,vis=true,t=0,last=0,sc=document.getElementById('scene');
 var F=[].map.call(sc.querySelectorAll('.fish'),function(el,i){{return {{el:el,im:el.querySelector('img'),g:el.querySelector('canvas').getContext('2d'),p:i*2.1}};}});
 // From the side, a tail beat shows as the rear of the fish turning away and back, so the tail shortens slightly.
 function draw(f){{ var g=f.g,x=W,s=W/N,T=t*3.1+f.p; g.clearRect(0,0,W,H);
  for(var i=N-1;i>=0;i--){{ var u=1-(i+.5)/N,a=Math.pow(Math.max(0,(u-.28)/.72),1.5),ph=T-u*3.2,w=s*(1-a*.16*(1-Math.cos(ph)));
   g.drawImage(f.im,i*s,0,s,H,x-w-.4,Math.sin(ph)*a*4,w+.8,H); x-=w; }}
  f.el.style.transform='translate('+Math.sin(t*.45+f.p)*2.2+'%,'+Math.sin(t*.75+f.p)*4+'%)'; }}
 function loop(n){{ if(run&&vis){{ t+=Math.min(.05,(n-last)/1000); F.forEach(draw); }} last=n; requestAnimationFrame(loop); }}
 Promise.all(F.map(function(f){{return f.im.decode();}})).then(function(){{ F.forEach(draw); sc.classList.add('live'); requestAnimationFrame(loop); }});
 new IntersectionObserver(function(e){{vis=e[0].isIntersecting;}}).observe(sc);
 var b=document.getElementById('pause'); b.onclick=function(){{ run=!run; sc.classList.toggle('paused',!run); b.textContent=run?'Pause':'Play'; }};
}})();
</script></body></html>'''
(pathlib.Path(__file__).parent.parent/"scene-1.html").write_text(html); print(len(html)//1024,"KB")
