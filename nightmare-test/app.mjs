import {modes,weights,wheelSectors,position,inversePosition,mazeNeighbors,makeMaze,chooseLevel,fogScan,scanBudget,countdownSeconds,edgeKey,weekKey,pickMode,randomFloat} from './rules.mjs';
import {solvePuzzle} from '../solver.mjs';
import {createSky} from '../capy-fx.mjs';
import {calm,enliven,liveCat,loadCat,mood} from '../cat-life.mjs';
import {createShow,crossArt,headArt} from '../puzzle-show.mjs';
import {tone} from '../spellen/sfx.mjs';
import {rattle,sparkle} from '../wheel-show.mjs';
import {turnBoard,turnOver,walk} from './show.mjs';

const $=id=>document.getElementById(id);
const live=new URLSearchParams(location.search).has('live');
const storageKey=live?'kattentuin.nightmare.live.v1':'kattentuin.nightmare.test.v1';
let local=JSON.parse(localStorage.getItem(storageKey)||'{}'),remote,catalog,game,ticker,tapTimer;
const persist=()=>localStorage.setItem(storageKey,JSON.stringify(local));
if(live&&!local.resetDay20261108){const day='2026-11-08';if(local.completions?.[day])(local.rewarded||={})[day]=true;delete local.completions?.[day];delete local.runs?.['daily:'+day+':v2'];local.resetDay20261108=true;persist();}
const mode=id=>modes.find(item=>item.id===id);

