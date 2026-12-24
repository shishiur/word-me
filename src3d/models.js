import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const C = {
  river: 0x2fa9a4, deep: 0x0f5f6d, bed: 0xa98a5f, soil: 0x7a5a40, soil2: 0x5d4434, grass: 0x86b45c, grass2: 0x6b9c4e, leaf: 0x3f8f63, leaf2: 0x2f7657,
  turmeric: 0xf2b13c, red: 0xdf5038, cream: 0xf6ead2, silver: 0xd6e6e8, slate: 0x2b4c57, wood: 0xb07a48, wood2: 0x8a5a35, steel: 0xc3d0d4, pink: 0xe88f8d,
  skin: 0x9c6644, blue: 0x3d86c6, ink: 0x14303a, mint: 0x7fe0c6, violet: 0x8d7bd8, white: 0xffffff
};
const cache = {};

// A fine procedural normal map. Every opaque surface gets a trace of it, which is
// what stops matte colour reading as moulded plastic under image-based lighting.
let grainTex = null;
function grain() {
  if (grainTex) return grainTex;
  const S = 128, d = new Uint8Array(S * S * 4), r = rng(1337), h = new Float32Array(S * S);
  for (let i = 0; i < S * S; i++) h[i] = r();
  const at = (x, y) => h[((y + S) % S) * S + ((x + S) % S)];
  const smooth = (x, y) => (at(x, y) * 4 + at(x - 1, y) + at(x + 1, y) + at(x, y - 1) + at(x, y + 1)) / 8;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = smooth(x + 1, y) - smooth(x - 1, y), dy = smooth(x, y + 1) - smooth(x, y - 1);
    const n = new THREE.Vector3(-dx * 2, -dy * 2, 1).normalize(), i = (y * S + x) * 4;
    d[i] = (n.x * 0.5 + 0.5) * 255; d[i + 1] = (n.y * 0.5 + 0.5) * 255; d[i + 2] = (n.z * 0.5 + 0.5) * 255; d[i + 3] = 255;
  }
  grainTex = new THREE.DataTexture(d, S, S, THREE.RGBAFormat);
  grainTex.wrapS = grainTex.wrapT = THREE.RepeatWrapping;
  grainTex.repeat.set(3, 3); grainTex.needsUpdate = true;
  return grainTex;
}

export function mat(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (cache[key]) return cache[key];
  const { flat, grainScale, ...rest } = o;
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0.04, envMapIntensity: 1, ...rest });
  if (!flat && !rest.transparent) { m.normalMap = grain(); m.normalScale = new THREE.Vector2(grainScale ?? 0.05, grainScale ?? 0.05); }
  return cache[key] = m;
}

// Real refractive glass for tubes, plates and the magnifier.
const glassCache = {};
export function glass(color = 0xdff4f6, opacity = 0.28) {
  const key = color + ':' + opacity;
  return glassCache[key] ||= new THREE.MeshPhysicalMaterial({
    color, transparent: true, opacity: Math.min(1, opacity + 0.42),
    roughness: 0.06, metalness: 0, transmission: 0.82, thickness: 0.35, ior: 1.46,
    clearcoat: 1, clearcoatRoughness: 0.05, specularIntensity: 1,
    depthWrite: false, side: THREE.DoubleSide
  });
}

