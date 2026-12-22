import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {dutchDay,weekKey,weights,pickMode,randomFloat,chooseLevel} from './rules.mjs';

const here=path.dirname(fileURLToPath(import.meta.url));
const root=path.dirname(here);
const db=new DatabaseSync(path.join(here,'nightmare-test.sqlite'));
const catalog=JSON.parse(await readFile(path.join(root,'campaign.json'),'utf8')).puzzles;
db.exec(`CREATE TABLE IF NOT EXISTS spins (day TEXT PRIMARY KEY, week TEXT NOT NULL, mode TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS completions (day TEXT PRIMARY KEY, mode TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS debug_clock (id INTEGER PRIMARY KEY CHECK(id=1), offset_days INTEGER NOT NULL DEFAULT 0);
INSERT OR IGNORE INTO debug_clock(id,offset_days) VALUES(1,0);`);
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const send=(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data));};
function state() {
  const now=new Date();now.setUTCDate(now.getUTCDate()+db.prepare('SELECT offset_days FROM debug_clock WHERE id=1').get().offset_days);
  const day=dutchDay(now),week=weekKey(now);
  const history=db.prepare('SELECT day,week,mode FROM spins WHERE week=?').all(week);
  return {day,week,spin:history.find(entry=>entry.day===day)?.mode||null,
    weights:weights(history,week),spinWeights:weights(history.filter(entry=>entry.day!==day),week),
    completed:db.prepare('SELECT day,mode FROM completions ORDER BY day DESC LIMIT 14').all()};
}
export async function handleNightmareRequest(req,res){
  try {
    const url=new URL(req.url,'http://localhost');
    if(url.pathname==='/')return res.writeHead(302,{Location:'/nightmare-test/'}).end();
    if(url.pathname==='/api/state')return send(res,200,state());
    if(url.pathname==='/api/debug/day'&&req.method==='POST') {db.exec('UPDATE debug_clock SET offset_days=offset_days+1 WHERE id=1');return send(res,200,state());}
    if(url.pathname==='/api/debug/week'&&req.method==='POST') {db.exec('UPDATE debug_clock SET offset_days=offset_days+7 WHERE id=1');return send(res,200,state());}
    if(url.pathname==='/api/debug/reset'&&req.method==='POST') {db.exec('BEGIN; DELETE FROM spins; DELETE FROM completions; UPDATE debug_clock SET offset_days=0 WHERE id=1; COMMIT;');return send(res,200,state());}
    if(url.pathname==='/api/spin'&&req.method==='POST') {
      const snapshot=state();
      if(!snapshot.spin) {
        const mode=pickMode(snapshot.weights,randomFloat());
        db.prepare('INSERT OR IGNORE INTO spins(day,week,mode) VALUES(?,?,?)').run(snapshot.day,snapshot.week,mode);
      }
      return send(res,200,state());
    }
    if(url.pathname==='/api/complete'&&req.method==='POST') {
      const snapshot=state();if(!snapshot.spin)return send(res,409,{error:'Draai eerst aan het rad.'});
      let body='';for await(const chunk of req)body+=chunk;if(body.length>5000)return send(res,413,{error:'Te groot'});
      const input=JSON.parse(body);if(input.day!==snapshot.day||input.kind!==snapshot.spin)return send(res,400,{error:'Verkeerde dag of modus'});
      const {level,partner}=chooseLevel(catalog,input.kind,'advanced',snapshot.day);
      const exact=(given,solution)=>Array.isArray(given)&&given.length===solution.length&&
        solution.every(cell=>given.includes(cell));
      const target=input.kind==='maze'?[...level.solution].sort((a,b)=>a-b):null;
      const validFirst=target ? target.every((cell,i)=>input.cats?.[0]?.[i]===cell)&&input.cats[0].length===target.length :
        exact(input.cats?.[0],level.solution);
      if(input.levelId!==level.id||!validFirst||input.kind==='double'&&!exact(input.cats?.[1],partner.solution))return send(res,400,{error:'Ongeldige puzzeluitkomst'});
      const changed=db.prepare('INSERT OR IGNORE INTO completions(day,mode) VALUES(?,?)').run(snapshot.day,snapshot.spin).changes;
      return send(res,200,{...state(),newCompletion:changed===1,passLevelsSimulated:changed===1?2:0});
    }
    if(url.pathname==='/api/simulate'&&req.method==='POST') {
      let body='';for await(const chunk of req)body+=chunk;
      const data=JSON.parse(body),week=typeof data.week==='string'?data.week:weekKey(new Date());
      const history=Array.isArray(data.history)?data.history.filter(item=>item?.week===week):[];
      const current=weights(history,week),chosen=pickMode(current,randomFloat());
      return send(res,200,{week,weights:current,chosen,nextWeights:weights([...history,{week,mode:chosen}],week)});
    }
    const files={'/nightmare-test/':'nightmare-test/index.html',
      '/nightmare-test/index.html':'nightmare-test/index.html','/nightmare-test/app.mjs':'nightmare-test/app.mjs',
      '/nightmare-test/rules.mjs':'nightmare-test/rules.mjs','/nightmare-test/show.mjs':'nightmare-test/show.mjs','/nightmare-test/style.css':'nightmare-test/style.css',
      '/nightmare-test/campaign.json':'campaign.json','/nightmare-test/solver.mjs':'solver.mjs',
      '/campaign.json':'campaign.json','/solver.mjs':'solver.mjs',
      ...Object.fromEntries(['basis.css','show.css','language.js','capy-fx.mjs','cat-life.mjs','puzzle-show.mjs','visitors.mjs','wheel-show.mjs','spellen/sfx.mjs','spellen/spel.css','fonts/gabarito.woff2','assets/cat.svg','assets/skin-miso.svg'].map(file=>['/'+file,file]))};
    if(!Object.hasOwn(files,url.pathname))return send(res,404,{error:'Niet gevonden'});
    const file=path.join(root,files[url.pathname]);
    const bytes=await readFile(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(bytes);
  } catch(error){send(res,500,{error:error.message});}
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  http.createServer(handleNightmareRequest).listen(Number(process.env.NIGHTMARE_TEST_PORT)||8788,'127.0.0.1',()=>console.log('Nightmare test: http://127.0.0.1:'+(process.env.NIGHTMARE_TEST_PORT||8788)+'/nightmare-test/'));
}
