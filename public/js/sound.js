// The engine's sound, made in the browser. Nothing plays until the visitor turns it on.
export class Sound {
  constructor() { this.on = false; }
  start() { this.on = true; if (this.x) return this.x.resume(); const x = this.x = new AudioContext(), o = this.out = x.createGain(); o.gain.value = 0; o.connect(x.destination); const lp = this.lp = x.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 420; const sh = x.createWaveShaper(), c = new Float32Array(512); for (let i = 0; i < 512; i++) c[i] = Math.tanh((i / 256 - 1) * 4); sh.curve = c; sh.connect(lp); lp.connect(o);
    // one thump per firing of the engine
    const n = 256, re = new Float32Array(n), im = new Float32Array(n); for (let i = 1; i < 60; i++) { re[i] = Math.exp(-i * .06) * Math.cos(i * 1.7); im[i] = Math.exp(-i * .06) * Math.sin(i * 1.1); } const w = x.createPeriodicWave(re, im); this.os = [1, 1.006, .5].map((k, i) => { const q = x.createOscillator(), g = x.createGain(); q.setPeriodicWave(w); g.gain.value = [.5, .3, .35][i]; q.connect(g); g.connect(sh); q.start(); q.k = k; return q; }); this.set(0); }
  stop() { this.on = false; if (this.x) { this.out.gain.setTargetAtTime(0, this.x.currentTime, .08); setTimeout(() => !this.on && this.x.suspend(), 500); } }
  /** v: 0 standing still, 1 flat out */
  set(v, loud = 1) { if (!this.on || !this.x) return; const t = this.x.currentTime, f = 17 + v * 62; for (const q of this.os) q.frequency.setTargetAtTime(f * q.k, t, .09); this.lp.frequency.setTargetAtTime(330 + v * 1500, t, .1); this.out.gain.setTargetAtTime((.10 + v * .10) * loud, t, .08); }
}
