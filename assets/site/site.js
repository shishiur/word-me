// Home page: theme, motion, live 3D scenes, Scholar sync.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const track = (name, params) => { if (typeof gtag === 'function') gtag('event', name, params || {}); };

/* ---- theme ---- */
const skin = {
  set(v, save) {
    document.documentElement.dataset.skin = v;
    $('meta[name=theme-color]').content = v === 'day' ? '#eef3f1' : '#05171b';
    $('#skin')?.setAttribute('aria-label', v === 'day' ? 'Switch to dark theme' : 'Switch to light theme');
    if (save) try { localStorage.setItem('skin', v); } catch (e) {}
  }
};
let saved = null; try { saved = localStorage.getItem('skin'); } catch (e) {}
skin.set(saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'night' : 'day'));
$('#skin')?.addEventListener('click', () => {
  const v = document.documentElement.dataset.skin === 'day' ? 'night' : 'day';
  skin.set(v, true); track('theme_toggle', { skin: v });
});

/* ---- analytics on outbound links ---- */
$$('[data-ev]').forEach(a => a.addEventListener('click', () => track(a.dataset.ev, { link: a.getAttribute('href') })));

/* ---- Scholar metrics ---- */
fetch('data/scholar.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(d => {
  if (!d || d.status !== 'ok') return;
  const m = d.metrics || {};
  const put = (id, v) => { const e = document.getElementById(id); if (e && v != null) e.textContent = v; };
  put('mWorks', m.works); put('mCites', m.citations_display || m.citations); put('mH', m.h_index);
  const when = d.last_updated_utc ? new Date(d.last_updated_utc).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : null;
  if (when) put('mWhen', 'Google Scholar, synced ' + when);
  // citation counts on the publication list
  (d.articles || []).forEach(a => {
    const row = $$('.pub').find(p => p.dataset.cid === a.citation_id);
    if (row && a.citations) row.querySelector('.cites').textContent = a.citations + (a.citations === 1 ? ' citation' : ' citations');
  });
}).catch(() => {});

/* ---- 3D ---- */
let engine = null, live = false;
const stages = new Map();

function wire(host, stage) {
  const group = host.dataset.steps && document.getElementById(host.dataset.steps);
  if (!group) return;
  const btns = $$('button', group);
  btns.forEach((b, i) => b.addEventListener('click', () => {
    stage.go(i); btns.forEach((o, j) => o.setAttribute('aria-pressed', String(i === j)));
    track('scene_step', { scene: host.dataset.scene, step: b.textContent.trim() });
  }));
  btns.forEach((b, i) => b.setAttribute('aria-pressed', String(i === (+host.dataset.step || 0))));
}

async function boot() {
  try { engine = await import('./atlas3d.js'); } catch (e) { return; }
  if (!engine.supported()) return;
  live = true;
  $('#motion')?.removeAttribute('hidden');
  for (const host of $$('.stage[data-scene]')) {
    const build = engine.scenes[host.dataset.scene];
    if (!build) continue;
    const s = new engine.Stage(host, build, {
      step: +host.dataset.step || 0,
      fov: +host.dataset.fov || 30,
      sway: host.dataset.sway ? +host.dataset.sway : undefined
    });
    stages.set(host.dataset.scene, s);
    wire(host, s);
  }
}

let stopped = false;
$('#motion')?.addEventListener('click', () => {
  stopped = !stopped;
  engine.setPaused(stopped);
  $('#motion').setAttribute('aria-pressed', String(stopped));
  $('#motion').setAttribute('aria-label', stopped ? 'Resume scene motion' : 'Pause scene motion');
  track('motion_toggle', { paused: stopped });
});

if ('requestIdleCallback' in window) requestIdleCallback(boot, { timeout: 1200 }); else addEventListener('load', boot);

/* ---- surface recovery map ---- */
(() => {
  const map = document.getElementById('surfaceMap');
  const read = document.getElementById('surfaceRead');
  if (!map || !read) return;
  const base = read.innerHTML;
  const spots = [...map.querySelectorAll('.spot')];
  const show = (b) => {
    spots.forEach(s => s.classList.toggle('on', s === b));
    map.classList.add('lit');
    read.innerHTML = `<b>${b.dataset.n}</b> <span class="pct">${b.dataset.rate}%</span>
      <span>of the 22 samples from this surface yielded a confirmed isolate &#183; ${b.dataset.count} of 22</span>`;
  };
  const clear = () => {
    spots.forEach(s => s.classList.remove('on'));
    map.classList.remove('lit');
    read.innerHTML = base;
  };
  spots.forEach(b => {
    b.addEventListener('mouseenter', () => show(b));
    b.addEventListener('focus', () => show(b));
    b.addEventListener('click', () => { b.classList.contains('on') ? clear() : show(b); track('surface_click', { surface: b.dataset.n }); });
  });
  map.addEventListener('mouseleave', clear);
  map.addEventListener('focusout', (e) => { if (!map.contains(e.relatedTarget)) clear(); });
})();

/* ---- the chain: step in view drives the stage ---- */
(() => {
  const track = document.querySelector('.chain-track');
  if (!track) return;
  document.documentElement.classList.add('has-js');
  const steps = [...track.querySelectorAll('.chain-step')];
  const shots = [...track.querySelectorAll('.chain-shot')];
  const show = (i) => {
    shots.forEach(s => s.classList.toggle('is-on', +s.dataset.i === i));
    steps.forEach(s => s.classList.toggle('is-on', +s.dataset.i === i));
  };
  show(0);
  const io = new IntersectionObserver((entries) => {
    const hit = entries.filter(e => e.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (hit) show(+hit.target.dataset.i);
  }, { rootMargin: '-40% 0px -40% 0px', threshold: [0, 0.5, 1] });
  steps.forEach(s => io.observe(s));
})();

/* ---- research evolution figure ---- */
(() => {
  const fig = document.getElementById('evoFig');
  if (!fig) return;
  document.documentElement.classList.add('has-js');
  const svg = fig.querySelector('.evo');
  const nodes = [...svg.querySelectorAll('.node')];
  const rungs = [...document.querySelectorAll('.rung[data-k]')];
  svg.querySelectorAll('.strand').forEach(p => {
    p.style.setProperty('--len', p.getTotalLength());
    p.style.strokeDasharray = p.getTotalLength();
  });
  new IntersectionObserver((e, o) => {
    if (e[0].isIntersecting) { fig.classList.add('is-in'); o.disconnect(); }
  }, { rootMargin: '-10% 0px -10% 0px' }).observe(fig);

  const pick = (k) => {
    svg.classList.toggle('dimmed', !!k);
    nodes.forEach(n => n.classList.toggle('on', n.dataset.k === k));
    rungs.forEach(r => r.classList.toggle('on', r.dataset.k === k));
  };
  const clear = () => pick(null);
  rungs.forEach(r => {
    r.addEventListener('mouseenter', () => pick(r.dataset.k));
    r.addEventListener('focus', () => pick(r.dataset.k));
    r.addEventListener('click', () => { r.classList.contains('on') ? clear() : pick(r.dataset.k); track('journey_step', { step: r.dataset.k }); });
  });
  nodes.forEach(n => {
    n.addEventListener('mouseenter', () => pick(n.dataset.k));
    n.addEventListener('click', () => {
      pick(n.dataset.k);
      const r = rungs.find(x => x.dataset.k === n.dataset.k);
      if (r) r.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
  });
  document.querySelector('.strands').addEventListener('mouseleave', clear);
  svg.addEventListener('mouseleave', clear);
})();