// Wet, reflective surface: water, washed steel, a cleaned bench.
const wetCache = {};
export function wet(color, o = {}) {
  const key = color + JSON.stringify(o);
  return wetCache[key] ||= new THREE.MeshPhysicalMaterial({
    color, roughness: 0.14, metalness: 0.02, clearcoat: 1, clearcoatRoughness: 0.08,
    envMapIntensity: 1.3, normalMap: grain(), normalScale: new THREE.Vector2(0.04, 0.04), ...o
  });
}
export function add(parent, geo, m, p = [0, 0, 0], r = [0, 0, 0], s = 1, shadow = 3) {
  const e = new THREE.Mesh(geo, typeof m === 'number' ? mat(m) : m);
  e.position.set(...p); e.rotation.set(...r); Array.isArray(s) ? e.scale.set(...s) : e.scale.setScalar(s);
  e.castShadow = !!(shadow & 1); e.receiveShadow = !!(shadow & 2); parent.add(e); return e;
}
export const group = (parent, p = [0, 0, 0], ry = 0, s = 1) => { const g = new THREE.Group(); g.position.set(...p); g.rotation.y = ry; g.scale.setScalar(s); parent && parent.add(g); return g; };
export const box = (w, h, d, r = 0.06) => new RoundedBoxGeometry(w, h, d, 5, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
export const cyl = (a, b, h, n = 48, open = false) => new THREE.CylinderGeometry(a, b, h, n, 1, open);
export const ball = (r, d = 3) => new THREE.IcosahedronGeometry(r, d);
export const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 10, 24);
export const tube = (pts, r, n = 40, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), closed), n, r, 16, closed);
export function rng(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

function paint(geo, fn) {
  const p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { c.set(typeof fn === 'number' ? fn : fn(p.getX(i), p.getY(i), p.getZ(i))); col.set([c.r, c.g, c.b], i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); return geo;
}
const lerpC = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, t)));

