import {guard} from './guard.js';
import {runScore} from '../game.js';
import {buildBoards, createScoreStore, gameTableSql, gamesSql} from './score-store.js';

// The levels come from the site of the game itself, so new levels need no new Worker. They stay in memory for ten minutes.
const lists = new Map();
const numbered = list => new Map(list.map(([n, solution], index) => [index + 1, {n, solution}]));
async function levels(env, name) {
  const file = name === '006' ? 'puzzels.json' : 'cloudflare/oud.json', known = lists.get(file);
  if (known && Date.now() - known.at < 600000) return known.maps[name];
  const response = await fetch(env.GAME_ORIGIN + '/kattentuin/' + file, {cf:{cacheTtl:300}});
  if (!response.ok) {
    if (known) return known.maps[name];
    throw Error('Levels onbereikbaar: ' + response.status);
  }
  const data = await response.json();
  const maps = name === '006' ? {'006':new Map(data.puzzles.map(level => [level.id, level]))} : {classic:numbered(data.classic), '005':numbered(data.campaign)};
  lists.set(file, {at:Date.now(), maps});
  return maps[name];
}

// The table for the side games is new; creating it when it already exists changes nothing.
let tableReady = null;
const ensureGameTable = db => tableReady ||= db.prepare(gameTableSql).run().catch(error => {
  tableReady = null;
  throw error;
});

async function readSubmission(request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder();
  let data = '';
  let size = 0;
  for (;;) {
    const {value, done} = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 400000) {
      await reader.cancel();
      return null;
    }
    data += decoder.decode(value, {stream:true});
  }
  try { return JSON.parse(data + decoder.decode()); }
  catch { return null; }
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    const headers = {'Cache-Control':'no-store', Vary:'Origin'};
    const json = (body, status = 200) => Response.json(body, {status, headers});
    if (new URL(request.url).pathname !== '/api/leaderboard') return json({error:'Onbekende route'}, 404);
    if (origin && origin !== env.GAME_ORIGIN) return json({error:'Onbekende herkomst'}, 403);
    if (origin) headers['Access-Control-Allow-Origin'] = origin;
    if (request.method === 'OPTIONS') {
      return new Response(null, {status:204, headers:{
        ...headers, 'Access-Control-Allow-Methods':'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers':'Content-Type', 'Access-Control-Max-Age':'600'
      }});
    }

    const {puzzleSql, saveScores} = createScoreStore({levels:name => levels(env, name), runScore});
    await ensureGameTable(env.DB);
    if (request.method === 'POST') {
      if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/json') {
        return json({error:'Gebruik application/json'}, 415);
      }
      const input = await readSubmission(request);
      const no = await guard(env.DB, input);
      if (no.error) return json({error:no.error}, no.status);
      let saved;
      // Without the list of levels nothing can be checked. The phone sends it again later.
      try { saved = await saveScores(env.DB, input); }
      catch (error) { console.error(error); return json({error:'Even niet bereikbaar'}, 503); }
      if (saved === null) return json({error:'Ongeldige speler of ronde'}, 400);
      // `games: true` tells the app this server keeps the side-game scores too.
      if (input.includeRanking === false) return json({saved, games:true});
    } else if (request.method !== 'GET') {
      return json({error:'Methode niet toegestaan'}, 405);
    }

    const [{results:puzzles}, {results:games}] = await Promise.all([env.DB.prepare(puzzleSql).all(), env.DB.prepare(gamesSql).all()]);
    // `players` keeps the old shape for app versions that are still cached on phones.
    const players = puzzles.slice(0, 50).map(({id, ...player}) => player);
    return json({players, boards:buildBoards(puzzles, games), games:true});
  }
};

