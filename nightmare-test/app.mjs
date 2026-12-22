import {modes,weights,wheelSectors,position,inversePosition,mazeNeighbors,makeMaze,chooseLevel,fogScan,scanBudget,countdownSeconds,edgeKey,weekKey,pickMode,randomFloat} from './rules.mjs';
import {solvePuzzle} from '../solver.mjs';

const $=id=>document.getElementById(id);
const live=new URLSearchParams(location.search).has('live');
const storageKey=live?'kattentuin.nightmare.live.v1':'kattentuin.nightmare.test.v1';
let local=JSON.parse(localStorage.getItem(storageKey)||'{}'),remote,catalog,game,ticker,tapTimer;
const persist=()=>localStorage.setItem(storageKey,JSON.stringify(local));
if(live&&!local.resetDay20261108){const day='2026-11-08';if(local.completions?.[day])(local.rewarded||={})[day]=true;delete local.completions?.[day];delete local.runs?.['daily:'+day+':v2'];local.resetDay20261108=true;persist();}
const mode=id=>modes.find(item=>item.id===id);

// ---------- Drawings: one line icon per challenge, a cat's head, and the cross ----------
const SVG='http://www.w3.org/2000/svg';
function draw(markup,className,box='0 0 24 24') {
  const node=document.createElementNS(SVG,'svg');
  node.setAttribute('viewBox',box);
  node.setAttribute('aria-hidden','true');
  if(className)node.setAttribute('class',className);
  node.innerHTML=markup;
  return node;
}
const icons={
  blind:'<path d="M3.5 10q8.5 8.5 17 0M6.4 13l-2 2.7M12 14.5v3.3M17.6 13l2 2.7"/>',
  double:'<rect x="4" y="4" width="10.5" height="10.5" rx="2"/><path d="M18 9.5h.5a1.5 1.5 0 0 1 1.5 1.5v7.5a1.5 1.5 0 0 1-1.5 1.5H11A1.5 1.5 0 0 1 9.5 18.5V18"/>',
  shifting:'<path d="M5 8.5h13.5L15 5M19 15.5H5.5L9 19"/>',
  fog:'<path d="M7.3 14a3.7 3.7 0 0 1 0-7.3 5.2 5.2 0 0 1 9.8 1.3A3.1 3.1 0 0 1 17 14ZM5 18h9M17.5 18H19"/>',
  rotate:'<path d="M19 12a7 7 0 1 1-2.4-5.3L19 9M19 4.5V9h-4.5"/>',
  mirror:'<path d="M12 4v2.5M12 10.7v2.6M12 17.5V20M8.5 7v10L3.5 17ZM15.5 7v10h5Z"/>',
  memory:'<rect x="5.5" y="11" width="13" height="9" rx="2.3"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>',
  chaos:'<path d="M13.5 3.5 6 13.5h5l-1 7 7.5-10h-5Z"/>',
  countdown:'<circle cx="12" cy="12.5" r="7.5"/><path d="M12 8.5v4l2.7 1.8M10 2.8h4"/>',
  maze:'<path d="M4 7.5V4h16v16H4v-8.5M8 20v-8.5h4V8h4v8h-4"/>'
};
const headPath='<path d="M17 18.5c.1-3 2.4-4 4.6-2.3l6.4 4.9q4-1.1 8 0l6.4-4.9c2.2-1.7 4.5-.7 4.6 2.3l.6 12c1.6 11-6.6 18.5-15.6 18.5s-17.2-7.5-15.6-18.5Z"/>';
const cross=()=>draw('<path d="m5 5 14 14M19 5 5 19"/>','mark');
// The cat that finds its place on the board: the one you wear in Kattentuin, like in the other games.
const {chosenCat}=live?await import('../season.mjs'):{chosenCat:()=>({art:new URL('../assets/skin-miso.svg',import.meta.url).href})};
async function api(path,body){
  if(live){
    const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Amsterdam',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
    const history=Object.entries(local.spins||{}).map(([date,mode])=>({day:date,week:weekKey(new Date(date+'T12:00:00Z')),mode}));
    const snapshot=()=>({day,week:weekKey(new Date(day+'T12:00:00Z')),spin:local.spins?.[day]||null,weights:weights(history,weekKey(new Date(day+'T12:00:00Z'))),spinWeights:weights(history.filter(item=>item.day!==day),weekKey(new Date(day+'T12:00:00Z'))),completed:Object.entries(local.completions||{}).slice(-14).map(([day,mode])=>({day,mode}))});
    if(path==='state')return snapshot();
    if(path==='spin'){(local.spins||={})[day]||=pickMode(snapshot().weights,randomFloat());persist();return snapshot();}
    if(path==='complete'){
      const selected=chooseLevel(catalog,body.kind,'advanced',day);
      const exact=(given,solution)=>Array.isArray(given)&&given.length===solution.length&&solution.every(cell=>given.includes(cell));
      if(body.day!==day||body.kind!==local.spins?.[day]||body.levelId!==selected.level.id||!exact(body.cats?.[0],body.kind==='maze'?[...selected.level.solution].sort((a,b)=>a-b):selected.level.solution)||body.kind==='double'&&!exact(body.cats?.[1],selected.partner.solution))throw Error('Ongeldige uitkomst');
      const newCompletion=!local.completions?.[day];(local.completions||={})[day]=body.kind;persist();
      if(newCompletion&&!local.rewarded?.[day]){
        const {currentPassLevel,requiredXp}=await import('../pass-track.mjs');
        const key='kattentuin.v1.'+new URL('../',import.meta.url).pathname+'.weekly.004';
        const state=JSON.parse(localStorage.getItem(key)||'null');
        const pass=state?.weeks?.[snapshot().week];
        if(pass){pass.xp=Math.max(pass.xp,requiredXp(Math.min(40,currentPassLevel(pass)+2)));localStorage.setItem(key,JSON.stringify(state));(local.rewarded||={})[day]=true;persist();}
      }
      return {...snapshot(),newCompletion};
    }
    throw Error('Niet beschikbaar');
  }
  const response=await fetch('/api/'+path,{method:body?'POST':'GET',headers:{'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});if(!response.ok)throw Error('Testserver niet bereikbaar');return response.json();
}
const setStatus=text=>{$('play-status').textContent=text;};
let audio;function sound(kind){try{audio||=new (window.AudioContext||window.webkitAudioContext)();const note=audio.createOscillator(),gain=audio.createGain();note.type='sine';note.frequency.value=kind==='wrong'?220:kind==='win'?660:kind==='spin'?440:520;gain.gain.setValueAtTime(.045,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.16);note.connect(gain).connect(audio.destination);note.start();note.stop(audio.currentTime+.17);navigator.vibrate?.(kind==='wrong'?35:12);}catch{}}
function show(tab){
  clearTimeout(tapTimer);
  clearInterval(ticker);
  ticker=null;
  document.body.dataset.view=tab;
  for(const pane of document.querySelectorAll('.pane'))pane.hidden=pane.id!==tab;
  for(const button of document.querySelectorAll('[data-tab]')) {
    button.classList.toggle('active',button.dataset.tab===tab);
    button.setAttribute('aria-pressed',String(button.dataset.tab===tab));
  }
  scrollTo(0,0);
  if(tab==='daily')refreshDaily();
  if(tab==='debug')renderDebug();
}
document.querySelectorAll('[data-tab]').forEach(button=>button.onclick=()=>show(button.dataset.tab));
const percent=new Intl.NumberFormat(globalThis.Language?.locale || 'nl-NL',{style:'percent',maximumFractionDigits:2});
// Ten slices in two shades of night. The slice you got lights up like the moon.
function renderWheel(current,selected,animate=false) {
  const sectors=wheelSectors(current), wheel=$('wheel');
  const point=(angle,radius)=>(radius*Math.sin(angle*Math.PI/180)).toFixed(2)+' '+(-radius*Math.cos(angle*Math.PI/180)).toFixed(2);
  const won=sector=>!animate&&sector.id===selected;
  const slices=sectors.map(sector=>{
    const slice=document.createElementNS(SVG,'path');
    slice.setAttribute('d',`M0 0L${point(sector.start,100)}A100 100 0 ${sector.end-sector.start>180?1:0} 1 ${point(sector.end,100)}Z`);
    slice.setAttribute('class','slice'+(won(sector)?' on':''));
    return slice;
  });
  const drawings=sectors.map(sector=>{
    const group=document.createElementNS(SVG,'g'), icon=draw(icons[sector.id],won(sector)?'on':'');
    for(const [key,value] of Object.entries({x:-13,y:-13,width:26,height:26}))icon.setAttribute(key,value);
    group.setAttribute('transform',`rotate(${sector.center.toFixed(2)}) translate(0 -72)`);
    group.append(icon);
    return group;
  });
  wheel.replaceChildren(...slices,...drawings);
  const winning=sectors.find(sector=>sector.id===selected);
  wheel.style.transition=animate?'':'none';
  wheel.style.transform='rotate('+((animate?1440:0)-(winning||sectors[0]).center)+'deg)';
  $('moon').classList.toggle('up',!!winning&&!animate);
}
// Monday to Sunday: a moon for every night you won.
function renderWeek() {
  const names=['ma','di','wo','do','vr','za','zo'], full=new Intl.DateTimeFormat(globalThis.Language?.locale || 'nl-NL',{weekday:'long',timeZone:'UTC'});
  const won=new Set(remote.completed.map(item=>item.day));
  $('calendar').replaceChildren(...names.map((name,i)=>{
    const date=new Date(remote.week+'T12:00:00Z');
    date.setUTCDate(date.getUTCDate()+i);
    const day=date.toISOString().slice(0,10), item=document.createElement('li');
    item.textContent=name;
    item.className=(won.has(day)?'won ':'')+(day===remote.day?'today':'');
    item.setAttribute('aria-label',full.format(date)+(won.has(day)?', gewonnen':''));
    return item;
  }));
}
async function refreshDaily(){
  try{
    remote=await api('state');
    const selected=mode(remote.spin), done=remote.completed.some(item=>item.day===remote.day);
    renderWheel(remote.spinWeights,remote.spin);
    renderWeek();
    $('daily-title').textContent=selected?selected.name:'Wat wordt het vannacht?';
    $('daily-help').textContent=selected?selected.help:'Het nachtrad kiest elke dag één uitdaging.';
    $('spin').hidden=!!selected;
    $('spin').disabled=false;
    $('daily-play').hidden=!selected;
    $('daily-play').textContent=done?'Speel nog een keer':'Speel';
    $('reward-text').textContent=(done?'Je Battlepass steeg 2 levels.':'Win en je Battlepass stijgt 2 levels.')+(live?'':' (proef)');
    renderDebug();
  }catch{
    $('daily-help').textContent=live?'De uitdaging kon niet worden geladen. Open de pagina opnieuw.':'Start de lokale testserver: node nightmare-test/server.mjs';
  }
}
$('spin').onclick=async()=>{
  $('spin').disabled=true;
  $('daily-title').textContent='Het rad draait';
  $('daily-help').textContent='Wat zou het worden?';
  try {
    const result=await api('spin',{});
    renderWheel(result.spinWeights,result.spin,true);
    sound('spin');
    setTimeout(refreshDaily,4200);
  } catch {
    $('daily-title').textContent='Het rad zit vast';
    $('daily-help').textContent='Draai nog een keer.';
    $('spin').disabled=false;
  }
};
$('daily-play').onclick=()=>start(remote.spin,'advanced',true);
let difficulty='normal';document.querySelectorAll('[data-difficulty]').forEach(button=>button.onclick=()=>{difficulty=button.dataset.difficulty;document.querySelectorAll('[data-difficulty]').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button));});});
function renderModes(){
  $('mode-list').replaceChildren(...modes.map(item=>{
    const button=document.createElement('button'), words=document.createElement('span'), name=document.createElement('strong'), help=document.createElement('small');
    button.type='button';
    name.textContent=item.name;
    help.textContent=item.help;
    words.append(name,help);
    button.append(draw(icons[item.id],'mode-icon'),words);
    button.onclick=()=>start(item.id,difficulty,false);
    return button;
  }));
}
function newGame(kind,tier,daily){
  const day=remote?.day||'2026-01-01',salt=daily?0:local.regenerated||0;
  const {level,partner}=chooseLevel(catalog,kind,tier,day,salt);
  const emptyBoard=()=>({cats:[],crosses:[],wrong:[],turns:0,mirror:false});
  const maze=kind==='maze'?makeMaze(level):null;
  return {
    kind,tier,daily,day,levelId:level.id,
    secondId:kind==='double'?partner.id:undefined,
    alternateId:kind==='shifting'?partner.id:undefined,
    chaosVariant:Number(day.replaceAll('-',''))%2?'mirror-fog':'rotate-fog',
    boards:[emptyBoard(),emptyBoard()],peeks:{beginner:4,normal:2,advanced:1}[tier],
    scans:scanBudget[tier],peekUntil:Date.now()+3500,scanCells:[],
    started:Date.now(),remaining:countdownSeconds[tier],selected:null,
    maze,mazeCats:maze?[...maze.start]:[],finished:false
  };
}
function start(kind,tier,daily){clearInterval(ticker);const key=(daily?'daily:'+remote.day:'practice:'+kind+':'+tier)+':v2';
  clearTimeout(tapTimer); scanArmed=false;const saved=local.runs?.[key];game=saved&&!saved.finished?saved:newGame(kind,tier,daily);game.key=key;if(!game.mazeCats?.length&&game.maze)game.mazeCats=[...game.maze.start];const level=catalog.find(item=>item.id===game.levelId);const solutions=solvePuzzle(level,2);const alt=game.alternateId&&catalog.find(item=>item.id===game.alternateId);const altSolutions=alt?solvePuzzle(alt,2):null;const second=game.secondId&&catalog.find(item=>item.id===game.secondId);
  $('puzzle-audit').textContent=`${kind}: hoofdboard ${solutions.count} oplossing(en)`+(alt?`, wisselboard ${altSolutions.count}`:'')+(game.maze?`, doolhof ${game.maze.proof.length} gecontroleerde terugstappen`:'');if(solutions.count!==1||kind==='shifting'&&(!alt||altSolutions.count!==1)||kind==='double'&&(!second||solvePuzzle(second,2).count!==1)){setStatus('Puzzelcontrole mislukt. Genereer een andere.');show(live?'daily':'debug');return;}save();show('playing');
  $('play-title').textContent=mode(kind).name;
  $('play-help').textContent=kind==='chaos'?'Na elke kat '+(game.chaosVariant==='mirror-fog'?'spiegelt':'draait')+' het bord, en een deel ligt in de mist. Scan gericht.':mode(kind).help;
  setStatus(kind==='maze'?'Tik op een kat en dan op een vrij vak ernaast.':'Tik voor een kruisje, dubbeltik voor een kat. Veeg voor meer kruisjes.');
  $('meters').replaceChildren();
  render();ticker=setInterval(tick,100);}
