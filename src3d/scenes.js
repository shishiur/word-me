import * as THREE from 'three';
import { lights } from './engine.js';
import * as M from './models.js';
const { C, add, mat, box, cyl, ball, cap, tube, group, fish, glass } = M;
const PI = Math.PI;
const cam = (t, r, th, ph) => ({ t, r, th, ph });
const V = (...a) => new THREE.Vector3(...a);

function stall(p, at, ry = 0, s = 1) {
  const g = group(p, at, ry, s);
  for (const [x, z] of [[-1, -0.6], [1, -0.6], [-1, 0.6], [1, 0.6]]) add(g, cyl(0.035, 0.035, 1.7, 8), C.wood2, [x, 0.85, z]);
  for (let i = 0; i < 8; i++) add(g, box(0.285, 0.05, 1.6, 0.01), i % 2 ? C.cream : C.red, [-1 + i * 0.286, 1.74, 0.1], [0.2, 0, 0]);
  add(g, box(1.9, 0.09, 0.8), C.wood, [0, 0.62, 0.25]); add(g, box(1.8, 0.5, 0.6), C.wood2, [0, 0.32, 0.25]);
  for (let i = 0; i < 4; i++) { const f = fish(i % 2 ? 'carp' : 'hilsa', { still: true }); f.scale.setScalar(0.24); f.position.set(-0.65 + i * 0.43, 0.7, 0.28); f.rotation.set(PI / 2, 0, 0.9); g.add(f); }
  return g;
}
function hut(p, at, ry = 0, s = 1) {
  const g = group(p, at, ry, s); add(g, box(1.2, 0.8, 0.9, 0.03), 0xd9b98a, [0, 0.55, 0]); add(g, box(1.3, 0.16, 1), C.soil, [0, 0.08, 0]);
  const roof = new THREE.ConeGeometry(1.02, 0.62, 4); roof.rotateY(PI / 4); add(g, roof, 0xc98a4b, [0, 1.24, 0], [0, 0, 0], [1, 1, 0.8]); add(g, box(0.26, 0.5, 0.04, 0.01), C.wood2, [0.1, 0.42, 0.46]); return g;
}
const bubbles = (p, n, area) => { const r = M.rng(9), l = []; for (let i = 0; i < n; i++) { const b = add(p, ball(0.03 + r() * 0.04, 1), glass(0xffffff, 0.5), [0, 0, 0], [0, 0, 0], 1, 0); l.push([b, (r() - 0.5) * area[0], (r() - 0.5) * area[2], r() * 9]); } return t => l.forEach(([b, x, z, o]) => b.position.set(x + Math.sin(t + o) * 0.05, area[3] + ((t * 0.35 + o) % 1) * area[1], z)); };

// ---------- hero: one slice of river, from habitat down to microbe and back up to people
export function river(scene) {
  lights(scene, { span: 8, from: [-5, 11, 8] });
  const g = group(scene);
  add(g, box(10, 0.75, 6, 0.12), C.soil2, [0, -2.75, 0]); add(g, box(10, 0.4, 6, 0.1), C.bed, [0, -2.2, 0]);
  add(g, box(10, 2.4, 2.1, 0.12), C.soil, [0, -1.05, -1.95]); add(g, box(10.04, 0.3, 2.3, 0.14), C.grass, [0, 0.2, -1.9]);
  const r = M.rng(5);
  for (let i = 0; i < 26; i++) add(g, ball(0.1 + r() * 0.16, 1), mat(i % 2 ? 0x8f7a5c : 0xc4ab7c, { flatShading: true }), [(r() - 0.5) * 9.3, -1.98, -0.6 + r() * 3.3], [r(), r(), 0], [1, 0.6, 1]);
  const weed = []; for (let i = 0; i < 13; i++) { const x = -4.6 + r() * 9.2, z = -0.4 + r() * 3; const h = 0.5 + r() * 0.7; weed.push(add(g, tube([[0, 0, 0], [0.08, h * 0.4, 0.03], [-0.05, h * 0.75, 0], [0.1, h, 0.04]], 0.035, 12), i % 3 ? C.leaf : 0x79b86a, [x, -2, z])); }
  const vol = add(g, new THREE.BoxGeometry(9.9, 1.98, 3.86), mat(C.river, { transparent: true, opacity: 0.3, roughness: 0.2, depthWrite: false }), [0, -1.02, 1.03], [0, 0, 0], 1, 0); vol.renderOrder = 3;
  const top = M.water(g, 9.9, 3.86, 0x58c9c0, 0.55, 34); top.position.set(0, 0, 1.03); top.renderOrder = 4;
  hut(g, [-3.9, 0.33, -2.15], 0.25, 0.95); hut(g, [-2.7, 0.33, -2.5], -0.2, 0.7);
  M.tree(g, [-4.6, 0.33, -1.2], 0.8, 2); M.tree(g, [-1.7, 0.33, -2.4], 1.05, 5); M.tree(g, [4.4, 0.33, -2.3], 1.1, 8); M.tree(g, [3.5, 0.33, -2.6], 0.8, 4); M.reeds(g, [-3.2, 0.3, -0.95], 9, 3); M.reeds(g, [4.3, 0.3, -0.95], 9, 6);
  stall(g, [1.2, 0.35, -2], 0, 0.95);
  M.person(g, [1.2, 0.35, -2.55], 0, { s: 0.72, cloth: C.blue, shirt: C.cream }); M.person(g, [0.35, 0.35, -1.25], 2.7, { s: 0.72, cloth: 0xb5487a, shirt: 0xe88f8d, scarf: C.turmeric }); M.person(g, [2.3, 0.35, -1.2], 3.6, { s: 0.7, cloth: C.leaf2, shirt: C.turmeric });
  const b = M.boat(g, [-2.1, 0, 0.6], 0.18, 0.9); M.person(b, [1.02, 0.14, 0], -PI / 2, { s: 0.6, cloth: C.red, shirt: C.cream, hands: [[-0.2, 0.75, 0.3], [0.2, 1.05, 0.3]] }); add(b, cyl(0.018, 0.018, 2, 6), C.wood2, [1.24, 0.5, 0.1], [0.35, 0, -0.2]);
  const list = [];
  for (let i = 0; i < 9; i++) { const m = fish('hilsa', { speed: 6 + i % 3 }); m.scale.setScalar(0.36 + (i % 3) * 0.05); list.push({ mesh: m, c: [0.2 + (i % 3) * 0.5, -0.72 - (i % 4) * 0.27, 1.25], rx: 3.2 + (i % 3) * 0.35, rz: 0.7 + (i % 4) * 0.22, speed: 0.24, offset: i * 0.36 }); }
  for (let i = 0; i < 6; i++) { const m = fish('small', { speed: 11 }); m.scale.setScalar(0.17); list.push({ mesh: m, c: [-1.5, -1.45 - (i % 3) * 0.12, 1.4], rx: 2.2, rz: 0.9, speed: -0.38, offset: i * 0.22 }); }
  const lead = fish('hilsa', { speed: 5 }); lead.scale.setScalar(0.62); list.push({ mesh: lead, c: [1.9, -1.05, 2.1], rx: 0.4, rz: 0.12, speed: 0.22, offset: 1 });
  const school = new M.School(g, list), bub = bubbles(g, 14, [8, 1.6, 2.6, -1.8]);
  // lens
  const lens = group(g, [3.3, 1.75, 1.7]); lens.rotation.y = 0.12;
  add(lens, new THREE.TorusGeometry(1.12, 0.1, 14, 60), C.turmeric); add(lens, new THREE.CircleGeometry(1.08, 48), mat(0x123c49, { transparent: true, opacity: 0.86 }), [0, 0, -0.3], [0, 0, 0], 1, 2);
  add(lens, new THREE.CircleGeometry(1.08, 48), glass(0xffffff, 0.1), [0, 0, 0.32], [0, 0, 0], 1, 0); add(lens, cap(0.1, 0.7), C.wood2, [-0.92, -1.05, 0], [0, 0, -0.72]);
  const bugs = [[0.1, 0.22, C.red, 0.3], [-0.45, -0.3, C.mint, 1.1], [0.5, -0.35, C.violet, -0.5], [-0.42, 0.52, C.turmeric, 2.3], [0.55, 0.6, C.mint, -0.9]].map(([x, y, c, a], i) => { const e = M.rod(lens, [x, y, -0.04], c, { rz: a, s: i ? 0.62 : 0.88 }); return [e, x, y, a, i]; });
  const thread = add(g, tube([[2.4, 0.6, 1.8], [2.1, 0.1, 1.95], [2.1, -0.7, 2.08]], 0.018, 24), C.turmeric);
  return {
    steps: [cam([0, -0.55, 0], 17.8, -0.42, 1.12), cam([0.4, -1, 1.2], 9, 0.1, 1.42), cam([3.2, 1.6, 1.7], 7.4, 0.16, 1.4), cam([1.2, 0.75, -1.7], 8.6, -0.2, 1.22)],
    update(t) { M.tick(t); school.update(t); bub(t); b.position.y = 0.02 + Math.sin(t * 1.2) * 0.035; b.rotation.z = Math.sin(t * 0.9) * 0.03; b.position.x = -2.1 + Math.sin(t * 0.18) * 0.7; bugs.forEach(([e, x, y, a, i]) => { e.position.set(x + Math.sin(t * 0.7 + i) * 0.07, y + Math.cos(t * 0.6 + i * 2) * 0.07, -0.04); e.rotation.z = a + Math.sin(t * 0.5 + i) * 0.35; }); weed.forEach((w, i) => { w.rotation.z = Math.sin(t * 1.1 + i) * 0.12; }); lens.position.y = 1.75 + Math.sin(t * 0.8) * 0.06; }
  };
}