// ---------- Drawings: one line icon per challenge, and a cat's head ----------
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
// Soft sounds, and a little spooky. They follow the switches for sound and vibration of Kattentuin (../spellen/sfx.mjs).
const up=(note,step)=>note*2**(step/12);
const sounds={
  cat:step=>{tone(up(523,step),{type:'triangle',dur:.16,vol:.16});tone(up(784,step),{type:'triangle',at:.07,dur:.22,vol:.14});},
  miss:()=>{tone(262,{type:'triangle',dur:.34,vol:.22,to:110});tone(277,{dur:.34,vol:.12,to:116,vibrato:8});},
  cross:()=>tone(735,{dur:.06,vol:.09}),
  line:step=>{tone(up(880,step),{dur:.12,vol:.1});tone(up(1320,step),{at:.06,dur:.18,vol:.1});},
  head:step=>tone(up(1047,step),{dur:.14,vol:.07}),
  puff:()=>tone(150,{type:'triangle',dur:.14,vol:.12,to:80}),
  pop:()=>tone(420,{dur:.1,vol:.1,to:820}),
  flap:()=>{for(const at of [0,.07,.14])tone(300,{type:'triangle',at,dur:.05,vol:.05,to:210});},
  squeak:()=>tone(1500,{dur:.08,vol:.05,to:2100}),
  coin:()=>{tone(988,{dur:.08,vol:.08});tone(1319,{at:.07,dur:.2,vol:.08});},
  turn:()=>tone(190,{type:'triangle',dur:.5,vol:.1,to:330,vibrato:5}),
  flip:()=>tone(520,{type:'triangle',dur:.16,vol:.07,to:300}),
  step:()=>tone(390,{type:'triangle',dur:.07,vol:.1,to:520}),
  tick:()=>tone(1150,{type:'triangle',dur:.03,vol:.06}),
  spin:()=>tone(220,{type:'triangle',dur:.7,vol:.12,to:660}),
  chosen:()=>[523,659,784,1047].forEach((note,i)=>tone(note,{type:'triangle',at:i*.08,dur:.24,vol:.12})),
  win:()=>[523,659,784,1047,1319].forEach((note,i)=>tone(note,{type:'triangle',at:i*.09,dur:.26,vol:.14}))
};
const felt={cat:12,miss:35,win:30,chosen:20,spin:12};
const switchedOff=name=>{try{return localStorage.getItem('kattentuin.v1.'+new URL('../',import.meta.url).pathname+'.'+name)==='false';}catch{return false;}};
let lastSound={};
function sound(kind,step=0) {
  const now=performance.now();
  if(now-(lastSound[kind]||-1e9)<45)return;
  lastSound[kind]=now;
  try {
    sounds[kind]?.(step);
    if(felt[kind]&&!switchedOff('haptics-enabled'))navigator.vibrate?.(felt[kind]);
  } catch {}
}
// Everything that flies, over the whole page.
const sky=createSky(document.body,420);
function show(tab){
  clearTimeout(tapTimer);
  clearInterval(ticker);
  ticker=null;
  document.body.dataset.view=tab;
  if(tab!=='playing')for(const each of shows)each.close();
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
    rattle($('wheel'),document.querySelector('.pointer'),wheelSectors(result.spinWeights).map(sector=>sector.end),4000,()=>sound('tick'));
    setTimeout(()=>refreshDaily().then(landed),calm()?300:4200);
  } catch {
    $('daily-title').textContent='Het rad zit vast';
    $('daily-help').textContent='Draai nog een keer.';
    $('spin').disabled=false;
  }
};
// The wheel has chosen: stars jump off it, and the moon wakes up.
function landed() {
  sound('chosen');
  if(document.body.dataset.view==='daily')sparkle(sky,$('wheel'),['#f7d774','#ffe9a8','#ffffff','#a797f5']);
}
// Until then it snores.
let snoring;
function snore() {
  clearTimeout(snoring);
  snoring=setTimeout(snore,3400);
  if(calm()||document.hidden||document.body.dataset.view!=='daily'||$('moon').classList.contains('up')||$('spin').disabled)return;
  const r=$('moon').getBoundingClientRect();
  for(let i=0;i<3;i++)sky.fx.add({kind:'words',text:'z',x:r.right-r.width*.12+i*9,y:r.top+r.height*.16-i*11,vx:9,vy:-24,sway:12,size:.95+i*.28,life:2,age:-i*.38,color:'#fff6d8',edge:'#2f2663'});
  sky.wake();
}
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
    maze,mazeCats:maze?[...maze.start]:[],finished:false,fresh:true
  };
}
function start(kind,tier,daily){clearInterval(ticker);const key=(daily?'daily:'+remote.day:'practice:'+kind+':'+tier)+':v2';
  clearTimeout(tapTimer); scanArmed=false;const saved=local.runs?.[key];game=saved&&!saved.finished?saved:newGame(kind,tier,daily);game.key=key;if(!game.mazeCats?.length&&game.maze)game.mazeCats=[...game.maze.start];const level=catalog.find(item=>item.id===game.levelId);const solutions=solvePuzzle(level,2);const alt=game.alternateId&&catalog.find(item=>item.id===game.alternateId);const altSolutions=alt?solvePuzzle(alt,2):null;const second=game.secondId&&catalog.find(item=>item.id===game.secondId);
  $('puzzle-audit').textContent=`${kind}: hoofdboard ${solutions.count} oplossing(en)`+(alt?`, wisselboard ${altSolutions.count}`:'')+(game.maze?`, doolhof ${game.maze.proof.length} gecontroleerde terugstappen`:'');if(solutions.count!==1||kind==='shifting'&&(!alt||altSolutions.count!==1)||kind==='double'&&(!second||solvePuzzle(second,2).count!==1)){setStatus('Puzzelcontrole mislukt. Genereer een andere.');show(live?'daily':'debug');return;}save();show('playing');
  $('play-title').textContent=mode(kind).name;
  $('play-help').textContent=kind==='chaos'?'Na elke kat '+(game.chaosVariant==='mirror-fog'?'spiegelt':'draait')+' het bord, en een deel ligt in de mist. Scan gericht.':mode(kind).help;
  setStatus(kind==='maze'?'Tik op een kat en dan op een vrij vak ernaast.':'Tik voor een kruisje, dubbeltik voor een kat. Veeg voor meer kruisjes.');
  $('meters').replaceChildren();
  plant();render();
  for(const side of sides()) {
    const level=levelFor(side);
    shows[side].open({level:{n:level.n,regions:null},cells:[...boards[side].children],marks:marks[side],heads:side?[]:[...$('meters').children],over:game.finished});
  }
  // Only now the clock runs: the board has grown.
  if(game.fresh){delete game.fresh;if(!calm()){game.started+=700;if(game.peekUntil)game.peekUntil+=700;}save();}
  ticker=setInterval(tick,100);}
