// ---------------------------------------------------------------
// GAME ENGINE
// Pure functions: they take the current game state and return a
// new one. No React here, so the same logic is used by the game
// AND by the automatic test script (scripts/simulate.mjs).
// ---------------------------------------------------------------

import { SCENES, FIRST_SCENE_ID, CRITICAL_SCENE_ID } from '../data/story.js';
import { CHAPTERS, PASSIVE_TIME } from '../data/chapters.js';
import { ENDINGS, determineEndingId } from '../data/endings.js';
import { STAT_MIN, STAT_MAX, THRESHOLDS, isEnergyLow, isCritical } from './conditions.js';

export const SAVE_VERSION = 1;
export const STAT_KEYS = ['exhaustion', 'trust', 'energy', 'judgment'];

export const STAT_LABELS = {
  exhaustion: 'Exhaustion',
  trust: 'Coworker Trust',
  energy: 'Energy',
  judgment: 'Judgment',
};

export function clamp(value) {
  return Math.max(STAT_MIN, Math.min(STAT_MAX, Math.round(value)));
}

export function createInitialState() {
  return {
    version: SAVE_VERSION,
    phase: 'chapter', // 'chapter' | 'scene' | 'consequence' | 'ending'
    chapter: 1,
    sceneId: FIRST_SCENE_ID,
    returnSceneId: null, // where to go after the critical event
    stats: { exhaustion: 20, trust: 50, energy: 70, judgment: 70 },
    flags: {
      help: 0, // asked for help / support
      honest: 0, // honest about how you feel
      dismiss: 0, // dismissed Daniel
      solo: 0, // insisted on working alone
      rest: 0, // took real rest
      careful: 0, // careful review
      team: 0, // worked as a team
      ignoredWarnings: 0, // brushed off a warning
      critical: 0, // critical exhaustion events
      nearMiss: 0, // fictional near-misses
    },
    choices: {}, // sceneId -> choiceId
    journal: [], // decision history
    lastResult: null,
    endingId: null,
    startedAt: Date.now(),
    updatedAt: Date.now(),
  };
}

// ---------- reading story data ----------

export function getScene(id) {
  const scene = SCENES[id];
  if (!scene) throw new Error(`Unknown scene: ${id}`);
  return scene;
}

export function getChapter(number) {
  return CHAPTERS.find((c) => c.number === number) ?? CHAPTERS[0];
}

export function getEnding(id) {
  return ENDINGS[id];
}

// Story text can be a plain value or a function of the state.
export function resolve(value, state) {
  return typeof value === 'function' ? value(state) : value;
}

function toList(value, state) {
  const v = resolve(value, state);
  if (v == null) return [];
  return (Array.isArray(v) ? v : [v]).filter(Boolean);
}

export function getNarration(scene, state) {
  return toList(scene.narration, state);
}

export function getDialogue(scene, state) {
  return toList(scene.dialogue, state);
}

export function getSceneTime(scene, state) {
  return resolve(scene.time, state);
}

// Which choices are on screen right now?
//  - show(state) false               -> hidden completely
//  - enabled(state) false            -> shown, but locked with a reason
//  - otherwise                       -> available
export function getChoiceViews(scene, state) {
  return scene.choices
    .filter((c) => (c.show ? c.show(state) : true))
    .map((c) => {
      const available = c.enabled ? c.enabled(state) : true;
      return {
        id: c.id,
        label: resolve(c.label, state),
        detail: resolve(c.detail, state) ?? null,
        tags: c.tags ?? [],
        available,
        lockedText: available ? null : resolve(c.lockedText, state),
      };
    });
}

// ---------- changing the state ----------

function applyStatDeltas(stats, deltas) {
  const next = { ...stats };
  for (const key of STAT_KEYS) {
    if (deltas && typeof deltas[key] === 'number') next[key] = clamp(next[key] + deltas[key]);
  }
  return next;
}

function applyFlagChanges(flags, changes) {
  const next = { ...flags };
  if (!changes) return next;
  for (const [key, value] of Object.entries(changes)) {
    if (typeof value === 'number') next[key] = (next[key] ?? 0) + value;
    else next[key] = value; // booleans and strings are set directly
  }
  return next;
}