// ---------- thesis: the cutting station, then the bench
export function buildStation(p) {
  const g = group(p);
  add(g, box(7.4, 0.3, 5, 0.12), 0x6f7f80, [0, -0.2, 0]); add(g, box(6.6, 0.05, 4.2, 0.02), 0x2f78b4, [0, -0.02, 0.05]);
  for (let i = 0; i < 5; i++) add(g, box(6.6, 0.012, 0.03, 0.004), 0x5a9bd0, [0, 0.012, -1.6 + i * 0.85], [0, 0, 0], 1, 2);
  // canopy, lamp and back shelf
  for (const x of [-3.3, 3.3]) add(g, cyl(0.06, 0.07, 3.7, 10), C.wood2, [x, 1.75, -2.1]);
  for (let i = 0; i < 12; i++) add(g, box(0.6, 0.05, 1.7, 0.01), i % 2 ? C.cream : C.red, [-3.3 + i * 0.6, 3.55 - 0.02, -1.55], [0.32, 0, 0]);
  add(g, cyl(0.012, 0.012, 0.75, 6), C.ink, [0.9, 2.9, -1.2]); add(g, new THREE.ConeGeometry(0.26, 0.2, 20, 1, true), mat(C.slate, { side: THREE.DoubleSide }), [0.9, 2.52, -1.2]); add(g, ball(0.12, 2), mat(0xffe2a0, { emissive: 0xffc861, emissiveIntensity: 2.2 }), [0.9, 2.43, -1.2], [0, 0, 0], 1, 0);
  const lamp = new THREE.PointLight(0xffc777, 9, 7, 1.7); lamp.position.set(0.9, 2.2, -0.9); g.add(lamp);
  add(g, box(6.4, 0.09, 0.7), C.wood, [0, 1.0, -2.15]); add(g, box(6.4, 0.9, 0.1), C.wood2, [0, 0.5, -2.4]);
  for (let i = 0; i < 9; i++) { const f = fish(['carp', 'hilsa', 'pabda'][i % 3], { still: true }); f.scale.setScalar(0.36); f.position.set(-2.75 + i * 0.69, 1.13, -2.12); f.rotation.set(PI / 2, 0, 1.25); g.add(f); }
  // seated fish cutter
  M.person(g, [0.1, 0, -0.95], 0, { sit: true, s: 1.25, cloth: 0x3a7f74, shirt: C.cream, scarf: C.red, hands: [[-0.42, 0.42, 1.02], [0.52, 0.56, 0.98]] });
  // board, fish, cut flesh
  add(g, cyl(0.98, 1.02, 0.24, 40), C.wood, [0.02, 0.12, 0.72], [0, 0, 0], [1.3, 1, 0.82]); add(g, cyl(0.93, 0.93, 0.02, 40), 0xd19a62, [0.02, 0.245, 0.72], [0, 0, 0], [1.3, 1, 0.82]);
  const f = fish('carp', { still: true }); f.scale.setScalar(0.78); f.rotation.set(PI / 2, 0, PI - 0.06); f.position.set(-0.32, 0.4, 0.72); g.add(f);
  for (let i = 0; i < 3; i++) { const s = group(g, [0.84 + (i % 2) * 0.12, 0.3 + i * 0.105, 0.62 + (i % 2) * 0.24], i * 0.7); add(s, cyl(0.25, 0.25, 0.1, 26), 0x9d5a40, [0, 0, 0], [0, 0, 0], [1, 1, 0.74]); add(s, cyl(0.225, 0.225, 0.108, 26), 0xf0a59a, [0, 0, 0], [0, 0, 0], [1, 1, 0.72]); add(s, cyl(0.045, 0.045, 0.116, 12), C.cream, [0, 0, 0]); }
  // boti: upright curved blade on a foot-held plank
  const bt = group(g, [1.72, 0, 0.45], -0.35); add(bt, box(0.32, 0.12, 1.35), C.wood2, [0, 0.07, 0]);
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(0.62, 0.5, 0.1, 1.42); sh.quadraticCurveTo(0.34, 0.62, -0.26, 0.02); const bl = new THREE.ExtrudeGeometry(sh, { depth: 0.035, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 1, curveSegments: 20 }); bl.rotateY(-PI / 2);
  add(bt, bl, mat(C.steel, { metalness: 0.75, roughness: 0.28 }), [0.02, 0.12, -0.3]);
  // water bowl
  add(g, new THREE.LatheGeometry([[0, 0], [0.42, 0], [0.62, 0.36], [0.68, 0.38], [0.63, 0.41], [0.4, 0.05], [0, 0.05]].map(a => V(...a, 0)).map(v => new THREE.Vector2(v.x, v.y)), 44), mat(C.steel, { metalness: 0.7, roughness: 0.3, side: THREE.DoubleSide }), [-2.15, 0, 0.95]);
  const wt = M.water(g, 1.1, 1.1, 0x6bc6cf, 0.82, 6); wt.geometry = new THREE.CircleGeometry(0.56, 40).rotateX(-PI / 2); wt.position.set(-2.15, 0.27, 0.95); wt.scale.setScalar(1);
  // viscera basket
  const k = group(g, [2.72, 0, 1.05]); for (let i = 0; i < 8; i++) add(k, new THREE.TorusGeometry(0.4 + i * 0.026, 0.042, 8, 34), i % 2 ? 0xd8a45c : 0xb98443, [0, 0.05 + i * 0.075, 0], [PI / 2, 0, 0]);
  add(k, cyl(0.5, 0.4, 0.4, 30), 0x7a5230, [0, 0.2, 0]); for (let i = 0; i < 14; i++) { const a = i * 2.4, d = 0.1 + (i % 4) * 0.1; add(k, new THREE.TorusKnotGeometry(0.075, 0.034, 32, 6, 2, 3), mat([0xb8434a, 0xe07b78, 0xd9a08e][i % 3], { roughness: 0.3 }), [Math.cos(a) * d, 0.45 + (i % 3) * 0.05, Math.sin(a) * d], [a, i, 0]); }
  const ice = group(g, [-2.55, 0, -0.55]); add(ice, box(1.15, 0.5, 0.8), 0xe3efef, [0, 0.25, 0]); for (let i = 0; i < 16; i++) add(ice, box(0.17, 0.15, 0.17, 0.03), glass(0xd4f3fa, 0.75), [-0.42 + (i % 4) * 0.28, 0.55 + (i % 3) * 0.04, -0.26 + Math.floor(i / 4) * 0.17], [i, i * 2, 0]);
  const fh = fish('hilsa', { still: true }); fh.scale.setScalar(0.46); fh.position.set(-2.55, 0.68, -0.5); fh.rotation.set(PI / 2, 0, 0.2); g.add(fh);
  // small flies of light: water drops falling from the board
  return g;
}
export const ANCHORS = { water: V(-2.15, 0.45, 0.95), hands: V(-0.55, 0.62, 0.36), skin: V(-0.55, 0.52, 0.82), flesh: V(0.92, 0.66, 0.74), board: V(0.1, 0.2, 1.55), tools: V(1.75, 1.35, 0.3), basket: V(2.72, 0.75, 1.05) };
export const STATION_CAM = {
  all: cam([0, 0.95, -0.1], 13.4, 0.12, 1.16), water: cam([-1.9, 0.35, 0.85], 5.6, -0.3, 0.98), hands: cam([-0.25, 0.65, 0.2], 5, -0.35, 1.1), skin: cam([-0.35, 0.4, 0.7], 4.6, -0.12, 0.82),
  flesh: cam([0.75, 0.4, 0.7], 4.4, 0.3, 0.9), board: cam([0.05, 0.2, 0.9], 5.2, 0.02, 0.86), tools: cam([1.6, 0.75, 0.4], 5.2, 0.55, 1.16), basket: cam([2.5, 0.4, 0.95], 5, 0.4, 0.92)
};
export function xld(p, at, o = {}) {
  const g = M.petri(p, at, 1.75, 0xd2382e, o), r = M.rng(o.seed ?? 77), kinds = { h2s: [], yel: [], red: [] }, spots = [];
  for (let i = 0; i < 400 && spots.length < 46; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 1.52, x = Math.cos(a) * d, z = Math.sin(a) * d; if (spots.every(s => Math.hypot(s[0] - x, s[1] - z) > 0.21)) spots.push([x, z]); }
  spots.forEach(([x, z], i) => { const k = i % 9 < 4 ? 'h2s' : i % 9 < 7 ? 'yel' : 'red', c = group(g, [x, 0.195, z]), s = 0.075 + r() * 0.04, dome = new THREE.SphereGeometry(1, 18, 10, 0, 6.283, 0, PI / 2);
    add(c, dome, mat({ h2s: 0xf0685a, yel: 0xf7d154, red: 0xf08a7c }[k], { roughness: 0.25 }), [0, 0, 0], [0, 0, 0], [s, s * 0.62, s]); if (k === 'h2s') add(c, dome, mat(0x16110f, { roughness: 0.2 }), [0, s * 0.18, 0], [0, 0, 0], [s * 0.62, s * 0.56, s * 0.62]); c.userData.g = 0; kinds[k].push(c); });
  g.userData.kinds = kinds; return g;
}
export function mhPlate(p, at, o = {}) {
  const g = M.petri(p, at, 1.75, 0xe2cd92, o), r = M.rng(12);
  add(g, cyl(1.66, 1.66, 0.03, 60), mat(0xf6efd6, { roughness: 0.95 }), [0, 0.2, 0]);
  const discs = {}; for (const [n, x, z, zone] of [['AMP', -0.72, -0.35, 0.0], ['TE', 0.74, -0.42, 0.0], ['C', 0.02, 0.8, 0.62], ['D', -0.05, -1.05, 0.48]]) {
    if (zone) add(g, cyl(zone, zone, 0.012, 44), mat(0xcdb070, { roughness: 0.25 }), [x, 0.213, z], [0, 0, 0], 1, 2);
    const d = add(g, cyl(0.15, 0.15, 0.05, 26), 0xffffff, [x, 0.245, z]); discs[n] = d; add(g, new THREE.TorusGeometry(0.1, 0.012, 6, 24), n === 'AMP' ? C.red : n === 'TE' ? C.blue : 0x9aa7a9, [x, 0.272, z], [PI / 2, 0, 0]);
  }
  for (let i = 0; i < 120; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 1.6, x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.hypot(x - 0.02, z - 0.8) < 0.66 || Math.hypot(x + 0.05, z + 1.05) < 0.52) continue; add(g, ball(0.03 + r() * 0.03, 0), 0xfffaf0, [x, 0.21, z], [0, 0, 0], [1, 0.5, 1], 2); }
  g.userData.discs = discs; return g;
}
function gel(p, at) {
  const g = group(p, at); add(g, box(4.4, 0.12, 3), 0x1b3d49, [0, 0.06, 0]); add(g, box(4.1, 0.2, 2.7, 0.04), mat(0x4aa7c9, { transparent: true, opacity: 0.55, roughness: 0.15, emissive: 0x1d5f8c, emissiveIntensity: 0.5 }), [0, 0.22, 0]);
  const bands = [], glow = c => mat(c, { emissive: c, emissiveIntensity: 1.5 });
  for (let l = 0; l < 9; l++) { const x = -1.72 + l * 0.43; add(g, box(0.28, 0.03, 0.07, 0.01), 0x0d2830, [x, 0.33, -1.15]); if (!l) for (let i = 0; i < 6; i++) add(g, box(0.27, 0.022, 0.05, 0.01), glow(0xb8f7ff), [x, 0.33, -0.75 + i * 0.32], [0, 0, 0], 1, 0); else if (l < 8) { const b = add(g, box(0.28, 0.03, 0.075, 0.01), glow(0x9dffd9), [x, 0.33, 0.45], [0, 0, 0], 1, 0); bands.push(b); } }
  g.userData.run = t => bands.forEach((b, i) => { const u = Math.min(1, Math.max(0, t * 0.55 - i * 0.05)); b.position.z = -1.1 + 1.55 * (1 - Math.pow(1 - u, 3)); }); return g;
}
export function thesis(scene) {
  const L = lights(scene, { span: 7, hemi: 1.35 }); buildStation(scene);
  const base = x => { add(scene, box(9.4, 0.3, 7.2, 0.14), 0xdfe9e6, [x, -0.2, 0.2]); add(scene, box(9.4, 0.12, 0.12, 0.04), 0x9fbdb8, [x, 0.02, -3.2]); };
  const X = [0, 14, 28, 42]; X.slice(1).forEach(base);
  const plate = xld(scene, [X[1] - 1.7, 0, 0.1]); M.petri(scene, [X[1] - 3.6, 0, -2.1], 0.8, 0xd2382e); const board = X.slice(1).map((x, i) => M.pins(scene, [x + 1.05, 0, i === 0 ? -2.0 : -2.15]));
  const rack = group(scene, [X[1] + 2.5, 0, 0.7], -0.25); add(rack, box(2.4, 0.12, 0.7), C.wood, [0, 0.32, 0]); add(rack, box(2.4, 0.1, 0.7), C.wood, [0, 0.05, 0]); for (const x of [-1.15, 1.15]) add(rack, box(0.1, 0.4, 0.7), C.wood2, [x, 0.2, 0]);
  for (let i = 0; i < 6; i++) { const x = -0.9 + i * 0.36; add(rack, cap(0.115, 0.62), glass(0xf2ffff, 0.4), [x, 0.52, 0]); add(rack, cap(0.09, 0.28), [0xe4b84d, 0xd65f4c, 0x8cc27a][i % 3], [x, 0.36, 0]); }
  const lp = group(scene, [X[1] + 0.6, 0.55, 1.5], 0.5); add(lp, cyl(0.02, 0.02, 1.7, 8), C.steel, [0.85, 0, 0], [0, 0, PI / 2 + 0.24]); add(lp, new THREE.TorusGeometry(0.1, 0.015, 8, 24), C.steel, [-0.08, -0.22, 0], [PI / 2, 0, 0]); add(lp, cap(0.06, 0.5), C.slate, [1.75, 0.2, 0], [0, 0, PI / 2 + 0.24]);
  const gl = gel(scene, [X[2] - 1.4, 0, 0.7]); const pip = group(scene, [X[2] + 2.6, 0.95, 0.9]); pip.rotation.z = -0.5; add(pip, cyl(0.13, 0.17, 1.2, 18), C.cream, [0, 0.4, 0]); add(pip, cyl(0.02, 0.08, 0.75, 14), glass(0xd9f7ff, 0.75), [0, -0.55, 0]); add(pip, cyl(0.1, 0.1, 0.18, 16), C.red, [0, 1.08, 0]);
  const dna = M.helix(scene, { len: 2.6, n: 15, r: 0.3 }); dna.position.set(X[2] + 2.5, 1.9, -0.3); dna.scale.setScalar(0.9);
  const mh = mhPlate(scene, [X[3] - 1.7, 0, 0.35]); const tw = group(scene, [X[3] + 1.5, 0.4, 1.1], -0.5); for (const s of [-1, 1]) add(tw, box(1.8, 0.05, 0.05, 0.02), mat(C.steel, { metalness: 0.6, roughness: 0.3 }), [0.5, 0, s * 0.09], [0, s * 0.09, 0.12]);
  for (let i = 0; i < 4; i++) { const s = group(scene, [X[3] + 2.3 + (i % 2) * 0.75, 0, 0.2 + Math.floor(i / 2) * 0.8]); add(s, cyl(0.2, 0.2, 0.5, 20), [C.red, C.blue, 0x9aa7a9, C.turmeric][i], [0, 0.26, 0]); add(s, cyl(0.14, 0.14, 0.12, 20), C.cream, [0, 0.57, 0]); }
  const rods = [0, 1, 2].map(i => M.rod(scene, [X[3] - 1.7, 1.8, 0.4], [C.red, C.mint, C.violet][i], { s: 0.6 }));
  const goal = [154, 62, 40, 14]; let since = 0, st = 0;
  return {
    steps: [cam([0, 0.95, -0.1], 13, 0.16, 1.14), cam([X[1] - 0.1, 0.1, -0.3], 13, -0.12, 0.88), cam([X[2] - 0.1, 0.3, -0.2], 13, 0.1, 0.9), cam([X[3] - 0.1, 0.1, -0.3], 13, -0.1, 0.88)],
    enter(i, now) { st = i; since = now ? 9 : 0; const x = X[i]; L.sun.position.set(x - 6, 11, 8); L.sun.target.position.set(x, 0, 0); if (i) board[i - 1].userData.set(goal[now ? i : i - 1], 0); },
    update(t, dt) {
      M.tick(t); since += dt; if (st) board[st - 1].userData.set(goal[st], dt);
      if (st === 1) Object.values(plate.userData.kinds).flat().forEach((c, i) => c.scale.setScalar(Math.max(0.001, Math.min(1, since * 1.1 - (i % 23) * 0.05))));
      if (st === 2) { gl.userData.run(since); dna.rotation.x = t * 0.5; }
      rods.forEach((e, i) => { e.position.set(X[3] + 0.3 + Math.cos(t * 0.4 + i * 2.1) * 1.3 + 1.4, 1.75 + Math.sin(t * 0.8 + i) * 0.18, -0.2 + Math.sin(t * 0.4 + i * 2.1) * 0.5); e.rotation.y = -t * 0.4 - i * 2.1 + PI / 2; });
    }
  };
}

