// The comics of the story: one picture for every tap, page after page, and sometimes a question at the end. What is in a
// comic is in story.mjs; the places are drawn by decor.mjs, and what you chose by spullen.mjs. verhaal.mjs asks for one with
// tell('begin').
import {CAST, choices, order, pagesOf, valueOf, whoIs} from './story.mjs';
import {decor, front} from './decor.mjs';
import {dressed, known, pictures, putOn} from './spullen.mjs';
import {buzz, calm, playAs} from '../spellen/kit.mjs';
import {hop, liveCat, loadCat, mood} from '../cat-life.mjs';
import {sfx} from '../spellen/sfx.mjs';
import {hit, play} from '../sound.mjs';

const $ = id => document.getElementById(id);
export const asset = file => new URL('../assets/' + file, import.meta.url).href;
export const el = (tag, className, content) => { const node = document.createElement(tag); if (className) node.className = className; if (content) node.textContent = content; return node; };
// Who you are now: one of the cats of the story (rol.mjs).
let me = 'miso';
export const heroNow = () => me;
export const setHero = who => { me = who; };
export const hero = () => ({id: me, art: asset('skin-' + me + '.svg'), fur: CAST[me].fur});
playAs(hero);
// You, or you in the water, or somebody else.
const mine = who => who === 'ik' || who === 'spiegel';
export const fileOf = who => mine(who) ? hero().art : asset('skin-' + (CAST[who].art || who) + '.svg');
export const furOf = who => mine(who) ? hero().fur : CAST[who].fur;
// A living picture of somebody, with what you gave him. hall: in the city hall your own cat has a disguise. Whoever is in
// the water looks the other way, and says everything backwards (verhaal.css).
export function portrait(who, choice = {}, hall = false) {
  // You carry your own things, and what the cat you are got before.
  const self = mine(who) ? me : who, cat = putOn(liveCat(fileOf(who)), [...self === who ? [] : dressed(self, choice), ...dressed(who, choice, hall)], self === 'dwaallicht' && choice.kleurtje);
  cat.classList.toggle('mirrored', who === 'spiegel');
  return cat;
}
// How somebody feels: glad, small and dozy pass, whoever sleeps goes on sleeping.
const feels = (cat, feel) => feel === 'sleeps' ? mood(cat, 'dozy', 0) : mood(cat, feel, feel === 'dozy' ? 1500 : 3200);
// These cats are only a head; the others have shoulders, so they stand a little higher.
const onlyHead = who => /skin-(miso|pixel|mochi|luna|kaneel|mint|parel|nova|aurora|saffier)\.svg$/.test(fileOf(who));
export const speakUp = (who, at = 0) => hit('mew', CAST[mine(who) ? me : who]?.voice || 69, {vol: .15, at});
// The new thunder of Donderstaart, as you chose it.
const thunders = {
  boem() { play('boom', {vol: .9}) || hit('drum', 60, {vol: .6}); play('crash', {vol: .35, pitch: -6, at: .06}); },
  toeter() { [67, 67, 67, 72].forEach((note, i) => hit('reed', note, {at: i * .13, vol: .3, long: i < 3 ? .1 : .55})); },
  kwaak() { play('quack', {vol: 1, pitch: -5}) || hit('reed', 52, {vol: .34, long: .3}); }
};
export const thunder = (kind = 'boem') => thunders[kind]();

