// Every cat with a body. The drawings (assets/skin-*.svg) are heads, or busts that stop at the bottom of the picture.
// Here a cat gets the rest: a plain head gets a furry body, and for a bust the clothes are measured and go on to a hem,
// with paws below. So all cats fit in, also the ones that are still to come.
import {liveCat, loadCat} from './cat-life.mjs';
import {furOf} from './season.mjs';
import {pictureOf} from './jaar-kit.mjs';

const measured = new Map();
// What does the bottom edge of the drawing look like? {bust, left, right, picture} in hundredths of its width.
export function measure(file) {
  if (!measured.has(file)) measured.set(file, (async () => {
    const plain = {bust: false};
    try {
      const text = (await loadCat(file)).replace(/<svg /, '<svg width="200" height="200" '), url = URL.createObjectURL(new Blob([text], {type: 'image/svg+xml'})), image = new Image();
      image.src = url;
      await image.decode();
      const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d', {willReadFrequently: true});
      canvas.width = canvas.height = 200;
      ctx.drawImage(image, 0, 0, 200, 200);
      URL.revokeObjectURL(url);
      const row = ctx.getImageData(0, 193, 200, 1).data;
      let left = -1, right = -1;
      for (let x = 0; x < 200; x++) if (row[x * 4 + 3] > 200) { if (left < 0) left = x; right = x; }
      if (right - left < 60) {
        // A head: the body gets the colour that is under the chin.
        const [r, g, b, a] = ctx.getImageData(100, 164, 1, 1).data;
        return a > 250 ? {bust: false, fur: '#' + [r, g, b].map(value => value.toString(16).padStart(2, '0')).join('')} : plain;
      }
      // The clothes go on: one line from just above the edge, drawn out downwards.
      const strip = document.createElement('canvas');
      strip.width = 200; strip.height = 2;
      strip.getContext('2d').drawImage(canvas, 0, 187, 200, 1, 0, 0, 200, 2);
      return {bust: true, left: left / 2, right: right / 2, picture: strip.toDataURL()};
    } catch { return plain; }
  })());
  return measured.get(file);
}

const mix = (hex, other, share) => '#' + [1, 3, 5].map(at => { const a = parseInt(hex.slice(at, at + 2), 16), b = parseInt(other.slice(at, at + 2), 16); return Math.round(a + (b - a) * share).toString(16).padStart(2, '0'); }).join('');
let serial = 0;
// The body, 100 wide (the drawing of the head is as wide) and 150 high. pose: sit, or cheer with both arms up.
function drawing({bust, left = 20, right = 80, picture, fur: chin}, fur, pose) {
  fur = chin || fur;
  const ink = bust ? '#3b2630' : '#63483e', wide = bust ? 3.4 : 3, line = `stroke="${ink}" stroke-width="${wide}" stroke-linejoin="round" stroke-linecap="round"`, deep = mix(fur, '#4a2a3c', .2), light = mix(fur, '#ffffff', .5), id = 'lijf' + serial++;
  const middle = (left + right) / 2, tailAt = bust ? right - 8 : 72, tail = `M${tailAt} 131C${tailAt + 25} 138 ${tailAt + 33} 117 ${tailAt + 23} 104C${tailAt + 16} 95 ${tailAt + 27} 86 ${tailAt + 33} 93`;
  const behind = `<g class="lijf-tail" style="transform-origin:${tailAt}px 131px"><path d="${tail}" fill="none" stroke="${ink}" stroke-width="${11 + wide * 2}" stroke-linecap="round"/><path d="${tail}" fill="none" stroke="${fur}" stroke-width="11" stroke-linecap="round"/><path d="M${tailAt + 27} 90.500Q${tailAt + 30} 90 ${tailAt + 33} 93" fill="none" stroke="${deep}" stroke-width="11" stroke-linecap="round"/></g>`;
  const paw = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fur}" ${line}/><path d="M${x - rx * .28} ${y + ry * .1}v${ry * .6}M${x + rx * .28} ${y + ry * .1}v${ry * .6}" stroke="${ink}" stroke-width="${wide * .7}" stroke-linecap="round"/>`;
  let body, clothes = '';
  if (bust) {
    const l = left + wide / 2, r = right - wide / 2, hem = 121;
    body = paw(middle - 14, 127, 12.500, 8.500) + paw(middle + 14, 127, 12.500, 8.500);
    // Over the edge of the drawing, so the line at the bottom of it is gone.
    clothes = `<clipPath id="${id}"><path d="M${l} 93V${hem - 7}Q${l + 1} ${hem + 1} ${l + 10} ${hem + 1}Q${middle} ${hem + 4} ${r - 10} ${hem + 1}Q${r - 1} ${hem + 1} ${r} ${hem - 7}V93Z"/></clipPath><g clip-path="url(#${id})"><image href="${picture}" x="0" y="93.500" width="100" height="32" preserveAspectRatio="none"/><path d="M0 ${hem - 6}h100v12H0Z" fill="${ink}" opacity=".16"/></g><path d="M${l} 93.500V${hem - 7}Q${l + 1} ${hem + 1} ${l + 10} ${hem + 1}Q${middle} ${hem + 4} ${r - 10} ${hem + 1}Q${r - 1} ${hem + 1} ${r} ${hem - 7}V93.500" fill="none" ${line}/>`;
  } else {
    body = `<path d="M33 80C22 95 18 112 20 126Q22 142 37 142H63Q78 142 80 126C82 112 78 95 67 80Z" fill="${fur}" ${line}/><path d="M50 98q15 0 15 21 0 17-15 17T35 119q0-21 15-21Z" fill="${light}" opacity=".6"/><path d="M22 118Q21 104 27 93l12 6q-9 12-8 40-8-6-9-21Z" fill="${deep}" opacity=".35"/>
      ${paw(29, 138, 12, 8)}${paw(71, 138, 12, 8)}${pose === 'cheer' ? '' : `<path d="M42 110v24M58 110v24" ${line} fill="none"/>${paw(43, 139, 8.500, 6.500)}${paw(57, 139, 8.500, 6.500)}`}`;
  }
  // Arms up. For a bust they come out of the sleeves.
  const at = bust ? [left + 5, right - 5] : [27, 73], from = bust ? 98 : 103, out = bust ? 15 : 25;
  const arms = pose === 'cheer' ? [-1, 1].map((side, i) => { const x = at[i], path = `M${x} ${from}Q${x + side * out} ${from + (bust ? -4 : 2)} ${x + side * (out + (bust ? 0 : 3))} ${from - 27}`; return `<g class="lijf-arm" style="transform-origin:${x}px ${from}px;--side:${side}"><path d="${path}" fill="none" stroke="${ink}" stroke-width="${13 + wide * 2}" stroke-linecap="round"/><path d="${path}" fill="none" stroke="${fur}" stroke-width="13" stroke-linecap="round"/></g>`; }).join('') : '';
  return {behind: `<svg class="lijf-back" viewBox="0 0 100 150" aria-hidden="true">${behind}${bust ? arms : ''}</svg>`, front: `<svg class="lijf-body" viewBox="0 0 100 150" aria-hidden="true">${body}</svg>`, over: clothes || !bust && arms ? `<svg class="lijf-front" viewBox="0 0 100 150" aria-hidden="true">${clothes || arms}</svg>` : ''};
}

