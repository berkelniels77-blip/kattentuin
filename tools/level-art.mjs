// Boards that are not square, and beds that make a drawing, one letter for every square. A dot is a hole.
import {roll} from './story-maker.mjs';

const rows = text => text.trim().split(/\s+/);
const at = (n, test) => Array.from({length: n}, (_, r) => Array.from({length: n}, (_, c) => test(r, c) ? '#' : '.').join(''));
export const boards = {
  hart: rows('.##...##. ####.#### ######### ######### ######### ######### .#######. ..#####.. ...###...'),
  ruit: rows('...###... ..#####.. .#######. ######### ######### ######### .#######. ..#####.. ...###...'),
  maan: rows('...#####. ..#####.. .####.... #####.... ####..... #####...# ########## .########. ..######..'.replace('##########', '#########').replace('.########.', '.########').replace('..######..', '..######.')),
  kat: rows('#........# ##......## ########## ########## ##..##..## ########## ########## ####..#### .########. ..######..'),
  huis: rows('...###... ..#####.. .#######. ######### ######### ##.###.## ######### ####.#### ####.####'),
  boom: rows('...###... ..#####.. ..#####.. .#######. ..#####.. .#######. ######### ######### ...###...'),
  bel: rows('...###... ..#####.. .#######. .#######. .#######. .#######. ######### ######### ...###...'),
  ring: rows('..######.. .########. ########## ####..#### ###....### ###....### ####..#### ########## .########. ..######..'),
  kruis: rows('..####.. ..####.. ######## ######## ######## ######## ..####.. ..####..'),
  strik: rows('##.....## ####.#### ######### ######### .#######. ######### ######### ####.#### ##.....##'),
  zandloper: rows('######## ######## .######. ..####.. ..####.. .######. ######## ########'),
  trap: rows('####.... #####... ######.. #######. .####### ..###### ...##### ....####'),
  kasteel: rows('##.###.## ##.###.## ######### ######### ##.###.## ######### ######### ####.#### ####.####'),
  ster: rows('###...### ####.#### ######### .#######. ..#####.. .#######. ######### ####.#### ###...###'),
  slang: rows('.######. ######## ###..... #######. .####### .....### ######## .######.'),
  beker: rows('######### ######### .#######. .#######. ..#####.. ...###... ...###... ..#####.. .#######.'),
  raam: rows('######### ######### ##..#..## ##..#..## ######### ##..#..## ##..#..## ######### #########'),
  hoeken: n => at(n, (r, c) => Math.min(r, n - 1 - r) + Math.min(c, n - 1 - c) > 1),
  // Holes as in a cheese, never two together.
  kaas(n) {
    const holes = new Set(), many = Math.round(n * (.9 + roll() * .5));
    for (let k = 0; k < 300 && holes.size < many; k++) { const r = Math.floor(roll() * n), c = Math.floor(roll() * n); if ([-1, 0, 1].every(y => [-1, 0, 1].every(x => !holes.has((r + y) * 50 + c + x)))) holes.add(r * 50 + c); }
    return at(n, (r, c) => !holes.has(r * 50 + c));
  },
  // A river with two bridges.
  rivier(n) {
    let c = Math.floor(n / 2) - 1 + Math.floor(roll() * 2);
    const line = Array.from({length: n}, () => { const here = c; c = Math.max(1, Math.min(n - 2, c + Math.floor(roll() * 3) - 1)); return here; }), bridge = 1 + Math.floor(roll() * 2), other = n - 2 - Math.floor(roll() * 2), across = roll() < .5;
    const map = at(n, (r, x) => r === bridge || r === other || line[r] !== x && !(r && Math.abs(line[r] - line[r - 1]) > 0 && x === line[r - 1]));
    return across ? map.map((_, r) => map.map(row => row[r]).join('')) : map;
  }
};

