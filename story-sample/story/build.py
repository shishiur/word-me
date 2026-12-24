"""Build story-sample/story/index.html: the research story as one continuous shot, in one self-contained file."""
import base64,json,pathlib,re
H=pathlib.Path(__file__).parent; P=H.parent
uri=lambda p:"data:image/webp;base64,"+base64.b64encode(p.read_bytes()).decode()
USED="hero w_meghna w_sundarbans w_tanguar photo p_haor p_river provision regulate culture support paddy sprayer dry factory net stumps tube strip dna xld ast broth recorder notebook board boat m_base wash snakehead tengara seabass mullet rohu perch".split()
ART={k:uri(H/f"art/{k}.webp") for k in USED}
for n in "knife","water": ART["m_"+n]=uri(P/f"market/art/{n}.webp")
LAY=json.loads((P/"map/art/layers.json").read_text())
for v in LAY.values():
    for f in v: ART[f["f"]]=uri(P/f"map/art/{f['f']}.webp")
MAP=json.loads((P/"map/data/map.json").read_text())
O=json.loads((P/"market/art/outlines.json").read_text()); src=(P/"market/build.py").read_text()
MI=eval(src[src.index("I=[[")+2:src.index("\nT=r")],{"O":O})
LIM='<a href="https://www.mdpi.com/2300-7575/25/2/20">Limnological Review, 2025, 25(2), 20</a>'; OCE='<a href="https://doi.org/10.3390/oceans7030038">Oceans, 2026, 7(3), 38</a>'
CSS=r'''
:root{--bg:#071116;--panel:#0c1a20;--sea:#0b2129;--land:#1f3a3f;--nb:#122a31;--dist:#2d484d;--coast:#5b8488;--river:#4aa6bd;--hill:#224540;--hi:#3dc9be;--hi-soft:rgba(61,201,190,.3);--sand:#e0b878;--t1:#eef5f4;--t2:#b6c4c5;--t3:#8fa3a6;--line:#20353b;--glass:#6d8b91;--coral:#ef8a72;--paper:#f4f1e6;--paper2:#dcdccb}
[data-theme=light]{--bg:#f3f7f8;--panel:#fff;--sea:#cfe5ec;--land:#fbfaf3;--nb:#e6ece6;--dist:#d5dfdc;--coast:#7fa0a4;--river:#4b9fb8;--hill:#dcebe0;--hi:#0b7f78;--hi-soft:rgba(11,127,120,.24);--sand:#b9771a;--t1:#0d2026;--t2:#3c5359;--t3:#5a6f74;--line:#d3dfe1;--glass:#8fa8ad;--coral:#c4513a;--paper:#fbf8ee;--paper2:#e7e5d6}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--t2);font:16px/1.6 Inter,system-ui,sans-serif}h1,h2,h3{font-family:Manrope,Inter,sans-serif;color:var(--t1);line-height:1.2;margin:0;text-wrap:balance}a{color:var(--hi)}
.head{display:flex;gap:16px;align-items:center;justify-content:space-between;padding:14px 26px}.head h1{font-size:clamp(19px,2.2vw,26px)}
button{font:600 14px Inter,system-ui,sans-serif;min-height:44px;padding:0 16px;border-radius:10px;border:1px solid var(--line);background:var(--panel);color:var(--t1);cursor:pointer;white-space:nowrap}button:disabled{opacity:.4;cursor:default}button:focus-visible,a:focus-visible,summary:focus-visible,#stage:focus-visible{outline:3px solid var(--sand);outline-offset:2px}
#stage{position:relative;overflow:hidden;background:#0c2a2c}#cv{display:block;width:100%;height:clamp(500px,calc(100vh - 146px),900px)}
#cap{position:absolute;left:26px;bottom:26px;width:clamp(300px,27vw,390px);min-height:236px;background:var(--panel);border-radius:14px;padding:22px 24px;box-shadow:0 14px 40px rgba(0,12,16,.32)}#cap p{margin:0}#tag{color:var(--sand);font-weight:600;font-size:14.5px}[data-theme=light] #tag{color:#8a560c}#hd{font-size:clamp(21px,1.9vw,27px);margin:6px 0 10px}#tx{font-size:15.5px}
#cap{transition:height .5s cubic-bezier(.3,.7,.2,1)}#cap>*{transition:opacity .45s,transform .55s cubic-bezier(.2,.7,.2,1)}#hd{transition-delay:.05s!important}#tx{transition-delay:.1s!important}#big{transition-delay:.15s!important}#cap>.off{opacity:0;transform:translateY(10px);transition:opacity .25s,transform .25s;transition-delay:0s!important}
.ns{display:grid;gap:8px;margin-top:14px}.ns div{display:flex;gap:12px;align-items:baseline}.ns b{font:700 30px/1 Manrope,sans-serif;color:var(--t1);font-variant-numeric:tabular-nums;min-width:2.9em}.ns div:only-child b{min-width:0;font-size:42px}.ns span{font-size:13.5px;line-height:1.35;color:var(--t3)}
.ctl{display:flex;gap:8px;align-items:center;padding:12px 26px}#chs{flex:1;display:flex;gap:6px;min-width:0}#chs button{flex:1;min-width:0;padding:0 4px;border:0;background:none;color:var(--t3);position:relative;font-weight:500;overflow:hidden;border-radius:6px}#chs button[aria-current=true]{color:var(--t1)}#chs button::before,#chs i{content:"";position:absolute;left:0;right:0;top:4px;height:4px;border-radius:2px;background:var(--line)}#chs i{background:var(--hi);transform:scaleX(0);transform-origin:0 50%}#chs b{font-weight:700}
.more{max-width:820px;padding:8px 26px 64px;font-size:14.5px}.more details{border-top:1px solid var(--line);padding:6px 0}.more summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:600;color:var(--t1)}.more h3{font-size:16px;margin:16px 0 4px}.more p{margin:4px 0}
@media(max-width:960px){.head,.ctl{padding:10px 12px}#cv{height:clamp(320px,86vw,580px)}#cap{position:static;width:auto;border-radius:0;box-shadow:none;padding:18px 16px}.ctl{flex-wrap:wrap}#chs{order:-1;flex:1 0 100%}#chs span{font-size:0}#chs b{font-size:14px}.more{padding:8px 12px 48px}.ns{grid-auto-flow:column;grid-auto-columns:1fr;gap:10px}.ns div{flex-direction:column;gap:4px}.ns b{min-width:0;font-size:26px}.ns span{font-size:12.5px}.ctl button{flex:1}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
'''
T=f'''<!doctype html><html lang="en" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Research story: from wetlands to fish markets</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,400;0,500;0,600;1,600&family=Manrope:wght@600;700&display=swap" rel="stylesheet"><style>{CSS}</style></head><body>
<div class="head"><h1>From Bangladesh's wetlands to its fish markets</h1><button id="theme">Light mode</button></div>
<div id="stage" tabindex="0" role="region" aria-label="Illustrated research story. Use the left and right arrow keys to move, space to pause."><canvas id="cv" role="img" aria-label="Animated illustration. The full text is under Read the story as text."></canvas><div id="cap"><p id="tag"></p><h2 id="hd"></h2><p id="tx"></p><div id="big"></div></div></div>
<div class="ctl"><button id="prev">Back</button><button id="play">Pause</button><button id="next">Next</button><nav id="chs" aria-label="Chapters"></nav></div>
<div class="more"><details><summary>Read the story as text</summary><div id="read"></div></details><details><summary>Sources and credits</summary>
<p>Map, fish and pressures: {LIM}. Wetland services and hilsa: {OCE}. Both are collaborative work.</p><p>Workshop: Team Hijol working paper, Can Fixed Rules Govern a Moving Commons?, 2026, written by a team of seven.</p><p>Markets and laboratory: thesis results, not yet published. Market positions and base map traced from the thesis study area map. Map data: OpenStreetMap contributors, OpenMapTiles.</p><p>Boundaries: geoBoundaries (CC BY 4.0), from Bangladesh Bureau of Statistics. Rivers: Natural Earth. Haor markers show approximate centres, and the Sundarbans shading is approximate.</p><p>Illustrations are AI-generated and show settings and organisms in general, not particular study sites, fish or plates.</p></details></div>
<script>const MAP={json.dumps(MAP)},LAY={json.dumps(LAY)},MI={json.dumps(MI)},ART={json.dumps(ART)};
{(H/"film.js").read_text()}{(H/"beats.js").read_text()}{(H/"player.js").read_text()}</script></body></html>'''
(H/"index.html").write_text(T); print(len(T)//1024,"KB")
