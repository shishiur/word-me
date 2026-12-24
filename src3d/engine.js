// One WebGL renderer draws every scene on the page and copies each frame into that scene's own 2D canvas.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const views = [];
let renderer = null, W = 0, H = 0, raf = 0, last = 0, clock = 0, paused = false, slow = 0, maxDpr = 2;
export let envMap = null;
const still = matchMedia('(prefers-reduced-motion: reduce)');
const moving = () => !paused && !still.matches;

export function supported() {
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { return false; }
  renderer.setClearColor(0, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.setScissorTest(true);
  // image-based lighting: a neutral studio probe, so metal, glass and wet surfaces
  // pick up real reflections instead of reading as flat plastic.
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    envMap = pmrem.fromScene(new RoomEnvironment(), 0.02).texture;
  } catch (e) { envMap = null; }
  return true;
}

export function setPaused(p) { paused = p; views.forEach(v => { v.dirty = true; }); wake(); }

export function lights(scene, o = {}) {
  // the environment probe carries most of the ambient, so the hemisphere light
  // only tints it; the sun is a hard key for contact shadows.
  const hemi = new THREE.HemisphereLight(o.sky ?? 0xdff6f5, o.ground ?? 0x3b4a45, (o.hemi ?? 1.5) * 0.55);
  const sun = new THREE.DirectionalLight(o.sun ?? 0xfff2dc, o.power ?? 2.7);
  const s = o.span ?? 9;
  sun.position.set(...(o.from ?? [-6, 11, 8])); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.blurSamples = 10;
  Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 40 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 2.2;
  const rim = new THREE.DirectionalLight(o.rim ?? 0x8fe4ea, o.rimPower ?? 0.65); rim.position.set(7, 4, -8);
  const fill = new THREE.DirectionalLight(0xffffff, 0.3); fill.position.set(3, 2, 9);
  scene.add(hemi, sun, sun.target, rim, fill);
  return { hemi, sun, rim, fill };
}

const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

