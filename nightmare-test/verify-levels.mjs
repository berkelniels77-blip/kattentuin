import fs from 'node:fs';
import assert from 'node:assert/strict';
import {solvePuzzle} from '../solver.mjs';
import {
  modes, levelPool, chooseLevel, countdownSeconds, scanBudget,
  position, inversePosition, makeMaze, mazeNeighbors, edgeKey, fogScan
} from './rules.mjs';

const catalog=JSON.parse(fs.readFileSync(new URL('../campaign.json',import.meta.url),'utf8')).puzzles;
const tiers=['beginner','normal','advanced'];
const solved=new Map();
const result={catalog:catalog.length,candidates:0,doublePairs:0,shiftingPairs:0,mazes:0,selections:0};

function solution(level){
  if(!solved.has(level.id))solved.set(level.id,solvePuzzle(level,2));
  return solved.get(level.id);
}

assert.equal(new Set(catalog.map(level=>level.id)).size,catalog.length,'Dubbele level-id');
for(const level of catalog){
  const check=solution(level);
  assert.equal(check.count,1,`Level ${level.id} heeft ${check.count} oplossingen`);
  assert.deepEqual([...check.solutions[0]].sort((a,b)=>a-b),[...level.solution].sort((a,b)=>a-b),`Level ${level.id}: opgeslagen oplossing wijkt af`);
}

for(const mode of modes)for(const tier of tiers){
  const pool=levelPool(catalog,mode.id,tier);
  assert(pool.length,`${mode.id}/${tier} heeft geen levels`);
  result.candidates+=pool.length;
  for(const {level,partner} of pool){
    assert.equal(solution(level).count,1,`${mode.id}/${tier}: hoofdboard niet uniek`);
    if(mode.id==='double'){
      assert(partner,'Double Board mist partner');
      assert.equal(partner.n,level.n,'Double Board heeft ongelijke afmetingen');
      assert.equal(solution(partner).count,1,'Double Board partner niet uniek');
      assert(level.solution.every(cell=>!partner.solution.includes(cell)),'Double Board blokkeert een benodigde kat');
      result.doublePairs++;
    }
    if(mode.id==='shifting'){
      assert(partner,'Shifting Colors mist partner');
      assert.equal(partner.n,level.n,'Shifting Colors heeft ongelijke afmetingen');
      assert.notEqual(partner.regions,level.regions,'Shifting Colors wisselt niet');
      assert.deepEqual([...partner.solution].sort((a,b)=>a-b),[...level.solution].sort((a,b)=>a-b),'Shifting Colors heeft geen gedeelde oplossing');
      result.shiftingPairs++;
    }
    if(mode.id==='fog'||mode.id==='chaos'){
      const initiallyVisible=(tier==='beginner'?2:1)*level.n;
      const maximumRevealed=initiallyVisible+scanBudget[tier]*5;
      assert(maximumRevealed<level.n*level.n,'Scans kunnen theoretisch het hele bord onthullen');
      for(let cell=0;cell<level.n*level.n;cell++)assert(fogScan(cell,level.n).length<=5,'Scan onthult te veel vakken');
    }
    if(mode.id==='maze'){
      const maze=makeMaze(level), barriers=new Set(maze.barriers), cats=[...maze.start];
      assert.equal(new Set(cats).size,cats.length,'Doolhofkatten overlappen');
      for(const move of maze.proof){
        const catIndex=cats.indexOf(move.from);
        assert(catIndex>=0,'Doolhofbewijs verplaatst ontbrekende kat');
        assert(mazeNeighbors(move.from,level.n,new Set(),cats,barriers).includes(move.to),'Doolhofbewijs bevat onmogelijke stap');
        cats[catIndex]=move.to;
      }
      assert.deepEqual(cats,maze.target,'Doolhofbewijs bereikt doelen niet');
      assert(maze.proof.length>0,'Doolhof heeft geen route');
      result.mazes++;
    }
  }
  for(let day=1;day<=366;day++){
    const date=`2028-${String(Math.ceil(day/31)).padStart(2,'0')}-${String((day-1)%31+1).padStart(2,'0')}`;
    const chosen=chooseLevel(catalog,mode.id,tier,date);
    assert(chosen?.level,'Dagselectie levert geen level');
    result.selections++;
  }
}

for(const n of [5,6,7,8,9])for(let turns=0;turns<4;turns++)for(const mirrored of [false,true])for(let cell=0;cell<n*n;cell++){
  assert.equal(inversePosition(position(cell,n,turns,mirrored),n,turns,mirrored),cell,'Rotatie/spiegeling niet omkeerbaar');
}
for(const tier of tiers)assert(countdownSeconds[tier]>0,`Countdown ${tier} is niet speelbaar`);

console.log(JSON.stringify({...result,uniqueSolutions:solved.size,transformations:'ok',fog:'ok',countdown:'ok'},null,2));
