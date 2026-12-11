import { useCallback, useEffect, useState } from 'react';
import TitleScreen from './components/TitleScreen.jsx';
import GameScreen from './components/GameScreen.jsx';
import { HowToPlay, Credits, SettingsPanel } from './components/InfoPanels.jsx';
import { ConfirmDialog } from './components/Modal.jsx';
import { useGame } from './state/useGame.js';
import { useSettings } from './state/useSettings.js';
import { soundManager } from './audio/soundManager.js';

export default function App() {
  const game = useGame();
  const { settings, update, reduceMotion } = useSettings();
  const [screen, setScreen] = useState('title'); // 'title' | 'game'
  const [panel, setPanel] = useState(null); // 'howto' | 'settings' | 'credits' | 'restart' | 'overwrite'

  const soundOn = settings.soundEnabled && !settings.muted;

  // Keep the sound manager in sync with the settings.
  useEffect(() => {
    soundManager.setVolume(settings.volume);
    soundManager.setMuted(settings.muted);
  }, [settings.volume, settings.muted]);

  // Page-wide classes for accessibility settings.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('reduce-motion', reduceMotion);
    root.classList.toggle('text-large', settings.textSize === 'large');
    root.classList.toggle('fx-off', !settings.fatigueEffects);
  }, [reduceMotion, settings.textSize, settings.fatigueEffects]);

  /** Turn sound on/off. Must be called from a click so browsers allow audio. */
  const toggleSound = useCallback(() => {
    if (!settings.soundEnabled || settings.muted) {
      soundManager.enable();
      soundManager.setVolume(settings.volume);
      soundManager.setMuted(false);
      update({ soundEnabled: true, muted: false, wantsSound: true });
    } else {
      soundManager.setMuted(true);
      update({ muted: true });
    }
  }, [settings.soundEnabled, settings.muted, settings.volume, update]);

  /** If the player had sound on last time, resume it on their first click. */
  const resumeSoundIfWanted = useCallback(() => {
    if (settings.wantsSound && !settings.soundEnabled && !settings.muted) {
      if (soundManager.enable()) {
        soundManager.setVolume(settings.volume);
        update({ soundEnabled: true });
      }
    }
  }, [settings, update]);

  const startNew = useCallback(() => {
    resumeSoundIfWanted();
    game.newGame();
    setPanel(null);
    setScreen('game');
  }, [game, resumeSoundIfWanted]);

  const handleNewGame = () => {
    if (game.savedGame && game.savedGame.phase !== 'ending') setPanel('overwrite');
    else startNew();
  };

  const handleContinue = () => {
    resumeSoundIfWanted();
    if (game.continueGame()) setScreen('game');
  };

  const handleHome = useCallback(() => {
    setScreen('title');
    soundManager.setMood({ ending: null });
  }, []);

  const handleRestart = useCallback(() => {
    if (game.state?.phase === 'ending') startNew();
    else setPanel('restart');
  }, [game.state, startNew]);

  return (
    <>
      {screen === 'title' || !game.state ? (
        <TitleScreen
          savedGame={game.savedGame}
          onContinue={handleContinue}
          onNewGame={handleNewGame}
          onHowTo={() => setPanel('howto')}
          onSettings={() => setPanel('settings')}
          onCredits={() => setPanel('credits')}
          soundOn={soundOn}
          onToggleSound={toggleSound}
        />
      ) : (
        <GameScreen
          game={game}
          settings={settings}
          reduceMotion={reduceMotion}
          soundOn={soundOn}
          onToggleSound={toggleSound}
          onOpenSettings={() => setPanel('settings')}
          onRestart={handleRestart}
          onHome={handleHome}
        />
      )}

      <HowToPlay open={panel === 'howto'} onClose={() => setPanel(null)} />
      <Credits open={panel === 'credits'} onClose={() => setPanel(null)} />
      <SettingsPanel
        open={panel === 'settings'}
        onClose={() => setPanel(null)}
        settings={settings}
        update={update}
        soundOn={soundOn}
        onToggleSound={toggleSound}
        reduceMotion={reduceMotion}
      />
      <ConfirmDialog
        open={panel === 'restart'}
        title="Restart the night?"
        message="Your current progress will be lost and the shift will start again from 11:47 PM."
        confirmLabel="Restart Game"
        danger
        onConfirm={startNew}
        onCancel={() => setPanel(null)}
      />
      <ConfirmDialog
        open={panel === 'overwrite'}
        title="Start a new game?"
        message="You have a night in progress. Starting a new game will replace your saved progress."
        confirmLabel="Start New Game"
        danger
        onConfirm={startNew}
        onCancel={() => setPanel(null)}
      />
    </>
  );
}