// ---------- hilsa: haor, river and one connected stock
export function hilsa(scene) {
  lights(scene, { span: 7 }); const g = group(scene);
  add(g, cyl(5.1, 4.7, 0.9, 64), C.soil, [0, -0.75, 0], [0, 0, 0], [1, 1, 0.72]); add(g, cyl(5.15, 5.1, 0.24, 64), C.grass, [0, -0.2, 0], [0, 0, 0], [1, 1, 0.72]);
  const pool = (x, z, rx, rz) => { const w = M.water(g, 1, 1, C.river, 0.9); w.geometry = new THREE.CircleGeometry(1, 48).rotateX(-PI / 2); w.scale.set(rx, 1, rz); w.position.set(x, -0.03, z); add(g, new THREE.TorusGeometry(1, 0.05, 8, 60), 0xd8c08a, [x, -0.07, z], [PI / 2, 0, 0], [rx, rz, 1.4]); };
  pool(-2.35, 0.2, 1.95, 1.8); // haor
  const strip = (pts, w, y, m) => { const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p))), pos = [], idx = [], n = 50; for (let i = 0; i <= n; i++) { const p = c.getPoint(i / n), d = c.getTangent(i / n), q = V(-d.z, 0, d.x).normalize().multiplyScalar(w); pos.push(p.x + q.x, y, p.z + q.z, p.x - q.x, y, p.z - q.z); if (i < n) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); } const s = new THREE.BufferGeometry(); s.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); s.setIndex(idx); s.computeVertexNormals(); return add(g, s, m, [0, 0, 0], [0, 0, 0], 1, 2); };
  const rv = [[2.0, 0, -3.35], [2.7, 0, -1.6], [1.9, 0, 0], [2.7, 0, 1.6], [2.1, 0, 3.35]], ch = [[-0.7, 0, 0.35], [0.6, 0, 0.75], [1.9, 0, 0.2]];
  const wm = mat(C.river, { roughness: 0.18, side: THREE.DoubleSide }); strip(rv, 0.78, -0.055, mat(0xd8c08a, { side: THREE.DoubleSide })); strip(ch, 0.5, -0.058, mat(0xd8c08a, { side: THREE.DoubleSide })); strip(rv, 0.66, -0.035, wm); strip(ch, 0.38, -0.034, wm);
  [[-4.3, -0.05, -0.9, 0.9], [-3.7, -0.05, -1.9, 1], [-0.4, -0.05, -1.7, 1.1], [0.6, -0.05, -2.3, 0.9], [4.0, -0.05, -0.4, 0.9], [0.4, -0.05, 2.2, 0.85], [-0.5, -0.05, 2.7, 1]].forEach((a, i) => M.tree(g, a.slice(0, 3), a[3], i + 2));
  for (let i = 0; i < 8; i++) M.lily(g, [-3.5 + (i % 4) * 0.45, 0.02, 0.9 + (i % 3) * 0.28], i % 2 === 0); hut(g, [-0.6, -0.1, -0.75], 0.4, 0.62); hut(g, [3.9, -0.1, 0.75], -0.5, 0.6); M.boat(g, [-2.7, 0, -0.75], 0.5, 0.55);
  const list = []; const curve = new THREE.CatmullRomCurve3([V(-2.9, 0, 0.2), V(-1.6, 0, 1.0), V(-0.4, 0, 0.45), V(0.7, 0, 0.75), V(1.8, 0, 0.35), V(2.5, 0, 1.3), V(2.1, 0, 2.2), V(2.55, 0, 1.2), V(2.0, 0, 0), V(0.6, 0, 0.7), V(-0.8, 0, 0.3), V(-2.4, 0, -0.7)], true);
  for (let i = 0; i < 8; i++) { const m = fish('hilsa', { speed: 7 }); m.scale.setScalar(0.4); g.add(m); list.push(m); }
  const dna = M.helix(g, { len: 5.4, n: 27, r: 0.42 }); dna.position.set(0, 2.55, -0.6); const marks = [2, 4, 7, 9, 11, 13, 16, 18, 20, 22, 24].map(i => add(dna.userData.pair[i], ball(0.13, 2), mat(C.red, { emissive: C.red, emissiveIntensity: 0.4 }), [0, i % 2 ? 0.42 : -0.42, 0])); let st = 0;
  return {
    steps: [cam([0, 0.75, 0], 15.2, 0.1, 1.02), cam([0, 1.75, -0.4], 12.6, 0.16, 1.26), cam([0.2, 0.3, 0.4], 12.2, -0.12, 0.8)], enter(i) { st = i; },
    update(t) { M.tick(t); dna.rotation.x = t * 0.35; const s = st === 1 ? 1 + Math.sin(t * 3) * 0.16 : 0.8; marks.forEach(m => m.scale.setScalar(s)); const y = st === 2 ? 0.16 : 0.12; list.forEach((m, i) => { const u = (t * 0.028 + i / 8) % 1, p = curve.getPointAt(u), d = curve.getTangentAt(u); m.position.set(p.x, y + Math.sin(t * 1.4 + i) * 0.03, p.z); m.rotation.y = Math.atan2(-d.z, d.x); }); }
  };
}

