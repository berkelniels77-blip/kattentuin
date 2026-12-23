// The comics of the story: one picture for every tap, page after page, and sometimes a question at the end. What is in a
// comic is in story.mjs; the places are drawn by decor.mjs. verhaal.mjs asks for one with tell('begin').
import {CAST, choices, pagesOf, valueOf, whoIs} from './story.mjs';
import {decor, front} from './decor.mjs';
import {buzz, calm, chosenCat} from '../spellen/kit.mjs';
import {hop, liveCat, loadCat, mood} from '../cat-life.mjs';
import {sfx} from '../spellen/sfx.mjs';
import {hit, play} from '../sound.mjs';

const $ = id => document.getElementById(id);
export const asset = file => new URL('../assets/' + file, import.meta.url).href;
export const el = (tag, className, content) => { const node = document.createElement(tag); if (className) node.className = className; if (content) node.textContent = content; return node; };
// Your own cat, or your own cat in the water, or somebody else.
const mine = who => who === 'ik' || who === 'spiegel';
export const fileOf = who => mine(who) ? chosenCat().art : asset('skin-' + (CAST[who].art || who) + '.svg');
export const furOf = who => mine(who) ? chosenCat().fur : CAST[who].fur;
// A living picture of somebody. Whoever is in the water looks the other way, and says everything backwards (verhaal.css).
export function portrait(who) {
  const cat = liveCat(fileOf(who));
  cat.classList.toggle('mirrored', who === 'spiegel');
  return cat;
}
// These cats are only a head; the others have shoulders, so they stand a little higher.
const onlyHead = who => /skin-(miso|pixel|mochi|luna|kaneel|mint|parel|nova|aurora|saffier)\.svg$/.test(fileOf(who));
export const speakUp = (who, at = 0) => hit('mew', CAST[who]?.voice || 69, {vol: .15, at});

