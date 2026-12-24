import {levels} from './sound.mjs';
import {sfx} from './spellen/sfx.mjs';

export function initFeedback(read, write) {
  const haptics = document.getElementById('haptics-enabled');
  haptics.checked = read('haptics-enabled', true);
  haptics.onchange = () => write('haptics-enabled', haptics.checked);
  // Two sliders: the music and everything else. The sound under your finger lets you hear how loud it is.
  for (const [id, name] of [['music-level', 'music'], ['sound-level', 'sound']]) {
    const slider = document.getElementById(id), show = () => slider.style.setProperty('--p', slider.value + '%');
    slider.value = Math.round(levels[name] * 100);
    show();
    slider.oninput = () => { levels[name] = slider.value / 100; show(); };
    if (name === 'sound') slider.onchange = () => sfx.cat(2);
  }
  // What only makes a sound and gives no tap in your hand.
  const soft = new Set(['head','puff','flap','lights','squeak','tick','bang','gong']);
  let lastCross = -Infinity;
  let lastHaptic = -Infinity;
  // WebKit provides a light system tick when a native switch is activated during a gesture.
  const nativeSwitch = document.createElement('input');
  nativeSwitch.type = 'checkbox';
  nativeSwitch.setAttribute('switch', '');
  nativeSwitch.className = 'haptic-switch';
  nativeSwitch.tabIndex = -1;
  nativeSwitch.setAttribute('aria-hidden', 'true');
  if (typeof navigator.vibrate !== 'function') document.body.append(nativeSwitch);
  function haptic(kind) {
    if (!haptics.checked || performance.now() - lastHaptic < 50) return;
    try {
      if (typeof navigator.vibrate === 'function') {
        if (!navigator.vibrate(kind === 'win' ? [14,32,16] : kind === 'miss' ? 20 : 9)) return;
      } else {
        if (!navigator.userActivation?.isActive) return;
        nativeSwitch.click();
      }
      lastHaptic = performance.now();
    } catch {}
  }
  document.getElementById('board').addEventListener('pointerup', event => {
    if (event.pointerType === 'touch' && typeof navigator.vibrate !== 'function') haptic('tap');
  });
  // step: how many half tones higher, so a series of good cats climbs.
  function feedback(kind, step = 0) {
    if (kind === 'cross') {
      const now = performance.now();
      if (now - lastCross < 55) return;
      lastCross = now;
    }
    if (!soft.has(kind)) haptic(kind);
    // The puzzle sends half tones; on the ladder of the song a step is about two of them.
    sfx[kind]?.(kind === 'cat' ? Math.round(step / 2) : step);
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (button && !button.disabled && !button.matches('.cell')) feedback('tap');
  }, true);
  return feedback;
}
