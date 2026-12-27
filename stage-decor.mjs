// The set of the stage on a profile: every family of cats (locker.mjs) brings its own, with its own colours, a painted
// back wall and something that floats through the air. A new family without a set gets the one of the garden.
//
// top, low: the wall, from dark to light. cloth: the curtain and the cushion. room: the colour of the light in the dark.
// air: what floats around (shapes of capy-fx.mjs): [shape, colours, how many a second, how it moves].
const place = (path, x, y, size = 1, more = '') => `<path d="${path}" transform="translate(${x} ${y}) scale(${size})"${more}/>`;
const fir = 'M0-104 21-68H12L31-36H19L40 0H-40L-19-36H-31L-12-68H-21Z', bush = 'M-52 0Q-64-26-38-32-34-58-6-54 18-66 28-40 54-40 50 0Z';
const tulip = 'M-1.5 0V-22Q-10-24-10-38-10-46-9-50L-3-43 0-51 3-43 9-50Q10-46 10-38 10-24 1.5-22V0ZM-2-2Q-14-6-15-20-4-16-2-2Z';
const mill = 'M-17 0-10-62H10L17 0ZM-12-62Q0-80 12-62Z', sails = 'M-2.5 0V-46H9V-8H2.5V0H46V11.5H8V2.5H2.5V46H-9V8H-2.5V2.5H-46V-9H-8V0Z';
const tower = 'M-27 0Q-8-34-3.5-104L0-124 3.5-104Q8-34 27 0H15Q9-19 0-19T-15 0ZM-16-38H16V-33H-16ZM-9-68H9V-64H-9Z', clock = 'M-11 0V-92H11V0ZM-13-92 0-126 13-92ZM0-84a7 7 0 1 0 .1 0Z';
const alps = 'M-96 0-52-64-36-46-10-92 20-40 38-58 84 0Z', crag = 'M-96 0-70-58-60-46-34-118-16-74-4-92 20-36 34-60 74 0Z';
const pumpkin = 'M-2-31Q-4-42 5-45L9-41Q3-38 3-31 12-34 17-28 36-27 36-14 34 0 16 0H-16Q-34 0-36-14-36-27-17-28-12-34-2-31Z', grin = 'M-17-18-9-24-6-16ZM17-18 9-24 6-16ZM-20-12Q0-6 20-12 14-1 6-3L3-6 0-2-4-6-8-3Q-16-3-20-12Z';
const bare = 'M-6 0Q-3-34-7-52L-30-76-27-79-8-64Q-7-82-18-100L-14-102-3-82 0-116 4-116 4-84 20-104 23-101 7-78Q6-64 8-54L30-72 33-69 10-42Q7-20 10 0Z', bat = 'M0-3Q1-6 3-7L4-4Q9-9 15-7 12-3 13 1 9-1 7 2 4 1 0 6-4 1-7 2-9-1-13 1-12-3-15-7-9-9-4-4L-3-7Q-1-6 0-3Z';
const castle = 'M-50 0V-54h7v6h7v-6h7v6h7v-6h7V-32H-9V-86h-4V-98h6v6H-2v-6H4v6h5v-6h6v12H11V-32H22V-54h7v6h7v-6h7v6h7V0Z', flag = 'M-1 0V-26H1V-25L16-19 1-13V0Z';
const cabin = 'M-26 0V-26H-34L0-54 14-42.5V-52H21V-37L34-26H26V0Z', panes = 'M-15-19h10v10h-10ZM6-19h10v10H6Z';
const spade = 'M0-10Q10-2 9 4 6 9 1.7 5L4 10H-4L-1.7 5Q-6 9-9 4-10-2 0-10Z', diamond = 'M0-10 7 0 0 10-7 0Z', heart = 'M0 9.5C-15-1-9.5-10-4.8-10-1.7-10 0-7.6 0-6 0-7.6 1.7-10 4.8-10 9.5-10 15-1 0 9.5Z';
// Houses in the dark, always the same ones, with a light on here and there.
function town(from, seeds, warm) {
  let x = from, walls = '', lights = '';
  seeds.forEach(([wide, tall], i) => {
    walls += `M${x} 150V${150 - tall}h${wide}V150Z`;
    for (let row = 0; row * 13 < tall - 24; row++) for (let col = 0; col * 11 < wide - 13; col++) if ((i * 7 + row * 5 + col * 3) % 4 === 0) lights += `M${x + 6 + col * 11} ${160 - tall + row * 13}h5v6h-5Z`;
    x += wide;
  });
  return `<path d="${walls}"/><path d="${lights}" fill="${warm}" class="lit"/>`;
}
const wheel = (x, y, r) => `<g transform="translate(${x} ${y})"><path d="M-3 0-26 ${150 - y}h6L0 8 20 ${150 - y}h6L3 0Z"/><g class="turns" fill="none" stroke="currentColor" stroke-width="2.6"><circle r="${r}"/><circle r="${r * .3}"/>${[0, 1, 2, 3].map(i => { const a = i * Math.PI / 4, c = (Math.cos(a) * r).toFixed(1), s = (Math.sin(a) * r).toFixed(1); return `<path d="M${c} ${s}L${-c} ${-s}"/>`; }).join('')}<g fill="#ffd98a" stroke="none">${Array.from({length: 16}, (_, i) => `<circle cx="${(Math.cos(i * Math.PI / 8) * r).toFixed(1)}" cy="${(Math.sin(i * Math.PI / 8) * r).toFixed(1)}" r="2.3"/>`).join('')}</g></g></g>`;
const burst = (x, y, r, color, wait) => `<g transform="translate(${x} ${y})"><g class="burst" style="--w:${wait}s" stroke="${color}" stroke-width="2.6" stroke-linecap="round">${Array.from({length: 12}, (_, i) => { const a = i * Math.PI / 6, c = Math.cos(a), s = Math.sin(a); return `<path d="M${(c * r * .4).toFixed(1)} ${(s * r * .4).toFixed(1)}L${(c * r).toFixed(1)} ${(s * r).toFixed(1)}"/>`; }).join('')}</g></g>`;
const back = inner => `<g class="further">${inner}</g>`, front = inner => `<g class="nearer">${inner}</g>`;