// ---------- three wetlands
export function wetlands(scene) {
  lights(scene, { span: 8, from: [-5, 11, 9] }); const ring = group(scene), isl = [], kinds = ['sundarbans', 'meghna', 'sylhet'];
  kinds.forEach((k, i) => {
    const a = i * PI * 2 / 3, g = group(ring, [Math.sin(a) * 3.55, 0, Math.cos(a) * 3.55]); g.rotation.y = a; isl.push(g); const R = 2.25;
    add(g, cyl(R, R * 0.8, 0.7, 48), C.soil, [0, -0.65, 0]); add(g, cyl(R * 0.8, R * 0.42, 0.55, 40), C.soil2, [0, -1.25, 0]);
    add(g, cyl(R + 0.03, R, 0.2, 48), k === 'sundarbans' ? 0x9c8a62 : C.grass, [0, -0.24, 0]); const w = M.water(g, 1, 1, { sundarbans: 0x5f9c8c, meghna: 0x2f93b8, sylhet: C.river }[k], 0.93); w.geometry = new THREE.CircleGeometry(k === 'meghna' ? 1.98 : 1.72, 48).rotateX(-PI / 2); w.position.y = -0.1;
    const r = M.rng(i * 17 + 3);
    if (k === 'sundarbans') { [[-1.35, -0.7, 1], [-0.55, -1.35, 1.1], [0.5, -1.2, 1], [1.4, -0.55, 1.05], [-1.6, 0.3, 0.8], [1.65, 0.45, 0.8], [0, -0.45, 0.85]].forEach((q, j) => M.mangrove(g, [q[0], -0.12, q[1]], q[2], j + 1)); for (let j = 0; j < 26; j++) { const q = r() * 6.283, d = 0.9 + r() * 1.1; add(g, new THREE.ConeGeometry(0.025, 0.2, 5), C.wood2, [Math.cos(q) * d, -0.03, Math.sin(q) * d * 0.8]); } }
    if (k === 'meghna') { M.boat(g, [-0.35, -0.05, -0.35], 0.3, 0.92); M.boat(g, [0.95, -0.05, -1.15], -0.4, 0.55); M.tree(g, [-1.8, -0.15, -1.0], 0.75, 3); M.tree(g, [1.95, -0.15, 0.2], 0.6, 6); const net = add(g, new THREE.CylinderGeometry(0.06, 0.62, 0.5, 18, 3, true), mat(0xf6ead2, { wireframe: true }), [0.95, 0.2, 0.55], [0, 0, 0], 1, 0); net.userData.n = 1; for (let j = 0; j < 7; j++) add(g, ball(0.06, 1), C.red, [-1.2 + j * 0.3, -0.05, 1.05 + Math.sin(j) * 0.1]); }
    if (k === 'sylhet') { [[-1.55, -0.85, 1], [1.3, -1.15, 1.1], [-0.2, -1.7, 0.95]].forEach((q, j) => M.tree(g, [q[0], -0.16, q[1]], q[2], j + 3)); for (let j = 0; j < 12; j++) { const q = r() * 6.283, d = 0.5 + r() * 1.05; M.lily(g, [Math.cos(q) * d, -0.06, Math.sin(q) * d], j % 3 === 0); } M.reeds(g, [1.75, -0.2, 0.2], 10, 2); M.reeds(g, [-1.8, -0.2, 0.5], 9, 7); hut(g, [0.55, -0.12, -1.35], 0.2, 0.62); M.boat(g, [-0.5, -0.05, -0.4], -0.5, 0.5); }
    g.userData.s = new M.School(g, [0, 1, 2, 3].map(j => { const m = fish(['small', 'pabda', 'hilsa', 'carp'][(j + i) % 4], { speed: 8 }); m.scale.setScalar(0.27); return { mesh: m, c: [0, 0.02, 0.45], rx: 1.0, rz: 0.55, speed: 0.4, offset: j * 1.6 }; }));
  });
  let st = 0, ang = 0;
  return {
    steps: [0, 1, 2].map(() => cam([0, 0.1, 2.3], 13.2, 0, 1.05)), enter(i, now) { st = i; const goal = -i * PI * 2 / 3; while (goal - ang > PI) ang += PI * 2; while (goal - ang < -PI) ang -= PI * 2; if (now) ang = goal; },
    update(t, dt) { M.tick(t); const goal = -st * PI * 2 / 3; ang = dt ? ang + (goal - ang) * (1 - Math.exp(-2.6 * dt)) : goal; ring.rotation.y = ang; isl.forEach((g, i) => { g.position.y = Math.sin(t * 0.8 + i * 2) * 0.05 + (i === st ? 0.22 : -0.3); g.userData.s.update(t); }); }
  };
}