const whole = file => /skin-capibara\.svg$/.test(file);
// A whole cat. The box is 100 : 150; the feet stand on the bottom.
export function wholeCat(file, {pose = 'sit', className = ''} = {}) {
  const node = document.createElement('span'), head = liveCat(file, 'lijf-head');
  node.className = ('lijf ' + className).trim();
  node.dataset.cat = file;
  node.append(head);
  node.head = head;
  // The capybara is painted whole already: it only sits down on the ground.
  if (whole(file)) { node.classList.add('whole'); node.pose = async () => {}; node.ready = Promise.resolve(); return node; }
  const put = made => {
    const {behind, front, over} = drawing(made, furOf(file), pose);
    for (const old of node.querySelectorAll(':scope > svg')) old.remove();
    node.classList.toggle('bust', made.bust);
    node.insertAdjacentHTML('afterbegin', behind + front);
    if (over) node.insertAdjacentHTML('beforeend', over);
  };
  node.pose = async next => { pose = next; put(await measure(file)); };
  node.ready = measure(file).then(put);
  return node;
}

// The same cat as one picture, for the poster: a square from -30, -14 to 140, 156, with the feet at `foot`.
const printed = new Map();
export function printCat(file, pose = 'sit') {
  const key = file + pose;
  if (!printed.has(key)) printed.set(key, (async () => {
    if (whole(file)) return {image: await pictureOf((await loadCat(file)).replace(/^[\s\S]*?<svg /, '<svg xmlns="http://www.w3.org/2000/svg" width="510" height="510" viewBox="-30 -14 170 170"><svg x="-5" y="40" width="110" height="110" ') + '</svg>'), foot: 150};
    const made = await measure(file), {behind, front, over} = drawing(made, furOf(file), pose), inner = svg => svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, ''), head = (await loadCat(file)).replace(/^[\s\S]*?<svg /, '<svg x="0" y="0" width="100" height="100" ');
    const text = `<svg xmlns="http://www.w3.org/2000/svg" width="510" height="510" viewBox="-30 -14 170 170">${inner(behind)}${inner(front)}${head}${inner(over)}</svg>`;
    return {image: await pictureOf(text), foot: made.bust ? 136 : 150};
  })());
  return printed.get(key);
}
