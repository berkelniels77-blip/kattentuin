// The show around everything else: the way from one screen to the next, and the home screen that is never quite still.
// Only a show, like puzzle-show.mjs: nothing waits for it and nothing depends on it. Windows: window-show.mjs.
import {createSky} from './capy-fx.mjs';
import {blink, calm, catsIn, hop, liveCat, look, lookAt, mood, pick, shake, tilt} from './cat-life.mjs';
import {critter} from './visitors.mjs';
import {comeIn, initWindowShow} from './window-show.mjs';

const el = (tag, className, content) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
};
const wait = time => new Promise(done => setTimeout(done, time));
const between = (low, high) => low + Math.random() * (high - low);
const middle = node => { const r = node.getBoundingClientRect(); return {x: r.left + r.width / 2, y: r.top + r.height / 2, top: r.top, width: r.width}; };

// What the hero of the week and your own cat say to each other. Every line is in language.js too.
export const chat = {
  oudjaar: ['Heb je al een oliebol?', 'Nog even wachten!', 'Ik blijf vannacht wakker!', 'Zoveel vuurwerk!'],
  nieuwjaar: ['Gelukkig nieuwjaar!', 'Op een mooi jaar!', 'Nog één oliebol dan.'],
  kerst: ['Ho ho ho!', 'Vrolijk kerstfeest!', 'Wat een sneeuw!', 'Wie wil er een cadeau?'],
  casino: ['Welkom in het casino!', 'Ik voel een zeven aankomen!', 'Alles op rood!', 'Het huis wint altijd.', 'Kijk niet in mijn kaarten!'],
  // Inspecteur Haarbal, and what a cat says who is a suspect.
  moord: ['Niemand verlaat het landgoed.', 'Iedereen is verdacht. Jij ook.', 'Waar was jij vannacht?', 'De butler? Te makkelijk.', 'Ik hoest het wel op.', 'Een haar! O, die is van mij.'],
  verdacht: ['Ik was het niet!', 'Ik sliep. Echt waar.', 'Waarom kijkt iedereen naar mij?', 'Ik heb een alibi. Een dutje.'],
  hero: ['Hoi!', 'Speel je mee?', 'Mooi weer, hè?', 'Zin in een puzzel?'],
  mine: ['Miauw!', 'Zullen we spelen?', 'Prrr!', 'Is het al etenstijd?', 'Kom, we gaan!']
};

