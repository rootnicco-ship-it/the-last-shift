// ---------------------------------------------------------------
// GAME STATE HOOK
// Connects the pure engine to React, and auto-saves after every
// change so a refresh never loses progress.
// ---------------------------------------------------------------

import { useCallback, useEffect, useReducer, useState } from 'react';
import { createInitialState, applyChoice, advance } from '../game/engine.js';
import { loadGame, saveGame, clearGame } from './storage.js';

function reducer(state, action) {
  switch (action.type) {
    case 'NEW_GAME':
      return createInitialState();
    case 'LOAD':
      return action.state;
    case 'CHOOSE':
      return state ? applyChoice(state, action.choiceId) : state;
    case 'ADVANCE':
      return state ? advance(state) : state;
    case 'CLEAR':
      return null;
    default:
      return state;
  }
}

export function useGame() {
  const [state, dispatch] = useReducer(reducer, null);
  const [savedGame, setSavedGame] = useState(() => loadGame());

  // Auto-save whenever the game state changes.
  useEffect(() => {
    if (state) {
      saveGame(state);
      setSavedGame(state);
    }
  }, [state]);

  const newGame = useCallback(() => dispatch({ type: 'NEW_GAME' }), []);
  const continueGame = useCallback(() => {
    const save = loadGame();
    if (save) dispatch({ type: 'LOAD', state: save });
    return Boolean(save);
  }, []);
  const choose = useCallback((choiceId) => dispatch({ type: 'CHOOSE', choiceId }), []);
  const next = useCallback(() => dispatch({ type: 'ADVANCE' }), []);
  const eraseSave = useCallback(() => {
    clearGame();
    setSavedGame(null);
    dispatch({ type: 'CLEAR' });
  }, []);

  return { state, savedGame, newGame, continueGame, choose, next, eraseSave };
}
