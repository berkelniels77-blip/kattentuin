import {runScore} from '../game.js';
import catalog from '../levels.json';
import campaign from '../campaign.json';
import {createScoreStore} from './score-store.js';

const levels = new Map(catalog.map(level => [level.id, level]));
const campaignLevels = new Map(campaign.puzzles.map(level => [level.id, level]));
const {rankingSql, saveScores} = createScoreStore({classicLevels:levels, campaignLevels, runScore});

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

    if (request.method === 'POST') {
      if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/json') {
        return json({error:'Gebruik application/json'}, 415);
      }
      const input = await readSubmission(request);
      const saved = await saveScores(env.DB, input);
      if (saved === null) return json({error:'Ongeldige speler of ronde'}, 400);
      if (input.includeRanking === false) return json({saved});
    } else if (request.method !== 'GET') {
      return json({error:'Methode niet toegestaan'}, 405);
    }

    const {results} = await env.DB.prepare(rankingSql).all();
    return json({players:results});
  }
};

