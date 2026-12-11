import { useEffect, useRef } from 'react';
import { Play, RotateCcw, Settings, BookOpen, Info, Volume2, VolumeX } from 'lucide-react';
import Backdrop from './Backdrop.jsx';
import { getScene, getChapter, resolve, getEnding } from '../game/engine.js';

function describeSave(save) {
  if (!save) return null;
  if (save.phase === 'ending') return `Finished — ${getEnding(save.endingId)?.title ?? 'ending reached'}`;
  const scene = getScene(save.sceneId);
  const ch = getChapter(save.chapter);
  return `Chapter ${ch.numeral} · ${scene.title} · ${resolve(scene.time, save)}`;
}

export default function TitleScreen({ savedGame, onContinue, onNewGame, onHowTo, onSettings, onCredits, soundOn, onToggleSound }) {
  const firstBtn = useRef(null);
  useEffect(() => {
    firstBtn.current?.focus({ preventScroll: true });
  }, []);

  return (
    <main className="title-screen">
      <Backdrop name="title" />
      <div className="title-sweep" aria-hidden="true" />
      <div className="title-content">
        <p className="title-kicker">A psychological thriller in twelve decisions</p>
        <h1 className="title-logo">
          <span>THE LAST</span>
          <span>SHIFT</span>
        </h1>
        <p className="title-tagline">“One more night. One more shift. How much longer can you keep going?”</p>

        <div className="title-menu">
          {savedGame && (
            <button type="button" ref={firstBtn} className="btn btn-primary btn-lg" onClick={onContinue}>
              <Play size={16} aria-hidden="true" /> Continue
              <span className="btn-sub">{describeSave(savedGame)}</span>
            </button>
          )}
          <button
            type="button"
            ref={savedGame ? undefined : firstBtn}
            className={`btn btn-lg ${savedGame ? 'btn-ghost' : 'btn-primary'}`}
            onClick={onNewGame}
          >
            {savedGame ? <RotateCcw size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
            {savedGame ? 'New Game' : 'Start Game'}
          </button>
          <div className="title-secondary">
            <button type="button" className="btn btn-text" onClick={onHowTo}>
              <BookOpen size={15} aria-hidden="true" /> How to Play
            </button>
            <button type="button" className="btn btn-text" onClick={onSettings}>
              <Settings size={15} aria-hidden="true" /> Settings
            </button>
            <button type="button" className="btn btn-text" onClick={onCredits}>
              <Info size={15} aria-hidden="true" /> Credits
            </button>
          </div>
        </div>
      </div>

      <button type="button" className="title-sound" onClick={onToggleSound} aria-pressed={soundOn}>
        {soundOn ? <Volume2 size={16} aria-hidden="true" /> : <VolumeX size={16} aria-hidden="true" />}
        <span>{soundOn ? 'Sound on' : 'Enable sound'}</span>
        <small>Headphones recommended</small>
      </button>

      <p className="title-disclaimer">
        A work of fiction. Not medical advice. Contains themes of exhaustion and workplace stress.
      </p>
    </main>
  );
}
