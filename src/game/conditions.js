// ---------------------------------------------------------------
// CONDITIONS
// Every rule that changes the story based on the player's numbers
// lives here, written as real comparisons (>=, <=, <).
// Change a threshold once here and the whole game follows.
// ---------------------------------------------------------------

export const STAT_MIN = 0;
export const STAT_MAX = 100;

export const THRESHOLDS = {
  ALERT_EXHAUSTION: 30, //   exhaustion <= 30  -> sharp, extra dialogue
  TIRED_EXHAUSTION: 50, //   exhaustion >= 50  -> shortcuts start to look reasonable
  HIGH_EXHAUSTION: 80, //    exhaustion >= 80  -> options vanish, coworkers worry
  CRITICAL_EXHAUSTION: 100, // exhaustion >= 100 -> critical event
  HIGH_TRUST: 70, //         trust >= 70 -> coworkers offer extra help
  LOW_TRUST: 30, //          trust <= 30 -> coworkers stop approaching
  LOW_JUDGMENT: 40, //       judgment <= 40 -> you need to double-check things
  LOW_ENERGY: 25, //         energy <= 25 -> exhaustion builds faster
};

const s = (state) => state.stats;

// Exhaustion
export const isAlert = (state) => s(state).exhaustion <= THRESHOLDS.ALERT_EXHAUSTION;
export const isTired = (state) => s(state).exhaustion >= THRESHOLDS.TIRED_EXHAUSTION;
export const isExhausted = (state) => s(state).exhaustion >= THRESHOLDS.HIGH_EXHAUSTION;
export const isCritical = (state) => s(state).exhaustion >= THRESHOLDS.CRITICAL_EXHAUSTION;

// Coworker trust
export const isTrustHigh = (state) => s(state).trust >= THRESHOLDS.HIGH_TRUST;
export const isTrustLow = (state) => s(state).trust <= THRESHOLDS.LOW_TRUST;

// Judgment and energy
export const isJudgmentLow = (state) => s(state).judgment <= THRESHOLDS.LOW_JUDGMENT;
export const isEnergyLow = (state) => s(state).energy <= THRESHOLDS.LOW_ENERGY;

// Decision-history helpers
export const chose = (state, sceneId, choiceId) => state.choices[sceneId] === choiceId;
export const choseAny = (state, sceneId, choiceIds) => choiceIds.includes(state.choices[sceneId]);
export const flag = (state, name) => state.flags[name] ?? 0;

// Who comes to talk to you? With low trust, Daniel keeps his distance
// and Nurse Amara comes instead.
export const approacher = (state) => (isTrustLow(state) ? 'Amara' : 'Daniel');

// Labels used by the exhaustion bar
export function exhaustionLevel(value) {
  if (value >= 70) return 'high';
  if (value >= 40) return 'medium';
  return 'low';
}
