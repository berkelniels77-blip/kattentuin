import {modes,weights,wheelSectors,position,inversePosition,mazeNeighbors,makeMaze,chooseLevel,fogScan,scanBudget,countdownSeconds,edgeKey,weekKey,pickMode,randomFloat} from './rules.mjs';
import {solvePuzzle} from '../solver.mjs';

const $=id=>document.getElementById(id);
const live=new URLSearchParams(location.search).has('live');
const storageKey=live?'kattentuin.nightmare.live.v1':'kattentuin.nightmare.test.v1';
let local=JSON.parse(localStorage.getItem(storageKey)||'{}'),remote,catalog,game,ticker,tapTimer;
const persist=()=>localStorage.setItem(storageKey,JSON.stringify(local));
if(live&&!local.resetDay20261108){const day='2026-11-08';if(local.completions?.[day])(local.rewarded||={})[day]=true;delete local.completions?.[day];delete local.runs?.['daily:'+day+':v2'];local.resetDay20261108=true;persist();}
const mode=id=>modes.find(item=>item.id===id);
function chosenCat(){if(!live)return null;const root=new URL('../',import.meta.url),prefix='kattentuin.v1.'+root.pathname+'.';const selected=JSON.parse(localStorage.getItem(prefix+'wardrobe')||'{}').selected||'miso';if(selected.startsWith('pass-')){const weekly=JSON.parse(localStorage.getItem(prefix+'weekly.004')||'{}');return weekly.passSkins?.[selected.slice(5)]?.art?new URL('../'+weekly.passSkins[selected.slice(5)].art,import.meta.url).href:null;}return new URL('../'+(['aurora','saffier'].includes(selected)?'skin-':'assets/skin-')+selected+'.svg',import.meta.url).href;}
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
function show(tab){clearTimeout(tapTimer);clearInterval(ticker);ticker=null;for(const pane of document.querySelectorAll('.pane'))pane.hidden=pane.id!==tab;for(const button of document.querySelectorAll('.tabs button'))button.classList.toggle('active',button.dataset.tab===tab);if(tab==='daily')refreshDaily();if(tab==='debug')renderDebug();}
document.querySelectorAll('.tabs button').forEach(button=>button.onclick=()=>show(button.dataset.tab));
const paint=['#f7c371','#deaccb','#a9c9ed','#b9dcb2','#c9b8ed','#f5b3a2','#aad6d1','#f7d89a','#b5c6f0','#e5b8df'];
const percent=new Intl.NumberFormat('nl-NL',{style:'percent',maximumFractionDigits:2});
function renderWheel(current,selected,animate=false) {
  const sectors=wheelSectors(current);
  const wheel=$('wheel');
  wheel.style.background='conic-gradient('+sectors.map((sector,i)=>paint[i]+' '+sector.start+'deg '+sector.end+'deg').join(',')+')';
  wheel.replaceChildren(...sectors.map(sector=>{
    const span=document.createElement('span');
    const radians=sector.center*Math.PI/180;
    span.style.left=(50+35*Math.sin(radians))+'%';
    span.style.top=(50-35*Math.cos(radians))+'%';
    span.textContent=sector.icon;
    span.title=sector.name+' · '+percent.format(sector.fraction);
    return span;
  }));
  const winning=sectors.find(sector=>sector.id===selected);
  wheel.style.transition=animate?'':'none';
  wheel.style.transform='rotate('+((animate?1440:0)-(winning?.center||0))+'deg)';
}
async function refreshDaily(){try{remote=await api('state');renderWheel(remote.spinWeights,remote.spin);$('day-label').textContent='Nederlandse dag: '+remote.day;$('spin').disabled=!!remote.spin;$('spin').textContent=remote.spin?'Vandaag al gedraaid':'Draai voor vandaag';const selected=mode(remote.spin);$('daily-title').textContent=selected?selected.icon+' '+selected.name:'Vandaag wacht op jou';$('daily-help').textContent=selected?.help||'Draai het rad om de uitdaging te ontdekken.';$('daily-play').hidden=!selected;$('daily-play').textContent=remote.completed.some(item=>item.day===remote.day)?'Opnieuw spelen':'Start de uitdaging';$('calendar').replaceChildren(...remote.completed.map(item=>{const badge=document.createElement('span');badge.textContent='✅ '+item.day;return badge;}));renderDebug();}catch(error){$('daily-help').textContent=live?'De uitdaging kon niet worden geladen. Open de pagina opnieuw.':'Start de lokale testserver: node nightmare-test/server.mjs';}}
$('spin').onclick=async()=>{
  $('spin').disabled=true;
  try {
    const result=await api('spin',{});
    renderWheel(result.spinWeights,result.spin,true);
    sound('spin');
    setTimeout(refreshDaily,4200);
  } catch {
    $('daily-help').textContent='Draaien is mislukt. Probeer opnieuw.';
    $('spin').disabled=false;
  }
};
$('daily-play').onclick=()=>start(remote.spin,'advanced',true);
let difficulty='normal';document.querySelectorAll('[data-difficulty]').forEach(button=>button.onclick=()=>{difficulty=button.dataset.difficulty;document.querySelectorAll('[data-difficulty]').forEach(b=>b.classList.toggle('active',b===button));});
function renderModes(){$('mode-list').replaceChildren(...modes.map(item=>{const button=document.createElement('button');button.innerHTML=`<strong>${item.icon} ${item.name}</strong><small>${item.help}</small>`;button.onclick=()=>start(item.id,difficulty,false);return button;}));}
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
  clearTimeout(tapTimer); scanArmed=false;game=local.runs?.[key]||newGame(kind,tier,daily);game.key=key;if(!game.mazeCats?.length&&game.maze)game.mazeCats=[...game.maze.start];const level=catalog.find(item=>item.id===game.levelId);const solutions=solvePuzzle(level,2);const alt=game.alternateId&&catalog.find(item=>item.id===game.alternateId);const altSolutions=alt?solvePuzzle(alt,2):null;const second=game.secondId&&catalog.find(item=>item.id===game.secondId);
  $('puzzle-audit').textContent=`${kind}: hoofdboard ${solutions.count} oplossing(en)`+(alt?`, wisselboard ${altSolutions.count}`:'')+(game.maze?`, doolhof ${game.maze.proof.length} gecontroleerde terugstappen`:'');if(solutions.count!==1||kind==='shifting'&&(!alt||altSolutions.count!==1)||kind==='double'&&(!second||solvePuzzle(second,2).count!==1)){setStatus('Puzzelcontrole mislukt. Genereer een andere.');show(live?'daily':'debug');return;}save();$('playing').hidden=false;document.querySelectorAll('.pane:not(#playing)').forEach(pane=>pane.hidden=true);document.querySelectorAll('.tabs button').forEach(button=>button.classList.remove('active'));$('play-tag').textContent=daily?'DAGELIJKSE UITDAGING · '+game.day:tier.toUpperCase()+' · OEFENEN';$('play-title').textContent=mode(kind).icon+' '+mode(kind).name;$('play-help').textContent=kind==='chaos'?'Combinatie: '+(game.chaosVariant==='mirror-fog'?'spiegelen + mist.':'draaien + mist.')+' Scan de verborgen gebieden.':mode(kind).help;setStatus('Veel succes!');render();ticker=setInterval(tick,100);}
