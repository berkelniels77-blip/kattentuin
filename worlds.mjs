// The 24 worlds of the main game, 25 levels each. Every world has its own colours and its own way of cutting up the board
// (styles, for tools/make-levels.mjs), and a rule that you meet there more often (loves).
export const worldSize = 25;
export const worlds = [
  ['Klaverveld', '8fbe6c d7da70 f3bc57 63ac93 e8a581 a9c8dc b3a0d6 d993a6 6f9c70 d6c8a1 70b8b4 e4b7ce', 'rond vlek', 'cactus wijzers'],
  ['Citroenterras', 'f3cb55 e8a949 f0df92 ce8d5d e88166 a2bc65 69afa5 78a8cc d88eae ab95ce d5b28a a8d1b6', 'tegels blokken', 'kommen grijs'],
  ['Perzikgaard', 'e9977a f2b267 ecb6ac b47863 f3cd8f d389a7 9e7eb4 81ab7c a7c2df b6a089 78b3ab c3cc86', 'reus rond', 'stenen draden'],
  ['Waterlelievijver', '5aadc4 68bfb1 7da3d5 93cadd 507f9a a3c67a f4cb78 db8ca8 b397d2 8ad6ba eaa680 a8b5de', 'ringen golf', 'spiegel slapers'],
  ['Lavendeldreef', 'a089ce 8472b5 b5a2df c68cbc dda7d1 839bd2 67b1c6 e2c182 a2c295 efad93 82ada6 d57d9a', 'banen golf', 'mist hekken'],
  ['Mosvallei', '819c64 a9b578 c4ce96 a57c5c e0ab76 618f79 7dadad b5a5c6 d6acb1 9aa5c5 d9cb85 cb8e86', 'slang trap', 'molen muizen'],
  ['Koraalkust', 'e68c95 e8a38b f3bd9c d77a9b dcc5a4 58b7b2 8bcbd0 739bc2 b398cf aec67f e8ca70 9e889d', 'golf stralen', 'beelden dubbel'],
  ['Dauwbos', '68a18d 84b69e 8dc1b5 6195a1 aac8a0 b4d2d9 8e9fc6 b4a1c5 e0b67e d794a2 d4cf9c c39479', 'kronkel slang', 'leugens muizen'],
  ['Amberduinen', 'dc9d55 edbd7d f5d693 c28a67 cf7761 a9809a 8ba795 d4c48f 86acc2 e4a496 a8a7cf 7eae85', 'trap golf', 'leeg cactus'],
  ['Kersenlaan', 'e58ca6 f2b3c4 c9627f f6d2d9 9c5a6e b9d59a 8fb87a e9c08f d7a3d0 a88bc4 7fb5b0 f0dca8', 'rond vlinder', 'ruzie kommen'],
  ['Maanserre', '8191c3 9ba7df b3afd4 7c81a6 c4ade6 7aaab9 b2c6dc e7d091 d893b7 94ba9b d9ab91 64a39d', 'ringen spiraal', 'stukken lampen'],
  ['Sterrenhaven', '6f9ac6 5f80af 97b9df 86abc8 83bdb6 eac97e d9a2a9 b4a2d5 a3c58a e6a37b 9b7fae c6c6df', 'stralen draai', 'rondom beelden'],
  ['Herfstpark', 'c96f3b e09a4a a8503a f0c363 8a6a3f 7f8f4a b5a95c d98a6a 9a5a62 6f8a86 cbb28a e6b88c', 'vlek reus', 'wijzers stukken'],
  ['IJsbloementuin', 'a9cfe6 cfe6f2 82b0d4 b9c4ea 8f9fd6 d9d2ee 74c3c9 a8dcd8 6b93b8 e3b8cf c2d6a9 f0e3b4', 'draai vlinder', 'spiegel stenen'],
  ['Theeplantage', '7fa65a a9c477 5f8a5c c9d69b 8fb59a d9c48a b98f5e e3a86f 6fa09a a7c7cf cf8f7a b8a7c9', 'slinger trap', 'kommen molen'],
  ['Zonnebloemveld', 'f4c43a f7dc7c e39a2f b9792f 9cbc4f 6f9c4b 78b7d9 a8d3ea ea8556 cf6a5a c9a3d4 8f7fb9', 'stralen spiraal', 'leeg hekken'],
  ['Mistmoeras', '8a9a8f a9b8a6 6f8580 c3cbb8 93a6b5 b7c4cf 7a8fa6 b59fae d1bfae a3916f cdb56f 7fa58b', 'slang vlek', 'mist muizen'],
  ['Porseleinzaal', '5b86c4 86a9db 3f6aa8 b3cbea d7e2f0 7fc0cf e6c98f f0dfba 9a8fc9 c78fa0 8fb49a e3a07f', 'tegels blokken', 'grijs draden'],
  ['Kruidenmarkt', 'd9822b e8b04a b8472f f1cf7a 8f4a3a a67c3d c9a24f 7a9a4a 4f8a6a d98fa0 8c6aa0 6fa9b8', 'gelijk tegels', 'hekken ruzie'],
  ['Kwallenbaai', '7fd0d6 4fa9c4 a88fe0 d79fe6 f2a7cf ffc7b0 5f86d6 8fe0b8 c3e58f f0e08a 3f7fa8 e08a9f', 'golf kronkel', 'draden rondom'],
  ['Boekenzolder', '8f5a4a b5785a d9a36f 6a7f5a 9aa77a 4f6f7f 8fa9b5 a5526a d4b98a 7a5f8a c79ab0 e3cfa0', 'banen tegels', 'leugens slapers'],
  ['Neonkas', 'ff8fc4 ffb05c f4ec6a 8ff0a0 5fe0d6 6fb4ff a98fff e57fff ff7f8f c8f56a 4fcfa8 ffd0e8', 'ringen gelijk', 'lampen stukken'],
  ['Gouden zaal', 'e3b23f f3d37a c48f2a f8e6ae a8743a 8f3f4f c46a6a 5f8f7f 8fbfae 6a6fa8 b7a3d9 dfa07a', 'spiraal gelijk', 'dubbel beelden'],
  ['Noorderlicht', '82c8b2 66b6a2 8ca9dc b4a0df 9a82c9 e0abd4 93c7de c3d29d e8c883 d788ad 7a8cbb eba996', 'golf banen', 'rondom leeg']
].map(([name, colors, styles, loves], i) => ({id: i + 1, name, colors: colors.split(' ').map(color => '#' + color), styles: styles.split(' '), loves: loves.split(' ')}));
export const worldOf = id => worlds[Math.min(worlds.length, Math.ceil(id / worldSize)) - 1];