function diffStats(before, after) {
  const out = {};
  for (const key of STAT_KEYS) {
    const d = after[key] - before[key];
    if (d !== 0) out[key] = d;
  }
  return out;
}

/** The player picks a choice: update numbers, remember it, show the consequence. */
export function applyChoice(state, choiceId) {
  if (state.phase !== 'scene') return state;
  const scene = getScene(state.sceneId);
  const view = getChoiceViews(scene, state).find((c) => c.id === choiceId);
  if (!view || !view.available) return state; // ignore hidden/locked choices
  const choice = scene.choices.find((c) => c.id === choiceId);

  const stats = applyStatDeltas(state.stats, resolve(choice.effects, state));
  const flags = applyFlagChanges(state.flags, resolve(choice.flags, state));
  const consequence = toList(choice.consequence, state);

  const journal = [...state.journal, makeJournalEntry(scene, state, view, choice)];

  return {
    ...state,
    phase: 'consequence',
    stats,
    flags,
    choices: { ...state.choices, [scene.id]: choiceId },
    journal,
    lastResult: {
      sceneId: scene.id,
      choiceId,
      choiceLabel: view.label,
      consequence,
      deltas: diffStats(state.stats, stats),
    },
    updatedAt: Date.now(),
  };
}

function makeJournalEntry(scene, state, view, choice) {
  return {
    sceneId: scene.id,
    chapter: scene.chapter ?? state.chapter,
    decision: scene.decision ?? null,
    event: Boolean(scene.isEvent),
    title: scene.title,
    time: getSceneTime(scene, state),
    choice: view.label,
    note: resolve(choice.journal, state) ?? view.label,
    tags: view.tags,
  };
}

/** Time passes between scenes: tiredness builds, energy drains. */
export function passiveDrift(state, fromScene) {
  const base = PASSIVE_TIME[fromScene.chapter] ?? { exhaustion: 4, energy: -4 };
  const deltas = { ...base };
  // Low energy makes exhaustion build faster.
  if (isEnergyLow(state)) deltas.exhaustion = (deltas.exhaustion ?? 0) + 4;
  return deltas;
}

/** After reading a consequence, move the story forward. */
export function advance(state) {
  if (state.phase === 'chapter') {
    return { ...state, phase: 'scene', updatedAt: Date.now() };
  }
  if (state.phase !== 'consequence') return state;

  const current = getScene(state.sceneId);

  // Where are we going?
  let nextId = resolve(current.next, state);
  if (nextId === '__return') nextId = state.returnSceneId;

  // Time passes (events like the critical one don't add extra time).
  let stats = state.stats;
  if (!current.isEvent) stats = applyStatDeltas(stats, passiveDrift(state, current));
  let working = { ...state, stats, lastResult: state.lastResult };

  // End of the night?
  if (nextId === '__ending') {
    const endingId = determineEndingId(working);
    return { ...working, phase: 'ending', endingId, updatedAt: Date.now() };
  }

  const nextScene = getScene(nextId);

  // Things that happen when you walk into the next scene (e.g. caffeine crash).
  if (nextScene.onEnter) {
    const enter = nextScene.onEnter(working);
    if (enter) {
      working = {
        ...working,
        stats: applyStatDeltas(working.stats, enter.effects),
        flags: applyFlagChanges(working.flags, enter.flags),
      };
    }
  }

  // Critical exhaustion interrupts whatever was coming next.
  if (isCritical(working) && !current.isEvent) {
    return {
      ...working,
      phase: 'scene',
      sceneId: CRITICAL_SCENE_ID,
      returnSceneId: nextId,
      updatedAt: Date.now(),
    };
  }

  const chapterChanged = nextScene.chapter !== state.chapter;
  return {
    ...working,
    phase: chapterChanged ? 'chapter' : 'scene',
    chapter: nextScene.chapter,
    sceneId: nextId,
    returnSceneId: current.isEvent ? null : working.returnSceneId,
    updatedAt: Date.now(),
  };
}

export function decisionNumber(state) {
  const scene = getScene(state.sceneId);
  return scene.decision ?? null;
}

export const TOTAL_DECISIONS = 12;
export { THRESHOLDS };
