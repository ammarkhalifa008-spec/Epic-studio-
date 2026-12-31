import { AbilityId } from './characters';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  public unlock() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) {
        this.ctx = new AC();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.getVoices();
      } catch {
        // Ignore unavailable speech APIs
      }
    }
  }

  public setMuted(m: boolean) {
    this.muted = m;
    if (m && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  private speakHindi(hindiText: string, romanFallback: string, rate = 1.05, pitch = 1.08) {
    if (this.muted || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      const synth = window.speechSynthesis;
      synth.cancel();
      const voices = synth.getVoices();
      const hiVoice =
        voices.find((v) => v.lang.toLowerCase().startsWith('hi')) ??
        voices.find((v) => v.name.toLowerCase().includes('hindi')) ??
        null;
      const utter = new SpeechSynthesisUtterance(hiVoice ? hindiText : romanFallback);
      utter.lang = hiVoice ? hiVoice.lang : 'en-IN';
      if (hiVoice) utter.voice = hiVoice;
      utter.rate = rate;
      utter.pitch = pitch;
      utter.volume = 1.0;
      synth.speak(utter);
    } catch {
      // Ignore if browser blocks or lacks speech synthesis
    }
  }

  public playStartDialogue(characterId?: string) {
    if (characterId === 'aban') {
      this.speakHindi('भागो भूतनीवालों!', 'Bhago bhutniwalo!', 1.12, 1.14);
      return;
    }
    this.speakHindi('चलो!', 'Chalo!', 1.12, 1.12);
  }

  public playVillainDialogue(characterId?: string) {
    if (characterId === 'samsuddin') {
      this.speakHindi('तेरी भैंस की टांग!', 'Teri bhains ki taang!', 1.06, 0.94);
      return;
    }
    if (characterId === 'ammar') {
      this.speakHindi('तू तो गया बेटे!', 'Tu to gaya bete!', 1.05, 0.96);
      return;
    }
    this.speakHindi('वो आ गया!', 'Vo aa gaya!', 1.08, 0.92);
  }

  public playDeathDialogue(characterId?: string) {
    if (characterId === 'aban') {
      this.speakHindi('अरे किस मनहूस की नज़र लग गई!', 'Are kis manhoos ki nazar lag gai!', 1.02, 1.04);
      return;
    }
    if (characterId === 'ammar') {
      this.speakHindi('मगर क्यों!', 'Magar kyun!', 1.0, 1.06);
      return;
    }
    this.speakHindi('अरे मैं तो मर गया रे!', 'Are mai to mar gaya re!', 1.02, 1.04);
  }

  public playAbilityDialogue() {
    this.speakHindi('चाचा वास्तेगाना होया!', 'Cha cha wastegana hoyya!', 1.08, 1.08);
  }

  private getCtx(): AudioContext | null {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return null;
    return this.ctx;
  }

  public playClick() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(280, t + 0.05);
    gain.gain.setValueAtTime(0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.06);
  }

  public playGoldCoin(combo: number) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    const pitchBoost = Math.min(8, combo % 12) * 38;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(840 + pitchBoost, t);
    osc.frequency.exponentialRampToValueAtTime(1260 + pitchBoost, t + 0.08);
    gain.gain.setValueAtTime(0.09, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.15);
  }

  public playPurpleCoin() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    const notes = [587.33, 880, 1174.66];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const start = t + i * 0.055;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.11, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.3);
    });
  }

  public playJump(superJump: boolean) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(superJump ? 220 : 190, t);
    osc.frequency.exponentialRampToValueAtTime(superJump ? 690 : 480, t + (superJump ? 0.22 : 0.16));
    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.25);
  }

  public playLaneShift() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(260, t);
    osc.frequency.exponentialRampToValueAtTime(140, t + 0.07);
    gain.gain.setValueAtTime(0.055, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.085);
  }

  public playRoll() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(600, t);
    filter.frequency.exponentialRampToValueAtTime(160, t + 0.18);
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.exponentialRampToValueAtTime(75, t + 0.18);
    gain.gain.setValueAtTime(0.06, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.19);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.2);
  }

  public playAbility(abilityId: AbilityId) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    const chords: Record<AbilityId, number[]> = {
      fly: [392, 523.25, 659.25, 783.99],
      magnet_jump: [329.63, 440, 659.25, 880],
      dash: [220, 329.63, 440, 659.25],
      invisible: [493.88, 659.25, 987.77],
      slow_time: [523.25, 392, 329.63, 261.63],
      shield: [349.23, 440, 523.25, 698.46],
      tornado: [293.66, 392, 523.25, 783.99, 1046.5],
      rocket_boots: [196, 293.66, 440, 659.25],
      coin_storm: [587.33, 783.99, 987.77, 1318.5],
      thunder: [146.83, 293.66, 587.33, 880],
      galaxy_nova: [261.63, 392, 523.25, 659.25, 783.99, 1046.5],
      tidal_wave: [196, 293.66, 392, 587.33, 783.99, 987.77],
      money_4x: [523.25, 659.25, 783.99, 1046.5, 1318.5],
      fire_storm: [220, 293.66, 392, 587.33, 880],
      high_jump: [329.63, 493.88, 659.25, 987.77],
      fart_man: [110, 92, 123.47, 82.41],
      pappu_og: [196, 261.63, 329.63, 392, 523.25, 659.25, 783.99, 1046.5],
    };
    chords[abilityId].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type =
        abilityId === 'dash' || abilityId === 'fire_storm' || abilityId === 'fart_man'
          ? 'sawtooth'
          : 'triangle';
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(
        abilityId === 'invisible' ? 1400 : abilityId === 'fart_man' ? 480 : 2600,
        t
      );
      const start = t + i * 0.045;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(abilityId === 'dash' || abilityId === 'fire_storm' ? 0.075 : 0.1, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.42);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.44);
    });
  }

  public playFartBurst(pitchScale = 1, volume = 0.26) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const t = ctx.currentTime;

    // Layer 1: Bouncy flapping sawtooth "braaap"
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(142 * pitchScale, t);
    osc.frequency.exponentialRampToValueAtTime(64 * pitchScale, t + 0.16);
    osc.frequency.exponentialRampToValueAtTime(92 * pitchScale, t + 0.26);
    osc.frequency.exponentialRampToValueAtTime(48 * pitchScale, t + 0.44);

    lfo.type = 'square';
    lfo.frequency.setValueAtTime(28, t);
    lfoGain.gain.setValueAtTime(24, t);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(420, t);
    filter.frequency.exponentialRampToValueAtTime(190, t + 0.44);
    filter.Q.setValueAtTime(2.2, t);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(volume, t + 0.025);
    gain.gain.setValueAtTime(volume * 0.85, t + 0.22);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.48);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    lfo.start(t);
    osc.stop(t + 0.5);
    lfo.stop(t + 0.5);

    // Layer 2: Warm low sub-bass comedic thump
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(98 * pitchScale, t);
    sub.frequency.exponentialRampToValueAtTime(42 * pitchScale, t + 0.36);
    subGain.gain.setValueAtTime(volume * 0.65, t);
    subGain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
    sub.connect(subGain);
    subGain.connect(ctx.destination);
    sub.start(t);
    sub.stop(t + 0.4);

    // Layer 3: Filtered white-noise air "pffft!" puff
    const bufferSize = Math.floor(ctx.sampleRate * 0.38);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const nFilter = ctx.createBiquadFilter();
    nFilter.type = 'bandpass';
    nFilter.frequency.setValueAtTime(620, t);
    nFilter.frequency.exponentialRampToValueAtTime(240, t + 0.34);
    nFilter.Q.setValueAtTime(1.4, t);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(volume * 0.42, t);
    nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
    noise.connect(nFilter);
    nFilter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(t);
  }

  public playFirePickup() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, t);
    osc.frequency.setValueAtTime(440, t);
    osc.frequency.exponentialRampToValueAtTime(920, t + 0.18);
    gain.gain.setValueAtTime(0.09, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.25);
  }

  public playIceBreak() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    [1320, 990, 660].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const s = t + i * 0.035;
      osc.frequency.setValueAtTime(f, s);
      osc.frequency.exponentialRampToValueAtTime(f * 0.45, s + 0.16);
      gain.gain.setValueAtTime(0.11, s);
      gain.gain.exponentialRampToValueAtTime(0.001, s + 0.19);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(s);
      osc.stop(s + 0.2);
    });
  }

  public playUmarArrival() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    [146.83, 174.61, 220].forEach((f) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(620, t);
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.72);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.74);
    });
  }

  public playZakiArrival() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    [110, 146.83, 164.81].forEach((f) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(760, t);
      filter.frequency.exponentialRampToValueAtTime(280, t + 0.72);
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.095, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.75);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.78);
    });
  }

  public playWaterPickup() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(1080, t + 0.17);
    gain.gain.setValueAtTime(0.1, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.25);
  }

  public playMagmaCool() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    [980, 740, 520].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const s = t + i * 0.04;
      osc.frequency.setValueAtTime(f, s);
      osc.frequency.exponentialRampToValueAtTime(f * 0.55, s + 0.18);
      gain.gain.setValueAtTime(0.11, s);
      gain.gain.exponentialRampToValueAtTime(0.001, s + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(s);
      osc.stop(s + 0.22);
    });
  }

  public playVillainRetreat() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    [392, 493.88, 587.33, 783.99].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const s = t + i * 0.06;
      osc.frequency.setValueAtTime(f, s);
      gain.gain.setValueAtTime(0.1, s);
      gain.gain.exponentialRampToValueAtTime(0.001, s + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(s);
      osc.stop(s + 0.36);
    });
  }

  public playSmash() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.exponentialRampToValueAtTime(38, t + 0.24);
    gain.gain.setValueAtTime(0.16, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.28);
  }

  public playCrash() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, t);
    osc.frequency.exponentialRampToValueAtTime(34, t + 0.42);
    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.48);
  }

  public playUnlock() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const s = t + i * 0.065;
      osc.frequency.setValueAtTime(f, s);
      gain.gain.setValueAtTime(0.11, s);
      gain.gain.exponentialRampToValueAtTime(0.001, s + 0.32);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(s);
      osc.stop(s + 0.34);
    });
  }

  public playTeleport() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, t);
    osc.frequency.exponentialRampToValueAtTime(1480, t + 0.09);
    osc.frequency.exponentialRampToValueAtTime(520, t + 0.22);
    gain.gain.setValueAtTime(0.11, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.26);
  }

  public playStartWhistle() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2480, t);
    lfo.frequency.setValueAtTime(36, t);
    lfoGain.gain.setValueAtTime(95, t);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    gain.gain.setValueAtTime(0.065, t);
    gain.gain.setValueAtTime(0.065, t + 0.24);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    lfo.start(t);
    osc.stop(t + 0.44);
    lfo.stop(t + 0.44);
  }

  public playPoliceArrest() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    // Double authoritative police whistle + brief siren chirp
    const whistles = [
      { start: 0, dur: 0.16, freq: 2620 },
      { start: 0.22, dur: 0.28, freq: 2450 },
    ];
    for (const w of whistles) {
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(w.freq, t + w.start);
      lfo.frequency.setValueAtTime(40, t + w.start);
      lfoGain.gain.setValueAtTime(110, t + w.start);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      gain.gain.setValueAtTime(0.06, t + w.start);
      gain.gain.exponentialRampToValueAtTime(0.001, t + w.start + w.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t + w.start);
      lfo.start(t + w.start);
      osc.stop(t + w.start + w.dur + 0.02);
      lfo.stop(t + w.start + w.dur + 0.02);
    }
    const siren = ctx.createOscillator();
    const sGain = ctx.createGain();
    siren.type = 'triangle';
    siren.frequency.setValueAtTime(520, t + 0.42);
    siren.frequency.exponentialRampToValueAtTime(860, t + 0.65);
    siren.frequency.exponentialRampToValueAtTime(490, t + 0.92);
    sGain.gain.setValueAtTime(0.045, t + 0.42);
    sGain.gain.exponentialRampToValueAtTime(0.001, t + 0.95);
    siren.connect(sGain);
    sGain.connect(ctx.destination);
    siren.start(t + 0.42);
    siren.stop(t + 0.97);
  }
}

export const soundEngine = new SoundEngine();
