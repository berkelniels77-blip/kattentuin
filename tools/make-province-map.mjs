// Makes province-map.mjs: the borders of the twelve provinces (CBS and Kadaster, through cartomap, CC BY 4.0), small enough
// to find out on the phone itself where you are. Only needed when a border changes:
//   curl -o prov.geojson https://raw.githubusercontent.com/cartomap/nl/gh-pages/wgs84/provincie_2025.geojson
//   node tools/make-province-map.mjs prov.geojson
import {readFileSync, writeFileSync} from 'node:fs';
const ids = {20: 'groningen', 21: 'friesland', 22: 'drenthe', 23: 'overijssel', 24: 'flevoland', 25: 'gelderland', 26: 'utrecht', 27: 'noordholland', 28: 'zuidholland', 29: 'zeeland', 30: 'brabant', 31: 'limburg'};
const lines = JSON.parse(readFileSync(process.argv[2], 'utf8')).features.map(({properties, geometry}) => {
  const rings = (geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates).flat();
  const packed = rings.map(ring => {
    let x = 0, y = 0;
    return ring.slice(0, -1).map(([lon, lat]) => { const X = Math.round(lon * 5000), Y = Math.round(lat * 5000), step = (X - x) + ' ' + (Y - y); x = X; y = Y; return step; }).join(' ');
  });
  return '  ' + ids[properties.statcode.slice(2)] + ": '" + packed.join('z') + "'";
});
writeFileSync(new URL('../province-map.mjs', import.meta.url), '// Made by tools/make-province-map.mjs. Borders: CBS and Kadaster, CC BY 4.0. Every ring is a start and then steps, in 1/5000 of a degree.\nexport const borders = {\n' + lines.join(',\n') + '\n};\n');
