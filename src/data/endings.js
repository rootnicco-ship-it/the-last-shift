// ---------------------------------------------------------------
// ENDINGS
// Four endings. Which one you get depends on a COMBINATION of
// your numbers and your key decisions — never exhaustion alone.
// A very tired doctor who is honest and asks for help can still
// earn a good ending.
// ---------------------------------------------------------------

import { THRESHOLDS } from '../game/conditions.js';

export const ENDING_IDS = {
  NEW_BEGINNING: 'new-beginning',
  BREAKING_POINT: 'breaking-point',
  STRONGER_TOGETHER: 'stronger-together',
  UNFINISHED_SHIFT: 'unfinished-shift',
};

const RESPONSIBLE_HANDOFFS = ['complete', 'assisted', 'verified'];

/** Decide the ending. Read top to bottom: the first rule that matches wins. */
export function determineEndingId(state) {
  const f = state.flags;
  const { trust } = state.stats;
  const handoff = f.handoff ?? 'abandoned';
  const responsible = RESPONSIBLE_HANDOFFS.includes(handoff);
  const support = (f.help ?? 0) + (f.honest ?? 0);

  // 1) THE BREAKING POINT — warnings ignored, help refused, team trust damaged.
  const breaking =
    (!responsible && (f.ignoredWarnings >= 2 || trust <= THRESHOLDS.LOW_TRUST)) ||
    (f.ignoredWarnings >= 4 && f.help <= 1) ||
    (f.critical >= 1 && f.help === 0) ||
    (f.reflection === 'push_through' && f.solo >= 3 && f.ignoredWarnings >= 2);
  if (breaking) return ENDING_IDS.BREAKING_POINT;

  // 2) Was the night resolved responsibly?
  const resolved =
    responsible && f.help >= 1 && f.honest >= 1 && support >= 3 && trust >= 45 && f.ignoredWarnings <= 2;
  if (!resolved) return ENDING_IDS.UNFINISHED_SHIFT;

  // 3) Both good endings: which theme defined your night?
  const collaboration =
    f.team * 2 +
    (trust >= THRESHOLDS.HIGH_TRUST ? 3 : 0) +
    (handoff === 'assisted' ? 2 : 0) +
    (f.reflection === 'teamwork' ? 2 : 0);
  const selfAwareness =
    f.honest * 2 +
    (handoff === 'complete' || handoff === 'verified' ? 2 : 0) +
    (f.reflection === 'help_earlier' || f.reflection === 'underestimated' ? 2 : 0) +
    (f.rest ?? 0);

  if (trust >= THRESHOLDS.HIGH_TRUST && f.team >= 2 && collaboration >= selfAwareness) {
    return ENDING_IDS.STRONGER_TOGETHER;
  }
  return ENDING_IDS.NEW_BEGINNING;
}

const tiredLine = (s) =>
  s.stats.exhaustion >= THRESHOLDS.HIGH_EXHAUSTION
    ? 'You are still bone-tired. Being tired was never the failure. Hiding it would have been.'
    : 'You are tired, but it is the honest kind of tired — the kind that a day of sleep will fix.';

