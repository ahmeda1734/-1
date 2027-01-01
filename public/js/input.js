// One finger: down = gas for as long as it stays, sliding = the animal walks along the ring after the finger. No arrow, no waiting.
// The finger holds the animal like a bead: where it came down stands for the place where the animal sits, and from there it is pulled about.
const REACH = 58; // so many points of finger are one radius of the ring
const TOUCH = 'ontouchstart' in globalThis, FINGER = 't'; // a finger is followed by its touch events: only they say every time which fingers are on the glass
export class Input {
  /** pick(x, y) -> seat or null; place(seat) -> where its bottom is on the glass (0 right, a quarter turn = up); press(seat, want|null), aim(seat, want), release(seat, how), cancel(seat); runs(seat) -> 1 its gas is on, 2 it swims and throws, 0 nothing */
  constructor(pad, { pick, place, press, aim, release, cancel, runs = null, first }) {
    this.on = true; this.held = new Map(); this.go = { pick, place, press, aim, release, cancel, runs, first };
    // An iPhone sometimes forgets a finger: it goes up and no pointerup is ever sent. So every touch event brings the list of all fingers, and who is not in it any more has let go.
    const list = (e) => { const there = new Set(Array.from(e.touches, (t) => FINGER + t.identifier)); for (const id of [...this.held.keys()]) if (String(id).startsWith(FINGER) && !there.has(id)) this.#up(id, e.type !== 'touchcancel'); };
    for (const k of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) document.addEventListener(k, list, { capture: true, passive: true });
    pad.addEventListener('touchstart', (e) => { for (const t of e.changedTouches) if (t.target === pad) { this.#up(FINGER + t.identifier, false); this.#touch(FINGER + t.identifier, t.clientX, t.clientY); } });
    pad.addEventListener('touchmove', (e) => { for (const t of e.targetTouches) this.#slide(FINGER + t.identifier, t.clientX, t.clientY); });
    const mouse = (e) => !TOUCH || e.pointerType === 'mouse';
    pad.addEventListener('pointerdown', (e) => { if (e.button > 0) return; e.preventDefault(); if (!mouse(e)) return; try { pad.setPointerCapture(e.pointerId); } catch { /* already gone */ } this.#touch(e.pointerId, e.clientX, e.clientY); });
    pad.addEventListener('pointermove', (e) => { if (mouse(e) && this.held.has(e.pointerId)) this.#slide(e.pointerId, e.clientX, e.clientY); });
    pad.addEventListener('pointerup', (e) => { if (mouse(e)) this.#up(e.pointerId, true); }); pad.addEventListener('pointercancel', (e) => { if (mouse(e)) this.#up(e.pointerId, false); }); pad.addEventListener('contextmenu', (e) => e.preventDefault());
    for (const k of ['touchstart', 'touchmove', 'gesturestart', 'dblclick']) document.addEventListener(k, (e) => { if (e.target.closest?.('#pad,#view,.hud')) e.preventDefault(); }, { passive: false });
    addEventListener('blur', () => this.drop((id) => !String(id).startsWith(FINGER))); document.addEventListener('visibilitychange', () => document.hidden && this.drop()); // a banner or a call takes the keyboard away, not the finger
    this.#keys(first);
  }
  #lead(seat) { for (const h of this.held.values()) if (h.seat === seat && !h.rest) return h; return null; }
  /** a finger comes down. Two thumbs in turn: the newer one leads, the older one waits below it, and the gas never stops in between */
  #touch(id, x, y) {
    this.go.first?.(); if (!this.on) return; const seat = this.go.pick(x, y); if (seat === null) return; const o = this.#lead(seat), h = this.#down(seat); h.x = x; h.y = y;
    if (o) { h.live = o.live; h.want = o.want; o.live = false; o.rest = true; o.back = 0; } this.held.set(id, h); if (!h.live) h.live = this.go.press(seat, h.want);
  }
  /** a finger that nobody knows (it came down during a menu, or was dropped) is taken up where it is */
  #slide(id, x, y) { const h = this.held.get(id); if (!h) { if (this.on) this.#touch(id, x, y); return; }
    const dx = x - h.x, dy = h.y - y, far = Math.hypot(dx, dy); h.x = x; h.y = y; if (!h.rest) { this.#pull(h, dx, dy); for (const q of this.held.values()) if (q.rest && q.seat === h.seat) q.back = Math.max(0, q.back - far); return; }
    if ((h.back += far) > 16) { const o = this.#lead(h.seat); this.#take(h, o); o.live = false; o.rest = true; o.back = 0; } // the one that waits is the one that slides: a resting palm never keeps the lead
  }
  #take(h, from) { Object.assign(h, this.#down(h.seat), { x: h.x, y: h.y, want: from.want, live: from.live }); }
  /** a finger is gone. No finger, no gas: said in any case, whatever we believed about it */
  #up(id, fine) {
    const h = this.held.get(id); if (!h) return; this.held.delete(id); if (h.rest) return; const o = [...this.held.values()].filter((q) => q.seat === h.seat).pop();
    if (o) return this.#take(o, h); if (h.live && fine) this.go.release(h.seat, h); else this.go.cancel(h.seat);
  }
  #down(seat) { const a = this.go.place(seat); return { seat, x: 0, y: 0, a0: a, px: Math.cos(a), py: Math.sin(a), want: null, moved: 0, live: false, rest: false, back: 0, dry: 0, from: performance.now(), last: 0 }; }
  /** the finger slid by so many points, right and up */
  #pull(h, dx, dy) {
    h.moved += Math.hypot(dx, dy); h.px += dx / REACH; h.py += dy / REACH; const l = Math.hypot(h.px, h.py); if (l > 1.3) { h.px *= 1.3 / l; h.py *= 1.3 / l; } // the middle comes along: turning back is felt at once
    if (h.moved < 5 || l < 0.22) return; h.want = Math.atan2(h.py, h.px); if (h.live) this.go.aim(h.seat, h.want);
  }
  /** a keyboard: space holds; an arrow says where the raft should go, so the animal walks to the other side */
  #keys(first) {
    const WAY = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], KeyW: [0, 1], KeyS: [0, -1], KeyA: [-1, 0], KeyD: [1, 0], Space: [0, 0] }, down = new Set(); let h = null;
    const wish = () => { let x = 0, y = 0; for (const c of down) { x += WAY[c][0]; y += WAY[c][1]; } return x || y ? Math.atan2(-y, -x) : null; };
    addEventListener('keydown', (e) => { if (!WAY[e.code] || !this.on || /input/i.test(e.target.tagName)) return; e.preventDefault(); if (e.repeat) return; first?.(); down.add(e.code); const w = wish(); if (h && this.held.has('keys')) { if (w !== null) { h.want = w; if (h.live) this.go.aim(h.seat, w); } return; } const seat = this.go.pick(null, null); if (seat === null || [...this.held.values()].some((q) => q.seat === seat)) return; h = this.#down(seat); h.want = w; this.held.set('keys', h); h.live = this.go.press(seat, w); });
    addEventListener('keyup', (e) => { if (!down.delete(e.code)) return; if (!h || !this.held.has('keys')) return; if (down.size) { const w = wish(); if (w !== null) { h.want = w; if (h.live) this.go.aim(h.seat, w); } return; } this.held.delete('keys'); if (h.live) this.go.release(h.seat, h); h = null; }); this.lift = () => down.clear();
  }
  /** a finger that came down a moment too early is not lost: it starts as soon as the seat may. And what the finger believes is held against what the raft does */
  tick() {
    const now = performance.now(), { runs, press, aim } = this.go;
    for (const h of this.held.values()) {
      if (h.rest) continue; if (h.live && runs && !runs(h.seat)) { h.dry ||= now; if (now - h.dry > 200) { h.live = false; h.from = now; } } else h.dry = 0; // the gas ended and nobody said so
      if (h.live || !this.on) continue; h.live = press(h.seat, h.want) || (now - h.from > 250 && runs?.(h.seat) === 1); if (h.live) { h.dry = 0; if (h.want !== null) aim(h.seat, h.want); }
    }
  }
  /** the gas stopped without the finger (bang, fell in, carried back): the same finger may go on after a moment */
  lost(seat) { for (const h of this.held.values()) if (h.seat === seat) { h.live = false; h.from = performance.now(); } }
  drop(which = () => true) { for (const [id, h] of [...this.held]) if (which(id)) { this.held.delete(id); if (!h.rest) this.go.cancel(h.seat); } this.lift?.(); }
  of(seat) { return this.#lead(seat); }
}