const KIND = {
  hilsa: { H: 0.36, W: 0.13, peak: 0.6, back: 0x2c6f86, side: 0xe4eff0, belly: 0xffffff, fin: 0xb9cdd0, tail: 0x5f8790, spots: 5, fork: 0.42, tailH: 0.44 },
  carp: { H: 0.32, W: 0.17, peak: 0.62, back: 0x8a4b34, side: 0xe0a47a, belly: 0xf7e2c8, fin: 0xc9543c, tail: 0xc9543c, spots: 0, fork: 0.24, tailH: 0.36 },
  pabda: { H: 0.2, W: 0.1, peak: 0.42, back: 0x8b8a5c, side: 0xe9dfae, belly: 0xfaf6e2, fin: 0xd9c98a, tail: 0xc2ac6a, spots: 0, stripe: true, fork: 0.3, tailH: 0.24, anal: true, barbels: true },
  small: { H: 0.25, W: 0.12, peak: 0.58, back: 0x3a8f7c, side: 0xf2d37a, belly: 0xfff3cf, fin: 0xf2b13c, tail: 0xf2b13c, spots: 0, stripe: true, fork: 0.3, tailH: 0.3 }
};
function fishGeometry(k) {
  const N = 30, M = 18, pos = [], col = [], idx = [], c = new THREE.Color();
  const prof = u => { const body = Math.pow(Math.sin(Math.PI * Math.pow(Math.min(1, u * 0.97 + 0.03), k.peak)), 0.8); return Math.max(k.H * body, u > 0.8 ? k.H * 0.2 : 0.012); };
  for (let i = 0; i <= N; i++) {
    const u = i / N, x = 1 - u * 1.85, h = prof(u), w = k.W * Math.pow(h / k.H, 0.85), y0 = -h * 0.08;
    for (let j = 0; j <= M; j++) {
      const a = j / M * Math.PI * 2, y = Math.cos(a), z = Math.sin(a);
      pos.push(x, y0 + y * h, z * w);
      c.copy(y > 0.25 ? lerpC(k.side, k.back, (y - 0.25) / 0.45) : lerpC(k.belly, k.side, (y + 0.7) / 0.9));
      if (Math.abs(u - 0.215) < 0.018 && y < 0.6) c.multiplyScalar(0.72);
      if (k.stripe && Math.abs(y - 0.12) < 0.17 && u > 0.2) c.lerp(new THREE.Color(k.back), 0.75);
      col.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const body = new THREE.BufferGeometry();
  body.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); body.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); body.setIndex(idx); body.computeVertexNormals();
  const parts = [body.toNonIndexed()];
  const plate = (pts, color, z = 0, tilt = 0, thick = 0.018) => {
    const s = new THREE.Shape(); s.moveTo(...pts[0]);
    for (let i = 1; i < pts.length; i++) pts[i].length === 4 ? s.quadraticCurveTo(...pts[i]) : s.lineTo(...pts[i]);
    const g = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false, curveSegments: 8 }); g.translate(0, 0, -thick / 2);
    if (tilt) g.rotateX(tilt); g.translate(0, 0, z); parts.push(paint(g.index ? g.toNonIndexed() : g, color));
  };
  const t = k.tailH, f = k.fork;
  plate([[-0.78, 0.05], [-1.0, 0.1, -1.0 - f * 0.9, t], [-1.02 - f * 0.25, 0.08, -1.0, 0], [-1.02 - f * 0.25, -0.08, -1.0 - f * 0.9, -t], [-1.0, -0.1, -0.78, -0.05]], k.tail);
  if (!k.anal) plate([[0.12, k.H * 0.8], [0.02, k.H * 1.62, -0.12, k.H * 1.5], [-0.12, k.H * 1.1, -0.28, k.H * 0.72]], k.fin);
  else { plate([[0.42, k.H * 0.8], [0.4, k.H * 1.6, 0.32, k.H * 1.55], [0.32, k.H, 0.28, k.H * 0.8]], k.fin); plate([[0.3, -k.H * 0.95], [-0.2, -k.H * 1.75, -0.76, -k.H * 0.55], [-0.72, -k.H * 0.2]], k.fin); }
  if (!k.anal) plate([[-0.3, -k.H * 0.75], [-0.42, -k.H * 1.25, -0.52, -k.H * 1.1], [-0.52, -k.H * 0.8, -0.6, -k.H * 0.45]], k.fin);
  plate([[0.16, -k.H * 0.85], [0.06, -k.H * 1.3, -0.04, -k.H * 1.25], [-0.02, -k.H]], k.fin);
  for (const s of [1, -1]) {
    const g = new THREE.CircleGeometry(0.13, 10, 0, Math.PI); g.scale(1, 0.7, 1); g.rotateZ(Math.PI * 0.86); g.rotateY(s * -0.5); g.translate(0.45, -k.H * 0.38, s * (k.W + 0.012)); parts.push(paint(g.toNonIndexed(), k.fin));
    const e = ball(0.042, 2); e.scale(1, 1, 0.5); e.translate(0.8, k.H * 0.16, s * k.W * 0.62); parts.push(paint(e, 0xffffff));
    const q = ball(0.026, 2); q.scale(1, 1, 0.6); q.translate(0.806, k.H * 0.16, s * (k.W * 0.62 + 0.014)); parts.push(paint(q, 0x10222a));
    for (let i = 0; i < k.spots; i++) { const d = ball(0.028 - i * 0.003, 1); d.scale(1, 1, 0.35); d.translate(0.46 - i * 0.2, k.H * 0.42, s * k.W * 0.88); parts.push(paint(d, 0x2a5563)); }
    if (k.barbels) { const b = tube([[0.95, -0.02, s * 0.03], [1.15, 0.06, s * 0.2], [1.02, -0.02, s * 0.38]], 0.009, 14); parts.push(paint(b.toNonIndexed(), k.back)); }
  }
  parts.forEach(p => { p.deleteAttribute('uv'); if (!p.attributes.normal) p.computeVertexNormals(); });
  return mergeGeometries(parts);
}
const fishGeo = {}, clock = { value: 0 };
export const tick = t => { clock.value = t; };
export function fish(kind = 'hilsa', o = {}) {
  const geo = fishGeo[kind] ||= fishGeometry(KIND[kind]);
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: kind === 'hilsa' ? 0.38 : 0.55, metalness: kind === 'hilsa' ? 0.18 : 0.05, side: THREE.DoubleSide });
  if (!o.still) {
    const phase = { value: o.phase ?? Math.random() * 6 }, speed = { value: o.speed ?? 6 };
    m.onBeforeCompile = s => {
      s.uniforms.uT = clock; s.uniforms.uP = phase; s.uniforms.uS = speed;
      s.vertexShader = 'uniform float uT,uP,uS;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat k=smoothstep(.7,-1.2,position.x);transformed.z+=sin(position.x*2.6+uT*uS+uP)*.17*k*k+sin(uT*uS+uP)*.012;');
    };
    m.customProgramCacheKey = () => 'swim';
  }
  const e = new THREE.Mesh(geo, m); e.castShadow = true; e.receiveShadow = true; return e;
}
// fish follow closed loops; look = direction of travel
export class School {
  constructor(parent, list) { this.list = list.map(f => { parent.add(f.mesh); return f; }); this.t = 0; this.v = new THREE.Vector3(); }
  update(t) {
    for (const f of this.list) {
      const at = s => { const a = s * f.speed + f.offset; return [f.c[0] + Math.cos(a) * f.rx, f.c[1] + Math.sin(a * 2 + f.offset) * 0.09, f.c[2] + Math.sin(a) * f.rz]; };
      const p = at(t), q = at(t + 0.05 * Math.sign(f.speed));
      f.mesh.position.set(...p); f.mesh.rotation.set(0, Math.atan2(-(q[2] - p[2]) * Math.sign(f.speed), (q[0] - p[0]) * Math.sign(f.speed)), 0);
    }
  }
}

