export const modes=[
  ['blind','🙈','Blind Meowdoku','Onthoud de kleuren. Je mag het bord beperkt opnieuw bekijken.'],
  ['double','🧩','Double Board','Los twee borden op. Iedere kat blokkeert een vak op het andere bord.'],
  ['shifting','🎨','Shifting Colors','De gebiedsindeling wisselt na iedere kat. Beide indelingen zijn geldig.'],
  ['fog','🌫️','Fog of War','Kies Scan en tik op een vak om dat vak en zijn directe buren te onthullen.'],
  ['rotate','🔄','Rotating Board','Na iedere kat draait het hele bord een kwartslag.'],
  ['mirror','🪞','Mirror Mode','Na iedere kat, ook een fout, spiegelt het bord.'],
  ['memory','🧠','Memory Lock','Steeds meer kleuren verdwijnen na geplaatste katten.'],
  ['chaos','⚡','Chaos Challenge','Spiegelen en mist tegelijk. Scan gericht.'],
  ['countdown','⏱️','Countdown Chaos','Speel tegen de klok. Goed geeft tijd, fout kost tijd.'],
  ['maze','🐱','Maze Meowdoku','Breng elke gekleurde kat door de gangen naar de doelcirkel met dezelfde kleur en hetzelfde nummer.']
].map(([id,icon,name,help])=>({id,icon,name,help}));

