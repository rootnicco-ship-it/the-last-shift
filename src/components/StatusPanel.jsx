import { Activity, Users, Zap, Eye } from 'lucide-react';
import { exhaustionLevel, isAlert, isTired, isExhausted, isTrustHigh, isTrustLow, isJudgmentLow, isEnergyLow } from '../game/conditions.js';

function Meter({ label, value, icon: Icon, tone = 'neutral', delta }) {
  return (
    <div className={`meter meter-${tone}`}>
      <div className="meter-head">
        <span className="meter-label">
          <Icon size={13} aria-hidden="true" />
          {label}
        </span>
        <span className="meter-value">
          {value}
          {delta ? <span className={`meter-delta ${delta > 0 ? 'up' : 'down'}`}>{delta > 0 ? `+${delta}` : delta}</span> : null}
        </span>
      </div>
      <div className="meter-track" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}>
        <div className="meter-fill" style={{ transform: `scaleX(${value / 100})` }} />
      </div>
    </div>
  );
}

/** The current "conditions" — the visible side of the game's logic rules. */
export function getConditions(state) {
  const list = [];
  if (isExhausted(state)) list.push({ key: 'exhausted', label: 'Exhausted', tone: 'red', hint: 'Some options are no longer available.' });
  else if (isTired(state)) list.push({ key: 'fatigued', label: 'Fatigued', tone: 'amber', hint: 'Shortcuts are starting to look reasonable.' });
  else if (isAlert(state)) list.push({ key: 'alert', label: 'Alert', tone: 'blue', hint: 'Clear-headed. More dialogue options.' });
  if (isTrustHigh(state)) list.push({ key: 'supported', label: 'Supported', tone: 'blue', hint: 'Coworkers will offer extra help.' });
  if (isTrustLow(state)) list.push({ key: 'isolated', label: 'Isolated', tone: 'red', hint: 'Coworkers are keeping their distance.' });
  if (isJudgmentLow(state)) list.push({ key: 'clouded', label: 'Clouded judgment', tone: 'amber', hint: 'Double-check everything.' });
  if (isEnergyLow(state)) list.push({ key: 'empty', label: 'Running on empty', tone: 'amber', hint: 'Exhaustion builds faster.' });
  return list;
}

export default function StatusPanel({ state, deltas = {} }) {
  const { exhaustion, trust, energy, judgment } = state.stats;
  const level = exhaustionLevel(exhaustion);
  const conditions = getConditions(state);

  return (
    <aside className={`status status-${level}`} aria-label="Your condition">
      <div className="status-exhaustion">
        <div className="status-ex-head">
          <span className="status-kicker">Exhaustion</span>
          <span className="status-ex-value" aria-live="polite">
            {exhaustion}
            <small>/100</small>
          </span>
        </div>
        <div
          className="ex-track"
          role="meter"
          aria-label="Exhaustion"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={exhaustion}
          aria-valuetext={`${exhaustion} out of 100, ${level}`}
        >
          <div className="ex-fill" style={{ transform: `scaleX(${exhaustion / 100})` }} />
          <span className="ex-mark" style={{ left: '30%' }} />
          <span className="ex-mark" style={{ left: '80%' }} />
        </div>
        {deltas.exhaustion ? (
          <span className={`ex-delta ${deltas.exhaustion > 0 ? 'up' : 'down'}`}>
            {deltas.exhaustion > 0 ? `+${deltas.exhaustion}` : deltas.exhaustion}
          </span>
        ) : null}
      </div>

      <div className="status-meters">
        <Meter label="Trust" value={trust} icon={Users} tone="trust" delta={deltas.trust} />
        <Meter label="Energy" value={energy} icon={Zap} tone="energy" delta={deltas.energy} />
        <Meter label="Judgment" value={judgment} icon={Eye} tone="judgment" delta={deltas.judgment} />
      </div>

      {conditions.length > 0 && (
        <ul className="status-conditions" aria-label="Current conditions">
          {conditions.map((c) => (
            <li key={c.key} className={`cond cond-${c.tone}`} title={c.hint}>
              <Activity size={11} aria-hidden="true" />
              <span>{c.label}</span>
              <span className="sr-only">: {c.hint}</span>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