function save(){local.runs||={};local.runs[game.key]=game;persist();}
function levelFor(index){return catalog.find(item=>item.id===(index?game.secondId:game.levelId));}
function currentRegions(level){const alternate=game.alternateId&&catalog.find(item=>item.id===game.alternateId);return game.kind==='shifting'&&game.boards[0].cats.length%2&&alternate?alternate.regions:level.regions;}
function boardTransform(board){return {turns:game.kind==='rotate'||game.kind==='chaos'&&game.chaosVariant==='rotate-fog'?board.turns:0,mirrored:game.kind==='mirror'||game.kind==='chaos'&&game.chaosVariant==='mirror-fog'?board.mirror:false};}
function isHidden(index,boardIndex){const kind=game.kind,n=levelFor(boardIndex).n,placed=game.boards[boardIndex].cats.length;
  if(kind==='blind')return Date.now()>game.peekUntil;
  if(kind==='memory')return Date.now()>game.peekUntil&&placed>=2&&((index*7+3)%n)<Math.min(n,placed-1);
  if(['fog','chaos'].includes(kind))return Date.now()>game.peekUntil&&!game.scanCells.includes(index)&&Math.floor(index/n)>=(game.tier==='beginner'?2:1);
  return false;}
const colors=['#f0bc6e','#e49cba','#8fcbd4','#c1addf','#abd38b','#efaa8a','#9db9e5','#dfc18b','#8ec8b9','#d6a9aa','#c3c8a1','#b9a9d9'];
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
  const identity=cat>=0?cat:target;
  const color=colors[parseInt(regions[game.maze.target[identity]],36)];
  const marker=document.createElement('span');
  marker.className=cat>=0?'maze-cat':'maze-target';
  marker.style.setProperty('--cat-color',color);
  marker.textContent=identity+1;
  cell.title=cat>=0?'Kat '+(cat+1):'Doel voor kat '+(target+1);
  if(cat>=0&&cat===target)cell.classList.add('maze-home');
  cell.append(marker);
  if(cat>=0&&target>=0&&cat!==target) {
    const badge=document.createElement('span');
    badge.className='maze-target occupied';
    badge.style.setProperty('--cat-color',colors[parseInt(regions[actual],36)]);
    badge.textContent=target+1;
    cell.title+=' op het doel van kat '+(target+1);
    cell.append(badge);
  }
}
function render(){
  if(!game)return;
  const boardIndexes=game.kind==='double'?[0,1]:[0];
  const barriers=new Set(game.maze?.barriers);
  $('boards').replaceChildren(...boardIndexes.map(boardIndex=>{
    const level=levelFor(boardIndex),state=game.boards[boardIndex],n=level.n,regions=currentRegions(level);
    const board=document.createElement('div');
    board.className='board'+(boardIndexes.length===2?' double':'')+(game.maze?' maze':'');
    board.style.setProperty('--n',n);
    board.dataset.board=boardIndex;
    for(let visible=0;visible<n*n;visible++) {
      const actual=inversePosition(visible,n,...Object.values(boardTransform(state)));
      const cell=document.createElement('button');
      cell.type='button';
      cell.className='cell';
      cell.dataset.index=visible;
      cell.style.setProperty('--tile',colors[parseInt(regions[actual],36)%colors.length]);
      if(isHidden(actual,boardIndex))cell.classList.add(['fog','chaos'].includes(game.kind)?'fog':'hidden-color');
      if(game.maze) {
        addMazeMarker(cell,actual,barriers,n,regions);
        cell.classList.toggle('selected',game.selected===actual);
      } else if(linkedBlocked(boardIndex,actual)) {
        cell.classList.add('linked');
        cell.textContent='🔒';
        cell.title='Geblokkeerd door de kat op het andere bord';
        cell.disabled=true;
      } else if(state.cats.includes(actual)) {
        const art=chosenCat();if(art){const img=document.createElement('img');img.src=art;img.alt='Kat';img.className='placed-cat';cell.append(img);}else cell.textContent='🐱';
        cell.classList.add('marked');
      } else if(state.wrong.includes(actual)||state.crosses.includes(actual)) {
        cell.textContent='✕';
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
  $('peek').hidden=!['blind','memory'].includes(game.kind);
  $('peek').disabled=game.peeks<=0;
  $('peek').textContent='👁 Bekijk ('+game.peeks+')';
  $('scan').hidden=!['fog','chaos'].includes(game.kind);
  $('scan').disabled=game.scans<=0||game.finished;
  $('scan').textContent=scanArmed?'Tik op een mistvak':'🔦 Scan ('+game.scans+')';
  $('scan').setAttribute('aria-pressed',String(scanArmed));
  $('hint').hidden=game.daily||game.tier==='advanced'||!!game.maze;
  const count=game.maze?game.mazeCats.filter((cell,i)=>cell===game.maze.target[i]).length:
    boardIndexes.reduce((sum,i)=>sum+game.boards[i].cats.length,0);
  const goal=boardIndexes.reduce((sum,i)=>sum+levelFor(i).solution.length,0);
  if(game.kind==='countdown') {
    if(!$('seconds'))$('meters').innerHTML='<div>⏱️ <span id="seconds"></span> seconden</div><div class="timebar"><i id="time-fill"></i></div>';
    renderClock();
  } else $('meters').textContent='🐱 '+count+' / '+goal;
}
function handleTap(index,board){
  if(game.finished)return;
  if(scanArmed) {
    const actual=inversePosition(index,levelFor(board).n,...Object.values(boardTransform(game.boards[board])));
    if(!isHidden(actual,board)){setStatus('Kies een vak dat nog in de mist ligt.');return;}
    game.scans--;
    game.scanCells=[...new Set([...game.scanCells,...fogScan(actual,levelFor(board).n)])];
    scanArmed=false;
    setStatus('Dit vak en zijn directe buren zijn onthuld.');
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
function place(index,boardIndex){if(!game||game.finished)return;if(game.kind==='maze'){mazeTap(index);return;}const level=levelFor(boardIndex),state=game.boards[boardIndex],actual=inversePosition(index,level.n,...Object.values(boardTransform(state)));if(game.kind==='countdown'&&timeLeft()<=0){timeout();return;}if(state.cats.includes(actual)||state.wrong.includes(actual))return;const correct=level.solution.includes(actual)&&!linkedBlocked(boardIndex,actual);(correct?state.cats:state.wrong).push(actual);state.crosses=state.crosses.filter(value=>value!==actual);if(game.kind==='rotate'||game.kind==='chaos'&&game.chaosVariant==='rotate-fog')state.turns=(state.turns+1)%4;if(game.kind==='mirror'||game.kind==='chaos'&&game.chaosVariant==='mirror-fog')state.mirror=!state.mirror;if(game.kind==='countdown')game.remaining+=correct?4:-10;sound(correct?'cat':'wrong');setStatus(correct?(game.kind==='double'?'Goed! Hetzelfde vak op het andere bord is nu geblokkeerd.':'Goed! Een katje gevonden.'):'Dat vak is niet goed. Probeer verder.');if(game.boards.slice(0,game.kind==='double'?2:1).every((board,i)=>board.cats.length===levelFor(i).solution.length))win();else if(game.kind==='countdown'&&timeLeft()<=0)timeout();save();render();}
function mazeTap(visible){const level=levelFor(0),actual=inversePosition(visible,level.n,0,false);if(game.mazeCats.includes(actual)){game.selected=actual;setStatus('Kies een vrij buurvak.');}else if(game.selected!==null){if(mazeNeighbors(game.selected,level.n,new Set(),game.mazeCats,new Set(game.maze.barriers)).includes(actual)){game.mazeCats[game.mazeCats.indexOf(game.selected)]=actual;game.selected=null;setStatus('Kat verschoven.');if(game.mazeCats.every((cell,i)=>cell===game.maze.target[i]))win();save();}else setStatus('Alleen één stap naar een vrij buurvak.');}render();}
async function win(){game.finished=true;sound('win');setStatus('✨ Gelukt! '+(game.daily?live?'Dag voltooid! Je Battlepass stijgt twee levels.':'Dag voltooid; Battlepass +2 wordt in deze test gesimuleerd.':'Je kunt onbeperkt opnieuw oefenen.'));if(game.daily){try{const cats=game.kind==='maze'?[game.mazeCats]:game.boards.map(board=>board.cats);const result=await api('complete',{day:game.day,kind:game.kind,levelId:game.levelId,cats});if(result.newCompletion&&!live){local.passTest=Math.min(40,(local.passTest||0)+2);persist();}refreshDaily();}catch{setStatus('Voltooid, maar de uitkomst kon niet worden bevestigd.');}}}
function timeout(){
  game.finished=true;
  save();
  setStatus('⏱️ Tijd voorbij. Probeer dezelfde puzzel opnieuw.');
}
const timeLeft=()=>Math.max(0,game.remaining-(Date.now()-game.started)/1000);
function renderClock() {
  const value=timeLeft();
  $('seconds').textContent=Math.ceil(value);
  $('time-fill').style.width=Math.min(100,value/countdownSeconds[game.tier]*100)+'%';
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
  setStatus(scanArmed?'Tik op een mistvak.':'Scan geannuleerd.');
  render();
};
$('hint').onclick=()=>{const level=levelFor(0),next=level.solution.find(cell=>!game.boards[0].cats.includes(cell));if(next===undefined)return;const shown=position(next,level.n,...Object.values(boardTransform(game.boards[0])));$('boards').querySelector(`[data-board="0"] [data-index="${shown}"]`)?.classList.add('hint');};
$('back').onclick=()=>show(game.daily?'daily':'practice');$('restart').onclick=()=>{const original=game;game=newGame(original.kind,original.tier,original.daily);game.key=original.key;if(game.maze)game.mazeCats=[...game.maze.start];save();start(original.kind,original.tier,original.daily);};
let simulation=local.simulation||[];
function renderDebug(){
  const history=simulation.filter(entry=>entry.week===remote?.week);
  const current=history.length?weights(history,remote.week):remote?.weights||weights([]);
  $('weights').replaceChildren(...wheelSectors(current).map(sector=>{
    const span=document.createElement('span');
    span.textContent=sector.icon+' '+sector.name+' · '+percent.format(sector.fraction);
    return span;
  }));
  $('pass-test').textContent=(local.passTest||0)+' van 40 niveaus · '+(local.passTest||0)+' prijzen klaar om te claimen (simulatie)';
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
if(live){document.title='Daily Nightmare · Katten Tuin';const themeKey='kattentuin.v1.'+new URL('../',import.meta.url).pathname+'.dark-mode';if(JSON.parse(localStorage.getItem(themeKey)||'false'))document.documentElement.dataset.theme='dark';}
if(live){document.body.classList.add('nightmare-live');document.querySelector('.top small').textContent='🐱 KATTEN TUIN';document.querySelector('.test-badge').textContent='DAGELIJKS';document.querySelector('.intro').textContent='Elke dag een nieuwe uitdaging. Draai het nachtrad en speel de gekozen modus.';document.querySelector('.return-link').href='../';document.querySelector('.return-link').textContent='← Terug naar Katten Tuin';document.querySelector('.reward').textContent='🎁 Bij de eerste winst van vandaag: +2 Battlepass-levels';document.querySelector('[data-tab="debug"]').hidden=true;}
renderWheel(weights([]));renderModes();show('daily');
