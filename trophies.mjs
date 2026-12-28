// The trophies: what you can win them for, how far you are, and how they look. Every trophy has three steps, bronze,
// silver and gold, or it is a special one that is gold at once. Only the rules and the drawings; profile.mjs shows them.
//
// value(facts) says how far you are; app.js collects the facts from everything the game keeps. So whatever you did
// before the trophies were here counts too. What you won stays, also when the number goes down again (coins).
export const tiers = [null, {id: 'brons', name: 'Brons'}, {id: 'zilver', name: 'Zilver'}, {id: 'goud', name: 'Goud'}];
export const trophies = [
  {id: 'puzzels', name: 'Puzzelmeester', help: 'Los {n} puzzels op', steps: [50, 250, 600], value: f => f.puzzles},
  {id: 'foutloos', name: 'Foutloos', help: 'Los {n} puzzels op zonder fout', steps: [25, 100, 300], value: f => f.flawless},
  {id: 'snel', name: 'Snelle poot', help: 'Haal {n} keer de snelheidsbonus', steps: [25, 100, 300], value: f => f.speedy},
  {id: 'katten', name: 'Kattenmens', help: 'Verzamel {n} katten', steps: [10, 25, 45], value: f => f.cats},
  {id: 'stijlen', name: 'Stijlicoon', help: 'Verzamel {n} stijlen', steps: [3, 10, 20], value: f => f.styles},
  {id: 'pass', name: 'Passkampioen', help: 'Speel {n} Battlepasses helemaal uit', steps: [1, 3, 6], value: f => f.passes},
  {id: 'trouw', name: 'Vaste gast', help: 'Speel {n} dagen op rij', steps: [7, 30, 100], value: f => f.streak},
  {id: 'verhaal', name: 'Held van het verhaal', help: 'Speel {n} puzzels van het verhaal uit', steps: [5, 10, 20], value: f => f.story},
  {id: 'sterrenreis', name: 'Sterrenreiziger', help: 'Speel {n} puzzels van het verhaal uit', steps: [50, 100, 150], value: f => f.story},
  {id: 'hoeve', name: 'Boerenkat', help: 'Haal level {n} op de Kattenhoeve', steps: [4, 7, 10], value: f => f.farm},
  {id: 'blokken', name: 'Blokkenbaas', help: 'Haal {n} punten in Blokkendoos', steps: [1000, 3000, 8000], value: f => f.blocks},
  {id: 'renner', name: 'Sprinter', help: 'Haal {n} punten in Tuinrenner', steps: [1500, 5000, 12000], value: f => f.runner},
  {id: 'bus', name: 'Buschauffeur', help: 'Haal level {n} in Kattenbus', steps: [10, 40, 100], value: f => f.bus},
  {id: 'post', name: 'Postbode', help: 'Haal {n} punten in Kattenpost', steps: [1000, 4000, 9000], value: f => f.mail},
  {id: 'capibara', name: 'Beste vrienden', help: 'Haal level {n} met je capibara', steps: [5, 15, 30], value: f => f.capybara},
  {id: 'spaarpot', name: 'Spaarpot', help: 'Heb {n} muntjes tegelijk', steps: [1000, 5000, 15000], value: f => f.coins},
  {id: 'nederland', name: 'Rondje Nederland', help: 'Bezoek {n} provincies', steps: [1, 6, 12], value: f => f.provinces},
  {id: 'wereld', name: 'Wereldreiziger', help: 'Speel in {n} landen', steps: [2, 4, 7], value: f => f.countries},
  // From: before that day nobody can win it, so nobody sees it yet either.
  {id: 'jaar2027', name: 'Erbij in 2027', help: 'Speel in de eerste dagen van 2027', from: '2026-12-31', special: true, value: f => f.newYear},
  {id: 'geluk', name: 'Geluksvogel', help: 'Win de Gelukskat op het rad', from: '2027-01-04', special: true, value: f => f.luckyCat},
  {id: 'poker', name: 'Pokerkoning', help: 'Win met een straat of beter', from: '2027-01-04', special: true, value: f => f.poker},
  {id: 'speurder', name: 'Speurneus', help: 'Los de moord op de Baron op', from: '2027-01-11', special: true, value: f => f.murder}
];
export const trophyOf = id => trophies.find(trophy => trophy.id === id);
export const tierFor = (trophy, facts) => { const value = Number(trophy.value(facts)) || 0; return trophy.special ? value ? 3 : 0 : trophy.steps.filter(step => value >= step).length; };
// got: {id: tier}. Never goes down.
export function review(got, facts) {
  const next = {...got}, fresh = [];
  for (const trophy of trophies) { const tier = tierFor(trophy, facts); if (tier > (next[trophy.id] || 0)) { next[trophy.id] = tier; fresh.push({id: trophy.id, tier}); } }
  return {got: next, fresh};
}
export const inView = (got, today) => trophies.filter(trophy => got[trophy.id] || !trophy.from || trophy.from <= today);
export const countOf = got => [3, 2, 1].map(tier => trophies.filter(trophy => got[trophy.id] === tier).length);
// The next step: what you still have to do, and how far that is.
export function aim(trophy, tier, facts) {
  if (trophy.special) return tier ? null : {text: trophy.help};
  const step = trophy.steps[tier];
  return step === undefined ? null : {text: trophy.help.replace('{n}', step.toLocaleString(globalThis.Language?.locale || 'nl-NL')), step, value: facts ? Math.min(step, Math.floor(Number(trophy.value(facts)) || 0)) : undefined};
}
export const doneText = (trophy, tier) => trophy.special ? trophy.help : trophy.help.replace('{n}', trophy.steps[tier - 1].toLocaleString(globalThis.Language?.locale || 'nl-NL'));