// ---------- protein and ligand
export function protein(scene) {
  lights(scene, { span: 5, power: 2.4 }); const g = group(scene), m = new THREE.Mesh(M.blob(1.75, 23), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42 })); m.castShadow = m.receiveShadow = true; g.add(m);
  const l = M.ligand(scene, 0.92), dir = V(1, 0.12, 0.3).normalize(); let st = 0, d = 3.6; add(scene, cyl(2.5, 2.7, 0.2, 60), 0x1d4753, [0, -2.45, 0]);
  const leaf = group(scene, [-2.6, -2.35, 0.8]); for (let i = 0; i < 7; i++) add(leaf, tube([[0, 0, 0], [(i - 3) * 0.12, 1.1, 0.05], [(i - 3) * 0.32, 1.7 - Math.abs(i - 3) * 0.12, 0.2]], 0.035, 14), i % 2 ? C.grass2 : C.grass, [0, 0, 0], [0, i, 0]);
  const wat = Array.from({ length: 34 }, (_, i) => { const r = M.rng(i * 91 + 7), e = add(scene, ball(0.06, 1), glass(0x9fe3f2, 0.8), [0, 0, 0], [0, 0, 0], 1, 0); return [e, V(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(2.2 + r() * 1.1), r() * 6]; });
  return {
    steps: [cam([0.5, -0.1, 0], 11.4, 0.35, 1.3), cam([0.9, 0.05, 0.3], 7.8, 0.85, 1.3), cam([0.1, -0.1, 0], 10.4, 0.2, 1.24)], enter(i, now) { st = i; if (now) d = i ? 1.5 : 3; },
    update(t, dt) { const goal = st ? 1.5 : 2.75 + Math.sin(t * 0.9) * 0.35; d = dt ? d + (goal - d) * (1 - Math.exp(-2.2 * dt)) : goal; const j = st === 2 ? 0.05 : 0.012; l.position.copy(dir).multiplyScalar(d); l.position.x += Math.sin(t * 7) * j - 0.35; l.position.y += Math.cos(t * 6.1) * j; l.rotation.set(Math.sin(t * 0.7) * (st ? 0.1 : 0.7), 0.5 + Math.sin(t * 0.5) * (st ? 0.08 : 0.6), 0.2); const b = 1 + (st === 2 ? Math.sin(t * 3.1) * 0.018 : 0); m.scale.set(b, 2 - b, b); wat.forEach(([e, v, o]) => { e.visible = st === 2; e.position.copy(v).multiplyScalar(1 + Math.sin(t * 1.6 + o) * 0.07); e.position.applyAxisAngle(V(0, 1, 0), t * 0.12); }); }
  };
}

