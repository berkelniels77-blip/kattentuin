import {mechanics,logicProfile} from './solver.mjs';
import {levelPalette} from './palettes.mjs';
const id=name=>document.getElementById(name);
let rulesSignature;
export const tileColor=(level,index)=>levelPalette(level).colors[index];
export function mixSrgb(first,second,firstShare) {
  const channels=color=>[1,3,5].map(index=>parseInt(color.slice(index,index+2),16));
  const a=channels(first),b=channels(second);
  return '#'+a.map((value,index)=>Math.round(value*firstShare+b[index]*(1-firstShare)).toString(16).padStart(2,'0')).join('');
}
export const androidDarkTile=color=>mixSrgb(color,'#241f32',.8);
const profiles=new Map();
function speedProfile(level) {
  if (level.logic) return level;
  if (!profiles.has(level.id)) profiles.set(level.id,{...level,logic:logicProfile({...level,quota:1,clues:[]})});
  return profiles.get(level.id);
}
// ---------- Special rules, drawn on the board ----------
// Every special rule is a group of squares with a fixed number of cats, so four pictures say it all:
// hatched = no cat; an outline with a number = that many cats inside; a number in a circle = that many cats
// around it; two squares joined by a line = a cat in exactly one of them.
const SVG='http://www.w3.org/2000/svg';
function shape(tag,attributes={},...children) {
  const node=document.createElementNS(SVG,tag);
  for (const [name,value] of Object.entries(attributes)) node.setAttribute(name,value);
  node.append(...children);
  return node;
}
const pictureOf=clue=>clue.count===0 && clue.kind!=='number' ? 'hatched' : clue.kind==='number' ? 'around' : clue.kind==='link' ? 'link' : 'outline';
const pictures={
  hatched:{text:'geen kat', draw:()=>[shape('rect',{class:'key-bed',x:1,y:1,width:22,height:22,rx:6}),shape('path',{class:'key-hatch',d:'M4 12 12 4M4 20 20 4M12 20 20 12'})]},
  outline:{text:'zoveel katten erin', draw:()=>[shape('rect',{class:'clue-line',x:4,y:4,width:18,height:18,rx:6}),shape('circle',{class:'tag',cx:6,cy:6,r:6}),shape('text',{class:'tag-text',x:6,y:9.2,'font-size':9},'2')]},
  around:{text:'zoveel katten eromheen', draw:()=>[shape('circle',{class:'around',cx:12,cy:12,r:11}),shape('text',{class:'around-text',x:12,y:17,'font-size':14},'2')]},
  // Only in the explanation: two cats' heads.
  two:{text:'', draw:()=>[0,1].map(i=>shape('path',{class:'key-head',transform:`translate(${i?5.2:-6.3} ${i?3.5:-3.2}) scale(.38)`,d:'M17 18.5c.1-3 2.4-4 4.6-2.3l6.4 4.9q4-1.1 8 0l6.4-4.9c2.2-1.7 4.5-.7 4.6 2.3l.6 12c1.6 11-6.6 18.5-15.6 18.5s-17.2-7.5-15.6-18.5Z'}))},
  link:{text:'in één van de twee', draw:()=>[shape('path',{class:'clue-line',d:'M8 16 16 8'}),shape('circle',{class:'clue-ring',cx:5.5,cy:18.5,r:3.7}),shape('circle',{class:'clue-ring',cx:18.5,cy:5.5,r:3.7})]}
};
const key=name=>shape('svg',{class:'key',viewBox:'0 0 24 24','aria-hidden':'true'},...pictures[name].draw());
// The picture that goes with a rule in the explanation.
const pictureFor={forbidden:'hatched',zone:'outline',diagonal:'outline',hidden:'outline',number:'around',link:'link',expert:'two'};
function ruleList(kinds) {
  const list=document.createElement('ul');
  for (const kind of kinds) {
    const item=document.createElement('li'), words=document.createElement('p'), name=document.createElement('strong');
    name.textContent=mechanics[kind].label;
    words.append(name,mechanics[kind].description);
    item.append(key(pictureFor[kind]),words);
    list.append(item);
  }
  return list;
}
function ruleDialog(title,kinds,label) {
  const dialog=document.createElement('dialog');
  dialog.className='rules';
  const heading=document.createElement('h2'), close=document.createElement('button');
  heading.textContent=title;
  close.className='big';
  close.textContent=label;
  close.onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>dialog.remove());
  dialog.append(heading,ruleList(kinds),close);
  document.body.append(dialog);
  dialog.showModal();
  return dialog;
}
const kindsOf=level=>new Set([...(level.clues || []).map(clue=>clue.kind),...(level.quota===2?['expert']:[])]);

