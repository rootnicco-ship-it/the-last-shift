// ---------------------------------------------------------------
// CHAPTERS
// Title cards shown between chapters, plus how much the night
// wears you down between scenes in each chapter.
// ---------------------------------------------------------------

export const CHAPTERS = [
  {
    number: 1,
    numeral: 'I',
    title: 'The Beginning',
    time: '11:47 PM',
    epigraph: 'Third night in a row. You tell yourself it will be a normal one.',
  },
  {
    number: 2,
    numeral: 'II',
    title: 'The Decline',
    time: '2:36 AM',
    epigraph: 'The corridors are quieter now. The quiet is not restful.',
  },
  {
    number: 3,
    numeral: 'III',
    title: 'The Breaking Point',
    time: '4:51 AM',
    epigraph: 'The hours before dawn are the longest ones.',
  },
];

// Applied every time you move from one scene to the next.
// (Low energy adds +4 extra exhaustion — see engine.js)
export const PASSIVE_TIME = {
  1: { exhaustion: 2, energy: -3 },
  2: { exhaustion: 5, energy: -5 },
  3: { exhaustion: 6, energy: -5 },
};
