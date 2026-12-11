import Modal from './Modal.jsx';

export function HowToPlay({ open, onClose }) {
  return (
    <Modal open={open} onClose={onClose} title="How to Play" className="modal-wide">
      <div className="prose">
        <p>
          You are a young doctor on your third overnight shift in a row. Over one long night you will face{' '}
          <strong>twelve decisions</strong> across three chapters. Read each scene, then choose what to do.
        </p>
        <h3>Your condition</h3>
        <ul className="howto-stats">
          <li>
            <strong className="c-ex">Exhaustion</strong> builds as the night goes on and when you push yourself. Rest lowers it.
            At <strong>80</strong> some options vanish. At <strong>100</strong>, something gives.
          </li>
          <li>
            <strong className="c-trust">Coworker Trust</strong> rises when you communicate honestly and respectfully. High trust
            (70+) unlocks extra help. Low trust (30 or less) and people stop approaching you.
          </li>
          <li>
            <strong className="c-energy">Energy</strong> is short-term fuel — food and water help. When it runs low, exhaustion
            builds faster. Caffeine is a loan, not rest.
          </li>
          <li>
            <strong className="c-judg">Judgment</strong> improves when you slow down and check. Rushing lowers it. With low
            judgment, you will need to double-check your work.
          </li>
        </ul>
        <h3>Choices matter</h3>
        <p>
          The game remembers what you do. Characters change how they speak to you, some options lock (you will see why), and
          new ones appear. There is always a way to ask for help.
        </p>
        <h3>Four endings</h3>
        <p>
          Your ending depends on a combination of your choices, your honesty and your relationships — not exhaustion alone.
        </p>
        <h3>Controls</h3>
        <ul className="howto-keys">
          <li>
            <kbd>1</kbd>–<kbd>4</kbd> choose an option
          </li>
          <li>
            <kbd>Space</kbd> show all text / continue
          </li>
          <li>
            <kbd>J</kbd> open the journal · <kbd>M</kbd> mute
          </li>
          <li>
            <kbd>Tab</kbd> move between buttons · <kbd>Esc</kbd> close a panel
          </li>
        </ul>
        <p className="muted">Your progress saves automatically in this browser.</p>
      </div>
    </Modal>
  );
}

export function Credits({ open, onClose }) {
  return (
    <Modal open={open} onClose={onClose} title="Credits" className="modal-wide">
      <div className="prose credits">
        <p className="credits-title">THE LAST SHIFT</p>
        <p>An interactive psychological thriller about exhaustion, pride and asking for help.</p>
        <dl className="credits-list">
          <div>
            <dt>Story, design &amp; code</dt>
            <dd>Created with Claude, built for you to make your own</dd>
          </div>
          <div>
            <dt>Built with</dt>
            <dd>React, Vite, Lucide icons</dd>
          </div>
          <div>
            <dt>Typefaces</dt>
            <dd>Cormorant Garamond, Inter, JetBrains Mono (SIL Open Font License)</dd>
          </div>
          <div>
            <dt>Art &amp; sound</dt>
            <dd>All backgrounds are drawn in code; all sound is synthesized live in your browser. No external assets.</dd>
          </div>
        </dl>
        <p className="muted">
          This is a work of fiction. Characters, events and the hospital are invented. Nothing here is medical advice. If
          you work long shifts in real life: rest is part of the job, and asking for help is a skill.
        </p>
      </div>
    </Modal>
  );
}

export function SettingsPanel({ open, onClose, settings, update, soundOn, onToggleSound, reduceMotion }) {
  return (
    <Modal open={open} onClose={onClose} title="Settings" className="modal-wide">
      <div className="settings">
        <fieldset className="setting-group">
          <legend>Sound</legend>
          <div className="setting-row">
            <span className="setting-label" id="lbl-sound">
              Sound &amp; ambience
            </span>
            <button
              type="button"
              className={`toggle ${soundOn ? 'is-on' : ''}`}
              role="switch"
              aria-checked={soundOn}
              aria-labelledby="lbl-sound"
              onClick={onToggleSound}
            >
              <span className="toggle-knob" />
            </button>
          </div>
          <div className="setting-row">
            <label className="setting-label" htmlFor="volume">
              Volume <span className="setting-value">{Math.round(settings.volume * 100)}%</span>
            </label>
            <input
              id="volume"
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={settings.volume}
              onChange={(e) => update({ volume: Number(e.target.value) })}
              className="range"
            />
          </div>
        </fieldset>

        <fieldset className="setting-group">
          <legend>Reading</legend>
          <div className="setting-row">
            <span className="setting-label" id="lbl-speed">
              Text speed
            </span>
            <div className="segmented" role="radiogroup" aria-labelledby="lbl-speed">
              {[
                ['cinematic', 'Cinematic'],
                ['fast', 'Fast'],
                ['instant', 'Instant'],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={settings.textSpeed === value}
                  className={settings.textSpeed === value ? 'is-active' : ''}
                  onClick={() => update({ textSpeed: value })}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="setting-row">
            <span className="setting-label" id="lbl-size">
              Text size
            </span>
            <div className="segmented" role="radiogroup" aria-labelledby="lbl-size">
              {[
                ['normal', 'Normal'],
                ['large', 'Large'],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={settings.textSize === value}
                  className={settings.textSize === value ? 'is-active' : ''}
                  onClick={() => update({ textSize: value })}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </fieldset>

        <fieldset className="setting-group">
          <legend>Visuals</legend>
          <div className="setting-row">
            <span className="setting-label" id="lbl-motion">
              Reduce motion
              <small>{settings.reduceMotion == null ? 'Following your device setting' : ''}</small>
            </span>
            <button
              type="button"
              className={`toggle ${reduceMotion ? 'is-on' : ''}`}
              role="switch"
              aria-checked={reduceMotion}
              aria-labelledby="lbl-motion"
              onClick={() => update({ reduceMotion: !reduceMotion })}
            >
              <span className="toggle-knob" />
            </button>
          </div>
          <div className="setting-row">
            <span className="setting-label" id="lbl-fx">
              Exhaustion distortion effects
              <small>Vignette, drift and blur as you tire</small>
            </span>
            <button
              type="button"
              className={`toggle ${settings.fatigueEffects ? 'is-on' : ''}`}
              role="switch"
              aria-checked={settings.fatigueEffects}
              aria-labelledby="lbl-fx"
              onClick={() => update({ fatigueEffects: !settings.fatigueEffects })}
            >
              <span className="toggle-knob" />
            </button>
          </div>
        </fieldset>
      </div>
    </Modal>
  );
}
