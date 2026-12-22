// What only the Daily Nightmare does: squares turn over, the board really turns and cats walk through the maze. The rest
// of the show is the one of the puzzles by day (../puzzle-show.mjs); the wheel is in ../wheel-show.mjs.
import {calm} from '../cat-life.mjs';

// A square that gets another colour turns over: its back is the new one. wait: after how long, null is at once.
const pending=new WeakMap();
export function turnOver(cell,wait,dress) {
  clearTimeout(pending.get(cell));
  if(wait===null||calm()){dress();return;}
  pending.set(cell,setTimeout(dress,wait+130));
  cell.animate([{transform:'perspective(240px) rotateY(0deg)'},{transform:'perspective(240px) rotateY(88deg)',offset:.5},{transform:'perspective(240px) rotateY(0deg)'}],{duration:260,delay:wait});
}

// After a cat the board turns or mirrors. Everything that stands on it stays upright.
export function turnBoard(board,how,wait) {
  if(calm())return;
  const options={duration:640,delay:wait,easing:'cubic-bezier(.45,0,.25,1)',fill:'backwards'}, things=board.querySelectorAll('.cell > *');
  if(how==='turn') {
    board.animate([{rotate:'-90deg',scale:'1'},{scale:'.84',offset:.5},{rotate:'0deg',scale:'1'}],options);
    for(const thing of things)thing.animate([{rotate:'90deg'},{rotate:'0deg'}],options);
  } else {
    board.animate([{transform:'perspective(1100px) rotateY(-180deg)'},{transform:'perspective(1100px) rotateY(0deg)'}],options);
    for(const thing of things)thing.animate([{scale:'-1 1'},{scale:'-1 1',offset:.5},{scale:'1 1',offset:.5},{scale:'1 1'}],options);
  }
}

// One step through the maze, from the square where the cat stood.
export function walk(marker,from) {
  if(!marker||!from||calm())return;
  const to=marker.getBoundingClientRect(), x=from.left-to.left, y=from.top-to.top;
  marker.animate([
    {transform:`translate(${x}px,${y}px) scale(1.1,.86)`},{transform:`translate(${x/2}px,${y/2-to.height*.24}px) scale(.95,1.1)`,offset:.5},
    {transform:'translate(0,0) scale(1.1,.86)',offset:.82},{transform:'none'}],{duration:250,easing:'ease-out'});
}
