// A small stand-in for D1 on top of the SQLite of Node, so the workers can be tested without Cloudflare.
import {DatabaseSync} from 'node:sqlite';
export function localD1(schema) {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(schema);
  // D1 also takes ?1 ?2 when a value is used twice.
  const run = (sql, values) => { const query = sqlite.prepare(sql); return {query, values: values.map(value => value instanceof ArrayBuffer ? new Uint8Array(value) : value)}; };
  const statement = (sql, values = []) => ({
    bind: (...next) => statement(sql, next),
    async first() { const {query, values: list} = run(sql, values); return query.get(...list) ?? null; },
    async all() { const {query, values: list} = run(sql, values); return {results: query.all(...list), meta: {}}; },
    async run() { return this.now(); },
    now() { const {query, values: list} = run(sql, values), {changes} = query.run(...list); return {results: [], meta: {changes: Number(changes)}}; }
  });
  return {prepare: sql => statement(sql), sqlite, async batch(list) {
    sqlite.exec('BEGIN');
    try { const results = list.map(item => item.now()); sqlite.exec('COMMIT'); return results; } catch (error) { sqlite.exec('ROLLBACK'); throw error; }
  }};
}
