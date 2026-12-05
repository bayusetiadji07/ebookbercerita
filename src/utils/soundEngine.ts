// Web Audio API gentle music box + Web Speech API soft storytelling engine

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

export const SoundEngine = new MusicBoxEngine();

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
    utter.onend = () => SoundEngine.unduckBGM();
    utter.onerror = () => {
      SoundEngine.unduckBGM();
      if (!useFallbackVoice && !isCancelled?.()) {
        speakShortText(text, settings, pitchBoost, true, isCancelled);
      }
    };
    window.speechSynthesis.speak(utter);
  }, 60);
}