export const ENDINGS = {
  [ENDING_IDS.NEW_BEGINNING]: {
    id: ENDING_IDS.NEW_BEGINNING,
    number: 1,
    title: 'A New Beginning',
    tagline: 'You recognized your limits — and said so out loud.',
    backdrop: 'ending-dawn',
    tone: 'dawn',
    narration: (s) => [
      'You walk out through the sliding doors at 7:31 AM. The air is cold and clean, and the sky over the parking lot is the color of weak tea.',
      'Somewhere around four in the morning, you stopped pretending. You said the words that are hardest to say in a hospital: I am not okay, and I need help. The building did not fall down. The patients were looked after. The handoff was clear.',
      tiredLine(s),
      'Dr. Reyes catches you at the doors. She wants to talk about your rota — about the third night in a row, and the fourth that was scheduled after it. "Not as a punishment," she says. "As a plan."',
      'You drive home slowly, with the window down. For the first time this week, you are not dreading tonight.',
    ],
    dialogue: () => [
      { speaker: 'Dr. Reyes', line: 'The best doctors I know are the ones who know exactly when to stop.' },
      { speaker: 'Daniel', line: 'Get some sleep. Real sleep. I\'ll see you Thursday.' },
    ],
    closing: 'Knowing your limits is not weakness. It is part of the job.',
  },

  [ENDING_IDS.BREAKING_POINT]: {
    id: ENDING_IDS.BREAKING_POINT,
    number: 2,
    title: 'The Breaking Point',
    tagline: 'Every warning was a door. You walked past all of them.',
    backdrop: 'ending-red',
    tone: 'red',
    narration: (s) => [
      'The sun is up, but the light feels wrong — too bright, too flat, like an overexposed photograph.',
      s.choices.event_critical === 'wave_off'
        ? 'They found you on the floor of the department at the worst hour of the night. You got back up. You kept going. Everyone saw.'
        : s.flags.critical >= 1
          ? 'In the end, your body made the decision for you. It took a collapse on the department floor before you let anyone help — and by then, the night had already gone wrong.'
          : 'Nobody saw you fall, because you never quite did. You simply kept going long after you should have stopped.',
      s.flags.nearMiss >= 1
        ? 'The near-miss is in the incident report now. Nobody was harmed. That was luck, and other people\'s vigilance — not yours.'
        : 'There will be questions about the handoff you didn\'t give, and about the patients who had to be re-checked from the beginning.',
      'Dr. Reyes asks you to come to her office before you go home. It is not a conversation about blame. It is a conversation about why nobody could reach you.',
      'In the corridor, Daniel walks past without stopping. He doesn\'t look angry. He looks like someone who has run out of ways to try.',
      'The investigation will take weeks. The trust will take longer.',
    ],
    dialogue: (s) => [
      { speaker: 'Dr. Reyes', line: 'You had every chance to tell someone. Why didn\'t you?' },
      {
        speaker: 'Amara',
        line: s.stats.trust <= THRESHOLDS.LOW_TRUST ? 'We were right there. All night.' : 'We would have covered for you. You only had to ask.',
      },
    ],
    closing: 'Pushing through is not the same as being strong.',
  },

  [ENDING_IDS.STRONGER_TOGETHER]: {
    id: ENDING_IDS.STRONGER_TOGETHER,
    number: 3,
    title: 'Stronger Together',
    tagline: 'You let the team carry some of the weight. It made all of you stronger.',
    backdrop: 'ending-warm',
    tone: 'warm',
    narration: (s) => [
      'At 7:20 AM, the night team gathers in the staff room for the first time all shift. Someone has brought pastries. Amara has claimed the good chair.',
      'Tonight was not easy. The accident, the double-named charts, the long hours after three. But every time it got heavy, someone was there to take one end of it — and every time, you let them.',
      tiredLine(s),
      'Daniel slides a coffee across the table to you, then thinks better of it and swaps it for water. Everybody laughs. It is the kind of laughter that only happens between people who got through something together.',
      'Dr. Reyes stops in the doorway on her way out. She doesn\'t say anything. She just looks at the room, and nods, as if this is exactly what she hoped a night team would look like.',
    ],
    dialogue: () => [
      { speaker: 'Daniel', line: 'Same time Thursday? I\'ll bring the bad tea.' },
      { speaker: 'Amara', line: 'Best night shift I\'ve had in months. Don\'t let it go to your head.' },
    ],
    closing: 'Nobody gets through the night alone. Nobody is supposed to.',
  },

  [ENDING_IDS.UNFINISHED_SHIFT]: {
    id: ENDING_IDS.UNFINISHED_SHIFT,
    number: 4,
    title: 'The Unfinished Shift',
    tagline: 'The night is over. It does not feel finished.',
    backdrop: 'ending-grey',
    tone: 'grey',
    narration: (s) => [
      'You leave the hospital into a grey, sunless morning. The car park is half-empty, and the wind smells like rain that hasn\'t arrived.',
      s.flags.handoff === 'abandoned'
        ? 'You left before the handoff was really finished. Somewhere behind you, Dr. Okafor is still piecing together your night from notes that don\'t quite add up.'
        : 'The handoff was given, but parts of it felt thin — like a story told by someone who wasn\'t entirely there for it.',
      s.flags.ignoredWarnings >= 1
        ? 'You keep replaying the moments when someone asked if you were okay, and you said yes.'
        : 'You keep replaying the moments when you could have said more — and didn\'t.',
      'Nothing terrible happened. That is almost the problem. There is no clear lesson, no clean ending — just a list of things that might need checking, and a quiet, nagging question about how close you came.',
      'Your phone buzzes as you reach your car. The hospital. A question about one of your patients. You stand in the drizzle, trying to remember the answer.',
    ],
    dialogue: (s) => [
      { speaker: 'Dr. Okafor', line: 'Sorry to call — I just need to confirm one thing from last night.' },
      {
        speaker: 'Daniel',
        line: s.stats.trust >= 50 ? 'Text me when you get home, okay?' : '…See you around.',
      },
    ],
    closing: 'Some nights don\'t end when the shift does.',
  },
};