// ---------- pabda: gut bacteria and screening tubes
export function pabda(scene) {
  lights(scene, { span: 7 }); const g = group(scene); add(g, box(9.6, 0.3, 5.4, 0.14), 0xdfe9e6, [0, -0.2, 0]);
  const tank = group(g, [-2.5, 0, -0.55]); add(tank, box(4, 0.12, 2.5), C.slate, [0, 0.06, 0]); add(tank, new THREE.BoxGeometry(3.9, 2, 2.4), glass(0xe5fbff, 0.16), [0, 1.12, 0], [0, 0, 0], 1, 0); add(tank, new THREE.BoxGeometry(3.8, 1.62, 2.3), mat(C.river, { transparent: true, opacity: 0.34, depthWrite: false }), [0, 0.93, 0], [0, 0, 0], 1, 0); add(tank, box(3.75, 0.16, 2.25), C.bed, [0, 0.2, 0]);
  for (const [x, z] of [[-1.95, -1.2], [1.95, -1.2], [-1.95, 1.2], [1.95, 1.2]]) add(tank, box(0.06, 2.05, 0.06, 0.02), C.steel, [x, 1.1, z]); M.reeds(tank, [-1.4, 0.25, -0.7], 8, 5); M.reeds(tank, [1.45, 0.25, -0.5], 7, 9);
  const s = new M.School(tank, [0, 1, 2, 3].map(i => { const m = fish('pabda', { speed: 5.5 }); m.scale.setScalar(0.62); return { mesh: m, c: [0, 0.65 + i * 0.27, 0.05], rx: 0.95, rz: 0.55, speed: i % 2 ? 0.3 : -0.27, offset: i * 1.7 }; })), bub = bubbles(tank, 10, [3, 1.3, 1.6, 0.35]);
  const tubes = [], rk = group(g, [2.35, 0, 0.6]); add(rk, box(3.7, 0.12, 0.9), C.wood, [0, 0.62, 0]); add(rk, box(3.7, 0.12, 0.9), C.wood, [0, 0.06, 0]); for (const x of [-1.8, 1.8]) add(rk, box(0.12, 0.7, 0.9), C.wood2, [x, 0.36, 0]);
  for (let i = 0; i < 6; i++) { const x = -1.45 + i * 0.58; add(rk, cap(0.2, 1.25), glass(0xf4ffff, 0.36), [x, 0.95, 0]); const lq = add(rk, cap(0.165, 0.78), new THREE.MeshStandardMaterial({ color: 0xf3e3a6, roughness: 0.25, transparent: true, opacity: 0.85 }), [x, 0.7, 0]); add(rk, cyl(0.21, 0.21, 0.16, 20), [C.red, C.blue, C.turmeric][i % 3], [x, 1.8, 0]); tubes.push(lq.material); }
  const bugs = Array.from({ length: 9 }, (_, i) => M.rod(g, [0, 0, 0], [C.mint, C.turmeric, C.violet][i % 3], { flagella: i % 3 === 1, s: 0.55 })), pl = M.petri(g, [0.2, 0, 1.75], 0.8, 0xf0dca8); M.rng(3); for (let i = 0; i < 14; i++) add(pl, new THREE.SphereGeometry(0.055, 12, 8, 0, 6.3, 0, PI / 2), [0xfffbe9, 0xf2b13c, 0xffffff][i % 3], [Math.cos(i * 2.4) * (0.12 + i * 0.04), 0.19, Math.sin(i * 2.4) * (0.12 + i * 0.04)]);
  let st = 0; const tint = [new THREE.Color(0xf3e3a6), new THREE.Color(0xb9c56a), new THREE.Color(0xe7a56f), new THREE.Color(0xfff3cd)];
  return {
    steps: [cam([-0.1, 0.65, 0], 13.8, 0.12, 1.12), cam([1.6, 0.85, 0.5], 9.2, 0.16, 1.18), cam([2.0, 0.85, 0.5], 8.4, -0.18, 1.2), cam([2.1, 0.9, 0.5], 8, 0.28, 1.24)], enter(i) { st = i; },
    update(t, dt) { M.tick(t); s.update(t); bub(t); tubes.forEach((m, i) => { m.color.lerp(tint[st], dt ? 0.05 : 1); m.opacity = 0.85; }); bugs.forEach((e, i) => { const a = t * 0.35 + i * 0.7; e.position.set(2.3 + Math.cos(a) * (1.0 + (i % 3) * 0.35), 2.65 + Math.sin(a * 1.7 + i) * 0.28, 0.4 + Math.sin(a) * 0.7); e.rotation.y = -a - PI / 2; }); }
  };
}