function save(){local.runs||={};local.runs[game.key]=game;persist();}
function levelFor(index){return catalog.find(item=>item.id===(index?game.secondId:game.levelId));}
function currentRegions(level){const alternate=game.alternateId&&catalog.find(item=>item.id===game.alternateId);return game.kind==='shifting'&&game.boards[0].cats.length%2&&alternate?alternate.regions:level.regions;}
function boardTransform(board){return {turns:game.kind==='rotate'||game.kind==='chaos'&&game.chaosVariant==='rotate-fog'?board.turns:0,mirrored:game.kind==='mirror'||game.kind==='chaos'&&game.chaosVariant==='mirror-fog'?board.mirror:false};}
// Once you have won, all colours come back.
function isHidden(index,boardIndex){if(game.won)return false;const kind=game.kind,n=levelFor(boardIndex).n,placed=game.boards[boardIndex].cats.length;
  if(kind==='blind')return Date.now()>game.peekUntil;
  if(kind==='memory')return Date.now()>game.peekUntil&&placed>=2&&((index*7+3)%n)<Math.min(n,placed-1);
  if(['fog','chaos'].includes(kind))return Date.now()>game.peekUntil&&!game.scanCells.includes(index)&&Math.floor(index/n)>=(game.tier==='beginner'?2:1);
  return false;}
// The same colours as the puzzles in the garden.
const colors=['#eabd49','#eb91ba','#67b9d9','#a78ada','#8ec66f','#48a9a4','#f4a877','#b1c6da','#ad7958','#f5b8ce','#91a88a','#d6c0ec'];
let scanArmed=false;

