// What a wheel does while it turns, for the prize wheel and for the wheel of the Daily Nightmare. Only a show: what you
// get has been decided before the wheel starts.
import {calm} from './cat-life.mjs';

// The pointer ticks along the slices. edges: where each slice ends, in degrees; time: how long the wheel turns.
export function rattle(wheel, pointer, edges, time, tick) {
  if (calm()) return;
  const until = performance.now() + time;
  let before = null;
  (function follow() {
    const {a, b} = new DOMMatrixReadOnly(getComputedStyle(wheel).transform), under = (720 - Math.atan2(b, a) * 180 / Math.PI) % 360, slice = edges.findIndex(edge => under < edge);
    if (before !== null && slice !== before) {
      tick();
      pointer.animate([{transform: 'rotate(-22deg)'}, {transform: 'rotate(5deg)', offset: .6}, {transform: 'none'}], {duration: 170, easing: 'ease-out'});
    }
    before = slice;
    if (performance.now() < until) requestAnimationFrame(follow);
  }());
}

// It stands still: a ring of light, and stars jump off it.
export function sparkle({fx, wake}, wheel, color = ['#ffc23d', '#ffe08a', '#ffffff', '#ff9db0']) {
  if (calm()) return;
  const r = wheel.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  fx.add({kind: 'ring', x, y, reach: r.width * .56, wide: 14, color: color[0], life: .6});
  fx.burst('star', x, y, 26, {color, speed: 520, up: 60, g: 260, drag: 1.2, size: 1.1, life: 1.5});
  wake();
}