// ---------- eight stages on a rising path
export function path(scene) {
  const L = lights(scene, { span: 6, hemi: 1.6 }); const N = 8, R = 2.9, H = 1.55, da = 0.82, spin = [];
  const at = i => [Math.sin(i * da) * R, i * H, Math.cos(i * da) * R];
  const pts = []; for (let i = -0.6; i <= N - 0.4; i += 0.2) { const p = at(i); pts.push([p[0], p[1] - 0.26, p[2]]); } add(scene, tube(pts, 0.085, 220), mat(C.river, { roughness: 0.25 }));
  const tops = [0x5b7fd0, C.leaf, C.river, C.turmeric, 0xd9b98a, C.grass, C.violet, C.red], discs = [];
  for (let i = 0; i < N; i++) {
    const g = group(scene, at(i), i * da); add(g, cyl(1.12, 0.92, 0.3, 48), C.soil, [0, -0.25, 0]); discs.push(add(g, cyl(1.14, 1.12, 0.12, 48), tops[i], [0, -0.05, 0])); const o = group(g, [0, 0, 0]); spin.push(o);
    if (i === 0) { const b = new THREE.Mesh(M.blob(0.55, 23, 4), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45 })); b.castShadow = true; b.position.y = 0.72; o.add(b); M.ligand(o, 0.4).position.set(0.62, 0.85, 0.2); }
    if (i === 1) { add(o, ball(0.52, 3), 0x3f9fc4, [0, 0.72, 0]); for (const [a, b, s] of [[0.4, 0.5, 0.3], [2.3, -0.2, 0.34], [4, 0.6, 0.26], [5.2, -0.5, 0.24], [3.2, 1.1, 0.2]]) add(o, ball(s, 2), C.leaf, [Math.cos(a) * Math.cos(b) * 0.33, 0.72 + Math.sin(b) * 0.33, Math.sin(a) * Math.cos(b) * 0.33]); M.tree(o, [0.75, 0, 0.3], 0.45, 2); }
    if (i === 2) { const h = M.helix(o, { len: 1.7, n: 12, r: 0.24, turn: 0.6 }); h.rotation.z = PI / 2; h.position.set(-0.45, 0.98, 0); const f = fish('hilsa'); f.scale.setScalar(0.48); f.position.set(0.3, 0.72, 0.1); o.add(f); }
    if (i === 3) { M.person(o, [-0.42, 0, 0], 0.5, { s: 0.68, cloth: C.leaf2, shirt: C.cream }); M.person(o, [0.45, 0, -0.1], -0.5, { s: 0.64, cloth: 0xb5487a, shirt: C.turmeric, scarf: C.red }); add(o, box(0.5, 0.06, 0.36, 0.02), C.red, [0, 0.1, 0.55], [0, 0.3, 0]); add(o, box(0.46, 0.05, 0.33, 0.02), C.cream, [0.02, 0.16, 0.55], [0, 0.1, 0]); }
    if (i === 4) { hut(o, [-0.4, 0, -0.25], 0.3, 0.68); const c = M.clipboard(o, [0.45, 0.5, 0.35], -0.3, 0.62); c.position.y = 0.5; }
    if (i === 5) { ['carp', 'small', 'pabda', 'hilsa'].forEach((k, j) => { const f = fish(k); f.scale.setScalar(0.42); f.position.set((j % 2 - 0.5) * 0.55, 0.42 + j * 0.27, (j % 2 ? 0.2 : -0.15)); f.rotation.y = j % 2 ? PI : 0; o.add(f); }); }
    if (i === 6) { add(o, tube([[-0.8, 0.95, 0], [-0.3, 1.15, 0.15], [0.1, 0.8, 0], [-0.35, 0.5, -0.1], [0.25, 0.35, 0.1], [0.8, 0.6, 0]], 0.17, 60), glass(0xf0a59a, 0.55)); [[-0.5, 1.06, 0.1], [0.08, 0.84, 0], [-0.24, 0.52, -0.05], [0.5, 0.45, 0.05]].forEach((p, j) => M.rod(o, p, [C.mint, C.turmeric, C.red, C.violet][j], { s: 0.42, flagella: false, rz: j })); }
    if (i === 7) { const p = xld(o, [0, 0.12, 0], { seed: 31 }); p.scale.setScalar(0.48); p.rotation.x = 0.35; const f = fish('hilsa'); f.scale.setScalar(0.42); f.position.set(0, 1.2, -0.2); o.add(f); }
  }
  let st = 0;
  return {
    steps: Array.from({ length: N }, (_, i) => { const p = at(i); return cam([p[0] * 0.72, p[1] + 0.1, p[2] * 0.72], 11.4, i * da, 1.16); }), enter(i) { st = i; const p = at(i); L.sun.position.set(p[0] + Math.sin(i * da - 0.6) * 8, p[1] + 10, p[2] + Math.cos(i * da - 0.6) * 8); L.sun.target.position.set(...p); },
    update(t, dt) { M.tick(t); spin.forEach((o, i) => { o.rotation.y = Math.sin(t * 0.5 + i) * 0.35; const s = i === st ? 1.08 : 0.82; o.scale.setScalar(dt ? o.scale.x + (s - o.scale.x) * Math.min(1, dt * 4) : s); }); }
  };
}

