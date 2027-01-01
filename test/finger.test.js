// The finger on the glass: whatever the phone forgets to tell, without a finger there is no gas, and the finger that is there steers.
import test from 'node:test';
import assert from 'node:assert/strict';

class Stage { constructor() { this.ears = {}; } addEventListener(k, f) { (this.ears[k] ??= []).push(f); } fire(k, e = {}) { for (const f of this.ears[k] ?? []) f({ type: k, target: pad, preventDefault() {}, ...e }); } setPointerCapture() {} closest() { return null; } }
const doc = new Stage(), win = new Stage(), pad = new Stage(); globalThis.document = doc; globalThis.addEventListener = (k, f) => win.addEventListener(k, f); globalThis.ontouchstart = null;
const { Input } = await import('../public/js/input.js');

/** a raft with one seat that believes nothing: it only knows pressed or not */
const raft = { gas: false, want: null, starts: 0 }, input = new Input(pad, {
  pick: () => 0, place: () => -Math.PI / 2, press: (i, w) => { if (raft.gas) return false; raft.gas = true; raft.want = w; raft.starts++; return true; }, aim: (i, w) => { if (raft.gas) raft.want = w; },
  release: () => { raft.gas = false; }, cancel: () => { raft.gas = false; }, runs: () => (raft.gas ? 1 : 0),
});
let down = []; const touch = (id, x, y = 600) => ({ identifier: id, clientX: x, clientY: y, target: pad });
const send = (k, changed, silent = false) => { const e = { touches: down, targetTouches: down, changedTouches: changed }; if (silent) return; doc.fire(k, e); pad.fire(k, e); };
const press = (id, x) => { const t = touch(id, x); down = [...down, t]; send('touchstart', [t]); }, slide = (id, x) => { const t = touch(id, x); down = down.map((q) => (q.identifier === id ? t : q)); send('touchmove', [t]); }, lift = (id, silent = false) => { const t = down.find((q) => q.identifier === id); down = down.filter((q) => q.identifier !== id); send('touchend', [t], silent); };
const clean = () => { down = []; input.drop(); raft.gas = false; raft.want = null; raft.starts = 0; input.on = true; }, right = () => Math.abs(raft.want) < 0.9, later = (ms) => new Promise((ok) => setTimeout(ok, ms));

test('down is gas, sliding steers, up is over', () => { clean(); press(1, 200); assert.ok(raft.gas); slide(1, 300); assert.ok(right()); lift(1); assert.ok(!raft.gas); });
test('a finger the phone forgot: the next one steers at once and its end is the end', () => { clean(); press(1, 200); lift(1, true); assert.ok(raft.gas); press(2, 200); slide(2, 300); assert.ok(raft.gas && right()); lift(2); assert.ok(!raft.gas); assert.equal(input.held.size, 0); });
test('two thumbs in turn: the gas never stops, the newer one steers', () => { clean(); press(1, 120); press(2, 280); assert.equal(raft.starts, 1); lift(1); assert.ok(raft.gas); slide(2, 380); assert.ok(right()); lift(2); assert.ok(!raft.gas); });
test('the newer thumb goes first: the older one goes on', () => { clean(); press(1, 120); press(2, 280); lift(2); assert.ok(raft.gas); slide(1, 220); assert.ok(right()); lift(1); assert.ok(!raft.gas); });
test('a resting palm does not keep the steering', () => { clean(); press(1, 200); press(2, 40); for (let x = 210; x < 320; x += 10) slide(1, x); assert.ok(right()); lift(1); lift(2); assert.ok(!raft.gas); });
test('a banner takes the keyboard away, not the finger; another program takes both', () => { clean(); press(1, 200); win.fire('blur'); assert.ok(raft.gas); doc.hidden = true; doc.fire('visibilitychange'); doc.hidden = false; assert.ok(!raft.gas); slide(1, 210); assert.ok(raft.gas, 'still on the glass: taken up again'); lift(1); assert.ok(!raft.gas); });
test('gas that ended without a word comes back to the finger that is still there', async () => { clean(); press(1, 200); raft.gas = false; input.tick(); assert.ok(!raft.gas); await later(230); input.tick(); assert.ok(raft.gas); lift(1); assert.ok(!raft.gas); });
test('gas the finger does not know of ends with the finger', () => { clean(); press(1, 200); input.lost(0); assert.ok(raft.gas); lift(1); assert.ok(!raft.gas); });
test('no gas in a menu', () => { clean(); input.on = false; press(1, 200); slide(1, 230); input.tick(); assert.ok(!raft.gas); input.on = true; slide(1, 240); assert.ok(raft.gas); lift(1); assert.ok(!raft.gas); });
