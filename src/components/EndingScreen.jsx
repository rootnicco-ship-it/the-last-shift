import { useEffect, useRef } from 'react';
import { RotateCcw, House } from 'lucide-react';
import Backdrop from './Backdrop.jsx';
import { JournalList } from './Journal.jsx';
import { getEnding, resolve, STAT_LABELS, STAT_KEYS } from '../game/engine.js';

const HANDOFF_TEXT = {
  complete: 'Complete and honest',
  assisted: 'Organized together with Daniel',
  verified: 'Honest, with details verified',
  abandoned: 'Not properly given',
};

function keyFacts(state) {
  const f = state.flags;
  return [
    { label: 'Times you asked for help', value: f.help ?? 0 },
    { label: 'Times you were honest about how you felt', value: f.honest ?? 0 },
    { label: 'Warnings you brushed off', value: f.ignoredWarnings ?? 0 },
    { label: 'Times you worked as a team', value: f.team ?? 0 },
    { label: 'Real rest taken', value: f.rest ?? 0 },
    { label: 'Near-misses', value: f.nearMiss ?? 0 },
    { label: 'Critical exhaustion events', value: f.critical ?? 0 },
    { label: 'Handoff', value: HANDOFF_TEXT[f.handoff] ?? 'Not given' },
  ];
}

export default function EndingScreen({ state, onRestart, onHome }) {
  const ending = getEnding(state.endingId);
  const narration = resolve(ending.narration, state);
  const dialogue = resolve(ending.dialogue, state);
  const titleRef = useRef(null);

  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, []);

  return (
    <section className={`ending ending-${ending.tone}`} aria-labelledby="ending-title">
      <Backdrop name={ending.backdrop} />
      <div className="ending-scroll">
        <header className="ending-hero">
          <p className="kicker ending-kicker">
            Ending {ending.number} of 4
          </p>
          <h1 id="ending-title" className="ending-title" ref={titleRef} tabIndex={-1}>
            {ending.title}
          </h1>
          <p className="ending-tagline">{ending.tagline}</p>
        </header>

        <div className="ending-body">
          <div className="ending-story">
            {narration.map((p, i) => (
              <p key={i} className="narration reveal" style={{ '--d': `${0.6 + i * 0.5}s` }}>
                {p}
              </p>
            ))}
            {dialogue.map((d, i) => (
              <blockquote key={i} className="dialogue reveal" style={{ '--d': `${0.6 + (narration.length + i) * 0.5}s` }}>
                <cite className="dialogue-speaker">{d.speaker}</cite>
                <p className="dialogue-line">“{d.line}”</p>
              </blockquote>
            ))}
            <p className="ending-closing reveal" style={{ '--d': `${0.6 + (narration.length + dialogue.length) * 0.5}s` }}>
              {ending.closing}
            </p>
          </div>

          <div className="ending-summary">
            <h2 className="summary-title">Your night, in numbers</h2>
            <dl className="summary-stats">
              {STAT_KEYS.map((k) => (
                <div key={k} className="summary-stat">
                  <dt>{STAT_LABELS[k]}</dt>
                  <dd>{state.stats[k]}</dd>
                </div>
              ))}
            </dl>
            <dl className="summary-facts">
              {keyFacts(state).map((f) => (
                <div key={f.label} className="summary-fact">
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>

            <h2 className="summary-title">Your decisions</h2>
            <JournalList entries={state.journal} />

            <div className="ending-actions">
              <button type="button" className="btn btn-primary" onClick={onRestart}>
                <RotateCcw size={16} aria-hidden="true" /> Restart Game
              </button>
              <button type="button" className="btn btn-ghost" onClick={onHome}>
                <House size={16} aria-hidden="true" /> Title Screen
              </button>
            </div>
            <p className="ending-note">
              There are four endings. Each depends on a combination of your choices, your honesty and your trust with the
              team — not just how tired you were.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
