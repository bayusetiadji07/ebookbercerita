// Web Audio API gentle music box + environmental soundscape layer + Web Speech API storytelling engine

export type AmbienceScene = "forest" | "rain" | "evening";
export type AmbienceMode = "auto" | AmbienceScene;

export function getAmbienceSceneForPage(pageIndex: number): AmbienceScene {
  if (pageIndex === 5 || pageIndex === 6) return "rain";
  if (pageIndex >= 8) return "evening";
  return "forest";
}

export function getAmbienceSceneLabel(scene: AmbienceScene): string {
  switch (scene) {
    case "rain":
      return "Hujan Hutan";
    case "evening":
      return "Senja Hutan";
    default:
      return "Kicauan Hutan";
  }
}

class MusicBoxEngine {
  private audioCtx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private melodyTimer: number | null = null;
  private noteStep = 0;
  private playing = false;
  private volume = 0.25;

  private readonly notes = [
    523.25, 659.25, 783.99, 659.25,
    587.33, 698.46, 880.0, 698.46,
    523.25, 659.25, 783.99, 1046.5,
    880.0, 783.99, 659.25, 587.33
  ];

  private initContext() {
    if (!this.audioCtx) {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;
      this.audioCtx = new AudioContextClass();
      this.masterGain = this.audioCtx.createGain();
      this.masterGain.gain.value = this.volume * 0.14;
      this.masterGain.connect(this.audioCtx.destination);
    }
    if (this.audioCtx && this.audioCtx.state === "suspended") {
      void this.audioCtx.resume();
    }
  }

  private playGentleBell(freq: number) {
    if (!this.audioCtx || !this.masterGain || !this.playing) return;
    const now = this.audioCtx.currentTime;
    const osc = this.audioCtx.createOscillator();
    const noteGain = this.audioCtx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.exponentialRampToValueAtTime(0.35, now + 0.06);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);

    osc.connect(noteGain);
    noteGain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 1.5);
  }

  start(volume: number) {
    this.volume = volume;
    this.playing = true;
    this.initContext();
    if (!this.audioCtx) return;
    this.clearTimer();
    this.noteStep = 0;
    this.playGentleBell(this.notes[0]);
    this.melodyTimer = window.setInterval(() => {
      this.noteStep = (this.noteStep + 1) % this.notes.length;
      this.playGentleBell(this.notes[this.noteStep]);
    }, 780);
  }

  private clearTimer() {
    if (this.melodyTimer !== null) {
      window.clearInterval(this.melodyTimer);
      this.melodyTimer = null;
    }
  }

  stop() {
    this.playing = false;
    this.clearTimer();
  }

  setVolume(vol: number) {
    this.volume = vol;
    if (this.masterGain && this.audioCtx) {
      this.masterGain.gain.setTargetAtTime(vol * 0.14, this.audioCtx.currentTime, 0.1);
    }
  }

  duckBGM() {
    if (this.masterGain && this.audioCtx && this.playing) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.05, this.audioCtx.currentTime, 0.15);
    }
  }

  unduckBGM() {
    if (this.masterGain && this.audioCtx && this.playing) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.14, this.audioCtx.currentTime, 0.25);
    }
  }
}

class EnvironmentalSoundEngine {
  private audioCtx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private pinkNoiseBuffer: AudioBuffer | null = null;
  private activeSources: AudioScheduledSourceNode[] = [];
  private activeTimers: number[] = [];
  private playing = false;
  private currentScene: AmbienceScene | null = null;
  private volume = 0.45;
  private isDucked = false;

  private ensureContext(): boolean {
    if (typeof window === "undefined") return false;
    if (!this.audioCtx) {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return false;
      this.audioCtx = new AudioContextClass();
      this.masterGain = this.audioCtx.createGain();
      this.masterGain.gain.value = this.getTargetGain();
      this.masterGain.connect(this.audioCtx.destination);
      this.pinkNoiseBuffer = this.createPinkNoiseBuffer(this.audioCtx);
    }
    if (this.audioCtx.state === "suspended") {
      void this.audioCtx.resume();
    }
    return true;
  }