function save(){local.runs||={};local.runs[game.key]=game;persist();}
function levelFor(index){return catalog.find(item=>item.id===(index?game.secondId:game.levelId));}
function currentRegions(level){const alternate=game.alternateId&&catalog.find(item=>item.id===game.alternateId);return game.kind==='shifting'&&game.boards[0].cats.length%2&&alternate?alternate.regions:level.regions;}
function boardTransform(board){return {turns:game.kind==='rotate'||game.kind==='chaos'&&game.chaosVariant==='rotate-fog'?board.turns:0,mirrored:game.kind==='mirror'||game.kind==='chaos'&&game.chaosVariant==='mirror-fog'?board.mirror:false};}
function isHidden(index,boardIndex){const kind=game.kind,n=levelFor(boardIndex).n,placed=game.boards[boardIndex].cats.length;
  if(kind==='blind')return Date.now()>game.peekUntil;
  if(kind==='memory')return Date.now()>game.peekUntil&&placed>=2&&((index*7+3)%n)<Math.min(n,placed-1);
  if(['fog','chaos'].includes(kind))return Date.now()>game.peekUntil&&!game.scanCells.includes(index)&&Math.floor(index/n)>=(game.tier==='beginner'?2:1);
  return false;}
// The same colours as the puzzles in the garden.
const colors=['#eabd49','#eb91ba','#67b9d9','#a78ada','#8ec66f','#48a9a4','#f4a877','#b1c6da','#ad7958','#f5b8ce','#91a88a','#d6c0ec'];
let scanArmed=false;

