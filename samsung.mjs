// Samsung Internet can lay its own dark filter over the game, and a page cannot stop that nor see it. So the person who holds
// the phone picks which look is right (kleurproef/). On that browser a small window offers it one time; on every Android
// phone it is in the settings. start.mjs loads this only there.
const night = document.getElementById('theme-toggle')?.closest('label');
if (night) {
  const row = document.createElement('a');
  row.className = 'setting-row colour-test';
  row.href = './kleurproef/';
  row.append(night.querySelector('.sign').cloneNode(true), Object.assign(document.createElement('span'), {textContent: 'Kleuren kiezen'}));
  // Elsewhere the switch for dark stays; using it puts the choice aside.
  if (document.documentElement.dataset.browser !== 'samsung') { night.after(row); night.addEventListener('change', () => { try { localStorage.removeItem('kattentuin.kleur'); } catch {} }); }
  else night.replaceWith(row, Object.assign(document.createElement('input'), {type: 'checkbox', id: 'theme-toggle', hidden: true}));
}

const key = 'kattentuin.samsung-keuze', home = document.getElementById('home'); /* of this device, so not in the save of the account */
let seen = false;
try { seen = Boolean(localStorage.getItem(key)); } catch { seen = true; }

function show() {
  const dialog = document.createElement('dialog');
  dialog.id = 'samsung-tip';
  dialog.className = 'samsung-tip';
  dialog.setAttribute('aria-labelledby', 'samsung-title');
  dialog.innerHTML = `<h2 id="samsung-title">Zien de kleuren er vreemd uit?</h2>
    <p>Kies zelf welke kleuren er op deze telefoon goed uitzien.</p>
    <a class="big" href="./kleurproef/">Kleuren kiezen</a><button class="quiet" type="button">Het ziet er goed uit</button>`;
  dialog.querySelector('button').onclick = () => dialog.close();
  dialog.addEventListener('close', () => { try { localStorage.setItem(key, '1'); } catch {} dialog.remove(); });
  document.body.append(dialog);
  dialog.showModal();
  import('./wacht.mjs').then(({hold}) => hold(dialog));
}
// It waits its turn: only on the home screen, when nothing else has been open for a few seconds.
if (home && !seen && document.documentElement.dataset.browser === 'samsung') {
  let quiet = 0;
  const timer = setInterval(() => {
    quiet = document.hidden || home.hidden || document.querySelector('dialog[open]') ? 0 : quiet + 1;
    if (quiet < 4) return;
    clearInterval(timer);
    show();
  }, 700);
}