const formatter=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Amsterdam',year:'numeric',month:'2-digit',day:'2-digit'});
export const dutchDay=date=>formatter.format(date);
export function weekKey(date) {
  const day=dutchDay(date), monday=new Date(day+'T12:00:00Z');
  monday.setUTCDate(monday.getUTCDate()-((monday.getUTCDay()+6)%7));
  return monday.toISOString().slice(0,10);
}
export function weights(history,week) {
  const result=Object.fromEntries(modes.map(mode=>[mode.id,100]));
  for(const event of history) if(event?.week===week && Object.hasOwn(result,event.mode)) result[event.mode]/=2;
  return result;
}
export function wheelSectors(current) {
  const total=modes.reduce((sum,mode)=>sum+current[mode.id],0);
  let start=0;
  return modes.map(mode=>{
    const fraction=current[mode.id]/total;
    const end=start+fraction*360;
    const sector={...mode,start,end,center:(start+end)/2,fraction};
    start=end;
    return sector;
  });
}
export function pickMode(weights,random) {
  const total=Object.values(weights).reduce((sum,value)=>sum+value,0);
  let cursor=random*total;
  for(const mode of modes) {cursor-=weights[mode.id];if(cursor<0)return mode.id;}
  return modes.at(-1).id;
}
export const randomFloat=()=>crypto.getRandomValues(new Uint32Array(1))[0]/2**32;
export function levelPool(catalog,kind,tier) {
  const bounds=tier==='beginner'?[5,6]:tier==='normal'?[7,8]:[8,9];
  const options=catalog.filter(item=>item.n>=bounds[0]&&item.n<=bounds[1]&&item.quota===1&&(!item.clues||!item.clues.length))
    .sort((a,b)=>(a.logic?.rating||0)-(b.logic?.rating||0));
  const segment=tier==='beginner'?options.slice(0,Math.max(20,options.length/3)):tier==='normal'?options.slice(Math.floor(options.length/3),Math.floor(options.length*2/3)):options.slice(Math.floor(options.length*2/3));
  return segment.flatMap(level=>{
    if(kind!=='double'&&kind!=='shifting')return [{level}];
    const partner=options.find(other=>other.id!==level.id&&other.n===level.n&&(
      kind==='double' ? other.solution.every(cell=>!level.solution.includes(cell)) :
        other.regions!==level.regions&&other.solution.every(cell=>level.solution.includes(cell))
    ));
    return partner ? [{level,partner}] : [];
  });
}
export function chooseLevel(catalog,kind,tier,day,salt=0) {
  const pool=levelPool(catalog,kind,tier);
  if(!pool.length)throw Error('Geen geschikte puzzel beschikbaar');
  const seed=Array.from(kind).reduce((sum,ch)=>sum+ch.charCodeAt(0),0)+salt+Number(day.replaceAll('-',''));
  return pool[seed%pool.length];
}
export const countdownSeconds={beginner:105,normal:75,advanced:55};
export const scanBudget={beginner:2,normal:3,advanced:3};
export const edgeKey=(a,b)=>Math.min(a,b)+':'+Math.max(a,b);
export function position(index,n,turns=0,mirrored=false) {
  let row=Math.floor(index/n),col=index%n;
  if(mirrored)col=n-1-col;
  for(let i=0;i<turns%4;i++)[row,col]=[col,n-1-row];
  return row*n+col;
}
export function inversePosition(index,n,turns=0,mirrored=false) {
  for(let source=0;source<n*n;source++)if(position(source,n,turns,mirrored)===index)return source;
  throw Error('Onbekend vak');
}
export function mazeNeighbors(index,n,walls,cats,barriers=new Set()) {
  const row=Math.floor(index/n),col=index%n;
  return [[row-1,col],[row+1,col],[row,col-1],[row,col+1]]
    .filter(([r,c])=>r>=0&&r<n&&c>=0&&c<n).map(([r,c])=>r*n+c)
    .filter(next=>!walls.has(next)&&!cats.includes(next)&&!barriers.has(edgeKey(index,next)));
}
export function fogScan(index,n) {
  return [index,...mazeNeighbors(index,n,new Set(),[])];
}
export function makeMaze(level) {
  const {n}=level;
  const target=[...level.solution].sort((a,b)=>a-b);
  const empty=new Set(), visited=new Set([0]), passages=new Set(), stack=[0];
  let seed=level.id+1;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
  while(stack.length) {
    const cell=stack.at(-1);
    const neighbors=mazeNeighbors(cell,n,empty,[]).filter(next=>!visited.has(next));
    if(!neighbors.length){stack.pop();continue;}
    const next=neighbors[Math.floor(random()*neighbors.length)];
    passages.add(edgeKey(cell,next));
    visited.add(next);
    stack.push(next);
  }
  const barriers=new Set();
  for(let cell=0;cell<n*n;cell++) {
    for(const next of mazeNeighbors(cell,n,empty,[]).filter(next=>next>cell)) {
      const edge=edgeKey(cell,next);
      if(!passages.has(edge)&&random()>.14)barriers.add(edge);
    }
  }
  const cats=[...target], reverse=[], seen=new Set([cats.join(',')]);
  const distance=(a,b)=>Math.abs(Math.floor(a/n)-Math.floor(b/n))+Math.abs(a%n-b%n);
  const distanceSum=()=>cats.reduce((sum,cell,i)=>sum+distance(cell,target[i]),0);
  let bestDistance=0, bestStart=[...cats], bestLength=0;
  for(let step=0;step<n*n*3;step++) {
    const candidates=[];
    cats.forEach((cat,catIndex)=>{
      for(const next of mazeNeighbors(cat,n,empty,cats,barriers)) {
        const arrangement=[...cats];
        arrangement[catIndex]=next;
        const key=arrangement.join(',');
        if(seen.has(key))continue;
        const gain=distance(next,target[catIndex])-distance(cat,target[catIndex]);
        candidates.push({catIndex,from:cat,to:next,key,score:gain+random()*3});
      }
    });
    if(!candidates.length)break;
    const move=candidates.sort((a,b)=>b.score-a.score)[0];
    cats[move.catIndex]=move.to;
    reverse.push(move);
    seen.add(move.key);
    if(distanceSum()>bestDistance) {
      bestDistance=distanceSum();
      bestStart=[...cats];
      bestLength=reverse.length;
    }
  }
  return {barriers:[...barriers],start:bestStart,target,proof:reverse.slice(0,bestLength).reverse().map(move=>({from:move.to,to:move.from}))};
}