function addMazeMarker(cell,actual,barriers,n,regions) {
  for(const [side,neighbor] of [
    ['top',actual-n],['right',actual%n===n-1?-1:actual+1],
    ['bottom',actual+n],['left',actual%n===0?-1:actual-1]
  ]) {
    if(neighbor<0||neighbor>=n*n||barriers.has(edgeKey(actual,neighbor)))cell.classList.add('wall-'+side);
  }
  const cat=game.mazeCats.indexOf(actual);
  const target=game.maze.target.indexOf(actual);
  if(cat<0&&target<0)return;
  const circle=(number,className,small=false)=>{
    const node=draw(`<circle cx="24" cy="24" r="20"/><text x="24" y="${small?34:31}">${number+1}</text>`,className,'0 0 48 48');
    node.style.setProperty('--cat-color',colors[parseInt(regions[game.maze.target[number]],36)]);
    return node;
  };
  if(cat<0) {
    cell.title='Doel voor kat '+(target+1);
    cell.append(circle(target,'maze-target'));
    return;
  }
  const marker=draw(headPath+`<text x="32" y="40">${cat+1}</text>`,'maze-cat','13 12 38 40');
  marker.style.setProperty('--cat-color',colors[parseInt(regions[game.maze.target[cat]],36)]);
  marker.style.setProperty('--hop',cat);
  cell.title='Kat '+(cat+1);
  if(cat===target)cell.classList.add('maze-home');
  cell.append(marker);
  if(target>=0&&cat!==target) {
    cell.title+=' op het doel van kat '+(target+1);
    cell.append(circle(target,'maze-target occupied',true));
  }
}
let freshCat=null;
function render(){
  if(!game)return;
  const boardIndexes=game.kind==='double'?[0,1]:[0];
  const barriers=new Set(game.maze?.barriers);
  const cat=chosenCat().art;
  $('boards').replaceChildren(...boardIndexes.map(boardIndex=>{
    const level=levelFor(boardIndex),state=game.boards[boardIndex],n=level.n,regions=currentRegions(level);
    const board=document.createElement('div');
    board.className='board'+(boardIndexes.length===2?' double':'')+(game.maze?' maze':'');
    board.style.setProperty('--n',n);
    board.dataset.board=boardIndex;
    board.classList.toggle('won',!!game.won);
    const actualAt=visible=>inversePosition(visible,n,...Object.values(boardTransform(state)));
    // What you can see of a square: its colour, or nothing. A hidden square is a bed of its own.
    const bed=visible=>{const actual=actualAt(visible);return isHidden(actual,boardIndex)?'?'+visible:regions[actual];};
    for(let visible=0;visible<n*n;visible++) {
      const actual=actualAt(visible);
      const cell=document.createElement('button');
      cell.type='button';
      cell.className='cell';
      cell.dataset.index=visible;
      cell.style.setProperty('--tile',colors[parseInt(regions[actual],36)%colors.length]);
      if(isHidden(actual,boardIndex))cell.classList.add(['fog','chaos'].includes(game.kind)?'fog':'hidden-color');
      if(!game.maze) {
        const row=Math.floor(visible/n), col=visible%n, own=bed(visible);
        cell.classList.toggle('et',row===0||bed(visible-n)!==own);
        cell.classList.toggle('eb',row===n-1||bed(visible+n)!==own);
        cell.classList.toggle('el',col===0||bed(visible-1)!==own);
        cell.classList.toggle('er',col===n-1||bed(visible+1)!==own);
      }
      if(game.maze) {
        addMazeMarker(cell,actual,barriers,n,regions);
        cell.classList.toggle('selected',game.selected===actual);
      } else if(linkedBlocked(boardIndex,actual)) {
        cell.classList.add('linked');
        cell.title='Geblokkeerd door de kat op het andere bord';
        cell.disabled=true;
      } else if(state.cats.includes(actual)) {
        const img=document.createElement('img'), id=boardIndex+':'+actual;
        img.src=cat;
        img.alt='Kat';
        img.className='placed-cat'+(id===freshCat?' new':'');
        img.style.setProperty('--hop',state.cats.indexOf(actual));
        cell.append(img);
        cell.classList.add('marked');
      } else if(state.wrong.includes(actual)||state.crosses.includes(actual)) {
        cell.append(cross());
        cell.classList.add('marked',state.wrong.includes(actual)?'wrong':'cross');
      }
      cell.setAttribute('aria-label',cell.title||'Vak '+(visible+1));
      cell.onclick=e=>{if(live&&e.detail!==0)return;if(e.detail===0||window.matchMedia('(pointer:fine)').matches)handleTap(visible,boardIndex);};
      cell.addEventListener('pointerup',e=>{if(!live&&e.pointerType!=='mouse')handleTap(visible,boardIndex);});
      cell.oncontextmenu=e=>e.preventDefault();
      board.append(cell);
    }
    return board;
  }));
  freshCat=null;
  $('peek').hidden=!['blind','memory'].includes(game.kind);
  $('peek').disabled=game.peeks<=0;
  $('peek').textContent='Kijk nog '+game.peeks+' keer';
  $('scan').hidden=!['fog','chaos'].includes(game.kind);
  $('scan').disabled=game.scans<=0||game.finished;
  $('scan').textContent=scanArmed?'Tik op een mistvak':'Scan nog '+game.scans+' keer';
  $('scan').setAttribute('aria-pressed',String(scanArmed));
  $('hint').hidden=game.daily||game.tier==='advanced'||!!game.maze;
  const count=game.maze?game.mazeCats.filter((cell,i)=>cell===game.maze.target[i]).length:
    boardIndexes.reduce((sum,i)=>sum+game.boards[i].cats.length,0);
  const goal=boardIndexes.reduce((sum,i)=>sum+levelFor(i).solution.length,0);
  if(game.kind==='countdown') {
    if(!$('seconds'))$('meters').innerHTML='<b class="clock"><span id="seconds"></span> s</b><div class="timebar"><i id="time-fill"></i></div>';
    renderClock();
  } else {
    const found=i=>game.maze?game.mazeCats[i]===game.maze.target[i]:i<count, heads=$('meters');
    heads.classList.remove('hurry');
    heads.setAttribute('role','img');
    heads.setAttribute('aria-label',count+' van de '+goal+' katten');
    if(heads.childElementCount!==goal)heads.replaceChildren(...Array.from({length:goal},()=>draw(headPath,'head','15 14 34 36')));
    [...heads.children].forEach((head,i)=>head.classList.toggle('found',found(i)));
  }
}
function handleTap(index,board){
  if(game.finished)return;
  if(scanArmed) {
    const actual=inversePosition(index,levelFor(board).n,...Object.values(boardTransform(game.boards[board])));
    if(!isHidden(actual,board)){setStatus('Tik op een vak dat nog in de mist ligt.');return;}
    game.scans--;
    game.scanCells=[...new Set([...game.scanCells,...fogScan(actual,levelFor(board).n)])];
    scanArmed=false;
    setStatus('De mist trekt op.');
    save();
    render();
    return;
  }
  if(game.kind==='maze'){mazeTap(index);return;}const key=board+':'+index,now=Date.now();if(game.lastTap===key&&now-game.lastTapAt<320){clearTimeout(tapTimer);game.lastTap=null;place(index,board);}else{game.lastTap=key;game.lastTapAt=now;clearTimeout(tapTimer);tapTimer=setTimeout(()=>mark(index,board),320);}}
