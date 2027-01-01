// Fills the whole screen of an iPhone, behind its clock and behind the browser's bar as well.
// Since iOS 26 both strips lie over the page. A page pinned to the screen (position: fixed) never gets there: the iPhone paints both strips in one flat
// colour instead, takes it once from the first thing it sees and keeps it. Only a page that is longer than the screen and stands a little scrolled runs on
// behind them. So on an iPhone the page is UP longer above, LOW longer below, always stands scrolled by UP, and nobody can scroll it. The buttons stay
// inside what the phone calls the page; only the picture and the dark veils reach out (--up, --low in style.css).
const root = document.documentElement, UP = 72, CLOCK = 44; // the clock's strip is 44 to 62 high: a little more above, and nothing missing below
export const iphone = /iP(hone|od)/.test(navigator.userAgent);
const px = (name, v) => root.style.setProperty(name, `${Math.round(v * 100) / 100}px`), typing = () => /^(input|textarea)$/i.test(document.activeElement?.tagName ?? '');
let up = 0;

/** how far the picture reaches beyond the page, from what the phone says about itself. clock: the height that the page itself has to keep free above; only an icon from before, with the see-through bar, says so */
export function reach({ wide, high, screen: full, clock }) { const upright = high > wide, under = clock > 20, gap = Math.max(0, full - high); return { up: upright && !under ? UP : 0, low: upright ? Math.min(140, Math.max(0, gap - (under ? 0 : CLOCK))) : 0 }; }

export function fill() {
  if (!iphone) return; const clock = document.querySelector('#notch').offsetHeight, r = reach({ wide: innerWidth, high: innerHeight, screen: Math.max(screen.width, screen.height), clock });
  up = r.up; px('--up', r.up); px('--low', r.low); px('--h', innerHeight); root.classList.toggle('old', navigator.standalone === true && clock > 20); hold();
}
/** the page stands where it has to; where a phone does not let it, the page goes to where the phone stands, so that no button is ever cut off */
function hold() { if (typing()) return; if (Math.abs(scrollY - up) > 0.5) scrollTo(0, up); px('--s', scrollY); }

/** the colour behind everything: what a phone shows where it lets no picture through */
export function sky(colour) { root.style.setProperty('--sky', colour); document.querySelector('meta[name=theme-color]').content = colour; }

if (iphone) {
  root.classList.add('iphone'); history.scrollRestoration = 'manual'; fill();
  for (const k of ['resize', 'orientationchange', 'pageshow', 'load']) addEventListener(k, () => { fill(); setTimeout(fill, 400); setTimeout(fill, 1200); }); // an app on the home screen is told its real height up to a second later
  addEventListener('scroll', hold, { passive: true }); document.addEventListener('focusout', () => setTimeout(fill, 120)); document.addEventListener('visibilitychange', fill);
  const rolls = (el) => { for (; el && el !== document.body; el = el.parentElement) if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY)) return true; return false; };
  document.addEventListener('touchmove', (e) => { if (e.cancelable && e.target.closest?.('.sheet') && !rolls(e.target)) e.preventDefault(); }, { passive: false }); // a sheet with nothing more to show would take the whole page along
}
