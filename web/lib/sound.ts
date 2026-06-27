// Fully synthesized ambient sound (no audio assets). A low detuned drone with a
// slow filter sweep, plus short interaction ticks. Muted by default; only starts
// after a user gesture (the toggle), per autoplay policy.

type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext };

class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private started = false;
  enabled = false;

  private ensure() {
    if (this.ctx) return;
    const Ctor = window.AudioContext || (window as WebkitWindow).webkitAudioContext;
    if (!Ctor) return;
    this.ctx = new Ctor();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(this.ctx.destination);
  }

  async enable() {
    this.ensure();
    if (!this.ctx || !this.master) return;
    await this.ctx.resume();

    if (!this.started) {
      const lp = this.ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 420;
      lp.Q.value = 0.6;
      lp.connect(this.master);

      for (const f of [55, 82.5, 110, 164.8]) {
        const osc = this.ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.value = f;
        osc.detune.value = (Math.random() - 0.5) * 8;
        const g = this.ctx.createGain();
        g.gain.value = f < 120 ? 0.3 : 0.12;
        osc.connect(g);
        g.connect(lp);
        osc.start();
      }

      const lfo = this.ctx.createOscillator();
      lfo.frequency.value = 0.06;
      const lfoGain = this.ctx.createGain();
      lfoGain.gain.value = 160;
      lfo.connect(lfoGain);
      lfoGain.connect(lp.frequency);
      lfo.start();

      this.started = true;
    }

    this.master.gain.cancelScheduledValues(this.ctx.currentTime);
    this.master.gain.linearRampToValueAtTime(0.1, this.ctx.currentTime + 1.6);
    this.enabled = true;
  }

  disable() {
    if (!this.ctx || !this.master) return;
    this.master.gain.cancelScheduledValues(this.ctx.currentTime);
    this.master.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.5);
    this.enabled = false;
  }

  tick(freq = 880) {
    if (!this.ctx || !this.master || !this.enabled) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.value = freq;
    g.gain.value = 0;
    osc.connect(g);
    g.connect(this.master);
    const t = this.ctx.currentTime;
    g.gain.linearRampToValueAtTime(0.07, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    osc.start(t);
    osc.stop(t + 0.2);
  }
}

let engine: SoundEngine | null = null;
export function getSound(): SoundEngine {
  if (!engine) engine = new SoundEngine();
  return engine;
}