// ---------- The boards ----------
// The squares are made once per game. After that only what is different changes, so the cats keep on living.
const boards=[0,1].map(side=>{const board=document.createElement('div');board.dataset.board=side;return board;});
$('boards').append(...boards);
const shows=boards.map((board,side)=>createShow({game:$('playing'),board,feedback:sound,catFile:()=>chosenCat().art,sky,night:true,guests:!side}));
const sides=()=>game.kind==='double'?[0,1]:[0];
const marks=[[],[]], things=new Map();
// fresh: what has just been put down or wiped away. Only that is drawn, the rest is simply there.
let fresh=new Set(), lively=false, turned='', from=0;
function plant() {
  things.clear();
  fresh.clear();
  lively=false;
  turned='';
  from=0;
  for(const side of [0,1]) {
    const board=boards[side];
    board.hidden=!sides().includes(side);
    board.replaceChildren();
    if(board.hidden)continue;
    const level=levelFor(side);
    board.style.setProperty('--n',level.n);
    board.replaceChildren(...shows[side].plan(level).map((moment,visible)=>{
      const cell=document.createElement('button');
      cell.type='button';
      cell.className='cell';
      cell.dataset.index=visible;
      cell.style.setProperty('--delay',moment+'ms');
      cell.onclick=e=>{if(live&&e.detail!==0)return;if(e.detail===0||window.matchMedia('(pointer:fine)').matches)handleTap(visible,side);};
      cell.addEventListener('pointerup',e=>{if(!live&&e.pointerType!=='mouse')handleTap(visible,side);});
      cell.oncontextmenu=e=>e.preventDefault();
      return cell;
    }));
  }
}
// A cat or a circle in the maze stays the same drawing on its whole way.
const kept=(name,make)=>{if(!things.has(name))things.set(name,make());return things.get(name);};
function mazeThings(actual,regions) {
  const cat=game.mazeCats.indexOf(actual), target=game.maze.target.indexOf(actual), found=[];
  const color=number=>colors[parseInt(regions[game.maze.target[number]],36)];
  const circle=(number,className,small)=>{
    const node=draw(`<circle cx="24" cy="24" r="20"/><text x="24" y="${small?34:31}">${number+1}</text>`,className,'0 0 48 48');
    node.style.setProperty('--cat-color',color(number));
    return node;
  };
  if(cat>=0)found.push(kept('cat'+cat,()=>{
    const marker=draw(headPath+`<text x="32" y="40">${cat+1}</text>`,'maze-cat','13 12 38 40');
    marker.style.setProperty('--cat-color',color(cat));
    marker.style.setProperty('--hop',cat);
    return marker;
  }));
  if(target>=0&&cat!==target)found.push(cat<0?kept('target'+target,()=>circle(target,'maze-target')):kept('small'+target,()=>circle(target,'maze-target occupied',true)));
  const title=cat<0?target<0?'':'Doel voor kat '+(target+1):'Kat '+(cat+1)+(target>=0&&cat!==target?' op het doel van kat '+(target+1):'');
  return {found,title,home:cat>=0&&cat===target,key:cat+':'+target};
}
const cellOf=(side,actual)=>boards[side].children[position(actual,levelFor(side).n,...Object.values(boardTransform(game.boards[side])))];
function renderBoard(side,barriers,file) {
  const level=levelFor(side), state=game.boards[side], n=level.n, regions=currentRegions(level), board=boards[side], cells=[...board.children];
  board.className='board'+(sides().length===2?' double':'')+(game.maze?' maze':'')+(game.won?' won':'');
  const names=cells.map((_,visible)=>inversePosition(visible,n,...Object.values(boardTransform(state)))), hidden=names.map(actual=>isHidden(actual,side));
  // What you can see of a square: its colour, or nothing. A hidden square is a bed of its own.
  const bed=visible=>hidden[visible]?'?'+visible:regions[names[visible]];
  let flips=0;
  cells.forEach((cell,visible)=>{
    const actual=names[visible], id=side+':'+actual, row=Math.floor(visible/n), col=visible%n, own=bed(visible);
    // The square itself. When it gets another colour it turns over, the closest ones first.
    const tile=colors[parseInt(regions[actual],36)%colors.length], face=hidden[visible]?['fog','chaos'].includes(game.kind)?'fog':'hidden-color':tile;
    const edges=game.maze?'':[row===0||bed(visible-n)!==own?'et':'',row===n-1||bed(visible+n)!==own?'eb':'',col===0||bed(visible-1)!==own?'el':'',col===n-1||bed(visible+1)!==own?'er':''].join(' ');
    if(cell.dataset.look!==face+edges) {
      const over=lively&&!turned&&cell.dataset.face!==face, far=Math.hypot(row-Math.floor(from/n),col-from%n);
      if(over)flips++;
      turnOver(cell,over?far*34:null,()=>{
        for(const name of ['fog','hidden-color'])cell.classList.toggle(name,name===face);
        for(const name of ['et','eb','el','er'])cell.classList.toggle(name,edges.includes(name));
        cell.style.setProperty('--tile',tile);
      });
      cell.dataset.look=face+edges;
      cell.dataset.face=face;
    }
    // What lies on it.
    const linked=!game.maze&&linkedBlocked(side,actual), wrong=state.wrong.includes(actual), maze=game.maze&&mazeThings(actual,regions);
    const what=maze?'maze'+maze.key:linked?'':state.cats.includes(actual)?'cat'+id:wrong?'wrong':state.crosses.includes(actual)?'cross':'';
    marks[side][visible]=maze||linked?0:what.startsWith('cat')?1:what?2:0;
    if((cell.dataset.what||'')!==what) {
      if(maze)cell.replaceChildren(...maze.found);
      else if(what.startsWith('cat'))cell.replaceChildren(kept(what,()=>liveCat(file,'placed-cat')));
      else if(what)cell.replaceChildren(lively&&fresh.has(id)?shows[side].cross(wrong):crossArt({wrong}));
      else if(lively&&fresh.has(id))shows[side].wipe(visible);
      else cell.replaceChildren();
      cell.dataset.what=what;
    }
    cell.classList.toggle('marked',!!what&&!maze);
    cell.classList.toggle('wrong',wrong&&!linked);
    cell.classList.toggle('linked',linked);
    cell.classList.remove('hint');
    cell.disabled=linked;
    if(maze) {
      for(const [name,neighbor] of [['top',actual-n],['right',actual%n===n-1?-1:actual+1],['bottom',actual+n],['left',actual%n===0?-1:actual-1]])
        cell.classList.toggle('wall-'+name,neighbor<0||neighbor>=n*n||barriers.has(edgeKey(actual,neighbor)));
      cell.classList.toggle('maze-home',maze.home);
      cell.classList.toggle('selected',game.selected===actual);
    }
    const title=maze?maze.title:linked?'Geblokkeerd door de kat op het andere bord':'';
    if(title)cell.title=title;else cell.removeAttribute('title');
    cell.setAttribute('aria-label',title||'Vak '+(visible+1));
  });
  if(flips)sound('flip');
  // Full rows are cheered for. A colour only when you can see all of them: it would give a hidden one away.
  shows[side].arrange({level:{n,regions:game.maze||hidden.some(Boolean)?null:names.map(actual=>regions[actual])},cells,marks:marks[side],names});
}
function render(){
  if(!game)return;
  const barriers=new Set(game.maze?.barriers), file=chosenCat().art;
  for(const side of sides())renderBoard(side,barriers,file);
  fresh.clear();
  lively=true;
  $('peek').hidden=!['blind','memory'].includes(game.kind);
  $('peek').disabled=game.peeks<=0;
  $('peek').textContent='Kijk nog '+game.peeks+' keer';
  $('scan').hidden=!['fog','chaos'].includes(game.kind);
  $('scan').disabled=game.scans<=0||game.finished;
  $('scan').textContent=scanArmed?'Tik op een mistvak':'Scan nog '+game.scans+' keer';
  $('scan').setAttribute('aria-pressed',String(scanArmed));
  $('hint').hidden=game.daily||game.tier==='advanced'||!!game.maze;
  const count=game.maze?game.mazeCats.filter((cell,i)=>cell===game.maze.target[i]).length:
    sides().reduce((sum,i)=>sum+game.boards[i].cats.length,0);
  const goal=sides().reduce((sum,i)=>sum+levelFor(i).solution.length,0);
  if(game.kind==='countdown') {
    if(!$('seconds'))$('meters').innerHTML='<b class="clock"><span id="seconds"></span> s</b><div class="timebar"><i id="time-fill"></i></div>';
    renderClock();
  } else {
    const found=i=>game.maze?game.mazeCats[i]===game.maze.target[i]:i<count, heads=$('meters');
    heads.classList.remove('hurry');
    heads.setAttribute('role','img');
    heads.setAttribute('aria-label',count+' van de '+goal+' katten');
    if(heads.childElementCount!==goal)heads.replaceChildren(...Array.from({length:goal},()=>{const head=document.createElement('span');head.className='head';head.append(headArt());return head;}));
    [...heads.children].forEach((head,i)=>head.classList.toggle('placed',found(i)));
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
    from=index;
    save();
    render();
    lift(fogScan(actual,levelFor(board).n).map(cell=>cellOf(board,cell)));
    return;
  }
  if(game.kind==='maze'){mazeTap(index);return;}const key=board+':'+index,now=Date.now();if(game.lastTap===key&&now-game.lastTapAt<320){clearTimeout(tapTimer);game.lastTap=null;place(index,board);}else{game.lastTap=key;game.lastTapAt=now;clearTimeout(tapTimer);tapTimer=setTimeout(()=>mark(index,board),320);}}
