// A break that somebody else puts on: the owner of the game can set a player on pause (account-ui.mjs), until he takes it
// off again. Every page asks the server now and then. On pause the page starts again and waits here, before the game
// itself begins: so everything is saved as always, and nothing runs on behind this screen.
import {ask} from './account.mjs';

const root = new URL('./', import.meta.url), flag = 'kattentuin.pauze', catKey = 'kattentuin.pauze.kat';
const get = key => { try { return localStorage.getItem(key); } catch { return null; } };
const put = (key, value) => { try { if (value) localStorage.setItem(key, value); else localStorage.removeItem(key); } catch {} };
const token = () => { try { return JSON.parse(get('kattentuin.v1.' + root.pathname + '.ranking'))?.token; } catch { return ''; } };
// true or false, or nothing when the server cannot be reached: then everything stays as it is.
async function paused() {
  const mine = token();
  if (!mine) return false;
  try { return !!(await ask('POST', '/paused', {json: {token: mine}, time: 6000})).paused; } catch { return undefined; }
}

const style = `.pauze{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:24px;border:0;box-sizing:border-box;background:#1d1a3d;color:#fff;text-align:center}
.pauze[open]{display:grid;place-content:center;justify-items:center}.pauze::backdrop{background:#1d1a3d}.pauze:focus{outline:none}
.pauze-bed{position:relative;width:min(260px,64vw,44vh);margin-bottom:28px}.pauze-bed>svg{display:block;width:100%}
.pauze-cat{position:absolute;left:19%;top:2%;width:62%;aspect-ratio:1;transform-origin:50% 90%;animation:pauze-adem 4s ease-in-out infinite}.pauze-cat svg{display:block;width:100%;height:100%}
.pauze-cat .eyes,.pauze-cat .cat-glad{display:none!important}.pauze-cat .cat-dozy{visibility:visible!important;fill:none;stroke-width:3;stroke-linecap:round}
.pauze-z{position:absolute;right:8%;top:4%;color:#ffe08a;font-size:30px;font-weight:800;opacity:0;animation:pauze-z 4s ease-out infinite}.pauze-z+.pauze-z{font-size:21px;animation-delay:-2s}
.pauze h1{margin:0 0 10px;color:#fff;font-size:clamp(2rem,9vw,2.6rem);font-weight:800;line-height:1.1}.pauze p{max-width:19em;margin:0;color:#d9d4ff;font-size:1.125rem;font-weight:500;line-height:1.45;text-wrap:balance}
@keyframes pauze-adem{50%{transform:scale(1.03,.97)}}@keyframes pauze-z{0%{opacity:0;transform:translate(-14px,16px)}30%{opacity:1}100%{opacity:0;transform:translate(16px,-36px)}}
@media(prefers-reduced-motion:reduce){.pauze-cat{animation:none}.pauze-z{animation:none;opacity:1}.pauze-z+.pauze-z{transform:translate(20px,-18px)}}`;
async function screen() {
  const dialog = document.createElement('dialog'), sheet = document.createElement('style'), bed = document.createElement('div'), title = document.createElement('h1'), text = document.createElement('p');
  sheet.textContent = style;
  dialog.className = 'pauze'; dialog.tabIndex = -1; bed.className = 'pauze-bed'; bed.setAttribute('aria-hidden', 'true');
  bed.innerHTML = '<svg viewBox="0 0 260 190"><ellipse cx="130" cy="172" rx="118" ry="14" fill="#141130"/><path d="M26 132Q10 112 30 110Q130 92 230 110Q250 112 234 132Q246 168 224 170Q130 182 36 170Q14 168 26 132Z" fill="#8f83ea" stroke="#3a3276" stroke-width="5" stroke-linejoin="round"/><path d="M44 152Q130 166 216 152" fill="none" stroke="#b9b0ff" stroke-width="5" stroke-linecap="round"/></svg>';
  title.textContent = 'Even pauze'; text.textContent = 'Niels heeft het spel even stilgezet. Alles blijft bewaard.';
  dialog.append(sheet, bed, title, text);
  // Nothing closes it, also not the back button of Android.
  dialog.oncancel = event => event.preventDefault();
  dialog.onclose = () => { if (dialog.isConnected) dialog.showModal(); };
  document.body.append(dialog);
  dialog.showModal();
  const {liveCat} = await import('./cat-life.mjs'), file = /^skin-[\w-]+\.svg$/.test(get(catKey) || '') ? get(catKey) : 'skin-miso.svg';
  bed.append(liveCat(new URL('assets/' + file, root).href, 'pauze-cat'), ...[1, 2].map(() => Object.assign(document.createElement('span'), {className: 'pauze-z', textContent: 'z', translate: false})));
  return dialog;
}

// Runs before the game. On pause it only goes on once the pause is off.
export async function door() {
  if (!get(flag)) return;
  if (await paused() === false) return put(flag, '');
  const dialog = await screen();
  await new Promise(done => {
    let busy = false;
    const look = async () => {
      if (busy || document.hidden) return;
      busy = true;
      const now = await paused();
      busy = false;
      if (now === false) { clearInterval(timer); document.removeEventListener('visibilitychange', look); done(); }
    };
    const timer = setInterval(look, 20000);
    document.addEventListener('visibilitychange', look);
  });
  put(flag, '');
  dialog.remove();
}
// Runs beside the game.
export function guard() {
  let last = 0;
  const look = async () => {
    if (document.hidden || !navigator.onLine || Date.now() - last < 15000) return;
    last = Date.now();
    const cat = document.querySelector('#home-cat [data-cat], #home-cat[data-cat]')?.dataset.cat?.split('/').pop();
    if (cat && cat !== get(catKey)) put(catKey, cat);
    if (!await paused()) return;
    put(flag, '1');
    // Without room to remember it, starting again would never end.
    if (get(flag)) location.reload(); else if (!document.querySelector('.pauze')) screen();
  };
  look();
  setInterval(look, 60000);
  document.addEventListener('visibilitychange', look);
}
