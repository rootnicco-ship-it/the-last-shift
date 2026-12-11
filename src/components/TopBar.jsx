import { BookOpen, Volume2, VolumeX, Settings, RotateCcw, House } from 'lucide-react';

export default function TopBar({ chapter, time, decision, total, soundOn, onToggleSound, onJournal, onSettings, onRestart, onHome, critical }) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button type="button" className="logo-btn" onClick={onHome} aria-label="Return to title screen">
          <span className="logo">THE LAST SHIFT</span>
        </button>
        <span className="topbar-sep" aria-hidden="true" />
        <span className="topbar-chapter">
          <span className="kicker">Chapter {chapter.numeral}</span>
          <span className="topbar-chapter-title">{chapter.title}</span>
        </span>
      </div>

      <div className={`topbar-clock ${critical ? 'is-critical' : ''}`} aria-label={`Story time ${time}`}>
        <span className="clock-time">{time}</span>
        {decision ? (
          <span className="clock-sub">
            Decision {decision} / {total}
          </span>
        ) : (
          <span className="clock-sub clock-sub-red">Critical event</span>
        )}
      </div>

      <nav className="topbar-actions" aria-label="Game menu">
        <button type="button" className="icon-btn" onClick={onJournal} aria-label="Open journal (J)" title="Journal (J)">
          <BookOpen size={18} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={onToggleSound}
          aria-label={soundOn ? 'Mute sound (M)' : 'Turn sound on (M)'}
          aria-pressed={soundOn}
          title={soundOn ? 'Mute (M)' : 'Sound on (M)'}
        >
          {soundOn ? <Volume2 size={18} aria-hidden="true" /> : <VolumeX size={18} aria-hidden="true" />}
        </button>
        <button type="button" className="icon-btn" onClick={onSettings} aria-label="Settings" title="Settings">
          <Settings size={18} aria-hidden="true" />
        </button>
        <button type="button" className="icon-btn" onClick={onRestart} aria-label="Restart game" title="Restart game">
          <RotateCcw size={18} aria-hidden="true" />
        </button>
        <button type="button" className="icon-btn hide-mobile" onClick={onHome} aria-label="Title screen" title="Title screen">
          <House size={18} aria-hidden="true" />
        </button>
      </nav>
    </header>
  );
}
