// A window that tells you something cannot be tapped away by accident: for a moment its buttons do nothing yet, and the big
// one fills up to show how long. Only for windows that come by themselves; what you open yourself closes right away.
// late: when the button itself comes in later, so that the wait is never over before you saw it.
export function hold(dialog, time = 1500, late = 0) {
  clearTimeout(dialog.waits);
  dialog.style.setProperty('--wait', time + 'ms');
  dialog.style.setProperty('--late', late + 'ms');
  dialog.classList.remove('waits');
  void dialog.offsetWidth;
  dialog.classList.add('waits');
  if (!dialog.held) {
    dialog.held = true;
    const stop = event => { if (dialog.classList.contains('waits')) { event.preventDefault(); event.stopImmediatePropagation(); } };
    dialog.addEventListener('click', stop, true);
    dialog.addEventListener('cancel', stop, true);
    dialog.addEventListener('close', () => { clearTimeout(dialog.waits); dialog.classList.remove('waits'); });
  }
  dialog.waits = setTimeout(() => dialog.classList.remove('waits'), time + late);
}
// The gold label on something on the home screen: one word that says what waits there. No word, no label.
export function gift(button, word) {
  if (!button) return;
  let label = button.querySelector(':scope > .gift-word');
  button.classList.toggle('has-gift', !!word);
  if (!word) return label?.remove();
  if (!label) { label = document.createElement('b'); label.className = 'gift-word'; button.append(label); }
  if (label.dataset.word !== word) { label.dataset.word = word; label.textContent = word; }
}
