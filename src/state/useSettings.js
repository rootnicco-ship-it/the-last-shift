import { useCallback, useEffect, useState } from 'react';
import { loadSettings, saveSettings } from './storage.js';

function systemPrefersReducedMotion() {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

export function useSettings() {
  const [settings, setSettings] = useState(loadSettings);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const update = useCallback((patch) => setSettings((s) => ({ ...s, ...patch })), []);

  // null means "follow the device"
  const reduceMotion = settings.reduceMotion ?? systemPrefersReducedMotion();

  return { settings, update, reduceMotion };
}
