// Kleine gesynthetiseerde geluiden (geen bestanden nodig)
export class Geluid {
  constructor() { this.ctx = null; this.aan = true; this.motorOsc = null; }
  ontgrendel() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.uit = this.ctx.createGain(); this.uit.gain.value = 0.5; this.uit.connect(this.ctx.destination);
      // zachte motor
      const o = this.ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 55;
      const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 260;
      const g = this.ctx.createGain(); g.gain.value = 0;
      o.connect(f); f.connect(g); g.connect(this.uit); o.start();
      this.motorOsc = o; this.motorGain = g; this.motorFilter = f;
    } catch (e) { this.ctx = null; }
  }
  motor(v) {
    if (!this.ctx || !this.motorGain) return;
    const t = this.ctx.currentTime;
    this.motorGain.gain.setTargetAtTime(this.aan ? 0.025 + v * 0.05 * (v > 0.02 ? 1 : 0) : 0, t, 0.15);
    this.motorOsc.frequency.setTargetAtTime(48 + v * 70, t, 0.2);
    this.motorFilter.frequency.setTargetAtTime(200 + v * 500, t, 0.2);
  }
  toon(freq, duur, type = 'sine', vol = 0.18, start = 0, glijd = null) {
    const c = this.ctx; const t = c.currentTime + start;
    const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t);
    if (glijd) o.frequency.exponentialRampToValueAtTime(glijd, t + duur);
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + duur);
    o.connect(g); g.connect(this.uit); o.start(t); o.stop(t + duur + 0.05);
  }
  ruis(duur, vol = 0.12, freq = 1200) {
    const c = this.ctx; const n = Math.floor(c.sampleRate * duur); const b = c.createBuffer(1, n, c.sampleRate); const d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = c.createBufferSource(); s.buffer = b; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
    const g = c.createGain(); g.gain.value = vol; s.connect(f); f.connect(g); g.connect(this.uit); s.start();
  }
  speel(naam) {
    if (!this.ctx || !this.aan) return;
    switch (naam) {
      case 'open': this.toon(660, 0.12, 'sine', 0.12); this.toon(990, 0.18, 'sine', 0.1, 0.08); break;
      case 'tik': this.toon(1400, 0.05, 'square', 0.05); break;
      case 'plof': this.toon(180, 0.3, 'sine', 0.25, 0, 70); break;
      case 'goed': this.toon(740, 0.14, 'sine', 0.14); this.toon(1110, 0.22, 'sine', 0.12, 0.1); break;
      case 'alarm': this.toon(880, 0.16, 'square', 0.06); this.toon(880, 0.16, 'square', 0.06, 0.25); break;
      case 'deur': this.ruis(0.6, 0.12, 500); break;
      case 'scan': this.toon(300, 1.8, 'sine', 0.06, 0, 1400); this.ruis(1.6, 0.04, 3000); break;
    }
  }
}