// Water: displaced in the vertex shader, with the surface normal recomputed
// analytically from the same wave so the sky actually glints off the ripples.
const WAVE = `
float wv(vec2 p){ return sin(p.x*1.7+uT*1.3)*.045 + sin(p.y*2.3-uT*1.1+p.x)*.035 + sin(p.x*4.1-p.y*3.3+uT*.7)*.012; }
vec3 wvN(vec2 p){
  float dx = cos(p.x*1.7+uT*1.3)*.0765 + cos(p.y*2.3-uT*1.1+p.x)*.035 + cos(p.x*4.1-p.y*3.3+uT*.7)*.0492;
  float dz = cos(p.y*2.3-uT*1.1+p.x)*.0805 - cos(p.x*4.1-p.y*3.3+uT*.7)*.0396;
  return normalize(vec3(-dx, 1.0, -dz));
}`;
export function water(parent, w, d, color = C.river, opacity = 0.72, seg = 72) {
  const g = new THREE.PlaneGeometry(w, d, seg, Math.max(8, Math.round(seg * d / w))); g.rotateX(-Math.PI / 2);
  const m = new THREE.MeshPhysicalMaterial({
    color, transparent: opacity < 1, opacity, roughness: 0.07, metalness: 0,
    clearcoat: 1, clearcoatRoughness: 0.04, ior: 1.33, envMapIntensity: 1.6,
    depthWrite: opacity >= 1
  });
  m.onBeforeCompile = s => {
    s.uniforms.uT = clock;
    s.vertexShader = 'uniform float uT;\n' + WAVE + '\n' + s.vertexShader
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal = wvN(position.xz);')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y += wv(position.xz);');
  };
  m.customProgramCacheKey = () => 'wave2';
  const e = new THREE.Mesh(g, m); e.receiveShadow = true; parent.add(e); return e;
}

