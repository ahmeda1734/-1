// The story, as places down the river. A chapter is a list of pieces; everything in a piece stands at metres from the piece's own beginning
// and d metres to the right of the river's middle. The beans are laid along the best way by themselves.
import { River, wayThrough, dice } from './river.js';

const pier = (at, d, r = 1.2, look = 'stone') => ({ k: 'pier', at, d, r, look });
const rock = (at, d, r = 1.1) => ({ k: 'rock', at, d, r });
const stake = (at, d) => ({ k: 'stake', at, d, r: 0.34 });
/** a palm trunk full of nails */
const burr = (at, d) => ({ k: 'burr', at, d, r: 0.72 });
const food = (at, d, kind) => ({ k: 'food', at, d, kind });
/** a springboard and the roller full of spikes behind it; `more` rollers one after the other */
const hop = (at, { d = 0, w = 3.4, far = 5.7, more = 1 } = {}) => [{ k: 'ramp', at, d, w }, ...Array.from({ length: more }, (_, i) => ({ k: 'bar', at: at + far + i * 1.9 }))];
/** a springboard, and behind it nothing for `len` metres */
const jump = (at, len, { d = 0, w = 3.4 } = {}) => [{ k: 'ramp', at, d, w, need: 3.2 + len * 0.36 }, { k: 'pit', at: at + 1.3, len }];
const belt = (at, dir, v, gap, at0 = 0) => ({ k: 'belt', at, dir, v, gap, at0 }), ship = (at, v, at0 = 0, A = 8, long = 2.7) => ({ k: 'ship', at, v, at0, A, long }), fan = (at, v, { d = 0, R = 7, n = 3, at0 = 0 } = {}) => [{ k: 'fan', at, d, R, n, v, at0 }, pier(at, d, 1.3, 'hub')];
const fish = (at, dir, every, at0 = 0, d = 0, w = 15) => ({ k: 'fish', at, dir, every, at0, d, w }), sleepers = (at, d, n) => ({ k: 'duck', at, d, n, asleep: true });
/** a hedge of reeds from one place to another; `dry` lists which clumps are dry (they prick), `weak` ones break when hit fast */
function hedge(at0, d0, at1, d1, { r = 1.05, dry = [], weak = false } = {}) {
  const n = Math.max(1, Math.round(Math.hypot(at1 - at0, d1 - d0) / (r * 1.5))), list = [];
  for (let i = 0; i <= n; i++) list.push({ k: 'reed', at: at0 + ((at1 - at0) * i) / n, d: d0 + ((d1 - d0) * i) / n, r: r * (0.92 + ((i * 7) % 5) * 0.04), ...(dry.includes(i) || dry === 'all' ? { dry: true } : {}), ...(weak ? { weak: true } : {}) });
  return list;
}

/** `half` is half the water's width, `thorns` where iron spikes stick out of a bank ([from, to, side]; -1 left, 1 right), `beans` where beans lie, `hunt` what
 * comes from behind; `rough` how much a knock spills here, `warm` how many seconds the pot stays warm, `toll` what a burst
 * costs, `feed` how much a bean from the river gives back, `suck` how hard an open edge draws the raft over it */
