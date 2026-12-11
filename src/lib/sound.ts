class SoundEngine {
  muted = false;
  private clips = new Map<string, HTMLAudioElement>();

  private play(name: string, volume = 0.38) {
    if (this.muted) return;
    let clip = this.clips.get(name);
    if (!clip) {
      clip = new Audio(`${import.meta.env.BASE_URL}event/sfx/${name}.mp3`);
      this.clips.set(name, clip);
    }
    clip.volume = volume;
    clip.currentTime = 0;
    void clip.play().catch(() => {});
  }

  playSlideWhoosh() {
    this.play("slide", 0.25);
  }
  playPlayerJoin() {
    this.play("join", 0.15);
  }
  playTimerStart() {
    this.play("start");
  }
  playCountdownTick() {
    this.play("tick", 0.28);
  }
  playTimerEnd() {
    this.play("end");
  }
  playBingoBall() {
    this.play("bingo");
  }
  playDiceRoll() {
    this.play("dice");
  }
  playFanfare() {
    this.play("win", 0.5);
  }
}

export const sound = new SoundEngine();