// data: the save of the story ({read, choice}); keep() writes it down.
export function createComics({data, keep}) {
  let telling = null;
  // Shows a comic. Gives back what was chosen, when there is something to choose.
  function tell(id) {
    return new Promise(done => {
      const dialog = $('strip'), pages = pagesOf(id), question = choices[id];
      let panels = [], page = -1, at = -1;
      $('choice').hidden = true;
      $('turn').hidden = false;
      dialog.classList.remove('asks');
      const end = choice => {
        if (telling !== me) return;
        telling = null;
        data.read[id] = true;
        if (question && choice) data.choice[question.key] = choice;
        keep();
        dialog.close();
        done(choice);
      };
      function openPage(next) {
        page = next;
        at = -1;
        panels = pages[page].map(panel => draw(panel, data.choice));
        const sheet = $('pages');
        sheet.replaceChildren(...panels.map(panel => panel.node));
        sheet.dataset.count = panels.length;
        sheet.classList.toggle('front', !!pages[page][0].cover);
        // How many rows: two halves make one.
        sheet.style.setProperty('--rows', pages[page].reduce((sum, panel) => sum + (panel.half ? .5 : 1), 0));
        sheet.scrollTop = 0;
        $('leaf').replaceChildren(...pages.length > 1 ? pages.map((_, i) => el('i', i === page ? 'on' : '')) : []);
        if (pages.length > 1) $('leaf').setAttribute('aria-label', 'Strip, bladzijde ' + (page + 1) + ' van ' + pages.length); else $('leaf').removeAttribute('aria-label');
        if (page && !calm()) {
          play('page', {vol: .7}) || hit('brush', 60, {vol: .2});
          sheet.animate([{transform: 'perspective(1400px) translateX(38%) rotateY(-38deg)', transformOrigin: '0 50%', opacity: 0}, {transform: 'none', transformOrigin: '0 50%', opacity: 1}], {duration: 380, easing: 'cubic-bezier(.2,.7,.3,1)'});
        }
      }
      const ask = () => {
        $('turn').hidden = true;
        $('choice').hidden = false;
        dialog.classList.add('asks');
        $('choice').firstElementChild.textContent = question.ask;
        $('choice').lastElementChild.replaceChildren(...question.options.map(option => {
          const button = el('button', 'option'), words = el('span', '', option.label), picture = el('span', 'option-art');
          button.type = 'button';
          if (option.cat) picture.append(liveCat(fileOf(option.cat))); else picture.innerHTML = decor(option.decor);
          words.append(el('small', '', option.help));
          button.append(picture, words);
          button.onclick = () => { sfx.care(); end(option.id); };
          return button;
        }));
        if (!calm()) $('choice').animate([{opacity: 0, transform: 'translateY(26px)'}, {opacity: 1, transform: 'none'}], {duration: 320, easing: 'cubic-bezier(.3,.7,.3,1.2)'});
        // The pictures may have become smaller.
        me.place();
        $('pages').scrollTop = 9999;
        $('choice').querySelector('button').focus();
      };
      const last = () => page === pages.length - 1 && at === panels.length - 1;
      const me = telling = {
        place() { for (const panel of panels) panel.place(); },
        next() {
          // Two taps quickly after each other show two pictures, never half of one.
          if (last()) return question ? undefined : end();
          if (at === panels.length - 1) openPage(page + 1);
          panels[++at].show();
          if (!last()) return;
          if (question) setTimeout(() => { if (telling === me) ask(); }, calm() ? 0 : 700);
          else $('turn').textContent = 'Verder';
        },
        skip() {
          if (!question) return end();
          if (page < pages.length - 1) openPage(pages.length - 1);
          while (at < panels.length - 1) panels[++at].show(true);
          ask();
        }
      };
      $('turn').textContent = 'Volgende';
      $('skip').hidden = false;
      openPage(0);
      dialog.showModal();
      me.next();
      $('turn').focus();
    });
  }
  $('turn').onclick = () => { sfx.tap(); telling?.next(); };
  $('skip').onclick = () => { $('skip').hidden = true; telling?.skip(); };
  $('pages').onclick = () => { if (!$('turn').hidden) $('turn').click(); };
  $('strip').addEventListener('cancel', event => { event.preventDefault(); telling?.skip(); });
  addEventListener('resize', () => telling?.place());

  // One picture. A text that depends on a choice is a function (kies.mjs).
  function draw({decor: name, half, grey, past, cast: people = [], say = [], caption, shout, aside, low, cover, title, sky}, choice) {
    const cast = people.map(item => ({...item, name: item.who, who: whoIs(item.who, choice)}));
    const node = el('figure', 'panel' + (half ? ' half' : '') + (low ? ' low' : '') + (grey ? ' grey' : '') + (past ? ' past' : '') + (aside ? ' aside' : '') + (cover ? ' cover-page' : '') + (say.length > 1 ? ' two' : '') + (caption && say.length && !low ? ' told' : '') + (cast.length > 3 ? ' many' : '')), back = el('div', 'panel-back'), stage = el('div', 'panel-cast'), before = el('div', 'panel-front');
    back.innerHTML = decor(name);
    before.innerHTML = front(name);
    const actors = cast.map(({who, x, up = 0, big, cracks}) => {
      const actor = el('span', 'actor' + (big ? ' giant' : '') + (onlyHead(who) ? ' head' : ''));
      actor.style.setProperty('--x', x);
      actor.style.setProperty('--up', up);
      actor.append(portrait(who));
      if (cracks) crack(actor.firstChild, cracks);
      stage.append(actor);
      return actor;
    });
    // In your own language right away, because the clouds are measured.
    const words = text => { const said = valueOf(text, choice); return globalThis.Language?.t(said) ?? said; };
    const bubbles = say.map(({who, text}) => { const bubble = el('p', 'bubble', words(text)); bubble.dataset.who = cast.findIndex(item => item.name === who); bubble.classList.toggle('backwards', who === 'spiegel'); return bubble; });
    node.append(back, stage, before);
    if (caption) node.append(el('figcaption', '', words(caption)));
    // The first page of a chapter looks like the front of a comic book, with the top of its map behind it.
    if (cover) { back.style.background = sky; back.firstElementChild.setAttribute('viewBox', '0 -150 360 660'); const name = el('h2', 'cover-title', words(title)); name.prepend(el('small', '', words(cover))); node.append(name); }
    node.append(...bubbles);
    if (shout) node.append(el('strong', 'shout' + (cast.some(({who}) => who === 'spiegel') ? ' backwards' : ''), words(shout)));
    // Each cloud with words is as wide as its longest line, and hangs above the one who speaks, inside the picture.
    function place() {
      const {width} = node.getBoundingClientRect();
      if (!width) return;
      for (const box of node.querySelectorAll('.bubble, figcaption')) {
        box.style.width = '';
        const range = document.createRange(), {paddingLeft, paddingRight} = getComputedStyle(box), side = parseFloat(paddingLeft) + parseFloat(paddingRight);
        range.selectNodeContents(box);
        const lines = [...range.getClientRects()], long = Math.max(...lines.map(line => line.right)) - Math.min(...lines.map(line => line.left));
        if (long < box.clientWidth - side - 3) box.style.width = Math.ceil(long + side + box.offsetWidth - box.clientWidth + 1) + 'px';
      }
      let top = node.querySelector('figcaption') && !low ? node.querySelector('figcaption').offsetHeight + 12 : 8;
      bubbles.forEach((bubble, i) => {
        const x = cast[bubble.dataset.who].x / 100 * width, wide = bubble.offsetWidth, left = Math.max(8, Math.min(width - wide - 8, x - wide / 2));
        bubble.style.left = left + 'px';
        bubble.style.top = top + 'px';
        bubble.style.setProperty('--tail', Math.max(18, Math.min(wide - 18, x - left)) + 'px');
        // The second one a bit lower, or under the first when they would touch.
        const other = bubbles[i + 1];
        if (other) { const to = cast[other.dataset.who].x / 100 * width, start = Math.max(8, Math.min(width - other.offsetWidth - 8, to - other.offsetWidth / 2)); top += start > left + wide + 4 || start + other.offsetWidth < left - 4 ? 16 : bubble.offsetHeight + 7; }
      });
    }
    function show(fast) {
      node.classList.add('shown');
      place();
      cast.forEach(({feel}, i) => { if (feel) setTimeout(() => mood(actors[i].firstChild, feel, feel === 'dozy' ? 1500 : 3200), feel === 'dozy' ? 0 : 420); });
      node.scrollIntoView({block: 'nearest', behavior: calm() ? 'auto' : 'smooth'});
      if (fast || calm()) return;
      hit('brush', 60, {vol: .1}); hit('wood', 62, {vol: .14});
      node.animate([{opacity: 0, transform: `translateY(34px) rotate(${half ? 2.5 : -1.5}deg) scale(.86)`}, {opacity: 1, transform: 'translateY(-4px) rotate(0) scale(1.015)', offset: .7}, {transform: 'none'}], {duration: 380, easing: 'cubic-bezier(.3,.7,.3,1)'});
      actors.forEach((actor, i) => actor.animate([{transform: 'translateY(105%)'}, {transform: 'translateY(-7%)', offset: .7}, {transform: 'none'}], {duration: 420, delay: 160 + i * 90, fill: 'backwards', easing: 'cubic-bezier(.3,.7,.3,1)'}));
      bubbles.forEach((bubble, i) => {
        const late = 430 + i * 520, {who} = cast[bubble.dataset.who];
        bubble.animate([{opacity: 0, transform: 'scale(.2)'}, {opacity: 1, transform: 'scale(1.07)', offset: .65}, {transform: 'none'}], {duration: 260, delay: late, fill: 'backwards', easing: 'ease-out'});
        setTimeout(() => { if (!telling || !node.isConnected) return; speakUp(who); hop(actors[bubble.dataset.who].firstChild, 9); }, late);
      });
      if (cover) { node.querySelector('.cover-title').animate([{opacity: 0, transform: 'scale(1.9) rotate(-5deg)'}, {opacity: 1, transform: 'scale(.95)', offset: .6}, {transform: 'none'}], {duration: 520, delay: 320, fill: 'backwards', easing: 'cubic-bezier(.3,.7,.3,1)'}); setTimeout(() => { if (telling && node.isConnected) sfx.reveal(); }, 420); }
      if (shout) { node.querySelector('.shout').animate([{opacity: 0, transform: 'rotate(-8deg) scale(3)'}, {opacity: 1, transform: 'rotate(-8deg) scale(.92)', offset: .6}, {transform: 'rotate(-8deg) scale(1)'}], {duration: 360, delay: 260, fill: 'backwards', easing: 'ease-in'}); setTimeout(() => { sfx.bang(); buzz(30); }, 460); }
    }
    return {node, show, place: () => { if (node.classList.contains('shown')) place(); }};
  }
  return tell;
}

// The iron mask gets cracks: one more after every round.
const cracksAt = ['M41 33l5 8-5 6 6 8-3 5', 'M66 38l-7 7 6 6-8 6 4 8', 'M30 64l7-3 3 6 8-2'];
export async function crack(cat, count) {
  await loadCat(cat.dataset.cat);
  await new Promise(done => setTimeout(done));
  cat.querySelector('svg')?.insertAdjacentHTML('beforeend', `<g fill="none" stroke="#141a1e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${cracksAt.slice(0, count).map(d => `<path d="${d}"/>`).join('')}</g>`);
}