const STORY = [
  {
    id: 1, name: 'استلام الجدر', warm: 460, rough: 1.5, toll: 1.5, look: 'morning',
    course: [
      { len: 22, half: 6.6, run: 0.8, name: 'jetty', beans: [[7, 22]] },
      { len: 42, turn: 80, half: 6.4, run: 1.5, name: 'bend', thorns: [[17, 36, 1]], beans: [[0, 26]] },
      { len: 50, half: 6.6, run: 1.8, name: 'piers', things: [pier(10, -2.7, 1.25), pier(25, 2.8, 1.25), pier(40, -2.5, 1.25)], thorns: [[20, 31, -1], [35, 47, 1]], beans: [[2, 48]] },
      { len: 44, turn: -152, half: 5.8, run: 2.1, name: 'round', thorns: [[6, 41, -1]], beans: [[8, 24]] },
      { len: 22, turn: 6, half: 7, run: 0.9, save: 1, name: 'save1' },
      { len: 14, fall: 1.1, half: 6.6, run: 2.4, bank: 'quay', name: 'weir' },
      { len: 46, turn: 4, half: 6.4, run: 1.7, name: 'wheel', things: [{ k: 'wheel', at: 25, R: 9.4, up: 8, n: 4, v: 0.31 }], beans: [[8, 42]] },
      { len: 40, turn: 42, half: 6.2, run: 2, name: 'grill', things: [{ k: 'fire', at: 20, d: -7.2, r: 9.4 }], thorns: [[9, 32, 1]], beans: [[4, 36]] },
      { len: 24, half: 7, run: 0.9, save: 2, name: 'save2' },
      { len: 50, turn: 104, half: 6.6, run: 1.4, name: 'herd', things: [{ k: 'herd', at: 18, dir: 1, v: 2.1, row: [0, 2.5, 9.6, 12.1], rest: 2.6 }], thorns: [[24, 47, 1]], beans: [[26, 46]] },
      { len: 42, half: 5.8, run: 1.6, bank: 'quay', name: 'mill', things: [{ k: 'saw', at: 13, A: 3.5, v: 1.35 }, { k: 'saw', at: 29, A: 3.5, v: -1.55 }], beans: [[6, 36]] },
      { len: 36, half: 5.8, run: 1.5, bank: 'quay', name: 'check', things: [{ k: 'wall', at: 9, d: -5.4, w: 1.9 }, { k: 'boom', at: 24, zone: 9 }] },
      { len: 22, half: 7, run: 0.9, bank: 'quay', save: 3, name: 'save3' },
      { len: 44, turn: -138, half: 5.4, run: 2.1, bank: 'quay', name: 'twist', thorns: [[9, 37, -1]], beans: [[6, 38]] },
      { len: 32, turn: 62, half: 5.4, run: 2.1, bank: 'quay', name: 'twist2', thorns: [[8, 26, 1]] },
      { len: 58, turn: -40, half: 6, run: 1.9, name: 'hunt', hunt: { kind: 'dredger', at: 1, len: 54, v: 4.2, gap: 13 }, things: [burr(17, -2.3), burr(31, 2.4), burr(45, -2.2)], beans: [[8, 52]] },
      { len: 22, turn: -20, half: 7, run: 0.9, save: 4, name: 'save4' },
      { len: 58, half: 6.4, run: 1.9, name: 'wheels', things: [{ k: 'wheel', at: 17, R: 9.4, up: 8, n: 5, v: 0.33 }, { k: 'wheel', at: 43, R: 9.4, up: 8, n: 5, v: -0.36, at0: 1.4 }], beans: [[4, 56]] },
      { len: 60, turn: 138, half: 5.8, run: 6, drop: 7, bank: 'boulder', name: 'slide', things: [rock(15, -2.9, 1.3), rock(29, 2.7, 1.3), rock(43, -2.4, 1.2)], thorns: [[9, 19, 1], [38, 48, 1]], beans: [[4, 56]] },
      { len: 24, turn: -46, half: 9, run: 1.4, name: 'home' },
    ],
  },
  {
    id: 2, name: 'متاهة الگصب', warm: 480, rough: 1.7, toll: 1, look: 'marsh',
    course: [
      { len: 22, half: 6.6, run: 0.8, edge: 'reed', name: 'gate', beans: [[8, 20]] },
      { len: 34, turn: -84, half: 5.4, run: 1.6, edge: 'reed', name: 'lane', thorns: [[6, 30, -1]], beans: [[2, 30]] },
      { len: 18, half: 5.4, run: 1.8, edge: 'reed', name: 'lane2', things: [burr(10, -3)] },
      { len: 46, turn: 162, half: 5.4, run: 1.8, edge: 'reed', name: 'lane3', thorns: [[6, 42, 1]], beans: [[6, 40]] },
      { len: 60, turn: 4, half: 10.4, run: 1.5, edge: 'reed', name: 'fork', things: [{ k: 'isle', at: 11, len: 37, d0: -1.2, d1: -1.4, w: 2.4, look: 'reed' }, stake(27, -9.9), { k: 'whirl', at: 30, d: 5.8, r: 4.4, v: 2.4 }, stake(42, 9.2)], beans: [[8, 48]] },
      { len: 34, turn: -66, half: 6, run: 1.6, edge: 'reed', name: 'burst', things: [food(5, 0, 'lablabi'), ...hedge(24, -6, 24, 6, { r: 0.95, weak: true })] },
      { len: 24, turn: -46, half: 7.2, run: 0.9, edge: 'reed', save: 1, name: 'save1' },
      { len: 56, turn: -52, half: 5.9, run: 1.9, edge: 'reed', name: 'nets', things: [{ k: 'net', at: 16, every: 5, down: 2.7 }, { k: 'net', at: 40, every: 4.4, down: 2.5, at0: 1.8 }], thorns: [[23, 35, -1], [44, 54, 1]], beans: [[2, 52]] },
      { len: 60, turn: 6, half: 7, run: 1.8, edge: 'mud', name: 'pumps', things: [{ k: 'pump', at: 15, d: -6.8, r: 11, v: 5.9, every: 6, on: 3.5 }, { k: 'pump', at: 42, d: 6.8, r: 11, v: 6.1, every: 5.4, on: 3.4, at0: 2 }], thorns: [[8, 23, -1], [35, 50, 1]], beans: [[4, 54]] },
      { len: 24, turn: 20, half: 7.2, run: 0.9, edge: 'reed', save: 2, name: 'save2' },
      { len: 48, turn: 100, half: 9.8, run: 1.2, edge: 'reed', name: 'rotor', things: [{ k: 'rotor', at: 24, d: -1.6, len: 7.2, w: 1.4, v: 0.82 }], thorns: [[15, 33, -1], [19, 30, 1]] },
      { len: 58, turn: 30, half: 7.8, run: 1.6, edge: 'reed', name: 'boats', things: [{ k: 'boat', at: 11, dir: 1, v: 3.2, every: 5.8, len: 4.6 }, { k: 'boat', at: 28, dir: -1, v: 3.9, every: 5.1, len: 4.6, at0: 1 }, { k: 'boat', at: 45, dir: 1, v: 4.4, every: 4.9, len: 4.6, at0: 2.4 }], thorns: [[13, 26, 1], [30, 43, -1]], beans: [[2, 52]] },
      { len: 24, turn: -4, half: 7.2, run: 0.9, edge: 'reed', save: 3, name: 'save3' },
      { len: 62, turn: -40, half: 6.4, run: 2, edge: 'reed', name: 'hunt', hunt: { kind: 'cutter', at: 1, len: 58, v: 4.6, gap: 13 }, things: [burr(18, 2.5), burr(34, -2.5), burr(50, 2.5)], beans: [[6, 58]] },
      { len: 76, turn: -128, half: 8, run: 2, edge: 'reed', name: 'maze', things: [...hedge(10, -8, 12, 1.5, { dry: [6] }), ...hedge(26, 8, 28, -1.6, { dry: [5, 6] }), ...hedge(43, -8, 45, 1.8, { dry: [5, 6] }), ...hedge(60, 8, 62, -1.8, { dry: [5, 6] }), burr(35.2, 3.6), { k: 'whirl', at: 52, d: -4.4, r: 4.4, v: -2.2 }], beans: [[4, 70]] },
      { len: 24, turn: 20, half: 7.2, run: 0.9, edge: 'reed', save: 4, name: 'save4' },
      { len: 52, turn: 42, half: 5.8, run: 3.5, edge: 'reed', name: 'ducks', things: [{ k: 'duck', at: 6, d: 3, n: 2 }, { k: 'duck', at: 16, d: -3, n: 2 }, stake(14, -3.5), stake(26, 3.5), stake(38, -3.4), stake(48, 3.6)], beans: [[6, 48]] },
      { len: 26, turn: 26, half: 8, run: 1.2, edge: 'reed', name: 'home' },
    ],
  },
  {
    id: 3, name: 'الجسر المكسور', warm: 500, rough: 1.4, look: 'evening',
    course: [
      { len: 20, half: 6.6, run: 1, edge: 'stone', name: 'gorge', beans: [[6, 18]] },
      { len: 54, turn: -78, half: 6.2, run: 4.8, drop: 5, edge: 'stone', name: 'rapids', things: [rock(12, 2.9, 1.3), rock(24, -2.8, 1.4), rock(38, 2.6, 1.3)], thorns: [[33, 45, -1]], beans: [[4, 50]] },
      { len: 16, fall: 1.8, half: 7, run: 2.4, edge: 'stone', name: 'fall' },
      { len: 22, turn: 10, half: 7, run: 0.9, edge: 'stone', save: 1, name: 'save1' },
      { len: 62, turn: 150, half: 6.6, run: 2, edge: 'stone', name: 'crane', things: [{ k: 'swing', at: 16, A: 5.6, v: 1.2, r: 1.15 }, { k: 'swing', at: 33, A: 5.6, v: 1.35, r: 1.15, at0: 1.2 }, { k: 'swing', at: 50, A: 5.6, v: 1.45, r: 1.15, at0: 3.2 }], beans: [[4, 58]] },
      { len: 66, turn: 6, half: 4.6, run: 2.2, edge: 'stone', name: 'flume', open: [[12, 30, 1], [36, 54, -1]], things: [{ k: 'wind', at: 12, len: 42, every: 5, on: 2.2, push: 2.6 }], beans: [[2, 62]] },
      { len: 24, turn: -46, half: 7, run: 0.9, edge: 'stone', save: 2, name: 'save2' },
      { len: 74, turn: -116, half: 5.9, run: 2, edge: 'stone', name: 'tunnel', hunt: { kind: 'flood', at: 3, len: 68, v: 4.1, gap: 13 }, things: [{ k: 'dark', at: 8, len: 60 }, pier(20, -2.1, 1.1, 'brick'), burr(34, 2.7), pier(48, -2.4, 1.1, 'brick'), burr(61, 2.6)], beans: [[4, 70]] },
      { len: 54, turn: 4, half: 6.8, run: 2.4, edge: 'stone', name: 'pontoon', things: [{ k: 'doors', at: 18, every: 5.6, open: 2.7 }, { k: 'doors', at: 40, every: 5, open: 2.5, at0: 2.4 }], thorns: [[24, 33, 1], [24, 33, -1]], beans: [[2, 48]] },
      { len: 24, turn: 32, half: 7, run: 0.9, edge: 'stone', save: 3, name: 'save3' },
      { len: 60, turn: 116, half: 7, run: 1.9, edge: 'stone', name: 'rain', things: [{ k: 'drop', at: 12, d: -2.6, every: 3.6 }, { k: 'drop', at: 18, d: 2.8, every: 3.6, at0: 1.8 }, { k: 'drop', at: 27, d: 0, every: 3.4, at0: 0.6 }, { k: 'drop', at: 36, d: -3.4, every: 3.2, at0: 2 }, { k: 'drop', at: 36, d: 3.4, every: 3.2, at0: 0.4 }, { k: 'drop', at: 47, d: -0.6, every: 3, at0: 1.2 }], beans: [[4, 56]] },
      { len: 46, half: 7, run: 1, edge: 'stone', name: 'leap', things: [food(9, 0, 'bagilla'), { k: 'bridge', at: 31 }] },
      { len: 14, fall: 3, half: 7, run: 2.4, edge: 'stone', name: 'fall2' },
      { len: 20, turn: 10, half: 7, run: 1, edge: 'stone', save: 4, name: 'save4' },
      { len: 78, turn: -140, half: 6, run: 5.6, drop: 9, edge: 'stone', name: 'jaws', things: [{ k: 'jaws', at: 24, every: 3.6, reach: 4.6 }, rock(38, -2.8, 1.2), { k: 'jaws', at: 53, every: 3.4, reach: 4.6, at0: 1.5 }], thorns: [[32, 44, 1], [60, 72, -1]], beans: [[4, 74]] },
      { len: 28, turn: 52, half: 9, run: 1.3, edge: 'mud', name: 'home' },
    ],
  },
  {
    id: 4, name: 'العرس الغلط', warm: 760, rough: 1.5, toll: 0.8, feed: 0.45, suck: 1.5, look: 'night',
    course: [
      { len: 26, half: 7, run: 1, name: 'gate', beans: [[8, 24]] },
      { len: 40, turn: 62, half: 6.4, run: 1.9, bank: 'quay', name: 'lights', thorns: [[13, 34, -1]], beans: [[2, 36]] },
      { len: 26, turn: -10, half: 6.4, run: 2.2, bank: 'quay', name: 'spring', things: [{ k: 'ramp', at: 22.6, d: 0, w: 3.4, need: 4 }], beans: [[4, 18]] },
      { len: 18, fall: 1.4, half: 6.8, run: 2.4, bank: 'quay', name: 'splash' },
      { len: 38, turn: -50, half: 7, run: 1.5, bank: 'quay', name: 'row', things: [belt(20, 1, 1.7, 11.8)], beans: [[4, 34]] },
      { len: 24, turn: -18, half: 7.2, run: 0.9, bank: 'quay', save: 1, name: 'save1' },
      { len: 70, turn: -34, half: 7.4, run: 1.5, bank: 'quay', name: 'gallery', things: [belt(13, 1, 2, 11.2), belt(28, -1, 2.3, 11, 1.3), belt(43, 1, 2.6, 11, 2.2), belt(57, -1, 2.2, 10.6, 0.7)], beans: [[4, 66]] },
      { len: 24, turn: 10, half: 7.2, run: 0.9, bank: 'quay', save: 2, name: 'save2' },
      { len: 64, turn: 100, half: 6.6, run: 1.9, bank: 'quay', name: 'ships', things: [ship(17, 1), ship(45, 1.12, 1.6)], thorns: [[26, 37, -1]], beans: [[4, 60]] },
      { len: 72, half: 9.2, run: 1.3, bank: 'quay', name: 'carousel', things: [...fan(19, 0.6), ...fan(52, -0.66, { at0: 1 })], beans: [[3, 68]] },
      { len: 24, half: 7.2, run: 0.9, bank: 'quay', save: 3, name: 'save3' },
      { len: 68, turn: -112, half: 4.8, run: 2.2, air: true, name: 'rails', open: [[7, 28, -1], [22, 36, 1], [40, 64, -1]], beans: [[3, 64]] },
      { len: 34, half: 5.4, run: 2.2, air: true, name: 'leap1', things: jump(16, 5), beans: [[2, 13]] },
      { len: 24, turn: -6, half: 7.2, run: 0.9, bank: 'quay', save: 4, name: 'save4' },
      { len: 70, turn: 6, half: 11, run: 1.6, bank: 'quay', name: 'fork', things: [{ k: 'isle', at: 10, len: 48, d0: 0.4, d1: -0.4, w: 2.1, look: 'quay' }, { k: 'saw', at: 23, d: -6.4, A: 3, v: 1.2, lane: [-11, -1.8] }, { k: 'saw', at: 43, d: -6.6, A: 3, v: -1.35, lane: [-11, -2.4] }, { k: 'rotor', at: 33, d: 10.6, len: 8, w: 0.9, v: 0.8, lane: [2, 11] }], beans: [[6, 64], [8, 60]] },
      { len: 24, half: 7.2, run: 0.9, bank: 'quay', save: 5, name: 'save5' },
      { len: 84, turn: 122, half: 5.9, run: 2.7, bank: 'quay', name: 'march', things: [{ k: 'march', at: 11, len: 60, v: 3.5, gap: 12 }, burr(28, -2.6), burr(43, 2.6), burr(58, -2.5)], beans: [[2, 80]] },
      { len: 24, half: 7.2, run: 0.9, bank: 'quay', save: 6, name: 'save6' },
      { len: 74, turn: -122, half: 7, run: 3.1, edge: 'reed', name: 'hush', things: [{ k: 'hush', at: 4, len: 66 }, burr(20, -3), burr(37, 3), burr(54, -3), sleepers(12, 5.2, 2), sleepers(25, -5.3, 2), sleepers(40, -5.4, 2), sleepers(54, 5.3, 2), sleepers(67, -5, 1)], beans: [[2, 70]] },
      { len: 24, half: 7.2, run: 0.9, bank: 'quay', save: 7, name: 'save7' },
      { len: 74, turn: 84, half: 6.2, run: 2.2, bank: 'quay', name: 'hunt', hunt: { kind: 'swan', at: 3, len: 86, v: 4.8, gap: 13 }, things: [burr(17, 2.5), burr(35, -2.5), burr(53, 2.5)], beans: [[4, 70]] },
      { len: 36, half: 5.6, run: 2.6, air: true, name: 'leap2', things: jump(16.6, 5.4), beans: [[2, 13]] },
      { len: 24, turn: 8, half: 7.2, run: 0.9, bank: 'quay', save: 8, name: 'save8' },
      { len: 92, turn: -106, half: 6, run: 1.9, bank: 'quay', name: 'horror', things: [{ k: 'dark', at: 7, len: 78, flash: true }, { k: 'jaws', at: 12, every: 3.8, reach: 4.6 }, { k: 'saw', at: 29, A: 3.5, v: 1.5 }, burr(42, -2.6), { k: 'swing', at: 55, A: 5, v: 1.35, r: 1.1 }, burr(67, 2.6), { k: 'jaws', at: 80, every: 3.4, reach: 4.6, at0: 1.2 }], beans: [[4, 88]] },
      { len: 24, half: 7.2, run: 0.9, bank: 'quay', save: 9, name: 'save9' },
      { len: 76, turn: 42, half: 8.4, run: 1.7, bank: 'quay', name: 'pool', things: [fish(11, 1, 3.2), fish(21, -1, 2.9, 1), { k: 'whirl', at: 31, d: -4, r: 4.2, v: 2.2 }, fish(33, 1, 3.1, 0.4, 3, 9), fish(44, -1, 2.7, 1.8), { k: 'whirl', at: 53, d: 4, r: 4.2, v: -2.2 }, fish(56, 1, 2.8, 0.9, -3, 9), { k: 'fire', at: 67, d: 9.6, r: 8.6 }], thorns: [[38, 48, 1]], beans: [[4, 72]] },
      { len: 70, turn: 56, half: 6.4, run: 2.1, bank: 'quay', name: 'double', things: [...hop(13), belt(37, 1, 2.2, 10.8), ...hop(51)], beans: [[2, 10], [25, 48]] },
      { len: 24, half: 7.2, run: 0.9, bank: 'quay', save: 10, name: 'save10' },
      { len: 84, turn: -44, half: 8.8, run: 1.7, air: true, name: 'storm', open: [[8, 22, 1], [8, 22, -1], [32, 52, 1], [32, 52, -1], [63, 77, 1], [63, 77, -1]], things: [ship(15, 1.05, 0, 9.6, 3.2), ...fan(42, 0.72, { at0: 0.5, R: 6.4 }), ship(70, 1.15, 1, 9.6, 3.2)], beans: [[3, 80]] },
      { len: 24, half: 7.2, run: 0.9, bank: 'quay', save: 11, name: 'save11' },
      { len: 60, turn: 76, half: 4.8, run: 2.4, air: true, name: 'rails2', open: [[6, 26, 1], [16, 34, -1], [38, 56, 1]], things: [{ k: 'wind', at: 6, len: 48, every: 4.6, on: 2, push: 1.8 }], beans: [[3, 56]] },
      { len: 56, half: 5.4, run: 2.4, air: true, name: 'leap3', things: [...jump(15, 5.4), ...jump(37, 5.4)], beans: [[2, 12], [24, 34]] },
      { len: 24, half: 7.2, run: 0.9, bank: 'quay', save: 12, name: 'save12' },
      { len: 56, turn: -112, half: 6.2, run: 4.6, drop: 6, air: true, name: 'slide', hunt: { kind: 'swan', at: 3, len: 66, v: 6.2, gap: 13 }, open: [[11, 32, -1]], things: [burr(42, -2.6)], beans: [[4, 52]] },
      { len: 40, half: 6, run: 5, drop: 4, air: true, name: 'slide2', things: jump(14, 6.6), beans: [[2, 11]] },
      { len: 58, turn: 118, half: 6.2, run: 4.8, drop: 6, bank: 'quay', name: 'slide3', thorns: [[8, 24, -1], [34, 50, -1]], things: [burr(29, 2.6)], beans: [[3, 54]] },
      { len: 30, half: 6.4, run: 4.6, drop: 2, bank: 'quay', name: 'last', things: [{ k: 'ramp', at: 26.6, d: 0, w: 4, need: 4 }], beans: [[3, 22]] },
      { len: 18, fall: 3.4, half: 8, run: 2.4, name: 'out' },
      { len: 34, turn: -20, half: 10, run: 1.2, name: 'home' },
    ],
  },
];

