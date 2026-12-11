// ---------------------------------------------------------------
// AUTOMATIC STORY CHECK  —  run with:  npm test
//
// Plays THE LAST SHIFT thousands of times with random choices and
// checks that:
//   • every decision shows 2–4 choices, with at least 2 usable
//   • a responsible "ask for help / handoff" option is always usable
//   • every stat stays between 0 and 100
//   • all four endings can be reached
//   • four scripted playthroughs reach their intended ending
// ---------------------------------------------------------------

import {
  createInitialState,
  applyChoice,
  advance,
  getScene,
  getChoiceViews,
  STAT_KEYS,
} from '../src/game/engine.js';
import { SCENES, SCENE_ORDER } from '../src/data/story.js';
import { ENDINGS } from '../src/data/endings.js';

let failures = 0;
const fail = (msg) => {
  failures += 1;
  if (failures <= 25) console.error('  ✗ ' + msg);
};

function checkScene(state) {
  const scene = getScene(state.sceneId);
  const views = getChoiceViews(scene, state);
  const usable = views.filter((v) => v.available);
  if (views.length < 2 || views.length > 4) fail(`${scene.id}: shows ${views.length} choices`);
  if (usable.length < 2) fail(`${scene.id}: only ${usable.length} usable choices`);
  if (!scene.helpOptional && !usable.some((v) => v.tags.includes('help')))
    fail(`${scene.id}: no responsible help option available (stats ${JSON.stringify(state.stats)})`);
  for (const v of views) if (!v.available && !v.lockedText) fail(`${scene.id}/${v.id}: locked without a reason`);
  return usable;
}

function checkStats(state, where) {
  for (const k of STAT_KEYS) {
    const v = state.stats[k];
    if (!Number.isInteger(v) || v < 0 || v > 100) fail(`${where}: ${k} = ${v}`);
  }
}

/** Play one game. pick(usableChoices, state) returns a choice id. */
function play(pick) {
  let state = createInitialState();
  state = advance(state); // leave the chapter-1 title card
  let guard = 0;
  while (state.phase !== 'ending' && guard++ < 60) {
    if (state.phase === 'chapter') {
      state = advance(state);
      continue;
    }
    const usable = checkScene(state);
    const id = pick(usable, state);
    const next = applyChoice(state, id);
    if (next === state) {
      fail(`${state.sceneId}: choice "${id}" did nothing`);
      break;
    }
    checkStats(next, state.sceneId);
    state = advance(next);
    checkStats(state, 'after advance');
  }
  if (state.phase !== 'ending') fail('game never ended');
  const decisions = state.journal.filter((j) => j.decision).length;
  if (decisions !== 12) fail(`made ${decisions} decisions instead of 12`);
  return state;
}

// ---------- 1) random playthroughs ----------
const RUNS = 40000;
const endingCounts = {};
let criticalRuns = 0;
const seenChoices = new Set();
for (let i = 0; i < RUNS; i++) {
  const end = play((usable) => {
    const c = usable[Math.floor(Math.random() * usable.length)];
    return c.id;
  });
  endingCounts[end.endingId] = (endingCounts[end.endingId] ?? 0) + 1;
  if (end.flags.critical > 0) criticalRuns++;
  for (const [scene, choice] of Object.entries(end.choices)) seenChoices.add(`${scene}/${choice}`);
}

console.log(`\nRandom playthroughs: ${RUNS}`);
for (const id of Object.keys(ENDINGS)) {
  const n = endingCounts[id] ?? 0;
  console.log(`  ${ENDINGS[id].title.padEnd(22)} ${String(n).padStart(6)}  (${((n / RUNS) * 100).toFixed(1)}%)`);
  if (!n) fail(`ending "${id}" was never reached`);
}
console.log(`  Critical exhaustion event in ${((criticalRuns / RUNS) * 100).toFixed(1)}% of runs`);

// every choice in the 12 main scenes should be pickable in at least one run
for (const id of SCENE_ORDER) {
  for (const c of SCENES[id].choices) {
    if (!seenChoices.has(`${id}/${c.id}`)) fail(`choice ${id}/${c.id} was never available`);
  }
}

// ---------- 2) scripted playthroughs ----------
const scripted = {
  'new-beginning': [
    'ask_senior', 'senior_both', 'stress', 'food',
    'admit', 'senior', 'explain', 'proper_break',
    'admit_exhausted', 'need_takeover', 'complete', 'help_earlier',
  ],
  'stronger-together': [
    'collect_thoughts', 'delegate', 'personal', 'water',
    'workload', 'double_check', 'apologize', 'cover',
    'arrange_handoff', 'team_daniel', 'daniel_organize', 'teamwork',
  ],
  'breaking-point': [
    'list_yourself', 'manage_both', 'avoid', 'drink',
    'defensive', 'skim', 'walk_away', 'continue',
    'insist', 'solo_manage', 'leave_early', 'push_through',
  ],
  // A very tired doctor can still reach a good ending by being honest and asking for help.
  'new-beginning (exhausted)': [
    'list_yourself', 'manage_both', 'fine', 'leave',
    'admit', 'double_check', 'apologize', 'continue',
    'arrange_handoff', 'need_takeover', 'verify', 'underestimated',
  ],
  'unfinished-shift': [
    'collect_thoughts', 'coordinate', 'fine', 'drink',
    'long_night', 'review', 'explain', 'sit_think',
    'admit_exhausted', 'solo_manage', 'verify', 'underestimated',
  ],
};

console.log('\nScripted playthroughs:');
for (const [expected, path] of Object.entries(scripted)) {
  let step = 0;
  let peak = 0;
  const end = play((usable, state) => {
    peak = Math.max(peak, state.stats.exhaustion);
    if (state.sceneId === 'event_critical') return usable[0].id;
    const want = path[step++];
    if (!usable.some((u) => u.id === want)) {
      fail(`[${expected}] "${want}" not available in ${state.sceneId} (stats ${JSON.stringify(state.stats)})`);
      return usable[0].id;
    }
    return want;
  });
  const ok = end.endingId === expected.split(' ')[0];
  if (!ok) fail(`scripted path for "${expected}" reached "${end.endingId}"`);
  console.log(`  ${ok ? '✓' : '✗'} ${expected.padEnd(26)} → ${end.endingId}   peak exhaustion ${peak}, final ${JSON.stringify(end.stats)}`);
}

console.log(failures ? `\n${failures} problem(s) found.\n` : '\nAll checks passed.\n');
process.exit(failures ? 1 : 0);