  private createPinkNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const bufferSize = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.065;
      b6 = white * 0.115926;
    }

    // Smooth crossfade at loop seam to prevent clicks
    const fadeSamples = Math.floor(ctx.sampleRate * 0.05);
    for (let i = 0; i < fadeSamples; i++) {
      const t = i / fadeSamples;
      data[i] *= t;
      data[bufferSize - 1 - i] *= t;
    }

    return buffer;
  }

  private getTargetGain(): number {
    const base = this.volume * 0.42;
    return this.isDucked ? base * 0.48 : base;
  }

  private updateGainSmooth(duration = 0.2) {
    if (this.masterGain && this.audioCtx) {
      this.masterGain.gain.setTargetAtTime(
        this.getTargetGain(),
        this.audioCtx.currentTime,
        duration
      );
    }
  }

  private clearNodes() {
    this.activeTimers.forEach((id) => window.clearTimeout(id));
    this.activeTimers = [];
    this.activeSources.forEach((src) => {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // Already stopped
      }
    });
    this.activeSources = [];
  }

  private createPanNode(panValue: number): AudioNode | null {
    if (!this.audioCtx || !this.masterGain) return null;
    if (typeof this.audioCtx.createStereoPanner === "function") {
      const panner = this.audioCtx.createStereoPanner();
      panner.pan.value = panValue;
      panner.connect(this.masterGain);
      return panner;
    }
    return this.masterGain;
  }

  private attachPinkLoop(
    filterType: BiquadFilterType,
    frequency: number,
    q: number,
    gainLevel: number,
    lfoFreq?: number,
    lfoDepth?: number
  ) {
    if (!this.audioCtx || !this.masterGain || !this.pinkNoiseBuffer) return;
    const src = this.audioCtx.createBufferSource();
    src.buffer = this.pinkNoiseBuffer;
    src.loop = true;

    const filter = this.audioCtx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = frequency;
    filter.Q.value = q;

    const gain = this.audioCtx.createGain();
    gain.gain.value = gainLevel;

    if (lfoFreq && lfoDepth) {
      const lfo = this.audioCtx.createOscillator();
      const lfoGain = this.audioCtx.createGain();
      lfo.type = "sine";
      lfo.frequency.value = lfoFreq;
      lfoGain.gain.value = lfoDepth;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();
      this.activeSources.push(lfo);
    }

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start();
    this.activeSources.push(src);
  }

  private scheduleBirdChirp() {
    if (!this.playing || this.currentScene !== "forest" || !this.audioCtx) return;

    const ctx = this.audioCtx;
    const dest = this.createPanNode((Math.random() - 0.5) * 1.1);
    if (!dest) return;

    const noteCount = 2 + Math.floor(Math.random() * 3);
    const baseFreq = 2000 + Math.random() * 1150;
    let offset = 0;

    for (let i = 0; i < noteCount; i++) {
      const startTime = ctx.currentTime + offset;
      const dur = 0.08 + Math.random() * 0.08;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();

      osc.type = i % 2 === 0 ? "sine" : "triangle";
      const f1 = baseFreq + (Math.random() - 0.3) * 450;
      const f2 = f1 * (1.12 + Math.random() * 0.25);

      osc.frequency.setValueAtTime(f1, startTime);
      osc.frequency.exponentialRampToValueAtTime(f2, startTime + dur * 0.65);
      osc.frequency.exponentialRampToValueAtTime(f1 * 0.95, startTime + dur);

      g.gain.setValueAtTime(0.0001, startTime);
      g.gain.exponentialRampToValueAtTime(0.09, startTime + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

      osc.connect(g);
      g.connect(dest);
      osc.start(startTime);
      osc.stop(startTime + dur + 0.02);

      offset += dur + 0.05 + Math.random() * 0.07;
    }

    const nextDelay = 1650 + Math.random() * 2400;
    const timer = window.setTimeout(() => this.scheduleBirdChirp(), nextDelay);
    this.activeTimers.push(timer);
  }

  private scheduleBrookDroplet() {
    if (!this.playing || (this.currentScene !== "forest" && this.currentScene !== "rain") || !this.audioCtx) {
      return;
    }

    const ctx = this.audioCtx;
    const dest = this.createPanNode((Math.random() - 0.5) * 0.9);
    if (!dest) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const f = 680 + Math.random() * 520;

    osc.type = "sine";
    osc.frequency.setValueAtTime(f, now);
    osc.frequency.exponentialRampToValueAtTime(f * 1.45, now + 0.06);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(this.currentScene === "rain" ? 0.045 : 0.03, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);

    osc.connect(g);
    g.connect(dest);
    osc.start(now);
    osc.stop(now + 0.09);

    const delay = this.currentScene === "rain" ? 450 + Math.random() * 900 : 1800 + Math.random() * 2500;
    const timer = window.setTimeout(() => this.scheduleBrookDroplet(), delay);
    this.activeTimers.push(timer);
  }

  private scheduleCricketAndOwl() {
    if (!this.playing || this.currentScene !== "evening" || !this.audioCtx) return;

    const ctx = this.audioCtx;
    const dest = this.createPanNode((Math.random() - 0.5) * 1.0);
    if (!dest) return;

    // Gentle cricket pulse
    const pulseCount = 3;
    const freq = 3900 + Math.random() * 350;
    for (let i = 0; i < pulseCount; i++) {
      const start = ctx.currentTime + i * 0.055;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);

      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(0.022, start + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.04);

      osc.connect(g);
      g.connect(dest);
      osc.start(start);
      osc.stop(start + 0.045);
    }

    // Occasional soft owl hoot (like Piko)
    if (Math.random() < 0.32) {
      const owlDest = this.createPanNode((Math.random() - 0.5) * 0.7);
      if (owlDest) {
        const t0 = ctx.currentTime + 0.25;
        [0, 0.42].forEach((offset, idx) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          const dur = idx === 0 ? 0.24 : 0.48;
          const startFreq = idx === 0 ? 392 : 349;
          const endFreq = idx === 0 ? 375 : 315;

          osc.type = "sine";
          osc.frequency.setValueAtTime(startFreq, t0 + offset);
          osc.frequency.exponentialRampToValueAtTime(endFreq, t0 + offset + dur);

          g.gain.setValueAtTime(0.0001, t0 + offset);
          g.gain.exponentialRampToValueAtTime(0.055, t0 + offset + 0.06);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + offset + dur);

          osc.connect(g);
          g.connect(owlDest);
          osc.start(t0 + offset);
          osc.stop(t0 + offset + dur + 0.02);
        });
      }
    }

    const nextDelay = 1700 + Math.random() * 2200;
    const timer = window.setTimeout(() => this.scheduleCricketAndOwl(), nextDelay);
    this.activeTimers.push(timer);
  }

  start(scene: AmbienceScene, volume: number) {
    this.volume = volume;
    if (this.playing && this.currentScene === scene) {
      this.updateGainSmooth();
      return;
    }

    if (!this.ensureContext()) return;
    this.clearNodes();
    this.playing = true;
    this.currentScene = scene;
    this.updateGainSmooth(0.25);

    if (scene === "forest") {
      this.attachPinkLoop("bandpass", 480, 0.9, 0.14, 0.07, 150);
      this.scheduleBirdChirp();
      const secondBird = window.setTimeout(() => this.scheduleBirdChirp(), 900);
      this.activeTimers.push(secondBird);
      this.scheduleBrookDroplet();
    } else if (scene === "rain") {
      this.attachPinkLoop("lowpass", 1500, 0.6, 0.28);
      this.attachPinkLoop("bandpass", 3300, 1.1, 0.065);
      this.attachPinkLoop("bandpass", 250, 1.4, 0.18, 0.11, 100);
      this.scheduleBrookDroplet();
    } else {
      this.attachPinkLoop("lowpass", 380, 0.7, 0.15, 0.05, 80);
      this.scheduleCricketAndOwl();
    }
  }

  stop() {
    this.playing = false;
    this.currentScene = null;
    this.clearNodes();
  }

  setVolume(vol: number) {
    this.volume = vol;
    this.updateGainSmooth(0.1);
  }

  duck() {
    this.isDucked = true;
    if (this.playing) {
      this.updateGainSmooth(0.18);
    }
  }

  unduck() {
    this.isDucked = false;
    if (this.playing) {
      this.updateGainSmooth(0.3);
    }
  }
}