function mark(index,boardIndex){if(!game||game.finished||game.kind==='maze')return;const level=levelFor(boardIndex),state=game.boards[boardIndex],actual=inversePosition(index,level.n,...Object.values(boardTransform(state)));if(state.cats.includes(actual)||state.wrong.includes(actual))return;const at=state.crosses.indexOf(actual);if(at<0)state.crosses.push(actual);else state.crosses.splice(at,1);save();render();}
let stroke=null,lastStrokeTap=null;
const boardsElement=$('boards');
boardsElement.onpointerdown=e=>{if(!live||!e.isPrimary||e.button!==0||game?.finished)return;const cell=e.target.closest('.cell'),board=cell?.closest('.board');if(!cell||!board)return;e.preventDefault();const index=Number(cell.dataset.index),side=Number(board.dataset.board),now=performance.now();if(game.kind==='maze'||scanArmed){handleTap(index,side);return;}if(lastStrokeTap?.index===index&&lastStrokeTap.side===side&&now-lastStrokeTap.time<310){lastStrokeTap=null;place(index,side);return;}const state=game.boards[side],actual=inversePosition(index,levelFor(side).n,...Object.values(boardTransform(state)));stroke={id:e.pointerId,side,index,visited:new Set(),paint:!state.crosses.includes(actual),dragged:false,x:e.clientX,y:e.clientY};boardsElement.setPointerCapture(e.pointerId);paintStroke(index,side);};
function paintStroke(index,side){if(!stroke||stroke.visited.has(side+':'+index))return;stroke.visited.add(side+':'+index);const state=game.boards[side],actual=inversePosition(index,levelFor(side).n,...Object.values(boardTransform(state)));if(state.crosses.includes(actual)!==stroke.paint)mark(index,side);}
boardsElement.onpointermove=e=>{if(!stroke||e.pointerId!==stroke.id)return;const steps=Math.ceil(Math.hypot(e.clientX-stroke.x,e.clientY-stroke.y)/8);for(let i=1;i<=steps;i++){const x=stroke.x+(e.clientX-stroke.x)*i/steps,y=stroke.y+(e.clientY-stroke.y)*i/steps,cell=document.elementFromPoint(x,y)?.closest('.cell'),board=cell?.closest('.board');if(!cell||!board||!boardsElement.contains(board))continue;const index=Number(cell.dataset.index),side=Number(board.dataset.board);if(index!==stroke.index||side!==stroke.side)stroke.dragged=true;paintStroke(index,side);}stroke.x=e.clientX;stroke.y=e.clientY;};
const endStroke=e=>{if(!stroke||e.pointerId!==stroke.id)return;if(e.type==='pointerup'&&!stroke.dragged)lastStrokeTap={index:stroke.index,side:stroke.side,time:performance.now()};else lastStrokeTap=null;stroke=null;};
boardsElement.onpointerup=endStroke;boardsElement.onpointercancel=endStroke;
function linkedBlocked(boardIndex,actual){if(game.kind!=='double')return false;const other=game.boards[1-boardIndex],level=levelFor(boardIndex);return other.cats.some(cat=>Math.floor(cat/levelFor(1-boardIndex).n)===Math.floor(actual/level.n)&&cat%levelFor(1-boardIndex).n===actual%level.n);}
function place(index,boardIndex){if(!game||game.finished)return;if(game.kind==='maze'){mazeTap(index);return;}const level=levelFor(boardIndex),state=game.boards[boardIndex],actual=inversePosition(index,level.n,...Object.values(boardTransform(state)));if(game.kind==='countdown'&&timeLeft()<=0){timeout();return;}if(state.cats.includes(actual)||state.wrong.includes(actual))return;const correct=level.solution.includes(actual)&&!linkedBlocked(boardIndex,actual);(correct?state.cats:state.wrong).push(actual);if(correct)freshCat=boardIndex+':'+actual;state.crosses=state.crosses.filter(value=>value!==actual);if(game.kind==='rotate'||game.kind==='chaos'&&game.chaosVariant==='rotate-fog')state.turns=(state.turns+1)%4;if(game.kind==='mirror'||game.kind==='chaos'&&game.chaosVariant==='mirror-fog')state.mirror=!state.mirror;if(game.kind==='countdown')game.remaining+=correct?4:-10;sound(correct?'cat':'wrong');setStatus(correct?(game.kind==='double'?'Goed! Datzelfde vak op het andere bord is nu dicht.':'Goed! Een kat gevonden.'):'Hier hoort geen kat.');if(game.boards.slice(0,game.kind==='double'?2:1).every((board,i)=>board.cats.length===levelFor(i).solution.length))win();else if(game.kind==='countdown'&&timeLeft()<=0)timeout();save();render();}
function mazeTap(visible){const level=levelFor(0),actual=inversePosition(visible,level.n,0,false);if(game.mazeCats.includes(actual)){game.selected=actual;setStatus('Tik nu op een vrij vak ernaast.');}else if(game.selected!==null){if(mazeNeighbors(game.selected,level.n,new Set(),game.mazeCats,new Set(game.maze.barriers)).includes(actual)){game.mazeCats[game.mazeCats.indexOf(game.selected)]=actual;game.selected=null;setStatus('');if(game.mazeCats.every((cell,i)=>cell===game.maze.target[i]))win();save();}else setStatus('Een kat zet één stap tegelijk, en niet door een muur.');}render();}
// The end of a game: the cats jump for joy first, then the card comes up.
function finish(title,text,main,other,wait) {
  const playing=game;
  setTimeout(()=>{
    if(game!==playing||document.body.dataset.view!=='playing')return;
    $('result-cat').src=chosenCat().art;
    $('result-title').textContent=title;
    $('result-text').textContent=text;
    for(const [id,[label,action]] of [['result-main',main],['result-other',other]]) {
      $(id).textContent=label;
      $(id).onclick=()=>{$('result').close();action();};
    }
    $('result').showModal();
  },wait);
}
const leave=()=>show(game.daily?'daily':'practice');
const again=()=>$('restart').click();
async function win(){
  game.finished=game.won=true;
  sound('win');
  setStatus('Gelukt!');
  let text='Oefenen kan zo vaak je wilt.';
  if(game.daily) {
    text='Deze had je vandaag al gewonnen.';
    try{
      const cats=game.kind==='maze'?[game.mazeCats]:game.boards.map(board=>board.cats);
      const result=await api('complete',{day:game.day,kind:game.kind,levelId:game.levelId,cats});
      if(result.newCompletion) {
        text='Je Battlepass stijgt 2 levels.';
        if(!live){local.passTest=Math.min(40,(local.passTest||0)+2);persist();}
      }
    }catch{text='Je hebt gewonnen, maar je beloning kon niet worden opgehaald. Speel hem nog een keer.';}
  }
  finish('Gelukt!',text,['Klaar',leave],['Nog een keer',again],1100);
}
function timeout(){
  game.finished=true;
  save();
  setStatus('De tijd is om.');
  const found=game.boards[0].cats.length, goal=levelFor(0).solution.length;
  finish('De tijd is om',found?'Je vond '+found+' van de '+goal+' katten.':'Goed geeft 4 seconden erbij, fout kost er 10.',['Probeer opnieuw',again],['Stoppen',leave],500);
}
const timeLeft=()=>Math.max(0,game.remaining-(Date.now()-game.started)/1000);
function renderClock() {
  const value=timeLeft();
  $('seconds').textContent=Math.ceil(value);
  $('time-fill').style.width=Math.min(100,value/countdownSeconds[game.tier]*100)+'%';
  $('meters').classList.toggle('hurry',value<=10);
  if(!value&&!game.finished)timeout();
}
function tick(){
  if(!game||game.finished)return;
  if(game.kind==='countdown')renderClock();
  if(['blind','memory','fog','chaos'].includes(game.kind)&&game.peekUntil&&Date.now()>game.peekUntil){
    game.peekUntil=0;
    render();
  }
}
$('peek').onclick=()=>{
  if(game.peeks<=0||game.finished)return;
  game.peeks--;
  game.peekUntil=Date.now()+2500;
  save();
  render();
};
$('scan').onclick=()=>{
  if(game.scans<=0||game.finished)return;
  clearTimeout(tapTimer);
  game.lastTap=null;
  scanArmed=!scanArmed;
  setStatus(scanArmed?'Tik op een vak in de mist.':'');
  render();
};
$('hint').onclick=()=>{const level=levelFor(0),next=level.solution.find(cell=>!game.boards[0].cats.includes(cell));if(next===undefined)return;const shown=position(next,level.n,...Object.values(boardTransform(game.boards[0])));$('boards').querySelector(`[data-board="0"] [data-index="${shown}"]`)?.classList.add('hint');};
$('back').onclick=()=>leave();
$('restart').onclick=()=>{const original=game;game=newGame(original.kind,original.tier,original.daily);game.key=original.key;if(game.maze)game.mazeCats=[...game.maze.start];save();start(original.kind,original.tier,original.daily);};
let simulation=local.simulation||[];
function renderDebug(){
  const history=simulation.filter(entry=>entry.week===remote?.week);
  const current=history.length?weights(history,remote.week):remote?.weights||weights([]);
  $('weights').replaceChildren(...wheelSectors(current).map(sector=>{
    const span=document.createElement('span');
    span.textContent=sector.name+' '+percent.format(sector.fraction);
    return span;
  }));
  $('pass-test').textContent=(local.passTest||0)+' van de 40 niveaus gehaald (proef).';
}
$('simulate-spin').onclick=async()=>{
  if(!remote)return;
  const button=$('simulate-spin');
  button.disabled=true;
  try {
    const week=remote.week;
    const history=simulation.filter(entry=>entry.week===week);
    const result=await api('simulate',{week,history});
    simulation=[...history,{week,mode:result.chosen}];
    local.simulation=simulation;
    persist();
    $('simulation-status').textContent='Proefdraai '+simulation.length+': '+mode(result.chosen).name;
    renderDebug();
  } finally {button.disabled=false;}
};
$('simulate-day').onclick=async()=>{remote=await api('debug/day',{});$('simulation-status').textContent='Testserver een dag vooruitgezet: '+remote.day;refreshDaily();};
$('simulate-week').onclick=async()=>{simulation=[];remote=await api('debug/week',{});local.simulation=[];persist();$('simulation-status').textContent='Nieuwe testweek: '+remote.week;refreshDaily();};
$('regenerate-test').onclick=()=>{local.regenerated=(local.regenerated||0)+1;local.runs=Object.fromEntries(Object.entries(local.runs||{}).filter(([key])=>key.startsWith('daily:')));persist();$('simulation-status').textContent='Nieuwe oefenpuzzels klaargezet. Dagelijkse puzzel blijft dezelfde.';};
$('reset-test').onclick=async()=>{remote=await api('debug/reset',{});local={};simulation=[];persist();$('simulation-status').textContent='Teststand en testserver gereset.';renderDebug();};
$('simulate-pass').onclick=()=>{local.passTest=Math.min(40,(local.passTest||0)+2);persist();renderDebug();};
catalog=(await(await fetch('../campaign.json')).json()).puzzles;
if(live){
  document.title='Nightmare · Kattentuin';
  document.querySelector('.test-badge').textContent='';
  document.querySelector('.return-link').href='../';
  document.querySelector('[data-tab="debug"]').hidden=true;
}
renderWheel(weights([]));renderModes();show('daily');
