import { test } from 'node:test';
import assert from 'node:assert/strict';
globalThis.document = { documentElement: {} }; // the module asks for the page's root when it is loaded; on a machine that is no iPhone it does nothing more
const { reach } = await import('../public/js/screen.js');

test('through the link the picture goes behind the clock and behind the browser\'s bar', () => { const r = reach({ wide: 440, high: 796, screen: 956, clock: 0 }); assert.ok(r.up >= 62); assert.ok(62 + 796 + r.low >= 956); });
test('as an app on the home screen: behind the clock, and nothing missing below', () => { const r = reach({ wide: 440, high: 894, screen: 956, clock: 0 }); assert.ok(r.up >= 62); assert.ok(62 + 894 + r.low >= 956); assert.ok(r.low < 30); });
test('smaller iPhones, with and without a notch', () => { for (const [wide, high, screen, strip] of [[375, 553, 667, 20], [390, 664, 844, 47], [393, 714, 874, 62], [375, 812 - 50, 812, 50]]) { const r = reach({ wide, high, screen, clock: 0 }); assert.ok(r.up >= strip, `${screen}`); assert.ok(strip + high + r.low >= screen - 24, `${screen}`); } });
test('an icon from before, with the see-through bar: the page lies under the clock already', () => { assert.deepEqual(reach({ wide: 440, high: 956, screen: 956, clock: 62 }), { up: 0, low: 0 }); assert.deepEqual(reach({ wide: 440, high: 894, screen: 956, clock: 62 }), { up: 0, low: 62 }); });
test('a phone lying on its side gets no more than the page', () => assert.deepEqual(reach({ wide: 956, high: 380, screen: 956, clock: 0 }), { up: 0, low: 0 }));
