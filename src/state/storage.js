// ---------------------------------------------------------------
// SAVE SYSTEM (browser localStorage)
// Saves are tiny JSON objects stored in your own browser.
// Every read/write is wrapped in try/catch so the game still works
// in private browsing modes where storage may be blocked.
// ---------------------------------------------------------------

import { SAVE_VERSION } from '../game/engine.js';
import { SCENES } from '../data/story.js';

const SAVE_KEY = 'the-last-shift:save';
const SETTINGS_KEY = 'the-last-shift:settings';

function read(key) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function remove(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

/** Returns a valid saved game, or null if there isn't one (or it's broken/outdated). */
export function loadGame() {
  const save = read(SAVE_KEY);
  if (!save || save.version !== SAVE_VERSION) return null;
  if (!save.stats || !save.flags || !SCENES[save.sceneId]) return null;
  return save;
}

export const saveGame = (state) => write(SAVE_KEY, state);
export const clearGame = () => remove(SAVE_KEY);

export const DEFAULT_SETTINGS = {
  soundEnabled: false, // sound only starts after the player turns it on
  muted: false,
  volume: 0.6,
  textSpeed: 'cinematic', // 'cinematic' | 'fast' | 'instant'
  textSize: 'normal', // 'normal' | 'large'
  reduceMotion: null, // null = follow the device setting
  fatigueEffects: true, // visual distortion at high exhaustion
};

export function loadSettings() {
  const saved = read(SETTINGS_KEY) ?? {};
  // Never auto-start audio on a fresh page load: the browser needs a click first.
  return { ...DEFAULT_SETTINGS, ...saved, soundEnabled: false, wantsSound: Boolean(saved.soundEnabled) };
}

export const saveSettings = (settings) => {
  const { wantsSound, ...rest } = settings;
  return write(SETTINGS_KEY, { ...rest, soundEnabled: rest.soundEnabled || Boolean(wantsSound) });
};