export class Stage {
  constructor(host, build, opts = {}) {
    this.host = host; this.build = build; this.opts = opts; this.step = opts.step ?? 0;
    this.canvas = document.createElement('canvas'); this.canvas.className = 'gl'; this.canvas.setAttribute('aria-hidden', 'true');
    this.ctx = this.canvas.getContext('2d'); host.prepend(this.canvas);
    this.drag = { th: 0, ph: 0, vth: 0 }; this.visible = false; this.dirty = true; this.cam = null;
    new IntersectionObserver(e => { this.visible = e[e.length - 1].isIntersecting; if (this.visible) { this.dirty = true; wake(); } }, { rootMargin: '160px 0px' }).observe(host);
    new ResizeObserver(() => { this.size(); this.dirty = true; wake(); }).observe(host);
    this.size(); this.pointer(); views.push(this);
  }
  size() { this.w = this.host.clientWidth; this.h = this.host.clientHeight; }
  init() {
    this.scene = new THREE.Scene();
    if (envMap) { this.scene.environment = envMap; this.scene.environmentIntensity = this.opts.env ?? 0.42; }
    this.camera = new THREE.PerspectiveCamera(this.opts.fov ?? 30, 1, 0.1, 120);
    this.api = this.build(this.scene, this) || {};
    this.go(this.step, true);
    this.host.classList.add('ready');
  }
  go(i, now) {
    this.step = i; this.dirty = true; this.drag.goalTh = 0; this.drag.goalPh = 0; this.recentre = true;
    if (!this.api) return;
    const c = this.api.steps[i]; this.goal = c;
    if (now || !moving() || !this.cam) this.cam = { t: [...c.t], r: c.r, th: c.th, ph: c.ph };
    if (this.api.enter) this.api.enter(i, now || !moving());
    wake();
  }
  pointer() {
    const c = this.canvas; let on = null;
    c.addEventListener('pointerdown', e => { on = { x: e.clientX, y: e.clientY }; this.recentre = false; c.setPointerCapture(e.pointerId); c.classList.add('grab'); });
    c.addEventListener('pointermove', e => {
      if (!on) return;
      const lim = this.opts.limit ?? 0.9;
      this.drag.th = Math.max(-lim, Math.min(lim, this.drag.th - (e.clientX - on.x) * 0.006));
      if (e.pointerType !== 'touch') this.drag.ph = Math.max(-0.35, Math.min(0.3, this.drag.ph - (e.clientY - on.y) * 0.004));
      on = { x: e.clientX, y: e.clientY }; this.dirty = true; wake();
    });
    const off = () => { on = null; c.classList.remove('grab'); };
    c.addEventListener('pointerup', off); c.addEventListener('pointercancel', off);
  }
  frame(t, dt) {
    if (!this.scene) this.init();
    const live = moving(), k = live ? 3.2 : 1e3, g = this.goal, c = this.cam, d = this.drag;
    for (let i = 0; i < 3; i++) c.t[i] = damp(c.t[i], g.t[i], k, dt);
    c.r = damp(c.r, g.r, k, dt); c.th = damp(c.th, g.th, k, dt); c.ph = damp(c.ph, g.ph, k, dt);
    if (this.recentre) { d.th = damp(d.th, 0, 3, dt); d.ph = damp(d.ph, 0, 3, dt); }
    if (this.api.update) this.api.update(t, live ? dt : 0, this.step, live);
    const a = this.w / this.h, base = this.opts.aspect ?? 1.35, r = c.r * (a < base ? Math.pow(base / a, 0.92) : 1);
    const th = c.th + d.th + (live ? Math.sin(t * 0.35) * (this.opts.sway ?? 0.07) : 0), ph = Math.max(0.12, Math.min(1.5, c.ph + d.ph));
    this.camera.aspect = a; this.camera.updateProjectionMatrix();
    this.camera.position.set(c.t[0] + r * Math.sin(th) * Math.sin(ph), c.t[1] + r * Math.cos(ph), c.t[2] + r * Math.cos(th) * Math.sin(ph));
    this.camera.lookAt(c.t[0], c.t[1], c.t[2]);
    const lift = (this.opts.shift && this.opts.shift(this)) || [0, 0];
    this.camera.setViewOffset(this.w, this.h, lift[0] * this.w, lift[1] * this.h, this.w, this.h);
    const dpr = Math.min(devicePixelRatio || 1, maxDpr), pw = Math.max(1, Math.round(this.w * dpr)), ph2 = Math.max(1, Math.round(this.h * dpr));
    if (pw > W || ph2 > H) { W = Math.max(W, pw); H = Math.max(H, ph2); renderer.setPixelRatio(1); renderer.setSize(W, H, false); }
    if (this.canvas.width !== pw || this.canvas.height !== ph2) { this.canvas.width = pw; this.canvas.height = ph2; }
    renderer.setViewport(0, 0, pw, ph2); renderer.setScissor(0, 0, pw, ph2);
    renderer.render(this.scene, this.camera);
    this.ctx.clearRect(0, 0, pw, ph2);
    this.ctx.drawImage(renderer.domElement, 0, H - ph2, pw, ph2, 0, 0, pw, ph2);
    if (this.opts.after) this.opts.after(this);
    this.dirty = false;
  }
  project(v, out = {}) {
    const p = Stage.tmp.copy(v).project(this.camera);
    out.x = (p.x * 0.5 + 0.5) * this.w; out.y = (-p.y * 0.5 + 0.5) * this.h; out.z = p.z; return out;
  }
}
Stage.tmp = new THREE.Vector3();

function loop(now) {
  raf = 0;
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
  if (moving()) clock += dt;
  let any = false;
  for (const v of views) {
    if (!v.visible || !v.w || !v.h) continue;
    if (moving() || v.dirty) { v.frame(clock + (moving() ? 0 : 2), dt); any = true; }
  }
  if (any && moving() && document.visibilityState === 'visible') {
    // drop resolution once if the device cannot keep up
    slow = dt > 0.034 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 50 && maxDpr > 1) { maxDpr = 1; slow = 0; }
    wake();
  }
}
export function wake() { if (!raf && renderer) raf = requestAnimationFrame(loop); }
still.addEventListener('change', () => { views.forEach(v => { v.dirty = true; }); wake(); });
document.addEventListener('visibilitychange', wake);
