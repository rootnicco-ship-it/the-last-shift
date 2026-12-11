// ---------------------------------------------------------------
// SOUND MANAGER
// All sounds are generated live with the Web Audio API — there are
// no audio files to download, license, or lose. Nothing plays until
// the player turns sound on (browsers require a click first anyway).
//
//   soundManager.enable()            start audio (call from a click)
//   soundManager.setVolume(0..1)
//   soundManager.setMuted(true/false)
//   soundManager.setMood({ chapter, exhaustion, ending })
//   soundManager.play('select' | 'transition' | 'chapter' | 'warning' | 'ending')
// ---------------------------------------------------------------

class SoundManager {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.ambienceBus = null;
    this.sfxBus = null;
    this.volume = 0.6;
    this.muted = false;
    this.enabled = false;
    this.mood = { chapter: 1, exhaustion: 20, ending: null };
    this.timers = [];
    this.layers = {};
  }

  get ready() {
    return Boolean(this.ctx) && this.enabled;
  }

  enable() {
    if (this.enabled) {
      this.ctx?.resume?.();
      return true;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    try {
      this.ctx = this.ctx ?? new AudioCtx();
      this.ctx.resume?.();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0;
      this.master.connect(this.ctx.destination);

      this.ambienceBus = this.ctx.createGain();
      this.ambienceBus.gain.value = 0.9;
      this.ambienceBus.connect(this.master);

      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = 1;
      this.sfxBus.connect(this.master);

      this.enabled = true;
      this.startAmbience();
      this.scheduleEvents();
      this.applyVolume(1.5);
      return true;
    } catch {
      this.enabled = false;
      return false;
    }
  }

  disable() {
    if (!this.ctx) return;
    this.enabled = false;
    this.timers.forEach(clearTimeout);
    this.timers = [];
    const ctx = this.ctx;
    try {
      this.master.gain.setTargetAtTime(0, ctx.currentTime, 0.2);
    } catch {
      /* ignore */
    }
    setTimeout(() => {
      try {
        Object.values(this.layers).flat().forEach((n) => n?.stop?.());
        ctx.close();
      } catch {
        /* ignore */
      }
    }, 900);
    this.ctx = null;
    this.layers = {};
  }

  setVolume(v) {
    this.volume = Math.max(0, Math.min(1, v));
    this.applyVolume();
  }

  setMuted(m) {
    this.muted = m;
    this.applyVolume();
  }

  applyVolume(fade = 0.25) {
    if (!this.ready) return;
    const target = this.muted ? 0 : this.volume * 0.8;
    this.master.gain.cancelScheduledValues(this.ctx.currentTime);
    this.master.gain.setTargetAtTime(target, this.ctx.currentTime, fade / 3);
  }

  // ---------- helpers ----------

  noiseBuffer(seconds = 2, type = 'brown') {
    const ctx = this.ctx;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      if (type === 'brown') {
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 3.5;
      } else {
        data[i] = white;
      }
    }
    return buffer;
  }

  // ---------- continuous ambience ----------

  startAmbience() {
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // 1) Air handling / room tone: brown noise through a low-pass filter.
    const room = ctx.createBufferSource();
    room.buffer = this.noiseBuffer(4, 'brown');
    room.loop = true;
    const roomFilter = ctx.createBiquadFilter();
    roomFilter.type = 'lowpass';
    roomFilter.frequency.value = 420;
    const roomGain = ctx.createGain();
    roomGain.gain.value = 0.22;
    room.connect(roomFilter).connect(roomGain).connect(this.ambienceBus);
    room.start(now);

    // 2) Fluorescent light hum: quiet 60 Hz + harmonic.
    const hum = ctx.createOscillator();
    hum.type = 'sine';
    hum.frequency.value = 120;
    const hum2 = ctx.createOscillator();
    hum2.type = 'sine';
    hum2.frequency.value = 240;
    const humGain = ctx.createGain();
    humGain.gain.value = 0.012;
    hum.connect(humGain);
    hum2.connect(humGain);
    humGain.connect(this.ambienceBus);
    hum.start(now);
    hum2.start(now);

    // 3) Low cinematic drone that grows with exhaustion.
    const drone = ctx.createOscillator();
    drone.type = 'sawtooth';
    drone.frequency.value = 55;
    const drone2 = ctx.createOscillator();
    drone2.type = 'sine';
    drone2.frequency.value = 82.4;
    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 160;
    droneFilter.Q.value = 4;
    const droneGain = ctx.createGain();
    droneGain.gain.value = 0;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 60;
    lfo.connect(lfoGain).connect(droneFilter.frequency);
    drone.connect(droneFilter);
    drone2.connect(droneFilter);
    droneFilter.connect(droneGain).connect(this.ambienceBus);
    drone.start(now);
    drone2.start(now);
    lfo.start(now);

    this.layers = {
      sources: [room, hum, hum2, drone, drone2, lfo],
      roomGain,
      humGain,
      droneGain,
      droneFilter,
    };
    this.updateMood();
  }

  setMood(mood) {
    this.mood = { ...this.mood, ...mood };
    this.updateMood();
  }

  updateMood() {
    if (!this.ready || !this.layers.droneGain) return;
    const { chapter, exhaustion, ending } = this.mood;
    const t = this.ctx.currentTime;
    const tension = Math.min(1, (exhaustion ?? 0) / 100);
    const chapterWeight = chapter === 3 ? 1 : chapter === 2 ? 0.6 : 0.25;
    let drone = 0.02 + 0.09 * tension * chapterWeight + 0.02 * chapterWeight;
    let hum = 0.012 + (chapter === 3 ? 0.006 : 0);
    let room = 0.22;
    if (ending === 'dawn' || ending === 'warm') {
      drone = 0.015;
      hum = 0.004;
      room = 0.15;
    } else if (ending === 'red') {
      drone = 0.12;
    } else if (ending === 'grey') {
      drone = 0.05;
      room = 0.3;
    }
    this.layers.droneGain.gain.setTargetAtTime(drone, t, 1.5);
    this.layers.humGain.gain.setTargetAtTime(hum, t, 1.5);
    this.layers.roomGain.gain.setTargetAtTime(room, t, 1.5);
  }

  // ---------- occasional sounds ----------

  scheduleEvents() {
    const loop = (fn, min, max) => {
      const tick = () => {
        if (!this.ready) return;
        fn();
        this.timers.push(setTimeout(tick, min + Math.random() * (max - min)));
      };
      this.timers.push(setTimeout(tick, min * 0.5 + Math.random() * min));
    };
    loop(() => this.monitorBeep(), 5000, 12000);
    loop(() => this.footsteps(), 18000, 40000);
    loop(() => {
      if (this.mood.chapter >= 2 && !this.mood.ending) this.clockTicks(this.mood.chapter === 3 ? 8 : 5);
    }, 14000, 26000);
    loop(() => {
      if ((this.mood.exhaustion ?? 0) >= 80 && !this.mood.ending) this.heartbeat(4);
    }, 7000, 12000);
  }

  tone({ freq = 440, type = 'sine', start = 0, dur = 0.15, gain = 0.1, to = null, pan = 0, bus = this.sfxBus }) {
    const ctx = this.ctx;
    const t = ctx.currentTime + start;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node = osc.connect(g);
    if (ctx.createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.value = pan;
      node = node.connect(p);
    }
    node.connect(bus);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  noiseHit({ start = 0, dur = 0.12, gain = 0.15, freq = 300, type = 'lowpass', pan = 0, bus = this.sfxBus, sweepTo = null }) {
    const ctx = this.ctx;
    const t = ctx.currentTime + start;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer(Math.max(0.2, dur + 0.1), 'white');
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(freq, t);
    if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + Math.min(0.02, dur / 3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node = src.connect(f).connect(g);
    if (ctx.createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.value = pan;
      node = node.connect(p);
    }
    node.connect(bus);
    src.start(t);
    src.stop(t + dur + 0.1);
  }

  monitorBeep() {
    const pan = Math.random() * 1.2 - 0.6;
    const freq = 880 + Math.round(Math.random() * 2) * 110;
    this.tone({ freq, start: 0, dur: 0.11, gain: 0.025, pan, bus: this.ambienceBus });
    if (Math.random() < 0.5) this.tone({ freq, start: 0.9, dur: 0.11, gain: 0.02, pan, bus: this.ambienceBus });
  }

  footsteps() {
    const steps = 5 + Math.floor(Math.random() * 4);
    const dir = Math.random() < 0.5 ? -1 : 1;
    for (let i = 0; i < steps; i++) {
      const pan = dir * (-0.8 + (1.6 * i) / steps);
      const g = 0.05 * Math.sin(((i + 1) / (steps + 1)) * Math.PI);
      this.noiseHit({ start: i * 0.52, dur: 0.09, gain: g, freq: 380, pan, bus: this.ambienceBus });
    }
  }

  clockTicks(count) {
    for (let i = 0; i < count; i++) {
      this.tone({ freq: i % 2 ? 2400 : 2100, type: 'square', start: i, dur: 0.018, gain: 0.012, bus: this.ambienceBus });
    }
  }

  heartbeat(beats) {
    for (let i = 0; i < beats; i++) {
      const t = i * 1.05;
      this.tone({ freq: 62, to: 40, start: t, dur: 0.18, gain: 0.22, bus: this.ambienceBus });
      this.tone({ freq: 55, to: 38, start: t + 0.24, dur: 0.16, gain: 0.15, bus: this.ambienceBus });
    }
  }

  // ---------- one-shot effects ----------

  play(name) {
    if (!this.ready || this.muted) return;
    try {
      switch (name) {
        case 'select':
          this.tone({ freq: 660, to: 520, dur: 0.12, gain: 0.05 });
          this.noiseHit({ dur: 0.05, gain: 0.03, freq: 2400, type: 'bandpass' });
          break;
        case 'hover':
          this.tone({ freq: 1200, dur: 0.04, gain: 0.008 });
          break;
        case 'transition':
          this.noiseHit({ dur: 1.4, gain: 0.06, freq: 200, sweepTo: 1800, type: 'bandpass' });
          break;
        case 'chapter':
          this.tone({ freq: 55, to: 41, dur: 3.2, gain: 0.3, type: 'sine' });
          this.noiseHit({ dur: 2.4, gain: 0.05, freq: 120, sweepTo: 60 });
          break;
        case 'warning':
          this.tone({ freq: 440, dur: 0.6, gain: 0.04, type: 'triangle' });
          this.tone({ freq: 466, dur: 0.6, gain: 0.03, type: 'triangle', start: 0.02 });
          this.heartbeat(3);
          break;
        case 'ending':
          this.tone({ freq: 196, dur: 4, gain: 0.05, type: 'sine' });
          this.tone({ freq: 293.7, dur: 4, gain: 0.035, type: 'sine', start: 0.4 });
          this.tone({ freq: 392, dur: 4, gain: 0.025, type: 'sine', start: 0.8 });
          break;
        default:
          break;
      }
    } catch {
      /* sound is optional — never break the game */
    }
  }
}

export const soundManager = new SoundManager();
