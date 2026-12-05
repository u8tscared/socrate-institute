/* Une nappe musicale très douce, jouée par le navigateur (Web Audio) : aucun fichier,
   aucun droit à payer. Un accord par chapitre, attaque et relâche lentes. */

const CHORDS = [
  [146.83, 220.0, 277.18, 329.63],   // Ré maj9 (sans fondamentale grave)
  [123.47, 185.0, 246.94, 293.66],   // Si m7
  [130.81, 196.0, 246.94, 329.63],   // Do maj7
  [110.0, 164.81, 220.0, 277.18],    // La
  [146.83, 185.0, 220.0, 277.18],    // Ré maj7
  [98.0, 146.83, 196.0, 246.94],     // Sol maj
];

export class Ambience {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private voices: { o: OscillatorNode[]; g: GainNode }[] = [];
  level = 0.05;

  private ensure() {
    if (this.ctx) return this.ctx;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC();
    const master = ctx.createGain(); master.gain.value = 0;
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1100; lp.Q.value = 0.3;
    // une réverbération courte, faite maison
    const conv = ctx.createConvolver(); const len = ctx.sampleRate * 2.6; const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    conv.buffer = ir;
    const wet = ctx.createGain(); wet.gain.value = 0.55;
    lp.connect(master); lp.connect(conv); conv.connect(wet); wet.connect(master); master.connect(ctx.destination);
    this.ctx = ctx; this.master = master; (this as unknown as { lp: BiquadFilterNode }).lp = lp;
    return ctx;
  }

  chord(i: number) {
    const ctx = this.ensure();
    if (ctx.state === "suspended") ctx.resume();
    const lp = (this as unknown as { lp: BiquadFilterNode }).lp;
    const now = ctx.currentTime;
    this.voices.forEach((v) => { v.g.gain.cancelScheduledValues(now); v.g.gain.setTargetAtTime(0, now, 1.2); v.o.forEach((o) => o.stop(now + 6)); });
    const notes = CHORDS[i % CHORDS.length];
    const g = ctx.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(1, now, 1.6); g.connect(lp);
    const o: OscillatorNode[] = [];
    notes.forEach((f, k) => {
      [-4, 4].forEach((det) => {
        const osc = ctx.createOscillator(); osc.type = k === 0 ? "sine" : "triangle"; osc.frequency.value = f; osc.detune.value = det;
        const vg = ctx.createGain(); vg.gain.value = (k === 0 ? 0.26 : 0.12) / 2;
        // un souffle lent sur chaque note
        const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07 + k * 0.03; const lg = ctx.createGain(); lg.gain.value = 0.04;
        lfo.connect(lg); lg.connect(vg.gain); lfo.start();
        osc.connect(vg); vg.connect(g); osc.start(); o.push(osc, lfo);
      });
    });
    this.voices.push({ o, g });
    if (this.voices.length > 3) this.voices.shift();
  }

  on(v: boolean) {
    const ctx = this.ensure();
    if (ctx.state === "suspended") ctx.resume();
    this.master!.gain.setTargetAtTime(v ? this.level : 0, ctx.currentTime, 0.8);
  }

  /* une note claire, au changement de chapitre */
  chime() {
    if (!this.ctx || !this.master || this.master.gain.value < 0.001) return;
    const ctx = this.ctx, now = ctx.currentTime;
    [1174.66, 1760].forEach((f, k) => {
      const o = ctx.createOscillator(); o.type = "sine"; o.frequency.value = f;
      const g = ctx.createGain(); g.gain.setValueAtTime(0, now + k * 0.09); g.gain.linearRampToValueAtTime(0.05, now + k * 0.09 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, now + k * 0.09 + 2.2);
      o.connect(g); g.connect((this as unknown as { lp: BiquadFilterNode }).lp); o.start(now + k * 0.09); o.stop(now + 2.6);
    });
  }

  close() { this.ctx?.close(); this.ctx = null; this.master = null; this.voices = []; }
}
