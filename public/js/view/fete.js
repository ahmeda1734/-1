// What dresses the banks of the first three chapters: carpets on their poles, melons, sunflowers, a dovecote, flamingos, lanterns, and
// the birds that fly low over the water. Shapes only; land.js says where they stand.
import * as THREE from 'three';
import { clamp, dice, mix } from '../../shared/river.js';
import { C, TAU, aged, at, join, pole, rope, skin, slab, turned } from './shapes.js';
import { flag, plain } from './build.js';
import { AIR, dress } from './look.js';

const WEAVE = [['#a8261c', '#d9a42c', '#1f7f7a', '#f1e4c8'], ['#17605f', '#f1e4c8', '#c23a22', '#d9a42c'], ['#7c1f2b', '#e0a94a', '#efe2c4', '#2f9a94'], ['#c9852a', '#8f2418', '#1f6f6c', '#f4ead2']];
/** a woven carpet out in the sun, its front to +z */
export function carpet(roll, { w = 2.3, h = 1.5, y = 1.95 } = {}) {
  const [a, b, c, d] = WEAVE[Math.floor(roll() * 4)], l = -w / 2, r = w / 2, u = y - h, m = (y + u) / 2, quad = (e, z, tone) => flag([[l + e, u + e, z], [r - e, u + e, z], [r - e, y - e * 0.8, z], [l + e, y - e * 0.8, z]], tone), out = [quad(0, 0.06, a), quad(0.12, 0.09, b), quad(0.2, 0.12, a), pole([l - 0.35, y, 0.02], [r + 0.35, y, 0.02], 0.045, 0.045, 'bark', '#8a6a4a', 5)];
  for (const s of [l - 0.25, r + 0.25]) out.push(pole([s, -0.4, 0], [s, y + 0.14, 0], 0.055, 0.045, 'bark', '#7c5e42', 5));
  for (let i = 0; i < 3; i++) { const x = mix(l + 0.1, r - 0.1, (i + 0.5) / 3), q = w * 0.125, v = h * 0.29; for (const [k, z, tone] of [[1, 0.15, i % 2 ? c : d], [0.5, 0.18, i % 2 ? b : a]]) out.push(flag([[x - q * k, m, z], [x, m - v * k, z], [x + q * k, m, z], [x, m + v * k, z]], tone)); }
  for (let i = 0; i < 9; i++) { const x = mix(l + 0.06, r - 0.06, i / 8); out.push(flag([[x - 0.035, u, 0.06], [x + 0.035, u, 0.06], [x, u - 0.14, 0.06]], '#f1e4c8')); } return out;
}
/** a heap of water melons, two of them already cut open */
export function melons(roll, n = 9) {
  const rind = (q) => C(Math.sin(q.x * 31 + q.z * 23) > 0.1 ? '#2f6b35' : '#8db152'), out = []; for (let i = 0; i < n; i++) { const top = i > 5, a = (i / (top ? n - 6 : 6)) * TAU + (top ? 0.5 : 0), r = top ? 0.24 : 0.5; out.push(at(skin(new THREE.SphereGeometry(0.25, 8, 6), 'cloth', rind), Math.cos(a) * r, top ? 0.58 : 0.2, Math.sin(a) * r, roll() * 3, roll() * 3, 0, [1, 0.9, 1.12])); }
  for (const [x, z, t] of [[0.95, 0.35, 0.7], [-0.8, 0.62, -0.5]]) out.push(turned([[0, 0.03], [0.2, 0.03], [0.205, 0.028], [0.25, 0.02], [0.25, -0.05], [0.16, -0.2], [0, -0.25]], 'cloth', (q) => C(Math.hypot(q.x, q.z) < 0.203 && q.y > 0 ? '#e5372c' : q.y > 0 ? '#f1f0cf' : '#2f6b35'), 11, x, 0.2, z, 0.75, t, 0)); return out;
}
/** a tower of mud for pigeons: rows of holes, a peg before each, and those who live there */
export function dovecote(roll) {
  const out = [turned([[2.1, -1.2], [2, 0.4], [1.74, 4.2], [1.5, 6.6], [1.66, 6.7], [1.66, 7], [1.2, 7.15], [0.66, 8.3], [0, 8.8]], 'adobe', aged('#d9ae78', '#8d6844', -1, 5, 0.5), 18), slab(0.9, 1.7, 0.16, 'plank', '#2f8d86', 0, 0.8, 1.96, -0.07)];
  for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { const y = 2.7 + r * 1.02, R = mix(2.02, 1.5, y / 6.6), a = ((i + (r % 2) / 2) / 9) * TAU, sx = Math.sin(a), sz = Math.cos(a); out.push(slab(0.26, 0.34, 0.14, 'adobe', '#3c2a1e', sx * R, y, sz * R, 0, a, 0), pole([sx * R, y - 0.28, sz * R], [sx * (R + 0.45), y - 0.25, sz * (R + 0.45)], 0.03, 0.025, 'bark', '#6a4a34', 4)); if (roll() < 0.3) out.push(at(skin(new THREE.SphereGeometry(0.12, 6, 5), 'cloth', '#f4efe4'), sx * (R + 0.32), y - 0.13, sz * (R + 0.32), 0, a + 1.4, 0, [0.8, 0.85, 1.6])); }
  for (let i = 0; i < 5; i++) { const a = i * 1.5 + 0.4; out.push(at(skin(new THREE.SphereGeometry(0.13, 6, 5), 'cloth', i % 3 ? '#f4efe4' : '#9fb0b4'), Math.sin(a) * 1.5, 7.14, Math.cos(a) * 1.5, 0, a, 0, [0.8, 0.9, 1.6])); } return out;
}
/** three sunflowers; radius about 0.6 */
export function sunflowers(seed) {
  const roll = dice(seed * 41 + 3), out = []; for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + roll(), r = 0.2 + roll() * 0.35, x = Math.cos(a) * r, z = Math.sin(a) * r, h = 1.1 + roll() * 0.7, f = roll() * 1.8 - 0.9; out.push(pole([x, -0.15, z], [x, h, z], 0.024, 0.018, 'cloth', '#5f8136', 4));
    out.push(turned([[0, 0.05], [0.125, 0.055], [0.13, 0.056], [0.34, 0.02], [0, -0.06]], 'cloth', (q) => C(Math.hypot(q.x, q.z) < 0.128 ? (q.y > 0 ? '#4a2d18' : '#6f8f3a') : '#f5b51f'), 10, x, h, z + 0.05, 0.8, f, 0)); for (const k of [0.35, 0.62]) { const b = roll() * TAU, c = Math.cos(b), s = Math.sin(b), y = h * k; out.push(flag([[x, y, z], [x + c * 0.2 - s * 0.1, y + 0.1, z + s * 0.2 + c * 0.1], [x + c * 0.42, y - 0.02, z + s * 0.42], [x + c * 0.2 + s * 0.1, y + 0.1, z + s * 0.2 - c * 0.1]], '#6f9a3d')); } } return join(out);
}
/** a flamingo on one leg */
export function flamingo(roll) {
  const pink = ['#f4a3b4', '#ef8fa6', '#f7bcc4'][Math.floor(roll() * 3)], low = roll() < 0.35, neck = low ? [[0, 1.0, 0.2], [0, 1.02, 0.46], [0, 0.66, 0.62], [0, 0.3, 0.6]] : [[0, 1.0, 0.2], [0, 1.12, 0.42], [0, 1.46, 0.3], [0, 1.72, 0.36], [0, 1.74, 0.52]], [, hy, hz] = neck.at(-1);
  return [pole([0.04, -0.4, 0], [0.03, 0.86, 0], 0.018, 0.018, 'cloth', '#e0647e', 4), at(skin(new THREE.SphereGeometry(0.2, 8, 6), 'cloth', (q) => C(pink).lerp(C('#d9506c'), clamp(-q.z * 2.4))), 0, 0.98, -0.02, 0.16, 0, 0, [0.8, 0.86, 1.6]), rope(neck, 0.042, 'cloth', pink, { sides: 5, steps: 9 }), at(skin(new THREE.ConeGeometry(0.045, 0.2, 5), 'cloth', '#3a2a2c'), 0, hy - 0.06, hz + 0.08, low ? 2.9 : 2.3)];
}
/** a lantern on a pole in the shallow water; side: where its arm points (-1, 1) */
export function lantern(glow, side, tall = 2.6) { const x = side * 0.5; glow.push(at(plain(new THREE.OctahedronGeometry(0.17, 1), '#ffd58a'), x, tall - 0.5, 0)); return [pole([0, -1.6, 0], [0, tall, 0], 0.06, 0.045, 'bark', '#6a4f38', 6), pole([-side * 0.12, tall - 0.1, 0], [x + side * 0.1, tall, 0], 0.035, 0.03, 'bark', '#6a4f38', 4), turned([[0.02, 0.2], [0.21, 0.02], [0.19, 0]], 'rust', '#24474c', 7, x, tall - 0.33, 0), turned([[0.17, 0], [0.17, 0.05], [0, 0.06]], 'rust', '#24474c', 7, x, tall - 0.75, 0)]; }