export const sets = {
  // Before we know who it is: the old red curtain that every theatre has.
  wacht: {top: '#170d1f', low: '#4a2440', cloth: '#a81e33', room: '#ffb9a8', air: ['spark', ['#fff'], 0, 'still'], art: () => ''},
  tuin: {top: '#0a2230', low: '#17614f', cloth: '#178062', room: '#86e8c4', air: ['spark', ['#fff3a8', '#d7ff9a'], 3, 'glow'], art: () => '<circle cx="292" cy="26" r="17" fill="#fdf3cf" opacity=".5"/>'
    + back([[20, 1.2], [92, .8], [150, 1], [232, .9], [300, 1.25], [372, 1]].map(([x, s]) => place(bush, x, 150, s)).join('')) + front('<path d="M0 121H390v5H0ZM0 136H390v5H0Z"/>' + Array.from({length: 23}, (_, i) => place('M-5 0V-34L0-41 5-34V0Z', 6 + i * 17.2, 150)).join('') + [[30, 1], [54, .8], [80, 1.1], [318, 1], [344, .85], [366, 1.150]].map(([x, s]) => place(tulip, x, 150, s * 1.3)).join(''))},
  reis: {top: '#0b2038', low: '#1b6c7c', cloth: '#1c7f97', room: '#8fe3f2', air: ['spark', ['#ffffff', '#ffe9a8'], 1.6, 'still'], art: () => back(place(alps, 60, 150, 1.1) + place(alps, 200, 150, .85) + place(alps, 340, 150, 1.150))
    + front(place(mill, 58, 150, 1.050) + `<g transform="translate(58 84)"><g class="turns quick">${place(sails, 0, 0, .8)}</g></g>` + place(clock, 122, 150, .9, ' fill-rule="evenodd"') + place(tower, 330, 150, 1.050) + place('M-30 0V-26H-20V-34L0-46 20-34V-26H30V0Z', 268, 150, .9)) + '<path class="plane" d="M0 0 26-11 20 7 12 3 8 9 8 1Z" fill="#fff" opacity=".7"/>'},
  // The story: the wood on the left, the city with its tower on the right, and the stars that came back.
  verhaal: {top: '#070b2b', low: '#3a4a9c', cloth: '#2f3a94', room: '#b4c4ff', air: ['star', ['#fff3b0', '#ffffff'], 2, 'still'], art: () => '<circle cx="200" cy="30" r="19" fill="#fdf0c2" opacity=".6"/><path d="M60 26 66 42 86 34 104 46 126 28" fill="none" stroke="#fff3b0" stroke-width="1.4" stroke-dasharray="1 5" stroke-linecap="round" opacity=".8"/>'
    + back([[18, 1.1], [58, .85], [98, 1], [136, .7]].map(([x, s]) => place(fir, x, 150, s)).join('') + town(222, [[34, 58], [28, 84], [40, 66], [30, 96], [46, 62]], '#ffd98a')) + front(place(fir, 36, 150, 1.25) + place(bush, 92, 152, .9) + place(clock, 330, 150, 1.05, ' fill-rule="evenodd"') + town(352, [[30, 60], [34, 44]], '#ffd98a'))},
  pompoen: {top: '#180a24', low: '#6b2b36', cloth: '#b8501b', room: '#ffac6b', air: ['leaf', ['#e07a2c', '#b8482a', '#f2b04a'], 1.8, 'fall'], art: () => '<circle cx="286" cy="34" r="24" fill="#ffdca0" opacity=".5"/>' + back(place(bare, 74, 150, 1.150) + place(bare, 336, 150, 1) + place(cabin, 200, 150, 1.2))
    + front([[34, 1], [92, .7], [304, .8], [358, 1.1]].map(([x, s]) => place(pumpkin, x, 150, s) + place(grin, x, 150, s, ' fill="#ffb347" class="lit"')).join('')) + [[120, 26, 1], [244, 52, .7], [270, 20, .8]].map(([x, y, s]) => place(bat, x, y, s, ' class="flies"')).join('')},
  helden: {top: '#0a1232', low: '#2c4a9e', cloth: '#2a45b4', room: '#9cc0ff', air: ['spark', ['#ffd76a', '#8fd0ff'], 4, 'rise'], art: () => back(place(crag, 72, 150, 1.1) + place(crag, 214, 150, .8) + place(crag, 336, 150, 1.2)) + front(place(castle, 326, 150, 1) + place(flag, 326, 52, 1) + place(crag, 40, 150, .55)) + '<path class="bolt" d="M108 0 86 46H100L82 92 122 36H106L124 0Z" fill="#fff6c4"/>'},
  kerst: {top: '#0b1836', low: '#2f5488', cloth: '#ac1f34', room: '#a8c8ff', air: ['flake', ['#ffffff'], 7, 'fall'], art: () => back([[24, .9], [70, 1.150], [118, .8], [262, .85], [312, 1.2], [366, .95]].map(([x, s]) => place(fir, x, 150, s)).join('')) + front(place(cabin, 74, 150, 1) + place(panes, 74, 150, 1, ' fill="#ffd27a" class="lit"') + place(fir, 24, 150, .72) + place(fir, 330, 150, .8) + place(fir, 370, 150, .62) + '<path d="M0 150V143Q60 134 120 142T250 140 390 143V150Z"/>')},
  feest: {top: '#0e0c30', low: '#4a2674', cloth: '#5f2ca6', room: '#d0adff', air: ['confetti', ['#ff7d92', '#ffd05a', '#7fd6a0', '#7cc6f0', '#c9a2ee'], 3, 'fall'], art: () => burst(84, 40, 34, '#ffd05a', 0) + burst(312, 30, 38, '#ff7d92', 1.3) + burst(212, 22, 26, '#7cc6f0', 2.5)
    + back(town(-6, [[40, 74], [30, 104], [46, 60], [28, 92], [52, 66], [34, 88], [42, 58], [30, 98], [44, 70], [50, 84]], '#ffd98a')) + front(place(clock, 330, 150, 1, ' fill-rule="evenodd"') + town(0, [[36, 40], [44, 56], [30, 34]], '#ffd98a') + town(350, [[42, 46]], '#ffd98a'))},
  moord: {top: '#0d1826', low: '#3f5563', cloth: '#7a2038', room: '#c3b0ea', air: ['drop', ['#a9cbe0', '#d5e6f0'], 9, 'fall'], art: () => '<circle cx="306" cy="34" r="23" fill="#fff2c4" opacity=".85"/><path class="bolt" d="M118 0 96 46H110L92 92 132 36H116L134 0Z" fill="#fff8d6"/>' + back(place(bare, 36, 150, 1.1) + place(bare, 372, 150, .95))
    + front(place('M-96 0V-46H-72V-92L-52-126-32-92V-46H-24L4-72 32-46H40V-58H52V-46H76L90-30V0Z', 210, 150, 1) + '<path d="M0 150v-14h390v14ZM8 136v-14l4-6 4 6v14Zm24 0v-14l4-6 4 6v14Zm24 0v-14l4-6 4 6v14Zm24 0v-14l4-6 4 6v14ZM310 136v-14l4-6 4 6v14Zm24 0v-14l4-6 4 6v14Zm24 0v-14l4-6 4 6v14Z"/>') + '<path class="lit" fill="#ffc95c" d="M152 72h12v15h-12ZM152 104h12v14h-12ZM206 96a8 9 0 0 1 16 0v16h-16ZM182 118h11v13h-11ZM234 118h11v13h-11ZM258 118h11v13h-11Z"/>'
    + [[92, 34, 1], [250, 26, .8], [180, 18, .6]].map(([x, y, s]) => place(bat, x, y, s, ' class="flies"')).join('')},
  casino: {top: '#1a0716', low: '#0f6348', cloth: '#b21930', room: '#ff9db0', air: ['spark', ['#ffd24f', '#ff9db0'], 2.5, 'glow'], art: () => back(town(-4, [[44, 62], [34, 96], [40, 72], [52, 50], [44, 58], [36, 84], [46, 66], [40, 100], [60, 60]], '#ffd98a')) + front(wheel(70, 84, 42) + town(262, [[40, 52], [46, 74], [44, 48]], '#ffd98a'))
    + [[spade, 284, 84, '#fff'], [heart, 325, 60, '#ff5a74'], [diamond, 370, 88, '#ff5a74']].map(([path, x, y, color]) => place(path, x, y, 1, ` fill="${color}" class="lit"`)).join('')}
};
