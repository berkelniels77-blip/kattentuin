// Samsung Internet lays its own dark filter over the game, and a page cannot stop that: only a switch in the browser can.
// So on that browser alone, one time, a small window tells where the switch is. start.mjs loads this only there.
// The game is always dark on this browser (theme.js), so the switch for that makes room for a page that tests its filter.
const night = document.getElementById('theme-toggle')?.closest('label');
if (night) {
  const row = document.createElement('a');
  row.className = 'setting-row colour-test';
  row.href = './kleurproef/';
  row.append(night.querySelector('.sign'), Object.assign(document.createElement('span'), {textContent: 'Kleuren testen'}));
  night.replaceWith(row, Object.assign(document.createElement('input'), {type: 'checkbox', id: 'theme-toggle', hidden: true}));
}

const key = 'kattentuin.samsung-tip', home = document.getElementById('home'); /* of this device, so not in the save of the account */
let seen = false;
try { seen = Boolean(localStorage.getItem(key)); } catch { seen = true; }

function show() {
  const dialog = document.createElement('dialog');
  dialog.id = 'samsung-tip';
  dialog.className = 'samsung-tip';
  dialog.setAttribute('aria-labelledby', 'samsung-title');
  dialog.innerHTML = `<h2 id="samsung-title">Zien de kleuren er vreemd uit?</h2>
    <p>Samsung Internet kleurt het spel soms zelf donker. Zo zet je dat goed:</p>
    <ol><li>Open Samsung Internet en ga naar Instellingen.</li><li>Kies Labs.</li><li>Zet ‘Donker thema van website gebruiken’ aan.</li><li>Sluit het spel en open het opnieuw.</li></ol>
    <button class="big" type="button" autofocus>Begrepen</button>`;
  dialog.querySelector('button').onclick = () => dialog.close();
  dialog.addEventListener('close', () => { try { localStorage.setItem(key, '1'); } catch {} dialog.remove(); });
  document.body.append(dialog);
  dialog.showModal();
}
// It waits its turn: only on the home screen, when nothing else has been open for a few seconds.
if (home && !seen) {
  let quiet = 0;
  const timer = setInterval(() => {
    quiet = document.hidden || home.hidden || document.querySelector('dialog[open]') ? 0 : quiet + 1;
    if (quiet < 4) return;
    clearInterval(timer);
    show();
  }, 700);
}
