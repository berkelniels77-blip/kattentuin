import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {androidDarkTile, mixSrgb} from '../world-ui.mjs';

const root = new URL('../', import.meta.url);
const html = await readFile(new URL('index.html', root), 'utf8');
const css = await readFile(new URL('release.css', root), 'utf8');
const detector = html.match(/<script>\s*([\s\S]*?)<\/script>/)?.[1];
assert.ok(detector, 'platformdetectie ontbreekt');

function detectedPlatform(userAgent) {
  const document = {documentElement:{dataset:{}}};
  vm.runInNewContext(detector, {navigator:{userAgent}, document});
  return document.documentElement.dataset.platform;
}

assert.equal(detectedPlatform('Mozilla/5.0 (Linux; Android 14; Pixel 8 Pro) Chrome/130 Mobile'), 'android');
assert.equal(detectedPlatform('Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) Safari/604.1'), undefined);
assert.equal(detectedPlatform('Mozilla/5.0 (iPad; CPU OS 18_1 like Mac OS X) Safari/604.1'), undefined);
assert.match(css, /:root\[data-platform=android\] \{ color-scheme:only light; \}/);
assert.doesNotMatch(css, /data-platform=(apple|ios|iphone|ipad)/i);

assert.equal(mixSrgb('#dbeccc', '#426d49', .16), '#5a815e');
assert.equal(mixSrgb('#dbeccc', '#426d49', .77), '#b8cfae');
assert.equal(androidDarkTile('#8fbe6c'), '#7a9e60');

console.log('Android-kleurisolatie geslaagd; iPhone en iPad blijven buiten de correctie.');