// data: the save of the story ({read, choice}); keep() writes it down.
export function createComics({data, keep}) {
  let telling = null;
  // Shows a comic. Gives back what was chosen, when there is something to choose.
  function tell(id) {
    return new Promise(done => {
      const dialog = $('strip'), pages = pagesOf(id), question = choices[id];
      // What you chose shows only in the comics after it, also when you read an old one again.
      const place = order.get(id) ?? Infinity, then = {choice: known(data.choice, place), hall: place > order.get('stadhuis') && place < order.get('toren')};
      let panels = [], page = -1, at = -1;
      $('choice').hidden = true;
      $('turn').hidden = false;
      dialog.classList.remove('asks', 'answered');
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
        panels = pages[page].map(panel => draw(panel, data.choice, then));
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
      // The pictures become smaller when there is something below them, and once more when that is in your own language.
      const settle = () => { const down = () => { me.place(); $('pages').scrollTop = 9999; }; down(); requestAnimationFrame(down); };
      const ask = () => {
        const {key, options} = question, box = $('choice'), list = box.lastElementChild;
        $('turn').hidden = true;
        box.hidden = false;
        dialog.classList.add('asks');
        box.firstElementChild.textContent = question.ask;
        // Two answers stand next to each other. Three do too, as long as they are only a picture and a word.
        list.className = options.length < 3 ? '' : options.some(({help}) => help) ? 'rows' : 'three';
        list.replaceChildren(...options.map(option => {
          const button = el('button', 'option'), text = el('span', '', option.label), picture = el('span', 'option-art' + (option.cat ? ' who' : ''));
          button.type = 'button';
          if (option.cat) picture.append(portrait(whoIs(option.cat, data.choice), {...then.choice, [key]: option.id}, true)); else picture.innerHTML = option.decor ? decor(option.decor, then) : pictures[key][option.id]();
          if (option.feel) feels(picture.firstChild, option.feel);
          if (option.help) text.append(el('small', '', option.help));
          button.append(picture, text);
          button.onclick = () => { sfx.care(); option.says ? answer(option, button) : end(option.id); };
          return button;
        }));
        if (!calm()) box.animate([{opacity: 0, transform: 'translateY(26px)'}, {opacity: 1, transform: 'none'}], {duration: 320, easing: 'cubic-bezier(.3,.7,.3,1.2)'});
        settle();
        list.querySelector('button').focus();
      };
      // You chose: the other answers go away, and somebody says what he thinks of it. When he is on the picture himself, he
      // says it from there.
      const answer = ({id: chosen, says, cat, feel}, button) => {
        const list = $('choice').lastElementChild, who = whoIs(says.who, data.choice), picture = button.querySelector('.option-art'), reply = el('p', 'bubble reply', valueOf(says.text, data.choice)), self = cat && whoIs(cat, data.choice) === who, speaker = self ? picture.firstChild : portrait(who, {...then.choice, [question.key]: chosen});
        list.className = self ? 'chosen self' : 'chosen';
        list.replaceChildren(picture, reply);
        if (!self) { speaker.classList.add('speaker'); list.append(speaker); }
        me.chosen = chosen;
        data.choice[question.key] = chosen;
        data.read[id] = true;
        keep();
        $('turn').hidden = false;
        $('turn').textContent = 'Verder';
        $('skip').hidden = true;
        dialog.classList.add('answered');
        settle();
        $('turn').focus();
        if (question.key === 'donder') thunder(chosen);
        speakUp(who, question.key === 'donder' ? .95 : .12);
        if (calm()) return;
        picture.animate([{transform: 'scale(.7) rotate(-6deg)'}, {transform: 'scale(1.09) rotate(3deg)', offset: .55}, {transform: 'none'}], {duration: 420, easing: 'cubic-bezier(.3,.7,.3,1)'});
        reply.animate([{opacity: 0, transform: 'scale(.3)'}, {opacity: 1, transform: 'scale(1.05)', offset: .7}, {transform: 'none'}], {duration: 300, delay: 160, fill: 'backwards', easing: 'ease-out'});
        for (const cat of new Set([speaker, picture.querySelector('.cat-live')])) if (cat) { hop(cat, 10, 200); if (!feel || cat === speaker && !self) mood(cat, 'glad', 1500); }
      };
      const last = () => page === pages.length - 1 && at === panels.length - 1;
      const me = telling = {
        place() { for (const panel of panels) panel.place(); },
        next() {
          // Two taps quickly after each other show two pictures, never half of one.
          if (last()) return question && !me.chosen ? undefined : end(me.chosen);
          if (at === panels.length - 1) openPage(page + 1);
          panels[++at].show();
          if (!last()) return;
          if (question) setTimeout(() => { if (telling === me) ask(); }, calm() ? 0 : 700);
          else $('turn').textContent = 'Verder';
        },
        skip() {
          if (!question || me.chosen) return end(me.chosen);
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
  function draw({decor: name, half, grey, past, cast: people = [], say = [], caption, shout, aside, low, cover, title, sky, table}, choice, then) {
    const cast = people.map(item => ({...item, name: item.who, who: whoIs(item.who, choice)}));
    const node = el('figure', 'panel' + (half ? ' half' : '') + (low ? ' low' : '') + (grey ? ' grey' : '') + (past ? ' past' : '') + (aside ? ' aside' : '') + (cover ? ' cover-page' : '') + (say.length > 1 ? ' two' : '') + (caption && say.length && !low ? ' told' : '') + (cast.length > 3 ? ' many' : '')), back = el('div', 'panel-back'), stage = el('div', 'panel-cast'), before = el('div', 'panel-front');
    back.innerHTML = decor(name, then);
    before.innerHTML = front(table ? 'tafel' : name, {...then, table});
    const actors = cast.map(({who, x, up = 0, big, cracks}) => {
      const actor = el('span', 'actor' + (big ? ' giant' : '') + (onlyHead(who) ? ' head' : ''));
      actor.style.setProperty('--x', x);
      actor.style.setProperty('--up', up);
      actor.append(portrait(who, then.choice, then.hall));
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
    if (cover) { back.style.background = sky; back.firstElementChild.setAttribute('viewBox', '0 -186 360 660'); const name = el('h2', 'cover-title', words(title)); name.prepend(el('small', '', words(cover))); node.append(name); }
    node.append(...bubbles);
    if (shout) node.append(el('strong', 'shout' + (cast.some(({who}) => who === 'spiegel') ? ' backwards' : ''), words(shout)));
    // Each cloud with words is as wide as its longest line, and hangs above the one who speaks, inside the picture. That is
    // measured as if nothing moves: a page that turns or a cloud that still has to pop up has another size.
    function place() {
      const moving = [$('strip'), $('pages'), node, ...bubbles].flatMap(part => part.getAnimations?.() || []).map(animation => [animation, animation.currentTime]);
      for (const [animation] of moving) animation.cancel();
      measure();
      for (const [animation, time] of moving) { animation.play(); animation.currentTime = time; }
    }
    function measure() {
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
      const middle = bubble => { const actor = actors[bubble.dataset.who]; return actor.offsetLeft + actor.offsetWidth / 2; };
      bubbles.forEach((bubble, i) => {
        const x = middle(bubble), wide = bubble.offsetWidth, left = Math.max(8, Math.min(width - wide - 8, x - wide / 2));
        bubble.style.left = left + 'px';
        bubble.style.top = top + 'px';
        bubble.style.setProperty('--tail', Math.max(18, Math.min(wide - 18, x - left)) + 'px');
        // The second one a bit lower, or under the first when they would touch.
        const other = bubbles[i + 1];
        if (other) { const to = middle(other), start = Math.max(8, Math.min(width - other.offsetWidth - 8, to - other.offsetWidth / 2)); top += start > left + wide + 4 || start + other.offsetWidth < left - 4 ? 16 : bubble.offsetHeight + 7; }
      });
    }
    function show(fast) {
      node.classList.add('shown');
      place();
      cast.forEach(({feel}, i) => { if (feel) setTimeout(() => feels(actors[i].firstChild, feel), feel === 'dozy' || feel === 'sleeps' ? 0 : 420); });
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
      if (shout) { node.querySelector('.shout').animate([{opacity: 0, transform: 'rotate(-8deg) scale(3)'}, {opacity: 1, transform: 'rotate(-8deg) scale(.92)', offset: .6}, {transform: 'rotate(-8deg) scale(1)'}], {duration: 360, delay: 260, fill: 'backwards', easing: 'ease-in'}); setTimeout(() => { if (name === 'bliksem') thunder(choice.donder); else sfx.bang(); buzz(30); }, 460); }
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
