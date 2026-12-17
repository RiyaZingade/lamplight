/* Lamplight: a small generative jazz trio, played live with Web Audio. */
(function () {
  'use strict';
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const IV = { maj: [4, 7, 11, 14], min: [3, 7, 10, 14], dom: [4, 10, 14, 21], alt: [4, 10, 13, 20], half: [3, 6, 10, 12], m6: [3, 7, 9, 14] };
  const SC = { maj: [0, 2, 4, 7, 9, 11], min: [0, 2, 3, 5, 7, 10], dom: [0, 2, 4, 7, 9, 10], alt: [0, 1, 4, 7, 8, 10], half: [0, 3, 5, 6, 10], m6: [0, 2, 3, 7, 9] };
  const N = { C: 0, Db: 1, D: 2, Eb: 3, E: 4, F: 5, Gb: 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };
  /* each bar holds one chord, or two for half a bar each */
  const tunes = {
    snow: { bpm: 70, feel: 'swing', bars: [['F', 'maj'], ['D', 'min'], ['G', 'min'], ['C', 'dom'], ['A', 'min'], ['D', 'alt'], ['G', 'min'], ['C', 'dom'], ['F', 'maj'], ['Bb', 'maj'], ['A', 'min', 'D', 'alt'], ['G', 'min', 'C', 'dom']] },
    tram: { bpm: 104, feel: 'swing', bars: [['Bb', 'maj', 'G', 'alt'], ['C', 'min', 'F', 'dom'], ['D', 'min', 'G', 'alt'], ['C', 'min', 'F', 'dom'], ['Eb', 'maj'], ['Eb', 'm6'], ['D', 'min', 'G', 'alt'], ['C', 'min', 'F', 'dom']] },
    bossa: { bpm: 118, feel: 'bossa', bars: [['D', 'min'], ['D', 'min'], ['E', 'half'], ['A', 'alt'], ['D', 'min'], ['G', 'dom'], ['G', 'min', 'C', 'dom'], ['F', 'maj', 'A', 'alt']] }
  };
  class Jazz {
    constructor(ctx) {
      const c = (this.c = ctx || new (window.AudioContext || window.webkitAudioContext)()); this.vol = 0.6; this.out = c.createGain(); this.out.gain.value = 0;
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 7200; const cp = c.createDynamicsCompressor(); cp.threshold.value = -20; cp.ratio.value = 3; this.out.connect(lp); lp.connect(cp); cp.connect(c.destination);
      const len = c.sampleRate * 2.2, ir = c.createBuffer(2, len, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); } const cv = c.createConvolver(); cv.buffer = ir; this.wet = c.createGain(); this.wet.gain.value = 0.3; this.wet.connect(cv); cv.connect(this.out);
      const nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1; this.noise = nb;
      this.ep = c.createGain(); this.ep.gain.value = 0.9; const tr = c.createOscillator(), tg = c.createGain(); tr.frequency.value = 4.3; tg.gain.value = 0.09; tr.connect(tg); tg.connect(this.ep.gain); tr.start(); this.ep.connect(this.out); this.ep.connect(this.wet); this.on = false; this.tune = 'snow';
    }
    keys(m, at, dur, v, lead) {
      const c = this.c, g = c.createGain(), o = c.createOscillator(), md = c.createOscillator(), mg = c.createGain(), f = hz(m), pan = c.createStereoPanner ? c.createStereoPanner() : null; o.frequency.value = f; o.detune.value = (Math.random() - 0.5) * 5; md.frequency.value = f * (lead ? 2 : 1); mg.gain.setValueAtTime(f * (lead ? 0.9 : 1.1) * (0.5 + v), at); mg.gain.exponentialRampToValueAtTime(f * 0.05, at + 0.7); md.connect(mg); mg.connect(o.frequency);
      const amp = v * (lead ? 0.15 : 0.1); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(amp, at + 0.012); g.gain.exponentialRampToValueAtTime(amp * 0.38, at + Math.min(0.8, dur * 0.6)); g.gain.setTargetAtTime(0.0001, at + dur, 0.14); o.connect(g); if (pan) { pan.pan.value = lead ? 0.22 : -0.18; g.connect(pan); pan.connect(this.ep); } else g.connect(this.ep); o.start(at); md.start(at); o.stop(at + dur + 1); md.stop(at + dur + 1);
    }
    bass(m, at, dur, v) { const c = this.c, g = c.createGain(), o = c.createOscillator(), o2 = c.createOscillator(), f = c.createBiquadFilter(), g2 = c.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(hz(m) * 0.985, at); o.frequency.exponentialRampToValueAtTime(hz(m), at + 0.05); o2.frequency.value = hz(m); g2.gain.value = 0.7; f.type = 'lowpass'; f.frequency.setValueAtTime(950, at); f.frequency.exponentialRampToValueAtTime(260, at + 0.3); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.34 * v, at + 0.014); g.gain.exponentialRampToValueAtTime(0.12 * v, at + dur * 0.8); g.gain.setTargetAtTime(0.0001, at + dur * 0.92, 0.035); o.connect(f); o2.connect(g2); g2.connect(f); f.connect(g); g.connect(this.out); o.start(at); o2.start(at); o.stop(at + dur + 0.4); o2.stop(at + dur + 0.4); }
    hiss(at, dur, v, type, freq, q, soft) { const c = this.c, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(v, at + (soft ? dur * 0.45 : 0.003)); g.gain.exponentialRampToValueAtTime(0.0001, at + dur); s.connect(f); f.connect(g); g.connect(this.out); s.start(at, Math.random()); s.stop(at + dur + 0.05); }
    chordAt(bar, half) { const b = this.song.bars[bar % this.song.bars.length]; return half && b[2] ? [N[b[2]], b[3]] : [N[b[0]], b[1]]; }
    voice(ch) { return IV[ch[1]].map((i) => { let m = ch[0] + i + 48; while (m < 53) m += 12; while (m > 69) m -= 12; return m; }).sort((a, b) => a - b); }
    bar(n, t0) {
      const s = this.song, b = 60 / s.bpm, r = Math.random, sw = s.feel === 'swing' ? 0.64 : 0.5, two = !!s.bars[n % s.bars.length][2], hum = () => (r() - 0.5) * 0.014; const at = (beat) => { const w = Math.floor(beat), f = beat - w; return t0 + (w + (f === 0.5 ? sw : f)) * b; };
      const comp = s.feel === 'bossa' ? [[0, 1.3], [1.5, 0.9], [3, 0.8]] : [[[0, 1.8]], [[0.5, 1.6], [2.5, 1]], [[0, 1.2], [1.5, 1.4]], [[1, 2]]][Math.floor(r() * 4)]; const hits = two && s.feel !== 'bossa' ? [[0, 1.6], [2 + (r() < 0.4 ? 0.5 : 0), 1.3]] : comp;
      hits.forEach(([p, d]) => { const vs = this.voice(this.chordAt(n, p >= 1.9)); vs.forEach((m, i) => this.keys(m, at(p) + i * 0.011 + Math.abs(hum()), d * b, 0.5 + r() * 0.18)); });
      const low = (m) => { while (m > 45) m -= 12; while (m < 33) m += 12; return m; }, c1 = this.chordAt(n), c2 = this.chordAt(n, 1), nx = this.chordAt(n + 1);
      if (s.feel === 'bossa') { [[0, c1[0], 1.4], [1.5, c1[0] + (c1[1] === 'half' ? 6 : 7), 0.5], [2, two ? c2[0] : c1[0] + 7, 1.4], [3.5, nx[0], 0.5]].forEach(([p, m, d]) => this.bass(low(m), at(p) + hum(), d * b, 0.85)); }
      else { const third = (c) => c[0] + IV[c[1]][0], fifth = (c) => c[0] + (c[1] === 'half' ? 6 : 7); const line = two ? [c1[0], r() < 0.5 ? third(c1) : fifth(c1), c2[0], low(nx[0]) + (r() < 0.5 ? 1 : -1)] : [c1[0], r() < 0.5 ? third(c1) : fifth(c1), r() < 0.5 ? fifth(c1) : c1[0] + 9 - (c1[1] === 'min' ? 2 : 0), low(nx[0]) + (r() < 0.6 ? -1 : 1)]; line.forEach((m, i) => this.bass(low(m), at(i) + hum(), b * 0.95, i % 2 ? 0.8 : 0.95)); }
      if (s.feel === 'bossa') { for (let i = 0; i < 8; i++) this.hiss(at(i / 2), 0.06, i % 2 ? 0.02 : 0.034, 'highpass', 6500, 0.7); (n % 2 ? [1, 2] : [0, 1.5, 3]).forEach((p) => this.hiss(at(p), 0.035, 0.11, 'bandpass', 1750, 7)); }
      else { for (let i = 0; i < 4; i++) { this.hiss(at(i), b * 0.95, i % 2 ? 0.026 : 0.017, 'bandpass', 3100, 0.5, 1); this.hiss(at(i), 0.2, 0.018, 'highpass', 7800, 0.8); if (i % 2) { this.hiss(at(i + 0.5), 0.13, 0.012, 'highpass', 7800, 0.8); this.hiss(at(i), 0.07, 0.034, 'bandpass', 2300, 0.8); } } }
      for (let i = 0; i < 3; i++) if (r() < 0.6) this.hiss(t0 + r() * 4 * b, 0.012, 0.018, 'bandpass', 2600 + r() * 2500, 2);
      /* the solo: short stepwise phrases with room to breathe */
      if (this.rest > 0) { this.rest--; return; } let p = r() < 0.5 ? 0.5 : 1; while (p < 3.8) { const ch = this.chordAt(n, p >= 2), tones = []; for (let o = 5; o < 8; o++) SC[ch[1]].forEach((i) => tones.push(ch[0] + i + o * 12)); let best = tones.filter((m) => m >= 67 && m <= 86 && m !== this.mel).sort((x, y) => Math.abs(x - this.mel) - Math.abs(y - this.mel)); this.mel = best[Math.floor(r() * r() * 5)] || 74; if (this.mel > 81 && r() < 0.7) this.mel = best.find((m) => m < 79) || this.mel; const d = r() < 0.55 ? 0.5 : r() < 0.7 ? 1 : 1.5; this.keys(this.mel, at(p) + hum(), d * b * 0.92, 0.42 + r() * 0.3, true); p += d; if (r() < 0.16) p += 0.5; }
      if (++this.phrase >= 2 || r() < 0.4) { this.rest = 1 + Math.floor(r() * 2); this.phrase = 0; }
    }
    play(name) { if (name) this.tune = name; this.song = tunes[this.tune]; const c = this.c; if (c.resume && c.state === 'suspended') c.resume(); clearInterval(this.iv); this.on = true; this.mel = 74; this.rest = 2; this.phrase = 0; this.n = 0; this.next = c.currentTime + 0.12; this.out.gain.cancelScheduledValues(c.currentTime); this.out.gain.setTargetAtTime(this.vol, c.currentTime, 0.5); const tick = () => { while (this.on && this.next < c.currentTime + 2.6) { this.bar(this.n++, this.next); this.next += (4 * 60) / this.song.bpm; } }; tick(); this.iv = setInterval(tick, 500); }
    stop() { this.on = false; clearInterval(this.iv); this.out.gain.cancelScheduledValues(this.c.currentTime); this.out.gain.setTargetAtTime(0, this.c.currentTime, 0.18); }
    volume(v) { this.vol = v; if (this.on) this.out.gain.setTargetAtTime(v, this.c.currentTime, 0.08); }
    chime(up) { const c = this.c, t = c.currentTime + 0.05; if (c.state === 'suspended') c.resume(); (up ? [76, 81, 85] : [81, 78, 74]).forEach((m, i) => [1, 2.76].forEach((k, j) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = hz(m) * k; g.gain.setValueAtTime(0.0001, t + i * 0.24); g.gain.exponentialRampToValueAtTime(j ? 0.03 : 0.13, t + i * 0.24 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.24 + (j ? 0.6 : 1.9)); o.connect(g); g.connect(c.destination); o.start(t + i * 0.24); o.stop(t + i * 0.24 + 2); })); }
    close() { this.stop(); if (this.c.close) this.c.close(); }
  }
  Jazz.tunes = tunes; window.StudyJazz = Jazz;
})();