// How much two boards of the same size look alike, however you turn or mirror them: the share of borders that differ.
function borders(regions, n) {
  const list = [];
  for (let i = 0; i < n * n; i++) { if (i % n + 1 < n) list.push(regions[i] !== regions[i + 1]); if (i + n < n * n) list.push(regions[i] !== regions[i + n]); }
  return list;
}
const turned = (n, how) => Array.from({length: n * n}, (_, i) => { let x = i % n, y = Math.floor(i / n); if (how & 1) x = n - 1 - x; if (how & 2) y = n - 1 - y; if (how & 4) [x, y] = [y, x]; return y * n + x; });
export function difference(first, second) {
  if (first.n !== second.n) return 1;
  const {n} = first, one = borders(first.regions, n);
  let least = 1;
  for (let how = 0; how < 8; how++) {
    const other = borders(turned(n, how).map(i => second.regions[i]), n);
    let changed = 0, total = 0;
    for (let i = 0; i < one.length; i++) { if (one[i] || other[i]) total++; if (one[i] !== other[i]) changed++; }
    least = Math.min(least, changed / total);
  }
  return least;
}
// The places of the cats, the same for every way you turn or mirror them.
export const footprint = ({n, solution}) => n + ':' + Array.from({length: 8}, (_, how) => { const at = new Map(turned(n, how).map((from, to) => [from, to])); return solution.map(i => at.get(i)).sort((a, b) => a - b).join(); }).sort()[0];