export function tree(parent, p, s = 1, seed = 3) {
  const g = group(parent, p, seed, s), r = rng(seed * 97 + 11);
  add(g, cyl(0.07, 0.12, 0.9, 8), C.wood2, [0, 0.45, 0]);
  for (let i = 0; i < 5; i++) add(g, ball(0.34 + r() * 0.16, 1), mat(i % 2 ? C.leaf : C.leaf2, { flatShading: true }), [(r() - 0.5) * 0.7, 1.0 + r() * 0.5, (r() - 0.5) * 0.7]);
  return g;
}
export function mangrove(parent, p, s = 1, seed = 3) {
  const g = group(parent, p, seed, s), r = rng(seed * 53 + 7);
  add(g, cyl(0.06, 0.08, 0.7, 8), C.wood2, [0, 0.95, 0]);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, d = 0.42 + r() * 0.14; add(g, tube([[0, 0.78, 0], [Math.cos(a) * d * 0.7, 0.55, Math.sin(a) * d * 0.7], [Math.cos(a) * d, -0.12, Math.sin(a) * d]], 0.028, 12), C.wood2); }
  for (let i = 0; i < 6; i++) add(g, ball(0.3 + r() * 0.16, 1), mat(i % 2 ? C.leaf2 : 0x4b9b5c, { flatShading: true }), [(r() - 0.5) * 0.8, 1.35 + r() * 0.36, (r() - 0.5) * 0.8], [0, 0, 0], [1, 0.75, 1]);
  return g;
}
export function reeds(parent, p, n = 7, seed = 4) { const r = rng(seed * 31 + 5), g = group(parent, p); for (let i = 0; i < n; i++) add(g, new THREE.ConeGeometry(0.025, 0.5 + r() * 0.4, 5), i % 3 ? C.grass2 : C.turmeric, [(r() - 0.5) * 0.5, 0.25, (r() - 0.5) * 0.4], [(r() - 0.5) * 0.3, 0, (r() - 0.5) * 0.3]); return g; }
export function lily(parent, p, bloom) {
  const g = group(parent, p); const pad = new THREE.CircleGeometry(0.2, 18, 0.3, Math.PI * 1.88); pad.rotateX(-Math.PI / 2); add(g, pad, mat(C.leaf, { side: THREE.DoubleSide }));
  if (bloom) for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; add(g, ball(0.055, 1), i % 2 ? 0xf4a9bd : 0xffd5de, [Math.cos(a) * 0.05, 0.07, Math.sin(a) * 0.05], [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5], [0.6, 1.5, 0.6]); }
  return g;
}
export function boat(parent, p, ry = 0, s = 1) {
  const g = group(parent, p, ry, s), N = 22, M = 9, pos = [], idx = [];
  for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1, w = 0.34 * Math.pow(1 - Math.pow(Math.abs(u), 2.4), 0.7) + 0.012, y = 0.42 * Math.pow(Math.abs(u), 2.6); for (let j = 0; j <= M; j++) { const a = Math.PI + j / M * Math.PI; pos.push(u * 1.5, y + 0.22 + Math.sin(a) * 0.24 * (1 - 0.6 * Math.pow(Math.abs(u), 3)), Math.cos(a) * w); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); h.setIndex(idx); h.computeVertexNormals();
  add(g, h, mat(0x6b4128, { side: THREE.DoubleSide }));
  add(g, box(1.7, 0.03, 0.5, 0.01), C.wood, [0, 0.14, 0]);
  const hood = new THREE.CylinderGeometry(0.34, 0.34, 0.95, 20, 1, true, 0, Math.PI); hood.rotateZ(Math.PI / 2); hood.rotateX(-Math.PI / 2 + Math.PI / 2);
  const hd = add(g, hood, mat(C.turmeric, { side: THREE.DoubleSide }), [-0.1, 0.2, 0]); hd.rotation.x = 0;
  for (const x of [-0.5, -0.1, 0.3]) add(g, new THREE.TorusGeometry(0.345, 0.018, 6, 20, Math.PI), C.wood2, [x, 0.2, 0], [0, Math.PI / 2, 0]);
  return g;
}
export function person(parent, p, ry, o = {}) {
  const g = group(parent, p, ry, o.s ?? 1), skin = o.skin ?? C.skin;
  if (o.sit) { add(g, cap(0.16, 0.5), o.cloth ?? C.blue, [0.24, 0.2, 0.26], [0, 0.5, Math.PI / 2]); add(g, cap(0.16, 0.5), o.cloth ?? C.blue, [-0.24, 0.2, 0.26], [0, -0.5, Math.PI / 2]); add(g, ball(0.34, 2), o.cloth ?? C.blue, [0, 0.24, 0], [0, 0, 0], [1.15, 0.72, 0.95]); }
  else add(g, cyl(0.2, 0.27, 0.8, 18), o.cloth ?? C.blue, [0, 0.4, 0]);
  const y = o.sit ? 0 : 0.42;
  add(g, cap(0.26, 0.36), o.shirt ?? C.cream, [0, y + 0.68, 0.02], [o.sit ? 0.18 : 0, 0, 0], [1, 1, 0.8]);
  add(g, ball(0.21, 3), skin, [0, y + 1.32, 0.1]);
  add(g, new THREE.SphereGeometry(0.222, 20, 10, 0, 6.283, 0, 1.45), o.hair ?? 0x1d2426, [0, y + 1.34, 0.08], [-0.28, 0, 0]);
  if (o.scarf) add(g, new THREE.TorusGeometry(0.17, 0.06, 8, 22), o.scarf, [0, y + 1.08, 0.05], [1.45, 0, 0]);
  const hands = o.hands ?? [[-0.34, 0.5, 0.2], [0.34, 0.5, 0.2]];
  hands.forEach((h, i) => { const s = i ? 1 : -1; const e = [(s * 0.42 + h[0]) / 2 + s * 0.13, (y + 0.95 + h[1]) / 2 - 0.1, h[2] / 2 - 0.02]; add(g, tube([[s * 0.24, y + 0.95, 0.04], e, h], 0.075, 18), skin); add(g, ball(0.095, 2), skin, h); add(g, ball(0.125, 2), o.shirt ?? C.cream, [s * 0.25, y + 0.94, 0.04]); });
  return g;
}
export function petri(parent, p, r = 1.4, agar = C.red, o = {}) {
  const g = group(parent, p); if (o.tilt) g.rotation.x = o.tilt;
  add(g, new THREE.LatheGeometry([[0, 0], [r, 0], [r, 0.34], [r - 0.05, 0.34], [r - 0.05, 0.04], [0, 0.04]].map(a => new THREE.Vector2(...a)), 64), glass(0xe8fbff, 0.34));
  add(g, cyl(r - 0.07, r - 0.07, 0.15, 64), mat(agar, { roughness: 0.32, transparent: !!o.clear, opacity: o.clear ?? 1 }), [0, 0.12, 0]);
  add(g, new THREE.TorusGeometry(r - 0.02, 0.025, 8, 80), glass(0xffffff, 0.55), [0, 0.34, 0], [Math.PI / 2, 0, 0], 1, 0);
  g.userData.top = 0.2; return g;
}
export function rod(parent, p, color, o = {}) { // bacterium with flagella
  const g = group(parent, p, o.ry ?? 0, o.s ?? 1); g.rotation.z = o.rz ?? 0;
  add(g, cap(0.16, 0.42), mat(color, { roughness: 0.42 }), [0, 0, 0], [0, 0, Math.PI / 2]);
  if (o.flagella !== false) for (let i = 0; i < 5; i++) { const a = i * 1.26, q = []; for (let k = 0; k < 9; k++) q.push([-0.24 - k * 0.09, Math.sin(k * 1.1 + a) * 0.07 + Math.cos(a) * (0.1 + k * 0.02), Math.cos(k * 1.1 + a) * 0.06 + Math.sin(a) * (0.1 + k * 0.02)]); add(g, tube(q, 0.011, 40), color); }
  return g;
}
export function helix(parent, o = {}) {
  const g = group(parent), n = o.n ?? 26, r = o.r ?? 0.62, L = o.len ?? 5, turn = o.turn ?? 0.52, a = [], b = [], pair = [];
  for (let i = 0; i < n; i++) { const x = -L / 2 + L * i / (n - 1), t = i * turn; a.push([x, Math.cos(t) * r, Math.sin(t) * r]); b.push([x, -Math.cos(t) * r, -Math.sin(t) * r]); }
  add(g, tube(a, 0.075, n * 6), o.a ?? C.mint); add(g, tube(b, 0.075, n * 6), o.b ?? C.turmeric);
  const pal = [0x7fc7d9, 0xe88f8d, 0xf6ead2, 0x8d7bd8];
  for (let i = 0; i < n; i++) { const t = i * turn, k = (i * 7 + 3) % 4; const s = new THREE.Group(); s.position.x = a[i][0]; s.rotation.x = t; add(s, cyl(0.05, 0.05, r, 10), pal[k], [0, r / 2, 0]); add(s, cyl(0.05, 0.05, r, 10), pal[k ^ 1], [0, -r / 2, 0]); g.add(s); pair.push(s); }
  g.userData.pair = pair; return g;
}
export function blob(r, seed, detail = 5) { // lumpy protein surface with a pocket on +x
  const g = ball(r, detail), p = g.attributes.position, v = new THREE.Vector3(), rnd = rng(seed), c = Array.from({ length: 22 }, () => [new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(), 0.12 + rnd() * 0.16]), pocket = new THREE.Vector3(1, 0.12, 0.3).normalize();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); let d = 0; for (const [q, a] of c) d += a * Math.exp(-(1 - v.dot(q)) * 14); d -= 0.62 * Math.exp(-(1 - v.dot(pocket)) * 11); v.multiplyScalar(r * (0.88 + d)); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return paint(g, (x, y, z) => { v.set(x, y, z).normalize(); return lerpC(0x5b7fd0, C.turmeric, Math.exp(-(1 - v.dot(pocket)) * 9) * 1.1).lerp(new THREE.Color(0x8fb4ee), 0.5 + 0.5 * Math.sin(x * 3 + y * 4) > 0.6 ? 0.3 : 0); });
}
export function ligand(parent, s = 1) {
  const g = group(parent, [0, 0, 0], 0, s), at = []; const ring = (cx, cy) => { for (let i = 0; i < 6; i++) at.push([cx + Math.cos(i * 1.047 + 0.52) * 0.26, cy + Math.sin(i * 1.047 + 0.52) * 0.26, (i % 2) * 0.07]); };
  ring(0, 0); ring(0.45, 0); ring(0.675, 0.39); ring(1.1, 0.39);
  at.forEach((a, i) => { add(g, ball(0.085, 2), i % 9 === 4 ? C.red : 0x3a4a50, a); at.forEach((b, j) => { if (j <= i) return; const d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); if (d < 0.33 && d > 0.05) add(g, tube([a, b], 0.032, 2), 0xb9c6c9); }); });
  return g;
}
export function pins(parent, p, cols = 22, rows = 7) { // one pin per source sample: 22 events by 7 matrices
  const g = group(parent, p), n = cols * rows, gap = 0.27; add(g, box(cols * gap + 0.3, 0.14, rows * gap + 0.3, 0.06), 0x24505c, [0, 0.07, 0]);
  const m = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.075, 0.2, 4, 10), new THREE.MeshStandardMaterial({ roughness: 0.4 }), n); m.castShadow = true; g.add(m);
  const order = [...Array(n).keys()], r = rng(41); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const cur = new Float32Array(n), o = new THREE.Object3D(), on = new THREE.Color(C.turmeric), offc = new THREE.Color(0x4b7580), c = new THREE.Color();
  g.userData.set = (count, dt) => { for (let k = 0; k < n; k++) { const i = order[k], goal = k < count ? 1 : 0; cur[i] = dt > 0 ? cur[i] + (goal - cur[i]) * (1 - Math.exp(-dt * (2 + (k % 9) * 0.5))) : goal; o.position.set((i % cols - (cols - 1) / 2) * gap, 0.1 + cur[i] * 0.2, (Math.floor(i / cols) - (rows - 1) / 2) * gap); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.copy(offc).lerp(on, cur[i])); } m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; };
  g.userData.set(0, 0); return g;
}
export function clipboard(parent, p, ry = 0, s = 1) { const g = group(parent, p, ry, s); g.rotation.x = -0.35; add(g, box(0.9, 1.2, 0.07), C.wood); add(g, box(0.78, 1.02, 0.03, 0.01), C.cream, [0, -0.04, 0.045]); add(g, box(0.34, 0.14, 0.1, 0.03), C.steel, [0, 0.56, 0.05]); for (let i = 0; i < 4; i++) { add(g, box(0.09, 0.09, 0.02, 0.01), i % 2 ? C.red : C.leaf, [-0.27, 0.28 - i * 0.2, 0.07]); add(g, box(0.4, 0.035, 0.02, 0.01), 0x9db0b2, [0.05, 0.28 - i * 0.2, 0.07]); } return g; }