// ---------- Drawings ----------
// A cup with the ears of a cat. No ink outline: only characters have that.
export const metal = {0: ['#c9ccd6', '#a9adbb', '#dfe1e8', '#8f93a3'], 1: ['#e09a63', '#b0683a', '#f6c9a3', '#7f4420'], 2: ['#d5dde8', '#9aa8ba', '#ffffff', '#5d6b7e'], 3: ['#ffd24f', '#e09c22', '#fff2bd', '#91590a']};
export const signs = {
  puzzels: '<path d="M4 4h7v7H4Zm9 0h7v7h-7ZM4 13h7v7H4Zm9 0h7v7h-7Z"/>', foutloos: '<path d="M12 2.5 14.9 9l7 .7-5.3 4.7 1.6 6.9L12 17.7l-6.2 3.6 1.6-6.9L2.1 9.7l7-.7Z"/>', snel: '<path d="M14 1.5 4.5 13.5h6L9 22.5 19.5 10h-6.3Z"/>',
  katten: '<path d="M4 10 3.7 3.5q0-1.5 1.3-.6L9 6q3-1 6 0l4-3.1q1.3-.9 1.3.6L20 10q2 3.5.3 7Q18.5 21 12 21T3.7 17Q2 13.5 4 10Z"/>', stijlen: '<path d="M3 19 2 7l5.5 4.5L12 4l4.5 7.5L22 7l-1 12Z"/>', pass: '<path d="M2 6h20v4a2 2 0 0 0 0 4v4H2v-4a2 2 0 0 0 0-4Zm12 1.5v9h2v-9Z" fill-rule="evenodd"/>',
  trouw: '<path d="M12.5 1.5q1 4.5 4.5 7.5 3 2.7 3 6a8 8 0 0 1-16 0q0-3.5 3-6 .5 2 2 2.5-.5-6 3.5-10Z"/>', verhaal: '<path d="M2 5q5-2 9.3.7V20Q7 17.5 2 19Zm20 0q-5-2-9.3.7V20q4.3-2.5 9.3-1Z"/>',
  sterrenreis: '<path d="M15.5 1.5l2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8ZM8.5 13.5 1.5 20.5 3 22l7-7ZM5.5 9 1 13.5 2.5 15 7 10.5ZM13.5 17 9 21.5 10.5 23 15 18.5Z"/>', hoeve: '<path d="M12 2 21.5 9v12H15v-7H9v7H2.5V9Z"/>',
  blokken: '<path d="M3 3h8v8h10v10H3Zm10 0h8v6h-8Z"/>', renner: '<path d="M12 11q4.5 0 6.3 4.3Q19.5 20 15.5 20q-1.7 0-3.5-1-1.8 1-3.5 1-4 0-2.8-4.7Q7.5 11 12 11ZM4.5 7.5a2.3 3 0 1 0 .1 0ZM9.2 3a2.3 3 0 1 0 .1 0Zm5.5 0a2.3 3 0 1 0 .1 0Zm4.8 4.5a2.3 3 0 1 0 .1 0Z"/>', bus: '<path d="M4 3h16q2 0 2 2v12h-2a2.5 2.5 0 0 1-5 0H9a2.5 2.5 0 0 1-5 0H2V5q0-2 2-2Zm0 3v5h7V6Zm9 0v5h7V6Z" fill-rule="evenodd"/>',
  post: '<path d="M2 5h20l-10 8Zm0 2.7 10 8 10-8V19H2Z"/>', capibara: '<path d="M12 21Q-1 12 2.5 5.5 6.5 1 12 6q5.5-5 9.5-.5Q25 12 12 21Z"/>', spaarpot: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 3a7 7 0 1 1 0 14 7 7 0 0 1 0-14Zm-1 3v8h2V8Z" fill-rule="evenodd"/>', nederland: '<path d="M12 22.5q-7.5-8-7.5-13a7.5 7.5 0 0 1 15 0q0 5-7.5 13Zm0-16.5a3.3 3.3 0 1 0 0 6.6A3.3 3.3 0 0 0 12 6Z" fill-rule="evenodd"/>',
  wereld: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1 2.5V11H6.5Q7 6.5 11 4.5Zm2 0q4 2 4.5 6.5H13Zm-6.5 8.5H11v6.5Q7 17.5 6.5 13Zm6.5 0h4.5q-.5 4.5-4.5 6.5Z" fill-rule="evenodd"/>', jaar2027: '<path d="M11 2h2v6h-2Zm0 14h2v6h-2ZM2 11h6v2H2Zm14 0h6v2h-6ZM5 6.5 6.5 5l4 4L9 10.5Zm8.5 8.5 1.5-1.5 4 4-1.5 1.5ZM5 17.5l4-4 1.5 1.5-4 4ZM13.5 9l4-4L19 6.5l-4 4Z"/>',
  geluk: '<path d="M12 11.5Q6 9 7.5 5 9.5 1.5 12 5q2.5-3.5 4.5 0 1.5 4-4.5 6.5 2.5-6 6.5-4.5 3.5 2 0 4.5 3.5 2.5 0 4.5-4 1.5-6.5-4.5 1 6 2.5 10.5h-2.5Q11 17 12 11.5q-2.5 6-6.5 4.5-3.5-2 0-4.5-3.5-2.5 0-4.5Q9.5 5.5 12 11.5Z"/>', poker: '<path d="M12 2q11 8.5 9.5 13.5-2 4.5-7.5 1.5l1.5 5h-7l1.5-5q-5.5 3-7.5-1.5Q1 10.5 12 2Z"/>',
  speurder: '<path d="M10 1.5a8.5 8.5 0 0 1 6.9 13.4l5.5 5.5q1.2 1.5-.2 2.7t-2.6.1L14 17.6A8.5 8.5 0 1 1 10 1.5ZM10 4.6a5.4 5.4 0 1 0 0 10.8 5.4 5.4 0 0 0 0-10.8ZM6.7 6.9l2 1.5h2.6l2-1.5v4.3q-.7 2.4-3.3 2.4t-3.3-2.4Z"/>'
};
export function trophyArt(id, tier = 0) {
  const holder = document.createElement('span'), [body, dark, light, deep] = metal[tier];
  holder.className = 'trophy-art' + (tier ? '' : ' none');
  holder.setAttribute('aria-hidden', 'true');
  holder.innerHTML = `<svg viewBox="0 0 96 96"><path d="M22 30H10q0 24 19 27M74 30h12q0 24-19 27" fill="none" stroke="${dark}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M41 60h14l3 16H38Z" fill="${dark}"/><path d="M30 76h36q5 0 5 5v7H25v-7q0-5 5-5Z" fill="${body}"/><path d="M25 84h46v4H25Z" fill="${dark}"/>
    <path d="M20 26 21 7q0-4 4-2l15 12h16L71 5q4-2 4 2l1 19q2 38-28 39Q18 64 20 26Z" fill="${body}"/><path d="M76 26q2 38-28 39 15-8 16-48L71 5q4-2 4 2Z" fill="${dark}" opacity=".55"/><path d="m25 10 9 8-8 4ZM71 10l-9 8 8 4Z" fill="${dark}"/><path d="M27 30q-1 16 6 23" fill="none" stroke="${light}" stroke-width="5" stroke-linecap="round" opacity=".9"/>
    <g transform="translate(33 24) scale(1.250)" fill="${deep}">${signs[id] || ''}</g></svg>`;
  return holder;
}