function mark(index,boardIndex) {
  if(!game||game.finished||game.kind==='maze')return;
  const level=levelFor(boardIndex), state=game.boards[boardIndex], actual=inversePosition(index,level.n,...Object.values(boardTransform(state)));
  if(state.cats.includes(actual)||state.wrong.includes(actual))return;
  const at=state.crosses.indexOf(actual);
  if(at<0){state.crosses.push(actual);sound('cross');}else state.crosses.splice(at,1);
  fresh.add(boardIndex+':'+actual);
  save();
  render();
  shows[boardIndex].press(index);
  shows[boardIndex].changed(index);
}
// The mist goes up in little clouds.
function lift(cells) {
  if(calm())return;
  for(const cell of cells){const r=cell.getBoundingClientRect();sky.fx.burst('smoke',r.left+r.width/2,r.top+r.height/2,6,{color:['#8f83cf','#6f63b5','#cfc4ff'],speed:60,up:70,g:-60,size:r.width/34,life:.9,drag:1.4});}
  sky.wake();
}
let stroke=null,lastStrokeTap=null;
const boardsElement=$('boards');
boardsElement.onpointerdown=e=>{if(!live||!e.isPrimary||e.button!==0||game?.finished)return;const cell=e.target.closest('.cell'),board=cell?.closest('.board');if(!cell||!board)return;e.preventDefault();const index=Number(cell.dataset.index),side=Number(board.dataset.board),now=performance.now();if(game.kind==='maze'||scanArmed){handleTap(index,side);return;}if(lastStrokeTap?.index===index&&lastStrokeTap.side===side&&now-lastStrokeTap.time<310){lastStrokeTap=null;place(index,side);return;}const state=game.boards[side],actual=inversePosition(index,levelFor(side).n,...Object.values(boardTransform(state)));stroke={id:e.pointerId,side,index,visited:new Set(),paint:!state.crosses.includes(actual),dragged:false,x:e.clientX,y:e.clientY};boardsElement.setPointerCapture(e.pointerId);paintStroke(index,side);};
function paintStroke(index,side){if(!stroke||stroke.visited.has(side+':'+index))return;stroke.visited.add(side+':'+index);const state=game.boards[side],actual=inversePosition(index,levelFor(side).n,...Object.values(boardTransform(state)));if(state.crosses.includes(actual)!==stroke.paint)mark(index,side);}
boardsElement.onpointermove=e=>{if(!stroke||e.pointerId!==stroke.id)return;const steps=Math.ceil(Math.hypot(e.clientX-stroke.x,e.clientY-stroke.y)/8);for(let i=1;i<=steps;i++){const x=stroke.x+(e.clientX-stroke.x)*i/steps,y=stroke.y+(e.clientY-stroke.y)*i/steps,cell=document.elementFromPoint(x,y)?.closest('.cell'),board=cell?.closest('.board');if(!cell||!board||!boardsElement.contains(board))continue;const index=Number(cell.dataset.index),side=Number(board.dataset.board);if(index!==stroke.index||side!==stroke.side)stroke.dragged=true;paintStroke(index,side);}stroke.x=e.clientX;stroke.y=e.clientY;};
const endStroke=e=>{if(!stroke||e.pointerId!==stroke.id)return;if(e.type==='pointerup'&&!stroke.dragged)lastStrokeTap={index:stroke.index,side:stroke.side,time:performance.now()};else lastStrokeTap=null;stroke=null;};
boardsElement.onpointerup=endStroke;boardsElement.onpointercancel=endStroke;
function linkedBlocked(boardIndex,actual){if(game.kind!=='double')return false;const other=game.boards[1-boardIndex],level=levelFor(boardIndex);return other.cats.some(cat=>Math.floor(cat/levelFor(1-boardIndex).n)===Math.floor(actual/level.n)&&cat%levelFor(1-boardIndex).n===actual%level.n);}
function place(index,boardIndex) {
  if(!game||game.finished)return;
  if(game.kind==='maze'){mazeTap(index);return;}
  const level=levelFor(boardIndex), state=game.boards[boardIndex], actual=inversePosition(index,level.n,...Object.values(boardTransform(state)));
  if(game.kind==='countdown'&&timeLeft()<=0){timeout();return;}
  if(state.cats.includes(actual)||state.wrong.includes(actual))return;
  const correct=level.solution.includes(actual)&&!linkedBlocked(boardIndex,actual);
  (correct?state.cats:state.wrong).push(actual);
  fresh.add(boardIndex+':'+actual);
  state.crosses=state.crosses.filter(value=>value!==actual);
  turned='';
  if(game.kind==='rotate'||game.kind==='chaos'&&game.chaosVariant==='rotate-fog'){state.turns=(state.turns+1)%4;turned='turn';}
  if(game.kind==='mirror'||game.kind==='chaos'&&game.chaosVariant==='mirror-fog'){state.mirror=!state.mirror;turned='mirror';}
  if(game.kind==='countdown'){game.remaining+=correct?4:-10;bonus(correct?'+4':'−10',correct);}
  setStatus(correct?(game.kind==='double'?'Goed! Datzelfde vak op het andere bord is nu dicht.':'Goed! Een kat gevonden.'):'Hier hoort geen kat.');
  if(sides().every(side=>game.boards[side].cats.length===levelFor(side).solution.length))win();
  else if(game.kind==='countdown'&&timeLeft()<=0)timeout();
  from=index;
  save();
  render();
  celebrate(boardIndex,actual,correct);
}
// What you just did, big on the board. Then the board turns, if it is that kind of night.
function celebrate(side,actual,correct) {
  const cell=cellOf(side,actual), index=Number(cell.dataset.index), heads=$('meters').querySelectorAll('.head');
  if(turned&&!game.won)turnBoard(boards[side],turned,correct?430:620);
  if(correct)shows[side].hit(index,heads[heads.length?[...heads].filter(head=>head.classList.contains('placed')).length-1:0]);
  else {
    shows[side].miss(index);
    if(!calm()&&!turned)boards[side].animate([0,-7,6,-3,0].map(far=>({transform:`translateX(${far}px)`})),{duration:330});
  }
  if(turned&&!game.won)setTimeout(()=>sound('turn'),correct?430:620);
  turned='';
  if(game.won)for(const other of sides())shows[other].win(other===side?index:Math.floor(boards[other].children.length/2));
  else if(!game.finished)shows[side].changed(index);
}
// Seconds you win or lose fly off the clock.
function bonus(text,good) {
  const clock=$('meters').querySelector('.clock');
  if(!clock||calm())return;
  const r=clock.getBoundingClientRect();
  sky.fx.add({kind:'words',text,x:r.right-6,y:r.top+4,vy:good?-46:46,drag:.8,size:1.3,life:1.3,color:good?'#2f9e63':'#d83a4c'});
  sky.wake();
  clock.animate([{transform:'none'},{transform:good?'scale(1.25)':'scale(.8) rotate(-6deg)',offset:.35},{transform:'none'}],{duration:380,easing:'ease-out'});
}
function mazeTap(visible) {
  const level=levelFor(0), actual=inversePosition(visible,level.n,0,false);
  if(game.mazeCats.includes(actual)) {
    game.selected=actual;
    setStatus('Tik nu op een vrij vak ernaast.');
    sound('pop');
  } else if(game.selected!==null) {
    if(mazeNeighbors(game.selected,level.n,new Set(),game.mazeCats,new Set(game.maze.barriers)).includes(actual)) {
      const number=game.mazeCats.indexOf(game.selected), start=cellOf(0,game.selected).querySelector('.maze-cat')?.getBoundingClientRect(), home=game.maze.target[number]===actual;
      game.mazeCats[number]=actual;
      game.selected=null;
      setStatus('');
      if(game.mazeCats.every((cell,i)=>cell===game.maze.target[i]))win();
      save();
      render();
      const cell=cellOf(0,actual), marker=cell.querySelector('.maze-cat');
      walk(marker,start);
      sound(home?'cat':'step',number);
      if(home&&!calm()) {
        const r=cell.getBoundingClientRect(), x=r.left+r.width/2, y=r.top+r.height/2, color=marker.style.getPropertyValue('--cat-color');
        sky.fx.add({kind:'ring',x,y,reach:r.width*1.2,wide:7,color,life:.5,age:-.2});
        sky.fx.burst('star',x,y,9,{color:[color,'#f7d774'],speed:170,up:60,g:240,size:.7,life:.8});
        shows[0].comet(x,y,$('meters').children[number],color);
        sky.wake();
      }
      if(game.won)shows[0].win(visible);
      return;
    }
    setStatus('Een kat zet één stap tegelijk, en niet door een muur.');
    const marker=cellOf(0,game.selected).querySelector('.maze-cat');
    sound('miss');
    if(!calm())marker?.animate([0,-9,9,-6,0].map(angle=>({transform:`rotate(${angle}deg)`})),{duration:300});
  }
  render();
  if(game.selected===actual&&!calm())cellOf(0,actual).querySelector('.maze-cat')?.animate([{transform:'none'},{transform:'scale(1.12,.84)',offset:.25},{transform:'translateY(-16%) scale(.94,1.1)',offset:.55},{transform:'none'}],{duration:320,easing:'ease-out'});
}
// The end of a game: first the party on the board, then the card comes up. A tap brings it at once.
const resultCat=enliven($('result-cat'));
function finish(title,text,main,other,wait) {
  const playing=game;
  const open=()=>{
    clearTimeout(timer);
    removeEventListener('pointerdown',open,true);
    if(game!==playing||document.body.dataset.view!=='playing'||$('result').open)return;
    $('result-cat').src=chosenCat().art;
    shows[0].letters($('result-title'),title);
    $('result-text').textContent=text;
    for(const [id,[label,action]] of [['result-main',main],['result-other',other]]) {
      $(id).textContent=label;
      $(id).onclick=()=>{$('result').close();action();};
    }
    $('result').showModal();
    mood(resultCat,playing.won?'glad':'dozy',playing.won?6000:0);
  };
  const timer=setTimeout(open,wait);
  setTimeout(()=>addEventListener('pointerdown',open,true),700);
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
  finish('Gelukt!',text,['Klaar',leave],['Nog een keer',again],calm()?600:2400);
}
function timeout(){
  game.finished=true;
  save();
  setStatus('De tijd is om.');
  for(const each of shows)each.out();
  const found=game.boards[0].cats.length, goal=levelFor(0).solution.length;
  finish('De tijd is om',found?'Je vond '+found+' van de '+goal+' katten.':'Goed geeft 4 seconden erbij, fout kost er 10.',['Probeer opnieuw',again],['Stoppen',leave],calm()?500:1300);
}
const timeLeft=()=>Math.max(0,game.remaining-Math.max(0,Date.now()-game.started)/1000);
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
renderWheel(weights([]));renderModes();show('daily');loadCat(chosenCat().art);snoring=setTimeout(snore,1600);
