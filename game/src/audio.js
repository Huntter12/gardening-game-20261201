// Sagehollow Garden — audio.js
// One job: original WebAudio bleeps — no audio files. Plant plip, water
// splash, harvest chime, end-of-day jingle, crow caw. M mutes.
'use strict';

function makeAudio() {
  const audio = {
    ctx: null,
    muted: false,
    ensure() {
      if (!this.ctx) {
        try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.ctx = null; }
      }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
      return this.ctx;
    },
    tone(freq, dur, type, vol, when) {
      const ac = this.ensure();
      if (!ac || this.muted) return;
      const t0 = ac.currentTime + (when || 0);
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain); gain.connect(ac.destination);
      osc.start(t0); osc.stop(t0 + dur + 0.05);
    },
    noise(dur, vol, when) {
      const ac = this.ensure();
      if (!ac || this.muted) return;
      const t0 = ac.currentTime + (when || 0);
      const len = Math.floor(ac.sampleRate * dur);
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ac.createBufferSource();
      const gain = ac.createGain();
      const filter = ac.createBiquadFilter();
      filter.type = 'lowpass'; filter.frequency.value = 1200;
      gain.gain.value = vol || 0.1;
      src.buffer = buf; src.connect(filter); filter.connect(gain); gain.connect(ac.destination);
      src.start(t0);
    },
    plant() { this.tone(520, 0.12, 'sine', 0.14); this.tone(780, 0.1, 'sine', 0.08, 0.05); },
    water() { this.noise(0.35, 0.14); this.tone(300, 0.2, 'sine', 0.05, 0.05); },
    harvest() { this.tone(660, 0.12, 'triangle', 0.14); this.tone(880, 0.14, 'triangle', 0.14, 0.08); this.tone(1320, 0.2, 'sine', 0.1, 0.16); },
    coin() { this.tone(990, 0.08, 'square', 0.06); this.tone(1320, 0.12, 'square', 0.06, 0.07); },
    shoo() { this.tone(220, 0.15, 'sawtooth', 0.08); this.tone(180, 0.2, 'sawtooth', 0.08, 0.08); },
    error() { this.tone(160, 0.15, 'square', 0.07); },
    jingle() {
      const notes = [523, 659, 784, 1047];
      notes.forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.12, i * 0.13));
    },
  };
  return audio;
}