/** A few birds that cross the river low before the raft, in a wedge; they come again and again. kind: egret, flamingo, kite */
export class Birds {
  constructor(group, kind) {
    const [tone, tip, size, beat, n] = { egret: ['#fbf8ef', '#e9e2d0', 1, 7, 9], flamingo: ['#f59db2', '#3a2a33', 1.3, 6, 9], kite: ['#4a342a', '#241a18', 1.5, 2.6, 4] }[kind], p = [], c = [], a = C(tone), b = C(tip), put = (q, m) => { p.push(...q); c.push(m.r, m.g, m.b); };
    for (const s of [-1, 1]) { const A = [0, 0.02, 0.16], B = [0, 0.02, -0.14], D = [s * 0.55, 0.05, 0.14], E = [s * 0.5, 0.05, -0.12], F = [s * 1.05, 0, -0.06]; for (const [q, m] of [[A, a], [D, a], [B, a], [B, a], [D, a], [E, a], [D, a], [F, b], [E, b]]) put(q, m); }
    const long = kind === 'kite' ? 0.3 : 0.62; for (const q of [[0.07, 0, 0.1], [-0.07, 0, 0.1], [0, 0.03, long], [0.08, 0, 0.1], [-0.08, 0, 0.1], [0, 0, -0.5], [0, 0.09, 0.05], [0.08, 0, 0.1], [0, 0, -0.5], [0, 0.09, 0.05], [-0.08, 0, 0.1], [0, 0, -0.5]]) put(q, a); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    const m = dress(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), `wings ${kind}`, (s) => { s.uniforms.uTime = AIR.uTime; s.vertexShader = `uniform float uTime;\n${s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\nfloat far=abs(position.x);transformed.y+=(sin(uTime*${beat.toFixed(1)}+float(gl_InstanceID)*1.3-far*1.1)*.62+.12)*far;`)}`; s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;'); });
    this.mesh = new THREE.InstancedMesh(g, m, n); this.mesh.frustumCulled = false; this.mesh.castShadow = false; group.add(this.mesh); Object.assign(this, { n, size, kind, m4: new THREE.Matrix4(), e: new THREE.Euler(), q: new THREE.Quaternion(), v: new THREE.Vector3(), one: new THREE.Vector3() });
  }
  /** t: seconds; s: where the raft is */
  show(t, s, river) {
    const long = this.kind === 'kite' ? 26 : 19, turn = Math.floor(t / long), u = t / long - turn, way = turn % 2 ? 1 : -1, P = (k) => { const q = Math.min(river.to - 2, s + 66 - 88 * k), o = river.put(q, way * mix(-27, 25, k), {}); return [o.x, river.high(q), -o.y]; }, [x, y, z] = P(u), [x1, , z1] = P(u + 0.01), yaw = Math.atan2(x1 - x, z1 - z), c = Math.cos(yaw), d = Math.sin(yaw);
    for (let i = 0; i < this.n; i++) { const row = Math.ceil(i / 2), e = i % 2 ? 1 : -1, a = e * row * 1.75, b = -row * 1.5, up = (this.kind === 'kite' ? 9 : 5.6) + Math.sin(t * 0.9 + i) * 0.35 + row * 0.12; this.m4.compose(this.v.set(x + a * c + b * d, y + up, z - a * d + b * c), this.q.setFromEuler(this.e.set(0, yaw, 0)), this.one.setScalar(this.size)); this.mesh.setMatrixAt(i, this.m4); } this.mesh.instanceMatrix.needsUpdate = true;
  }
}

/** a small house cut into the cliff, its front to +z, its foot at 0: light behind door and window, a carpet over the sill */
export function rockHouse(roll, glow) {
  const tone = ['#dca876', '#cf9866', '#e4b788'][Math.floor(roll() * 3)], wood = ['#2f8d86', '#3f74a6', '#7a4d2e'][Math.floor(roll() * 3)], w = 2.9 + roll() * 0.9, out = [slab(w, 2.6, 1.1, 'adobe', aged(tone, '#8a5638', -0.2, 1.5, 0.5), 0, 1.3, -0.4), slab(w + 0.3, 0.2, 1.35, 'adobe', tone, 0, 2.68, -0.38)];
  for (let i = 0; i < 5; i++) { const x = mix(-w / 2 + 0.25, w / 2 - 0.25, i / 4); out.push(pole([x, 2.34, 0], [x, 2.34, 0.46], 0.065, 0.055, 'bark', '#6a4a34', 5)); }
  for (const [x, y, a, b] of [[-w * 0.24, 0.84, 0.74, 1.55], [w * 0.23, 1.28, 0.8, 0.86]]) { glow.push(at(plain(new THREE.BoxGeometry(a, b, 0.04), '#ffb557'), x, y, 0.17)); for (const s of [-1, 1]) out.push(slab(0.1, b + 0.2, 0.14, 'plank', wood, x + s * (a / 2 + 0.03), y, 0.2), slab(a + 0.16, 0.1, 0.14, 'plank', wood, x, y + s * (b / 2 + 0.05), 0.2)); out.push(slab(0.05, b, 0.07, 'plank', wood, x, y, 0.21)); }
  const [c, d, e] = WEAVE[Math.floor(roll() * 4)], x = w * 0.23; for (const [k, z, t] of [[0, 0.36, c], [0.09, 0.39, d], [0.16, 0.42, e]]) out.push(flag([[x - 0.52 + k, 0.02 + k, z], [x + 0.52 - k, 0.02 + k, z], [x + 0.52 - k, 0.8 - k * 0.6, z], [x - 0.52 + k, 0.8 - k * 0.6, z]], t)); out.push(slab(1.2, 0.08, 0.34, 'plank', wood, x, 0.82, 0.3)); return out;
}
/** Paper kites over the palms, each with its tail: one call for all of them. list: [{ x, y, z, r, tone }] */
export function kites(group, list) {
  const p = [], c = [], put = (q, k) => { p.push(...q); c.push(k, k, k); }, top = [0, 1.1, 0], low = [0, -1.5, 0], l = [-0.95, 0.15, 0.06], r = [0.95, 0.15, 0.06], mid = [0, 0.15, 0];
  for (const [a, b, k] of [[top, l, 1], [l, low, 0.55], [low, r, 1], [r, top, 0.55]]) for (const q of [a, b, mid]) put(q, k); for (let i = 0; i < 6; i++) { const y = -1.75 - i * 0.42, w = 0.24 - i * 0.02; for (const s of [-1, 1]) for (const q of [[0, y, 0], [s * w, y + 0.13, 0], [s * w, y - 0.13, 0]]) put(q, i % 2 ? 0.5 : 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  const m = dress(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'kites', (s) => { s.uniforms.uTime = AIR.uTime; s.vertexShader = `uniform float uTime;\n${s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat who=float(gl_InstanceID)*1.9,tail=max(0.,-1.5-position.y);transformed.x+=sin(uTime*2.6+who+tail*1.6)*tail*.3+sin(uTime*.7+who)*1.3;transformed.y+=sin(uTime*.9+who*1.7)*.8;transformed.z+=tail*.35;')}`; s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;'); });
  const mesh = new THREE.InstancedMesh(g, m, list.length), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1.35, 1.35, 1.35), v = new THREE.Vector3(), tint = new THREE.Color(); list.forEach((k, i) => { mesh.setMatrixAt(i, m4.compose(v.set(k.x, k.y, k.z), q4.setFromEuler(e.set(0.35, k.r, (i % 3 - 1) * 0.22, 'YXZ')), one)); mesh.setColorAt(i, tint.set(k.tone)); }); mesh.frustumCulled = false; group.add(mesh); return mesh;
}
/** warm bulbs along a rope between two points, hanging as deep as the flags do */
export function bulbs(a, b, low, n = 9) { const out = []; for (let i = 1; i <= n; i++) { const t = i / (n + 1); out.push(at(plain(new THREE.OctahedronGeometry(0.12, 1), '#ffd58a'), mix(a[0], b[0], t), mix(a[1], b[1], t) - low * 4 * t * (1 - t) + 0.02, mix(a[2], b[2], t))); } return out; }