export function introduce(level,read,write) {
  const seen=read('world.rules',[]), fresh=[...kindsOf(level)].filter(kind=>!seen.includes(kind));
  if (!fresh.length) return;
  const dialog=ruleDialog('Nieuw in dit level',fresh,'Begrepen');
  dialog.addEventListener('close',()=>write('world.rules',[...new Set([...seen,...fresh])]));
  return dialog;
}

let drawn=[];
function clearClues() {
  rulesSignature=undefined;
  drawn=[];
  delete id('board').dataset.clueReveal;
  id('puzzle-rules').hidden=true;
}
// One layer lies between the beds and the cats (lines), one on top of the cats (numbers).
function drawClues(level,cells,clues) {
  const n=level.n, r=.17+n*.008, lines=shape('svg',{class:'clue-lines',viewBox:`0 0 ${n} ${n}`,'aria-hidden':'true'}), tags=shape('svg',{class:'clue-tags',viewBox:`0 0 ${n} ${n}`,'aria-hidden':'true'});
  const spot=index=>[index%n+.5,Math.floor(index/n)+.5], taken=[];
  // The number sits on the outline, at the first end or corner that is still free.
  const free=options=>{
    const place=options.find(([x,y])=>taken.every(([a,b])=>Math.hypot(a-x,b-y)>r*2.1)) || options[0];
    taken.push(place);
    return place;
  };
  // Two outlines that share squares get two colours, dark and white, so you see where each one ends.
  const outlines=[];
  const outline=(line,light,attributes)=>line.append(...(light?['clue-edge','clue-line']:['clue-line']).map(name=>shape('rect',{...attributes,class:name})));
  drawn=clues.flatMap(clue=>{
    const picture=pictureOf(clue);
    if (picture==='hatched') { for (const index of clue.cells) cells[index].classList.add('puzzle-forbidden'); return []; }
    const line=shape('g',{class:'clue'}), tag=shape('g',{class:'clue'});
    if (picture==='link') {
      const [a,b]=clue.cells.map(spot), length=Math.hypot(b[0]-a[0],b[1]-a[1]), ring=.36, dx=(b[0]-a[0])/length*ring, dy=(b[1]-a[1])/length*ring;
      line.append(shape('path',{class:'clue-line',d:`M${a[0]+dx} ${a[1]+dy}L${b[0]-dx} ${b[1]-dy}`}),...[a,b].map(([cx,cy])=>shape('circle',{class:'clue-ring',cx,cy,r:ring})));
    } else if (picture==='around') {
      tag.append(shape('circle',{class:'around',r:.31}),shape('text',{class:'around-text',y:.14,'font-size':.42},String(clue.count)));
    } else {
      const inset=.07+(outlines.length%3)*.06, points=clue.cells.map(spot);
      const light=outlines.some(other=>!other.light && other.cells.some(index=>clue.cells.includes(index)));
      outlines.push({cells:clue.cells,light});
      for (const part of [line,tag]) part.classList.toggle('light',light);
      let place;
      if (clue.kind==='diagonal') {
        // A long rounded shape through the middle of its squares.
        const [first,last]=[points[0],points.at(-1)], length=Math.hypot(last[0]-first[0],last[1]-first[1]), ux=(last[0]-first[0])/length, uy=(last[1]-first[1])/length, half=.36, end=.42;
        const cx=(first[0]+last[0])/2, cy=(first[1]+last[1])/2, long=length/2+end;
        outline(line,light,{x:-long,y:-half,width:long*2,height:half*2,rx:half,transform:`translate(${cx} ${cy}) rotate(${Math.atan2(uy,ux)*180/Math.PI})`});
        place=free([[first[0]-ux*end,first[1]-uy*end],[last[0]+ux*end,last[1]+uy*end]]);
      } else {
        const xs=points.map(p=>p[0]), ys=points.map(p=>p[1]), x0=Math.min(...xs)-.5+inset, x1=Math.max(...xs)+.5-inset, y0=Math.min(...ys)-.5+inset, y1=Math.max(...ys)+.5-inset;
        outline(line,light,{x:x0,y:y0,width:x1-x0,height:y1-y0,rx:.26});
        const k=.09;
        place=free([[x0+k,y0+k],[x1-k,y0+k],[x0+k,y1-k],[x1-k,y1-k]]);
      }
      // Never half off the board.
      const [x,y]=place.map(value=>Math.max(r+.02,Math.min(n-r-.02,value)));
      tag.append(shape('circle',{class:'tag',cx:x,cy:y,r}),shape('text',{class:'tag-text',x,y:y+r*.5,'font-size':r*1.45},String(clue.count)));
    }
    lines.append(line);
    tags.append(tag);
    return [{clue,line,tag}];
  });
  id('board').append(lines,tags);
}
export function showClues(level,cells,marks,attempts) {
  if (!cells?.length || !marks) return;
  const board=id('board'), all=level.clues || [], marked=new Set([...attempts,...marks.flatMap((mark,i)=>mark===2?[i]:[])]);
  const reveal=marked.size>=3 || board.dataset.clueReveal==='true';
  if (reveal) board.dataset.clueReveal='true';
  const signature=level.id+':'+reveal;
  if (rulesSignature!==signature) {
    rulesSignature=signature;
    const clues=all.filter(clue=>clue.kind!=='hidden' || reveal), quota=level.quota || 1;
    const rules=id('game').querySelectorAll('.rule-strip li');
    if (rules.length>=2) {
      rules[0].lastChild.textContent=quota===2?'2 katten per kleur':'1 kat per kleur';
      rules[1].lastChild.textContent=quota===2?'2 katten per rij en kolom':'1 kat per rij en kolom';
    }
    for (const layer of board.querySelectorAll('.clue-lines, .clue-tags')) layer.remove();
    for (const cell of cells) cell.classList.remove('puzzle-forbidden');
    if (clues.length) drawClues(level,cells,clues); else drawn=[];
    // Under the board: only the pictures that are in this level. A tap opens the full explanation.
    const panel=id('puzzle-rules');
    panel.hidden=!all.length;
    panel.onclick=()=>ruleDialog('Speciale regels',kindsOf(level),'Verder spelen');
    panel.replaceChildren(...[...new Set(clues.map(pictureOf))].map(name=>{
      const item=document.createElement('span');
      item.append(key(name),pictures[name].text);
      return item;
    }),...(clues.length<all.length?['Na drie zetten verschijnt er nog een omlijning']:[]));
  }
  // What is complete steps back, and a number moves aside for what you put in its square.
  for (const {clue,line,tag} of drawn) {
    const full=clue.cells.filter(index=>marks[index]===1).length===clue.count;
    for (const part of [line,tag]) part.classList.toggle('full',full && clue.count>0);
    if (clue.kind==='number') {
      const [x,y]=[clue.center%level.n,Math.floor(clue.center/level.n)];
      tag.setAttribute('transform',marks[clue.center]?`translate(${x+.24} ${y+.24}) scale(.68)`:`translate(${x+.5} ${y+.5})`);
    }
  }
}

export {speedProfile,clearClues};
