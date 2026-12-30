/* The Root Foundry — synthesized foundry SFX. No audio files; everything is built with Web Audio. */
(function () {
  'use strict';

  class FoundryAudio {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.noiseBuffer = null;
      this.muted = false;
    }

    setMuted(muted) {
      this.muted = !!muted;
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(this.muted ? 0 : 0.55, this.ctx.currentTime, 0.02);
      }
    }

    ensure() {
      if (this.muted) return null;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!this.ctx) {
        try {
          this.ctx = new AC();
          this.master = this.ctx.createGain();
          this.master.gain.value = 0.55;
          this.master.connect(this.ctx.destination);
        } catch (_) {
          this.ctx = null;
          return null;
        }
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return this.ctx;
    }

    tone(opts) {
      const ctx = this.ensure();
      if (!ctx) return;
      const t0 = ctx.currentTime + (opts.when || 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = opts.type || 'sine';
      osc.frequency.setValueAtTime(opts.freq, t0);
      if (opts.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.to), t0 + opts.dur);
      const peak = Math.max(0.0001, opts.gain == null ? 0.1 : opts.gain);
      const attack = opts.attack == null ? 0.006 : opts.attack;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(peak, t0 + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + opts.dur);
      osc.connect(gain).connect(this.master);
      osc.start(t0);
      osc.stop(t0 + opts.dur + 0.03);
    }

    noise(opts) {
      const ctx = this.ensure();
      if (!ctx) return;
      if (!this.noiseBuffer) {
        const length = Math.floor(ctx.sampleRate * 1.2);
        const buf = ctx.createBuffer(1, length, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
        this.noiseBuffer = buf;
      }
      const t0 = ctx.currentTime + (opts.when || 0);
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = opts.filter || 'bandpass';
      filter.frequency.setValueAtTime(opts.freq || 1200, t0);
      if (opts.to) filter.frequency.exponentialRampToValueAtTime(Math.max(40, opts.to), t0 + opts.dur);
      filter.Q.value = opts.q == null ? 0.9 : opts.q;
      const gain = ctx.createGain();
      const peak = Math.max(0.0001, opts.gain == null ? 0.1 : opts.gain);
      const attack = opts.attack == null ? 0.008 : opts.attack;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(peak, t0 + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + opts.dur);
      src.connect(filter).connect(gain).connect(this.master);
      src.start(t0);
      src.stop(t0 + opts.dur + 0.04);
    }

    click() {
      this.tone({ freq: 520, to: 640, dur: 0.055, gain: 0.05, type: 'triangle' });
    }

    select() {
      this.tone({ freq: 420, to: 560, dur: 0.08, gain: 0.06, type: 'triangle' });
      this.tone({ freq: 1120, dur: 0.07, gain: 0.025, type: 'sine', when: 0.02 });
    }

    pick() {
      this.tone({ freq: 760, to: 880, dur: 0.07, gain: 0.055, type: 'triangle' });
    }

    place() {
      this.tone({ freq: 980, dur: 0.09, gain: 0.075, type: 'triangle' });
      this.tone({ freq: 1470, dur: 0.16, gain: 0.045, type: 'sine' });
      this.noise({ freq: 2400, dur: 0.045, gain: 0.035, filter: 'highpass' });
    }

    returnSlug() {
      this.tone({ freq: 360, to: 250, dur: 0.1, gain: 0.055, type: 'triangle' });
    }

    lever() {
      this.noise({ freq: 380, to: 140, dur: 0.22, gain: 0.12, filter: 'bandpass', q: 1.4 });
      this.tone({ freq: 95, to: 55, dur: 0.24, gain: 0.16, type: 'triangle' });
      this.tone({ freq: 220, to: 180, dur: 0.12, gain: 0.06, type: 'square' });
    }

    steam() {
      this.noise({ freq: 900, to: 3200, dur: 0.36, gain: 0.08, filter: 'highpass' });
    }

    coin() {
      this.tone({ freq: 1560, dur: 0.34, gain: 0.065, type: 'sine' });
      this.tone({ freq: 2090, dur: 0.26, gain: 0.04, type: 'sine', when: 0.015 });
      this.tone({ freq: 2630, dur: 0.16, gain: 0.025, type: 'sine', when: 0.03 });
    }

    success() {
      this.lever();
      this.steam();
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        this.tone({ freq: f, dur: 0.28, gain: 0.075, type: 'triangle', when: 0.1 + i * 0.075 });
      });
      this.coin();
    }

    wrong() {
      this.tone({ freq: 180, to: 105, dur: 0.26, gain: 0.11, type: 'sawtooth' });
      this.tone({ freq: 120, to: 70, dur: 0.32, gain: 0.13, type: 'triangle', when: 0.02 });
      this.noise({ freq: 500, to: 180, dur: 0.3, gain: 0.09, filter: 'lowpass' });
    }

    melt() {
      this.noise({ freq: 300, to: 2800, dur: 0.55, gain: 0.075, filter: 'bandpass', q: 1.6 });
      this.tone({ freq: 240, to: 520, dur: 0.5, gain: 0.05, type: 'sine' });
      [1318.5, 1568, 2093, 2637].forEach((f, i) => {
        this.tone({ freq: f, dur: 0.25, gain: 0.035, type: 'sine', when: 0.36 + i * 0.055 });
      });
    }

    star() {
      this.tone({ freq: 1318.5, dur: 0.42, gain: 0.07, type: 'sine' });
      this.tone({ freq: 1975.5, dur: 0.3, gain: 0.035, type: 'sine', when: 0.03 });
    }

    win() {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        this.tone({ freq: f, dur: 0.34, gain: 0.075, type: 'triangle', when: i * 0.095 });
      });
      this.tone({ freq: 1568, dur: 0.7, gain: 0.055, type: 'sine', when: 0.48 });
    }

    fail() {
      [392, 329.6, 261.6, 196].forEach((f, i) => {
        this.tone({ freq: f, to: f * 0.92, dur: 0.34, gain: 0.085, type: 'triangle', when: i * 0.14 });
      });
      this.noise({ freq: 1200, to: 240, dur: 0.7, gain: 0.055, filter: 'lowpass', when: 0.2 });
    }

    tick() {
      this.tone({ freq: 880, dur: 0.04, gain: 0.035, type: 'square' });
    }

    timeUp() {
      this.tone({ freq: 196, dur: 0.9, gain: 0.12, type: 'triangle' });
      this.tone({ freq: 146.8, dur: 1.1, gain: 0.1, type: 'sine', when: 0.02 });
      this.noise({ freq: 1600, to: 200, dur: 0.9, gain: 0.06, filter: 'lowpass' });
    }
  }

  window.FoundryAudio = FoundryAudio;
})();