// ---------- full-page station and plates for the thesis page
export function station(scene) { lights(scene, { span: 7, hemi: 1.3 }); buildStation(scene); return { ids: Object.keys(STATION_CAM), steps: Object.values(STATION_CAM), update(t) { M.tick(t); } }; }
export function xldScene(scene) {
  lights(scene, { span: 4 }); const p = xld(scene, [0, 0, 0]), k = p.userData.kinds, api = { pick: null }; const all = Object.entries(k).flatMap(([n, l]) => l.map(c => [n, c]));
  return Object.assign(api, { steps: [cam([0, 0.1, 0], 8.2, 0.2, 0.62)], update(t, dt) { all.forEach(([n, c], i) => { const s = !api.pick ? 1 : n === api.pick ? 1.55 + Math.sin(t * 3 + i) * 0.08 : 0.5; c.scale.setScalar(dt ? c.scale.x + (s - c.scale.x) * Math.min(1, dt * 6) : s); }); } });
}
export function mhScene(scene) {
  lights(scene, { span: 4 }); const p = mhPlate(scene, [0, 0, 0]), d = p.userData.discs, api = { pick: 'AMP' };
  return Object.assign(api, { steps: [cam([0, 0.1, 0], 8.2, -0.2, 0.62)], update(t) { for (const n of ['AMP', 'TE']) { const on = api.pick === n || api.pick === 'MDR'; d[n].position.y = 0.245 + (on ? 0.1 + Math.sin(t * 2.4) * 0.04 : 0); d[n].scale.set(on ? 1.25 : 1, 1, on ? 1.25 : 1); } } });
}