// ---------- From one screen to the next ----------
// A curtain grows out of the button you tapped, with a cat's head on it. Behind it the screen changes.
let closing = false;
export function curtain(from, change) {
  if (calm() || document.hidden) return change();
  if (closing) return;
  closing = true;
  const {x, y} = from ? middle(from) : {x: innerWidth / 2, y: innerHeight / 2}, far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 20;
  const veil = el('div', 'veil');
  veil.setAttribute('aria-hidden', 'true');
  veil.innerHTML = '<svg viewBox="0 0 64 64"><path d="M9 32 8 12q0-4 4-2l14 10q6-2 12 0L52 10q4-2 4 2l-1 20q5 8 2 16-4 11-25 11T7 48q-3-8 2-16Z"/></svg>';
  document.body.append(veil);
  veil.firstChild.animate([{transform: 'scale(.3) rotate(-20deg)'}, {transform: 'scale(1.15) rotate(4deg)'}], {duration: 470, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards'});
  const grow = veil.animate([{clipPath: `circle(0px at ${x}px ${y}px)`}, {clipPath: `circle(${far}px at ${x}px ${y}px)`}], {duration: 250, easing: 'cubic-bezier(.45,0,.75,.55)', fill: 'forwards'});
  const open = () => {
    if (!closing) return;
    closing = false;
    try { change(); } finally {
      const fade = veil.animate([{opacity: 1}, {opacity: 1, offset: .18}, {opacity: 0}], {duration: 260, easing: 'ease-out', fill: 'forwards'});
      fade.onfinish = fade.oncancel = () => veil.remove();
    }
  };
  grow.onfinish = open;
  // A phone that is too busy to draw still goes on.
  setTimeout(open, 600);
}

// An amount that changes counts up or down, and its coin turns over.
const counting = new WeakMap();
export function count(node, value) {
  const from = node.dataset.amount === undefined ? value : Number(node.dataset.amount);
  node.dataset.amount = value;
  cancelAnimationFrame(counting.get(node));
  if (from === value || calm() || document.hidden || !node.offsetParent) { node.textContent = value; return; }
  const start = performance.now(), time = Math.min(900, 320 + Math.abs(value - from) * 7);
  node.parentElement.querySelector('img')?.animate([{transform: 'none'}, {transform: 'scale(1.35) rotateY(180deg)', offset: .5}, {transform: 'rotateY(360deg)'}], {duration: time, easing: 'ease-out'});
  (function step(now) {
    const k = Math.min(1, Math.max(0, (now - start) / time)), eased = 1 - (1 - k) ** 3;
    node.textContent = Math.round(from + (value - from) * eased);
    if (k < 1) counting.set(node, requestAnimationFrame(step));
  }(start));
}

export function initHomeShow({catFile, fur}) {
  const home = document.getElementById('home');
  initWindowShow({catFile, fur, skip: '#capy-dialog, #profile-dialog, #trophy-dialog, #case-dialog'});

  // The leaderboard is filled a little later.
  const ranking = document.getElementById('ranking-list');
  new MutationObserver(() => { if (ranking.children.length) comeIn(ranking.classList.contains('podium') ? [...ranking.children].slice(3) : ranking.children, 60); }).observe(ranking, {childList: true});

  // ---------- The home screen ----------
  const {fx, wake} = createSky(home, 160);
  const winter = () => document.documentElement.dataset.seasonMood === 'kerst', eve = () => document.documentElement.dataset.seasonMood === 'oudjaar', manor = () => document.documentElement.dataset.seasonMood === 'moord';
  const mine = () => home.querySelector('.cast-cat .cat-live'), hero = () => { const picture = document.getElementById('home-hero'); return picture.hidden || !picture.nextElementSibling?.getClientRects().length ? null : picture.nextElementSibling; };
  const quiet = () => !home.hidden && !document.hidden && !calm() && !document.querySelector('dialog[open]');
  let saying;
  function say(cat, text, time = 2100) {
    // One at a time: what Father Time says about the rocket (raket-thuis.mjs) comes first.
    if (home.querySelector('.boss-says.on')) return;
    saying?.remove();
    const at = middle(cat), node = saying = el('span', 'says aloud', globalThis.Language?.t(text) ?? text);
    home.append(node);
    const wide = node.offsetWidth / 2 + 8, x = Math.max(wide, Math.min(innerWidth - wide, at.x));
    node.style.left = x + 'px';
    node.style.top = at.top + at.width * .1 + 'px';
    node.style.setProperty('--tail', Math.max(-wide + 24, Math.min(wide - 24, at.x - x)) + 'px');
    node.animate([{opacity: 0, transform: 'scale(.2)'}, {opacity: 1, transform: 'scale(1.12)', offset: .07}, {transform: 'none', offset: .12}, {opacity: 1, offset: .88}, {opacity: 0, transform: 'translateY(-8px)'}], {duration: time, fill: 'forwards'}).onfinish = () => node.remove();
  }
  // Something flies in a bow from one to the other.
  async function toss(kind, from, to) {
    const a = middle(from), b = middle(to), node = critter(kind, 26), high = Math.min(a.top, b.top) - 50;
    home.append(node);
    await node.animate(Array.from({length: 13}, (_, i) => { const k = i / 12, m = 1 - k; return {transform: `translate(${m * m * a.x + 2 * m * k * (a.x + b.x) / 2 + k * k * b.x}px,${m * m * a.y + 2 * m * k * high + k * k * (b.y - 14)}px) translate(-50%,-50%) rotate(${k * 420 * Math.sign(b.x - a.x)}deg)`}; }), {duration: 680, easing: 'linear'}).finished.catch(() => {});
    node.remove();
    return b;
  }
  const wiggle = [
    [{transform: 'none'}, {transform: 'rotate(-10deg) scale(1.06)', offset: .2}, {transform: 'rotate(9deg) scale(1.06)', offset: .45}, {transform: 'rotate(-5deg)', offset: .7}, {transform: 'none'}],
    [{transform: 'none'}, {transform: 'scale(1.12,.84)', offset: .22}, {transform: 'translateY(-24%) scale(.96,1.06)', offset: .5}, {transform: 'scale(1.08,.92)', offset: .78}, {transform: 'none'}],
    [{transform: 'none'}, {transform: 'perspective(300px) rotateY(180deg) scale(1.08)', offset: .5}, {transform: 'perspective(300px) rotateY(360deg)'}]
  ];
  const events = {
    async icon() {
      pick([...home.querySelectorAll('.games img')])?.animate(pick(wiggle), {duration: 760, easing: 'cubic-bezier(.3,.7,.3,1)'});
      await wait(800);
    },
    async dock() {
      const button = pick([...home.querySelectorAll('.dock button')]), art = button.querySelector('svg');
      art.animate(button.id === 'wheel-open' ? [{transform: 'none'}, {transform: 'rotate(360deg)'}] : pick(wiggle), {duration: button.id === 'wheel-open' ? 1100 : 760, easing: 'cubic-bezier(.3,.7,.3,1)'});
      await wait(800);
    },
    async talk(still) {
      const [a, b] = [mine(), hero()], one = b && Math.random() < .55 ? b : a;
      if (!one) return;
      say(one, pick(one === a ? manor() && Math.random() < .6 ? chat.verdacht : chat.mine : manor() ? chat.moord : winter() ? chat.kerst : document.documentElement.dataset.seasonMood === 'casino' ? chat.casino : eve() ? new Date().getMonth() ? chat.oudjaar : chat.nieuwjaar : chat.hero));
      hop(one, 4);
      const other = one === a ? b : a;
      if (other) { look(other, middle(one).x > middle(other).x ? 1 : -1, 0); await wait(1500); if (still()) { mood(other, 'glad', 1200); look(other); } }
      await wait(900);
    },
    async friends(still) {
      const [a, b] = [mine(), hero()];
      if (!a || !b) return events.icon();
      look(a, 1, -.2); look(b, -1, .1);
      await wait(800);
      if (!still()) return;
      tilt(a, 1); tilt(b, -1);
      mood(a, 'glad', 1600); mood(b, 'glad', 1600);
      const x = (middle(a).x + middle(b).x) / 2, y = Math.min(middle(a).y, middle(b).y) - 20;
      fx.burst('heart', x, y, 7, {color: ['#ff7d92', '#ffb0bf'], speed: 80, up: 110, g: -50, size: .9, life: 1.6}); wake();
      await wait(1600);
      look(a); look(b);
    },
    // A snowball fight. In other weeks they throw a ball of yarn to each other.
    async play(still) {
      const [a, b] = [mine(), hero()];
      if (!a || !b) return events.talk(still);
      const kind = winter() ? 'snowball' : 'yarn';
      let from = pick([a, b]), to = from === a ? b : a;
      for (let round = 0; round < pick([1, 2, 3]) && still(); round++) {
        hop(from, 5);
        const at = middle(to);
        lookAt(at.x, at.y - 60, 900);
        const hit = await toss(kind, from, to);
        if (!still()) return;
        if (kind === 'snowball') { fx.burst('smoke', hit.x, hit.y - 14, 12, {color: ['#ffffff', '#e4f1f8'], speed: 130, up: 60, g: 240, size: 1.1, life: .7}); wake(); shake(to); mood(to, 'small', 700); await wait(520); mood(to, 'glad', 900); }
        else { hop(to, 6); mood(to, 'glad', 900); }
        [from, to] = [to, from];
        await wait(620);
      }
    },
    // A butterfly or a robin lands on somebody's head.
    async visit(still) {
      const cat = pick([mine(), hero()].filter(Boolean));
      if (!cat) return;
      const bird = winter(), node = critter(bird ? 'robin' : 'butterfly', bird ? 44 : 42), side = pick([-1, 1]), at = middle(cat), start = [side < 0 ? -50 : innerWidth + 50, at.top - 60], spot = [at.x + between(-14, 14), at.top + at.width * .13];
      home.append(node);
      const fly = (from, to, waves, high, time) => node.animate(Array.from({length: 17}, (_, i) => { const k = i / 16, bow = Math.sin(k * Math.PI); return {transform: `translate(${from[0] + (to[0] - from[0]) * k}px,${from[1] + (to[1] - from[1]) * k + Math.sin(k * Math.PI * waves) * high * bow}px) translate(-50%,-100%) scaleX(${to[0] < from[0] ? -1 : 1})`}; }), {duration: time, easing: 'ease-in-out', fill: 'forwards'}).finished.catch(() => {});
      const follow = setInterval(() => { const now = middle(node); lookAt(now.x, now.y, 500); }, 170);
      await fly(start, spot, bird ? 3 : 7, bird ? 16 : 30, bird ? 1300 : 2400);
      node.classList.add('sits');
      await wait(1500);
      if (still()) { shake(cat); mood(cat, 'glad', 900); }
      await wait(300);
      node.classList.remove('sits');
      await fly(spot, [side < 0 ? innerWidth + 60 : -60, at.top - 160], 4, 24, 1400);
      clearInterval(follow);
      node.remove();
    },
    async cat() { for (const cat of catsIn(home)) { hop(cat, 5, Math.random() * 260); blink(cat, 2); } await wait(900); }
  };
  // ---------- Only in the murder mystery week ----------
  Object.assign(events, {
    // The inspector takes a very close look at your cat.
    async inspect(still) {
      const [a, b] = [mine(), hero()];
      if (!a || !b) return events.talk(still);
      const lean = b.parentElement.animate([{translate: '0 0', rotate: '0deg'}, {translate: '-9% -1%', rotate: '-9deg', offset: .16}, {translate: '-11% 0', rotate: '-10deg', offset: .8}, {translate: '0 0', rotate: '0deg'}], {duration: 3600, easing: 'ease-in-out'});
      look(b, -1, .2);
      await wait(700);
      if (!still()) return lean.finish();
      mood(a, 'small', 2300);
      say(b, pick(['Hm. Verdacht.', 'Stilzitten.', 'Aha!', 'Kijk me eens aan.']), 1900);
      const {x, y, width} = middle(a);
      for (const side of [-1, 1]) setTimeout(() => { fx.burst('drop', x + side * width * .3, y - width * .3, 3, {color: ['#9fd8f2', '#d5f0fb'], speed: 60, up: 90, g: 420, size: .8, life: .8}); wake(); }, 300);
      await wait(2400);
      shake(a); look(b);
      await wait(700);
    },
    // Two eyes behind the hill. Gone as soon as somebody looks.
    async lurk(still) {
      const cast = home.querySelector('.cast'), left = innerWidth < 600 || Math.random() < .5, node = el('span', 'lurker' + (left ? ' left' : ''));
      node.append(liveCat('./assets/skin-schim.svg'));
      cast.prepend(node);
      await wait(120);
      const deep = 'translateY(100%)', up = 'translateY(38%)';
      node.animate([{transform: deep}, {transform: up}], {duration: 1100, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'forwards'});
      look(node.firstChild, left ? 1 : -1, 0);
      await wait(1900);
      const one = pick([mine(), hero()].filter(Boolean));
      if (one && still()) { look(one, left ? -1 : 1, 0); mood(one, 'small', 900); }
      await wait(260);
      await node.animate([{transform: up}, {transform: deep}], {duration: 240, easing: 'ease-in', fill: 'forwards'}).finished.catch(() => {});
      node.remove();
      if (one) { await wait(500); look(one); }
    }
  });
  document.addEventListener('lightning', () => {
    if (!quiet()) return;
    const cat = mine(), other = hero();
    if (cat) { mood(cat, 'small', 1500); hop(cat, 9); if (Math.random() < .35) setTimeout(() => quiet() && say(cat, pick(['Dat was vlakbij!', 'Ik hou niet van onweer.', 'Doe het licht aan!']), 1500), 700); }
    if (other) blink(other);
  });
  const often = ['icon', 'icon', 'dock', 'talk', 'talk', 'friends', 'play', 'play', 'visit', 'cat'], suspicious = ['icon', 'dock', 'talk', 'talk', 'inspect', 'inspect', 'lurk', 'lurk', 'cat'];
  let before = '', run = 0;
  (function plan(soon) {
    setTimeout(async () => {
      if (quiet()) {
        const name = pick((manor() ? suspicious : often).filter(other => other !== before)), ticket = ++run;
        before = name;
        try { await events[name](() => ticket === run && quiet()); } catch { /* Only a show. */ }
      }
      plan();
    }, soon || between(2600, 6200));
  }(2600));
  // Stroking your cat gives hearts.
  document.getElementById('home-cat').addEventListener('click', () => {
    const cat = mine();
    if (!cat || calm()) return;
    const {x, y} = middle(cat);
    mood(cat, 'glad', 1300);
    fx.burst('heart', x, y - 26, 8, {color: ['#ff7d92', '#ffb0bf', '#ffd05a'], speed: 120, up: 130, g: -30, size: .9, life: 1.3});
    wake();
    if (Math.random() < .4) say(cat, pick(chat.mine), 1500);
  });
  return {show: name => events[name](() => true)};
}
