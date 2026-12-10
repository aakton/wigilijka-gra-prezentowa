class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private getCtx(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(freq: number, duration: number, type: OscillatorType = 'sine', volume = 0.14, delay = 0) {
    const ctx = this.getCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playSlideWhoosh() {
    this.tone(330, 0.09, 'triangle', 0.06, 0);
    this.tone(440, 0.1, 'sine', 0.05, 0.03);
  }

  playTimerStart() {
    this.tone(523.25, 0.18, 'triangle', 0.12, 0);
    this.tone(659.25, 0.25, 'triangle', 0.12, 0.09);
  }

  playCountdownTick() {
    this.tone(880, 0.08, 'sine', 0.11, 0);
  }

  playTimerEnd() {
    this.tone(523.25, 0.22, 'triangle', 0.18, 0);
    this.tone(659.25, 0.22, 'triangle', 0.18, 0.12);
    this.tone(783.99, 0.25, 'triangle', 0.18, 0.24);
    this.tone(1046.5, 0.55, 'sine', 0.2, 0.36);
  }

  playBingoBall() {
    this.tone(587.33, 0.1, 'sine', 0.13, 0);
    this.tone(880, 0.18, 'triangle', 0.13, 0.05);
  }

  playDiceRoll() {
    this.tone(190, 0.06, 'square', 0.07, 0);
    this.tone(240, 0.06, 'square', 0.07, 0.07);
    this.tone(310, 0.08, 'triangle', 0.1, 0.14);
    this.tone(620, 0.22, 'sine', 0.14, 0.22);
  }

  playPlayerJoin() {
    this.tone(659.25, 0.1, 'sine', 0.09, 0);
    this.tone(987.77, 0.16, 'sine', 0.09, 0.06);
  }

  playFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      this.tone(n, 0.35, 'triangle', 0.14, idx * 0.08);
    });
  }
}

export const sound = new SoundEngine();
