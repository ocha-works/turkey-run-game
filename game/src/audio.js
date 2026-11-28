// Gobble Run — synthesized sound effects (Web Audio, no audio files).
// One clear job: every gobble, ding, sting and thud the game plays.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  // Short oscillator blip with a pitch slide and a quick fade.
  blip({ freq = 440, to = null, dur = 0.12, type = 'sine', vol = 0.5, when = 0 }) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (to !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  noise({ dur = 0.15, vol = 0.4, low = 400, high = 2400, when = 0 }) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = (low + high) / 2;
    filter.Q.value = 0.8;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t0);
  }

  gobble() {
    // Two quick low honks: the turkey's own voice.
    this.blip({ freq: 300, to: 180, dur: 0.09, type: 'square', vol: 0.25 });
    this.blip({ freq: 260, to: 150, dur: 0.11, type: 'square', vol: 0.25, when: 0.1 });
  }

  corn() {
    this.blip({ freq: 880, dur: 0.08, type: 'sine', vol: 0.4 });
    this.blip({ freq: 1320, dur: 0.12, type: 'sine', vol: 0.35, when: 0.07 });
  }

  feather() {
    [660, 880, 1100, 1320].forEach((f, i) =>
      this.blip({ freq: f, dur: 0.12, type: 'triangle', vol: 0.4, when: i * 0.07 }));
  }

  jump() {
    this.blip({ freq: 280, to: 620, dur: 0.14, type: 'sine', vol: 0.3 });
  }

  dash() {
    this.noise({ dur: 0.18, vol: 0.35, low: 800, high: 3200 });
  }

  spotted() {
    // Alarm sting: the farmer has seen you.
    this.blip({ freq: 220, to: 440, dur: 0.18, type: 'sawtooth', vol: 0.4 });
    this.blip({ freq: 440, to: 660, dur: 0.18, type: 'sawtooth', vol: 0.35, when: 0.16 });
  }

  hurt() {
    this.blip({ freq: 200, to: 60, dur: 0.25, type: 'sawtooth', vol: 0.5 });
    this.noise({ dur: 0.2, vol: 0.4, low: 200, high: 900 });
  }

  caught() {
    [392, 311, 233, 175].forEach((f, i) =>
      this.blip({ freq: f, dur: 0.22, type: 'triangle', vol: 0.45, when: i * 0.18 }));
  }

  stageClear() {
    [523, 659, 784, 1047].forEach((f, i) =>
      this.blip({ freq: f, dur: 0.16, type: 'triangle', vol: 0.4, when: i * 0.09 }));
  }

  escaped() {
    [523, 659, 784, 1047, 1319, 1568].forEach((f, i) =>
      this.blip({ freq: f, dur: 0.22, type: 'triangle', vol: 0.42, when: i * 0.11 }));
    this.blip({ freq: 2093, dur: 0.5, type: 'sine', vol: 0.3, when: 0.66 });
  }

  knifeWhoosh() {
    this.noise({ dur: 0.22, vol: 0.3, low: 1200, high: 4800 });
  }

  click() {
    this.blip({ freq: 700, dur: 0.05, type: 'sine', vol: 0.3 });
  }
}