export const SoundEngine = new MusicBoxEngine();
export const AmbienceEngine = new EnvironmentalSoundEngine();

export interface VoiceSettings {
  selectedVoiceURI: string;
  voiceRate: number;
  voicePitch: number;
  bgmVolume: number;
}

export function getSortedVoices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
  const voices = window.speechSynthesis.getVoices();
  return [...voices].sort((a, b) => {
    const aId = a.lang.toLowerCase().includes("id") ? 0 : 1;
    const bId = b.lang.toLowerCase().includes("id") ? 0 : 1;
    return aId - bId;
  });
}

export function getBestSoftVoice(selectedVoiceURI: string): SpeechSynthesisVoice | null {
  const voices = getSortedVoices();
  if (!voices.length) return null;

  if (selectedVoiceURI) {
    const chosen = voices.find((v) => v.voiceURI === selectedVoiceURI);
    if (chosen) return chosen;
  }

  const idVoices = voices.filter(
    (v) => v.lang.toLowerCase().startsWith("id") || v.name.toLowerCase().includes("indonesia")
  );
  if (idVoices.length > 0) {
    const softPreferred = idVoices.find((v) =>
      /gadis|female|woman|google|natural|aria/i.test(v.name)
    );
    return softPreferred || idVoices[0];
  }
  return null;
}

export function stopAllSpeech() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore minor browser cancellation errors
    }
  }
  SoundEngine.unduckBGM();
  AmbienceEngine.unduck();
}

export function speakShortText(
  text: string,
  settings: VoiceSettings,
  pitchBoost = 0.06,
  useFallbackVoice = false,
  isCancelled?: () => boolean
) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();

  window.setTimeout(() => {
    if (isCancelled?.()) return;
    const utter = new SpeechSynthesisUtterance(text);
    if (!useFallbackVoice) {
      const voice = getBestSoftVoice(settings.selectedVoiceURI);
      if (voice) utter.voice = voice;
      utter.lang = "id-ID";
    }
    utter.rate = settings.voiceRate;
    utter.pitch = Math.min(1.35, settings.voicePitch + pitchBoost);
    SoundEngine.duckBGM();
    AmbienceEngine.duck();
    utter.onend = () => {
      SoundEngine.unduckBGM();
      AmbienceEngine.unduck();
    };
    utter.onerror = () => {
      SoundEngine.unduckBGM();
      AmbienceEngine.unduck();
      if (!useFallbackVoice && !isCancelled?.()) {
        speakShortText(text, settings, pitchBoost, true, isCancelled);
      }
    };
    window.speechSynthesis.speak(utter);
  }, 60);
}
