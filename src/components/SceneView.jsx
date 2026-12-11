import { useEffect, useRef, useState } from 'react';
import { Lock, ChevronRight, AlertTriangle } from 'lucide-react';
import { STAT_LABELS } from '../game/engine.js';

const STEP = { cinematic: 0.55, fast: 0.16, instant: 0 };

function useRevealStep(textSpeed, reduceMotion) {
  if (reduceMotion && textSpeed === 'cinematic') return 0.12;
  return STEP[textSpeed] ?? 0.55;
}

function Dialogue({ lines, start, step }) {
  return lines.map((d, i) => (
    <blockquote key={i} className="dialogue reveal" style={{ '--d': `${(start + i) * step}s` }}>
      <cite className="dialogue-speaker">{d.speaker}</cite>
      <p className="dialogue-line">“{d.line}”</p>
    </blockquote>
  ));
}

/** A scene: title, narration, dialogue and the available choices. */
export function SceneView({ scene, time, narration, dialogue, choices, warning, onChoose, textSpeed, reduceMotion, onSound, isEvent }) {
  const [selected, setSelected] = useState(null);
  const [skipped, setSkipped] = useState(false);
  const titleRef = useRef(null);
  const step = useRevealStep(textSpeed, reduceMotion);
  const choiceStart = narration.length + dialogue.length + 1;

  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, []);

  const pick = (choice) => {
    if (selected || !choice.available) return;
    setSelected(choice.id);
    onSound?.('select');
    window.setTimeout(() => onChoose(choice.id), reduceMotion ? 60 : 560);
  };

  // Number keys 1–4 pick a choice. Space reveals all text at once.
  useEffect(() => {
    const onKey = (e) => {
      if (document.querySelector('.modal') || e.altKey || e.ctrlKey || e.metaKey) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      const n = Number(e.key);
      if (n >= 1 && n <= choices.length) {
        e.preventDefault();
        pick(choices[n - 1]);
      } else if (e.key === ' ' && !skipped && e.target === document.body) {
        e.preventDefault();
        setSkipped(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <article
      className={`scene ${skipped || step === 0 ? 'reveal-instant' : ''} ${selected ? 'has-selection' : ''} ${isEvent ? 'scene-event' : ''}`}
      aria-labelledby="scene-title"
    >
      <header className="scene-head reveal" style={{ '--d': '0s' }}>
        <p className="scene-kicker">
          {isEvent ? (
            <span className="kicker-red">
              <AlertTriangle size={13} aria-hidden="true" /> Critical exhaustion
            </span>
          ) : (
            <span>Decision {String(scene.decision).padStart(2, '0')}</span>
          )}
          <span className="scene-time">{time}</span>
        </p>
        <h1 id="scene-title" className="scene-title" ref={titleRef} tabIndex={-1}>
          {scene.title}
        </h1>
      </header>

      <div
        className="scene-text"
        onClick={() => setSkipped(true)}
        title={skipped ? undefined : 'Click to show all text'}
      >
        {narration.map((p, i) => (
          <p key={i} className="narration reveal" style={{ '--d': `${(i + 1) * step}s` }}>
            {p}
          </p>
        ))}
        <Dialogue lines={dialogue} start={narration.length + 1} step={step} />
      </div>

      {warning && (
        <p className="scene-warning reveal" role="status" style={{ '--d': `${choiceStart * step}s` }}>
          <AlertTriangle size={14} aria-hidden="true" /> {warning}
        </p>
      )}

      <ol className="choices" aria-label="Your choices">
        {choices.map((c, i) => (
          <li key={c.id} className="reveal" style={{ '--d': `${(choiceStart + 0.4 + i * 0.25) * step}s` }}>
            <button
              type="button"
              className={`choice ${!c.available ? 'is-locked' : ''} ${selected === c.id ? 'is-selected' : ''}`}
              onClick={() => pick(c)}
              onMouseEnter={() => c.available && !selected && onSound?.('hover')}
              aria-disabled={!c.available || Boolean(selected)}
              aria-describedby={!c.available ? `lock-${c.id}` : undefined}
            >
              <span className="choice-num" aria-hidden="true">
                {c.available ? String(i + 1).padStart(2, '0') : <Lock size={13} />}
              </span>
              <span className="choice-body">
                <span className="choice-label">{c.label}</span>
                {c.detail && c.available && <span className="choice-detail">{c.detail}</span>}
                {!c.available && (
                  <span className="choice-locked" id={`lock-${c.id}`}>
                    {c.lockedText}
                  </span>
                )}
              </span>
              {c.available && <ChevronRight className="choice-arrow" size={18} aria-hidden="true" />}
            </button>
          </li>
        ))}
      </ol>
    </article>
  );
}

/** What happened after a choice: consequence text + stat changes. */
export function ConsequenceView({ result, onContinue, textSpeed, reduceMotion, nextLabel }) {
  const step = useRevealStep(textSpeed, reduceMotion) * 0.8;
  const btnRef = useRef(null);
  const [ready, setReady] = useState(step === 0);
  const deltas = Object.entries(result.deltas);

  useEffect(() => {
    const total = (result.consequence.length + 2) * step * 1000;
    const t = window.setTimeout(() => {
      setReady(true);
      btnRef.current?.focus({ preventScroll: true });
    }, total);
    return () => window.clearTimeout(t);
  }, [result, step]);

  useEffect(() => {
    const onKey = (e) => {
      if (document.querySelector('.modal')) return;
      if ((e.key === 'Enter' || e.key === ' ') && e.target === document.body) {
        e.preventDefault();
        onContinue();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onContinue]);

  return (
    <article className={`consequence ${step === 0 ? 'reveal-instant' : ''}`} aria-live="polite">
      <p className="scene-kicker reveal" style={{ '--d': '0s' }}>
        <span>You chose</span>
      </p>
      <h2 className="consequence-choice reveal" style={{ '--d': '0.05s' }}>
        {result.choiceLabel}
      </h2>
      <div className="consequence-text">
        {result.consequence.map((p, i) => (
          <p key={i} className="narration reveal" style={{ '--d': `${(i + 1) * step}s` }}>
            {p}
          </p>
        ))}
      </div>
      {deltas.length > 0 && (
        <ul className="deltas reveal" style={{ '--d': `${(result.consequence.length + 1) * step}s` }} aria-label="Changes">
          {deltas.map(([key, d]) => {
            const good = key === 'exhaustion' ? d < 0 : d > 0;
            return (
              <li key={key} className={`delta ${good ? 'delta-good' : 'delta-bad'}`}>
                <span className="delta-value">{d > 0 ? `+${d}` : d}</span> {STAT_LABELS[key]}
              </li>
            );
          })}
        </ul>
      )}
      <div className="reveal" style={{ '--d': `${(result.consequence.length + 1.5) * step}s` }}>
        <button
          type="button"
          ref={btnRef}
          className={`btn btn-primary btn-continue ${ready ? 'is-ready' : ''}`}
          onClick={onContinue}
        >
          {nextLabel} <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
