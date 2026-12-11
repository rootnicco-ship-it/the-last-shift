import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Backdrop from './Backdrop.jsx';
import TopBar from './TopBar.jsx';
import StatusPanel from './StatusPanel.jsx';
import { SceneView, ConsequenceView } from './SceneView.jsx';
import ChapterCard from './ChapterCard.jsx';
import EndingScreen from './EndingScreen.jsx';
import Journal from './Journal.jsx';
import {
  getScene,
  getChapter,
  getEnding,
  getNarration,
  getDialogue,
  getChoiceViews,
  getSceneTime,
  TOTAL_DECISIONS,
} from '../game/engine.js';
import { isExhausted, isJudgmentLow, isTrustLow, exhaustionLevel } from '../game/conditions.js';
import { soundManager } from '../audio/soundManager.js';

function sceneWarning(state, scene) {
  if (scene.isEvent) return null;
  if (isExhausted(state)) return 'Exhaustion is critical. Your options are narrowing — and the people around you have noticed.';
  if (isJudgmentLow(state)) return 'Your judgment is clouded. Slow down and double-check before you act.';
  if (isTrustLow(state)) return 'Fewer people are offering to help you now.';
  return null;
}

export default function GameScreen({ game, settings, reduceMotion, soundOn, onToggleSound, onOpenSettings, onRestart, onHome }) {
  const { state, choose, next } = game;
  const [leaving, setLeaving] = useState(false);
  const [journalOpen, setJournalOpen] = useState(false);
  const leavingRef = useRef(false);

  const scene = getScene(state.sceneId);
  const chapter = getChapter(state.chapter);
  const ex = state.stats.exhaustion;

  // Keep the soundscape in step with the story.
  useEffect(() => {
    const ending = state.phase === 'ending' ? getEnding(state.endingId)?.tone : null;
    soundManager.setMood({ chapter: state.chapter, exhaustion: ex, ending });
  }, [state.chapter, ex, state.phase, state.endingId]);

  const prevKey = useRef(null);
  useEffect(() => {
    const key = `${state.phase}:${state.sceneId}`;
    if (prevKey.current === key) return;
    const firstRender = prevKey.current === null;
    prevKey.current = key;
    if (firstRender) return;
    if (state.phase === 'chapter') soundManager.play('chapter');
    else if (state.phase === 'ending') soundManager.play('ending');
    else if (state.phase === 'scene' && scene.isEvent) soundManager.play('warning');
    else if (state.phase === 'scene') soundManager.play('transition');
  }, [state.phase, state.sceneId, scene.isEvent]);

  const goNext = useCallback(() => {
    if (leavingRef.current) return;
    leavingRef.current = true;
    setLeaving(true);
    window.setTimeout(
      () => {
        next();
        setLeaving(false);
        leavingRef.current = false;
        window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
      },
      reduceMotion ? 80 : 650,
    );
  }, [next, reduceMotion]);

  // Keyboard shortcuts: J = journal, M = mute
  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'j' || e.key === 'J') {
        if (document.querySelector('.modal') && !journalOpen) return;
        setJournalOpen((o) => !o);
      } else if ((e.key === 'm' || e.key === 'M') && !document.querySelector('.modal')) {
        onToggleSound();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [journalOpen, onToggleSound]);

  const choices = useMemo(() => getChoiceViews(scene, state), [scene, state]);

  const rootClass = [
    'game',
    `chapter-${state.chapter}`,
    `fatigue-${exhaustionLevel(ex)}`,
    ex >= 80 ? 'fatigue-severe' : '',
    scene.isEvent && state.phase !== 'ending' ? 'is-critical' : '',
    leaving ? 'is-leaving' : '',
  ].join(' ');
  const style = { '--fatigue': (ex / 100).toFixed(2) };

  // ----- ending -----
  if (state.phase === 'ending') {
    return (
      <div className={`game game-ending`} style={style}>
        <EndingScreen state={state} onRestart={onRestart} onHome={onHome} />
      </div>
    );
  }

  // ----- chapter title card -----
  if (state.phase === 'chapter') {
    return (
      <div className={rootClass} style={style}>
        <ChapterCard key={chapter.number} chapter={chapter} backdrop={scene.backdrop} onBegin={goNext} />
      </div>
    );
  }

  const time = getSceneTime(scene, state);
  const isLast = scene.next === '__ending';
  const nextChapter = !scene.isEvent && !isLast && getScene(scene.next).chapter !== scene.chapter;
  const nextLabel = isLast ? 'See how the night ends' : nextChapter ? 'The night goes on' : 'Continue';
  const deltas = state.phase === 'consequence' ? state.lastResult?.deltas ?? {} : {};

  return (
    <div className={rootClass} style={style}>
      <Backdrop key={scene.backdrop} name={scene.backdrop} />
      <TopBar
        chapter={chapter}
        time={time}
        decision={scene.decision}
        total={TOTAL_DECISIONS}
        soundOn={soundOn}
        onToggleSound={onToggleSound}
        onJournal={() => setJournalOpen(true)}
        onSettings={onOpenSettings}
        onRestart={onRestart}
        onHome={onHome}
        critical={scene.isEvent}
      />
      <div className="ex-strip" aria-hidden="true">
        <div className="ex-strip-fill" style={{ transform: `scaleX(${ex / 100})` }} />
      </div>

      <main className="stage">
        <div className="story-column" key={`${state.sceneId}-${state.phase}`}>
          {state.phase === 'scene' ? (
            <SceneView
              scene={scene}
              time={time}
              narration={getNarration(scene, state)}
              dialogue={getDialogue(scene, state)}
              choices={choices}
              warning={sceneWarning(state, scene)}
              onChoose={choose}
              textSpeed={settings.textSpeed}
              reduceMotion={reduceMotion}
              onSound={(n) => soundManager.play(n)}
              isEvent={scene.isEvent}
            />
          ) : (
            <ConsequenceView
              result={state.lastResult}
              onContinue={goNext}
              textSpeed={settings.textSpeed}
              reduceMotion={reduceMotion}
              nextLabel={nextLabel}
            />
          )}
        </div>
        <StatusPanel state={state} deltas={deltas} />
      </main>

      <Journal open={journalOpen} onClose={() => setJournalOpen(false)} entries={state.journal} />
    </div>
  );
}