/** pieces with things at their metres become a chapter with everything at its place on the map */
export function lay(c) {
  const river = new River({ ...c, things: [] }), things = [], out = { ...c, length: 0 }; let start = 0, id = 0;
  for (const p of c.course) { for (const q of p.things ?? []) things.push({ ...q, id: id++, s: +(start + q.at).toFixed(2), d: q.d ?? 0, ...(p.name ? { in: p.name } : {}) }); start += p.len; }
  out.length = start - 6; out.saves = []; out.gaps = []; out.thorns = []; out.hunts = []; const trails = []; start = 0;
  for (const p of c.course) { if (p.save) out.saves.push({ n: p.save, s: start + p.len * 0.45 }); for (const [a, b, side] of p.open ?? []) out.gaps.push({ from: start + a, to: start + b, side }); for (const q of p.things ?? []) if (q.k === 'pit') for (const side of [-1, 1]) out.gaps.push({ from: start + q.at - 0.3, to: start + q.at + q.len + 0.3, side, pit: true }); for (const [a, b, side] of p.thorns ?? []) out.thorns.push({ from: start + a, to: start + b, side }); for (const [a, b] of p.beans ?? []) trails.push([start + a, start + b]); if (p.hunt) out.hunts.push({ ...p.hunt, from: start + p.hunt.at, to: start + p.hunt.at + p.hunt.len }); start += p.len; }
  for (const q of things) { const w = river.put(q.s, q.d); q.x = +w.x.toFixed(2); q.y = +w.y.toFixed(2); q.a = +river.dir(q.s).toFixed(3); q.half = +river.half(q.s).toFixed(2); const m = river.put(q.s, 0); q.mx = +m.x.toFixed(2); q.my = +m.y.toFixed(2); if (q.k === 'march') q.path = Array.from({ length: q.len + 2 }, (_, i) => { const w = river.put(q.s + i, 0); return [w.x, w.y, river.dir(q.s + i)]; }); }
  out.things = things; const real = new River(out), solid = things.filter((q) => ['pier', 'rock', 'stake', 'burr'].includes(q.k) || (q.k === 'reed' && !q.weak)).map((q) => ({ x: q.x, y: q.y, r: q.r })); for (const q of things) { if (q.k === 'whirl') solid.push({ x: q.x, y: q.y, r: q.r * 0.5, soft: true }); if (q.k === 'isle') for (const b of isle(real, q)) solid.push(b); if (q.k === 'fan') { const w = real.put(q.s, q.d - Math.sign(q.v) * q.R * 0.6); solid.push({ x: w.x, y: w.y, r: q.R * 0.62, soft: true }); } if (q.k === 'wall') for (let e = -q.w + 0.5; e <= q.w - 0.4; e += 0.9) { const w = real.put(q.s, q.d + e); solid.push({ x: w.x, y: w.y, r: 0.5 }); } }
  const way = wayThrough(real, solid), roll = dice(c.id * 77); out.solid = solid; out.cost = way.cost; out.way = way;
  out.beans = trails.flatMap(([a, b]) => { const list = [], swing = (roll() - 0.5) * 1.6, n = Math.round((b - a) / 2.1); for (let i = 0; i <= n; i++) { const s = a + ((b - a) * i) / n, w = real.put(s, way.at(s) + Math.sin((i / n) * Math.PI) * swing); list.push({ s: +s.toFixed(1), x: +w.x.toFixed(2), y: +w.y.toFixed(2) }); } return list; });
  return out;
}
/** a long island as a row of circles, for whoever has to go round it */
export function isle(river, q) { const n = Math.round(q.len / 1.4), list = []; for (let i = 0; i <= n; i++) { const u = i / n, w = isleHalf(q, u), p = river.put(q.s + q.len * u, q.d0 + (q.d1 - q.d0) * u); list.push({ x: p.x, y: p.y, r: Math.max(0.5, w) }); } return list; }
export const isleHalf = (q, u) => q.w * Math.sqrt(Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, u)))));

export const CHAPTERS = STORY.map(lay);
export const chapterOf = (id) => (id === 0 ? HOME : CHAPTERS.find((c) => c.id === id) ?? CHAPTERS[0]);
/** the pool at home: a toy while friends arrive, and the first thing a new player touches */
export const HOME = { id: 0, name: 'البيت', pool: [-4.2, 6.4], length: 1e6, look: 'morning', course: [{ len: 40, half: 5.4, run: 0 }], things: [{ k: 'whirl', x: 0, y: 1, s: 1, d: 0, r: 9, v: 0.55 }, { k: 'duck', x: -3.2, y: 4.6, s: 4.6, d: -3.2, n: 1 }, { k: 'duck', x: 3, y: 5, s: 5, d: 3, n: 1 }], beans: [], saves: [], gaps: [], thorns: [], hunts: [], solid: [] };
/** which of a chapter's hunters is at this metre of the river */
export const hunterAt = (c, s) => c.hunts?.find((h) => s >= h.from - h.gap - 0.1 && s <= h.to + 0.1) ?? null;
