import {runScore} from '../game.js';
import catalog from '../levels.json';
import campaign from '../campaign.json';
import {buildBoards, createScoreStore, gameTableSql, gamesSql} from './score-store.js';

const levels = new Map(catalog.map(level => [level.id, level]));
const campaignLevels = new Map(campaign.puzzles.map(level => [level.id, level]));
const {puzzleSql, saveScores} = createScoreStore({classicLevels:levels, campaignLevels, runScore});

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
    if (size > 100000) {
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

    await ensureGameTable(env.DB);
    if (request.method === 'POST') {
      if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/json') {
        return json({error:'Gebruik application/json'}, 415);
      }
      const input = await readSubmission(request);
      const saved = await saveScores(env.DB, input);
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