// The colours of a drawing. Beds that lie next to each other in one part get almost the same colour, so the drawing stays whole.
const mix = (color, other, share) => '#' + [1, 3, 5].map(i => Math.round(parseInt(color.slice(i, i + 2), 16) * (1 - share) + other * share).toString(16).padStart(2, '0')).join('');
export const inks = Object.fromEntries(Object.entries({
  b: '#8fc4e8', t: '#58b3bb', g: '#85bd63', y: '#f4c94f', o: '#f0a05a', r: '#dd6f73', i: '#eea0c1', p: '#8b84c8', n: '#b18760', w: '#f3ead9', k: '#68637c', s: '#a8b0c1', z: '#e6cc98'
}).map(([ink, base]) => [ink, ink === 'w' ? [base, mix(base, 0, .07), mix(base, 255, .45), mix(base, 0, .13), mix(base, 0, .035)] : [base, mix(base, 255, .17), mix(base, 0, .09), mix(base, 255, .32), mix(base, 0, .17)]]));
const drawing = (name, text) => ({name, map: rows(text)});
export const pictures = {
  hart: drawing('Hart', 'iiiiiiiii irriiirri rrrrirrrr rrrrrrrrr rrrrrrrrr irrrrrrri iirrrrrii iiirrriii iiiirrrii'.replace('iiiirrrii', 'iiiirriii')),
  vis: drawing('Vis', 'tttttttttt tttttttttt tttoooottr ttooooottr tooooooorr toooooorrr tooooooorr ttooooottr tttoooottr tttttttttt'),
  huis: drawing('Huisje', 'bbbbbbbbbb bbbbrrbbbb bbbrrrrbbb bbrrrrrrbb brrrrrrrrb byyyyyyyyb byyyyyyyyb byyynnyyyb byyynnyyyb gggggggggg'),
  zeilboot: drawing('Zeilboot', 'bbbbbbbbbb bbbbwbbbbb bbbwwbrbbb bbwwwbrrbb bwwwwbrrrb wwwwwbrrrr bbbbbbbbbb nnnnnnnnnn tnnnnnnnnt tttttttttt'),
  boom: drawing('Boom', 'bbbgggbbb bbgggggbb bgggggggb bgggggggb bgggggggb bbgggggbb bbbbnbbbb bbbnnbbbb zzzzzzzzz'),
  paddenstoel: drawing('Paddenstoel', 'gggrrrggg ggrrrrrgg grrrrrrrg rrrrrrrrr rrrrrrrrr gggwwwggg gggwwwggg gggwwwggg nnnnnnnnn'),
  kat: drawing('Kattenkop', 'obbbbbbbbo oobbbbbboo oooooooooo oooooooooo oo.oooo.oo oooooooooo ooowwwwooo ooowwwwooo boowwwwoob bboooooobb'),
  maan: drawing('Maan', 'ppppppppp pppyyyppp ppyyypppp pyyyppppp pyyyppppp pyyyppppp pyyyypppy ppyyyyyyp ppppppppp'),
  ballon: drawing('Luchtballon', 'bbbrryybbb bbrrryyybb brrrryyyyb brrrryyyyb brrrryyyyb bbrrryyybb bbbrryybbb bbbbbbbbbb bbbbnnbbbb bbbbnnbbbb'),
  ijsje: drawing('IJsje', 'tttiiittt ttiiiiitt ttiiiiitt twwwwwwwt twwwwwwwt ttnnnnntt tttnnnttt tttnnnttt ttttntttt'),
  raket: drawing('Raket', 'ppppwwpppp pppwwwwppp pppwwwwppp pppwttwppp pppwttwppp pppwwwwppp pprwwwwrpp prrwwwwrrp prrpyyprrp ppppyypppp'),
  vuurtoren: drawing('Vuurtoren', 'bbbbyybbbb bbbbyybbbb bbbrrrrbbb bbbrrrrbbb bbbwwwwbbb bbbwwwwbbb bbrrrrrrbb bbrrrrrrbb bbwwwwwwbb tttttttttt'),
  cactus: drawing('Cactus', 'yyygggyyy yyygggygg ggygggygg ggygggggg gggggggyy yyygggyyy yyygggyyy yynnnnnyy yynnnnnyy'),
  appel: drawing('Appel', 'bbbbngggb bbbbnggbb bbrrnrrbb brrrrrrrb rrrrrrrrr rrrrrrrrr rrrrrrrrr brrrrrrrb bbrrrrrbb'),
  tulp: drawing('Tulp', 'biibbbiib biiibiiib biiiiiiib biiiiiiib bbiiiiibb bbbbgbbbb bggbgbggb bbgggggbb bbbbgbbbb'),
  ster: drawing('Ster', 'ppppypppp ppppypppp pppyyyppp yyyyyyyyy pyyyyyyyp ppyyyyypp pyyyyyyyp pyyypyyyp yypppppyy'),
  kroon: drawing('Kroon', 'ppppppppp ypppypppy yypyyypyy yyyyyyyyy yyyyyyyyy rrrrrrrrr yyyyyyyyy ppppppppp ppppppppp'),
  paraplu: drawing('Paraplu', 'ssssrssss ssrrrrrss srrrrrrrs rrrrrrrrr rsssnsssr ssssnssss ssssnssss ssnsnssss ssnnnssss'),
  koffie: drawing('Kop koffie', 'tttttttttt tttttttttt nnnnnnnttt nnnnnnnnnn nnnnnnnttn nnnnnnnttn nnnnnnnnnn nnnnnnnttt wwwwwwwwww wwwwwwwwww'),
  cadeau: drawing('Cadeau', 'bbyyyyybb bbyyyyybb bbbyyybbb rrryyyrrr rrryyyrrr rrryyyrrr rrryyyrrr rrryyyrrr rrryyyrrr'),
  eend: drawing('Badeend', 'bbbbbbbbbb bbyyybbbbb byyyyybbbb ooyyyybbbb byyyyybbby bbyyyyyyyy byyyyyyyyy byyyyyyyyb bbyyyyyybb tttttttttt'),
  slak: drawing('Slak', 'bbbbbbbbbb bbnnnnbbbb bnnnnnnbyy bnnoonnbyy bnnoonnyyy bnnnnnnyyy bbnnnnyyyb yyyyyyyyyb yyyyyyyybb gggggggggg'),
  uil: drawing('Uil', 'npppppppn nnpppppnn nnnnnnnnn nwwnnnwwn nwwnnnwwn nnnnonnnn nnnooonnn nnyyyyynn nnyyyyynn'),
  sneeuwpop: drawing('Sneeuwpop', 'bbbkkkbbb bbkkkkkbb bbbwwwbbb bbbwwwbbb bbwwwwwbb brrrrrrrb bwwwwwwwb bwwwwwwwb wwwwwwwww'),
  den: drawing('Dennenboom', 'bbbgggbbb bbbgggbbb bbgggggbb bbbgggbbb bbgggggbb bgggggggb bbgggggbb bgggggggb bbbnnnbbb'),
  berg: drawing('Bergen', 'bbbbbbbbbb bbbwbbbyyb bbwwwbbyyb bswwwsbbbb bsssssbsbb sssssssssb ssssssssss ssssssssss gggggggggg gggggggggg'),
  auto: drawing('Auto', 'bbbbbbbbbb bbbbbbbbbb bbbrrrrrbb bbrwwrwwrb brrwwrwwrr rrrrrrrrrr rrrrrrrrrr rkkrrrrkkr skksssskks ssssssssss'),
  kaars: drawing('Kaars', 'ppppypppp pppyyyppp pppyyyppp ppprrrppp ppprrrppp ppprrrppp ppprrrppp pnnnnnnnp pnnnnnnnp'),
  poot: drawing('Kattenpoot', 'zzzzzzzzzz znnnzznnnz znnnzznnnz zzzzzzzzzz zznnnnnnzz znnnnnnnnz znnnnnnnnz znnnnnnnnz zznnzznnzz zzzzzzzzzz'),
  zitkat: drawing('Zwarte kat', 'ykyyykyyyy ykkkkkyyyy ykkkkkyyyy yykkkyyyyk yykkkkyyyk yykkkkkyyk yykkkkkkyk yykkkkkkkk yykkkkkkkk nnnnnnnnnn'),
  noot: drawing('Muzieknoot', 'iiiiiiiii iikkkkkki iikkkkkki iikiiiiki iikiiiiki iikiiiiki kkkikkkki kkkikkkki iiiiiiiii'),
  zon: drawing('Zonsondergang', 'pppppppppp pppppppppp ooooyyoooo oooyyyyooo ooyyyyyyoo ooyyyyyyoo tttttttttt ttttyytttt tttyyyyttt tttttttttt'),
  meloen: drawing('Watermeloen', 'rrrrrrrrr rrrrrrrrr grrrrrrrg ggrrrrrgg ygrrrrrgy yggrrrggy yygggggyy yyygggyyy yyyyyyyyy'),
  ufo: drawing('Ufo', 'pppppppppp pppttttppp ppttttttpp ssssssssss ssssssssss pssssssssp ppyyyyyypp ppyyyyyypp pyyyyyyyyp pyyyyyyyyp'),
  vlinder: drawing('Vlinder', 'gggggggggg iiggkkggii iiiikkiiii iiiikkiiii giiikkiiig ggppkkppgg gpppkkpppg gpppkkpppg ggppggppgg gggggggggg'),
  regenboog: drawing('Regenboog', 'bbbrrrrbbb bbrrrrrrbb brryyyyrrb rryyyyyyrr rryyggyyrr rryggggyrr rryggggyrr wwwwggwwww wwwwbbwwww bbbbbbbbbb'),
  ei: drawing('Spiegelei', 'kkkkkkkkkk kwwwwwkkkk kwwwwwwwkk kwwyyywwwk kwwyyywwwk kwwyyywwwk kwwwwwwwwk kkwwwwwwkk kkkkwwwkkk kkkkkkkkkk'),
  sleutel: drawing('Sleutel', 'tttttttttt tyyyyttttt yyyyyyttttt'.replace('yyyyyyttttt', 'yyyyyytttt') + ' yyttyytttt yyttyyyyyy yyyyyyyyyy tyyyyttyty tttttttyty tttttttttt tttttttttt'),
  pinguin: drawing('Pinguïn', 'bbbkkkkbbb bbkkkkkkbb bbkwwwwkbb bbkwoowkbb bkkwwwwkkb kkwwwwwwkk kkwwwwwwkk kkwwwwwwkk sswwwwwwss ssssssssss'),
  vos: drawing('Vos', 'obbbbbbbo oobbbbboo ooooooooo ooooooooo wwoooooww wwwooowww bwwwkwwwb bbwwkwwbb bbbwwwbbb'),
  robot: drawing('Robot', 'bbbbrbbbb bbbbrbbbb bsssssssb bskkskksb bskkskksb bsssssssb bsyyyyysb bsyyyyysb bsssssssb'),
  taart: drawing('Taart', 'ppppypppp ppppypppp piiiiiiip piiiiiiip pwwwwwwwp iiiiiiiii iiiiiiiii wwwwwwwww wwwwwwwww'),
  schatkist: drawing('Schatkist', 'tttttttttt tnnnnnnnnt nnnnnnnnnn nnnnnnnnnn yyyyyyyyyy nnnyyyynnn nnnyyyynnn nnnnnnnnnn nnnnnnnnnn zzzzzzzzzz'),
  konijn: drawing('Konijn', 'gwwgggwwg gwwgggwwg gwwgggwwg gwwwwwwwg wwwwwwwww wwwwiwwww wwwiiiwww wwwwwwwww wwwwwwwww'),
  lamp: drawing('Schemerlamp', 'pppyyyppp ppyyyyypp pyyyyyyyp yyyyyyyyy yyyyyyyyy ppppnpppp ppppnpppp ppppnpppp ppnnnnnpp'),
  dobbelsteen: drawing('Dobbelsteen', 'wwwwwwwwww wkkwwwwkkw wkkwwwwkkw wwwwwwwwww wwwwkkwwww wwwwkkwwww wwwwwwwwww wkkwwwwkkw wkkwwwwkkw wwwwwwwwww'),
  lach: drawing('Lachebek', '.yyyyyyyy. yyyyyyyyyy yykkyykkyy yykkyykkyy yyyyyyyyyy yyyyyyyyyy ykkyyyykky yykkkkkkyy yyykkkkyyy .yyyyyyyy.'),
  spook: drawing('Spookje', 'pppwwwppp ppwwwwwpp pwwwwwwwp pwkkwkkwp pwkkwkkwp pwwwwwwwp pwwwwwwwp pwwwwwwwp pwwpppwwp'),
  bril: drawing('Bril', 'zzzzzzzzzz zzzzzzzzzz zzzzzzzzzz kkkkkkkkkk kttkkkkttk kttkzzkttk kttkzzkttk kkkkzzkkkk zzzzzzzzzz zzzzzzzzzz'),
  sok: drawing('Sok', 'ttwwwwwtt ttwwwwwtt ttrrrrrtt ttrrrrrtt ttrrrrrtt trrrrrrtt rrrrrrrtt rrrrrrttt ttttttttt'),
  trein: drawing('Stoomtrein', 'bbbbbbbbbb bkkbbrrrrr bkkbbrttrr bkkbbrttrr gggggrrrrr gggggrrrrr gggggggggg gggggggggg kkksssskkk kkksssskkk'),
  aardbei: drawing('Aardbei', 'ggggggggg rgggggggr rrrrrrrrr rrrrrrrrr rrrrrrrrr trrrrrrrt trrrrrrrt ttrrrrrtt tttrrrttt'),
  nederland: drawing('Vlag van Nederland', 'rrrrrrrrr rrrrrrrrr rrrrrrrrr wwwwwwwww wwwwwwwww wwwwwwwww bbbbbbbbb bbbbbbbbb bbbbbbbbb'),
  belgie: drawing('Vlag van België', 'kkkyyyrrr kkkyyyrrr kkkyyyrrr kkkyyyrrr kkkyyyrrr kkkyyyrrr kkkyyyrrr kkkyyyrrr kkkyyyrrr'),
  frankrijk: drawing('Vlag van Frankrijk', 'bbbwwwrrr bbbwwwrrr bbbwwwrrr bbbwwwrrr bbbwwwrrr bbbwwwrrr bbbwwwrrr bbbwwwrrr bbbwwwrrr'),
  engeland: drawing('Vlag van Engeland', 'wwwwrrwwww wwwwrrwwww wwwwrrwwww wwwwrrwwww rrrrrrrrrr rrrrrrrrrr wwwwrrwwww wwwwrrwwww wwwwrrwwww wwwwrrwwww'),
  vulkaan: drawing('Vulkaan', 'bbbbrrbbbb bbbrrrbbbb bbbbrrrbbb bbbnrrnbbb bbnnrrnnbb bbnnrrnnbb bnnnnrnnnb bnnnnnnnnb nnnnnnnnnn gggggggggg'),
  palm: drawing('Palmeiland', 'bbbggbggbb bbggggggbb bgggnngggb bggbnnbggb bbbbnnbbbb bbbbnnbbbb bbbnnbbbbb bzzzzzzzzb tzzzzzzzzt tttttttttt'),
  duikboot: drawing('Duikboot', 'tttttttttt ttttyytttt ttttyytttt tyyyyyyyyt yyyyyyyyyy yykkyykkyy yykkyykkyy yyyyyyyyyy tyyyyyyyyt tttttttttt'),
  klok: drawing('Klok', 'zzrrrrrrzz zrrwwwwrrz rrwwkkwwrr rwwwkkwwwr rwwwkkkkwr rwwwkkkkwr rrwwwwwwrr rrwwwwwwrr zrrwwwwrrz zzrrrrrrzz'),
  schildpad: drawing('Schildpad', 'bbbbbbbbbb bbnnnnnbbb bnnnnnnnbb nnnnnnnnbb nnnnnnnngg gggggggggg bggbbggbbb bggbbggbbb zzzzzzzzzz zzzzzzzzzz'),
  beer: drawing('Teddybeer', 'nniiiiiinn nnnnnnnnnn nnnnnnnnnn nnkknnkknn nnkknnkknn nnnnnnnnnn nnnwwwwnnn nnnwkkwnnn nnnwwwwnnn nnnnnnnnnn'),
  zwaan: drawing('Zwaan', 'tttttttttt ttwwwttttt oowwwttttt ttwwttttww ttwwttwwww ttwwwwwwww ttwwwwwwwt tttwwwwwtt bbbbbbbbbb bbbbbbbbbb'),
  plant: drawing('Kamerplant', 'wwggwwggww wgggwwgggw wggggggggw wwggggggww wwwggggwww wwwwggwwww wwooooooww wwooooooww wwwoooowww nnnnnnnnnn'),
  vliegtuig: drawing('Vliegtuig', 'bbbbssbbbb bbbbssbbbb bbbbssbbbb bbssssssbb ssssssssss ssssssssss bbbbssbbbb bbbbssbbbb bbssssssbb bbbbssbbbb'),
  molen: drawing('Molen', 'wbbbbbbbbw wwbbbbbbww bwwbrrbwwb bbwwrrwwbb bbbwwwwbbb bbbwwwwbbb bbwwrrwwbb bwwrrrrwwb wwrrrrrrww gggggggggg')
};
