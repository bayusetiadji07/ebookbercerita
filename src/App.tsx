import { useCallback, useEffect, useRef, useState } from "react";
import { BookOpen, Heart, Minimize2, Moon, SlidersHorizontal, Star, Sun } from "lucide-react";
import { BookReader } from "./components/BookReader";
import { AppTab, HeaderBar } from "./components/HeaderBar";
import { MoralSection } from "./components/MoralSection";
import { QuizSection } from "./components/QuizSection";
import { SettingsModal, TextScaleOption } from "./components/SettingsModal";
import { CharacterLine, MoralValue, STORY_PAGES } from "./data/ebookData";
import {
  AmbienceEngine,
  AmbienceMode,
  SoundEngine,
  VoiceSettings,
  getAmbienceSceneForPage,
  getAmbienceSceneLabel,
  getBestSoftVoice,
  getSortedVoices,
  speakShortText,
  stopAllSpeech
} from "./utils/soundEngine";

interface ToastItem {
  id: number;
  message: string;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>("ebook");
  const [currentPage, setCurrentPage] = useState(0);
  const [turnDirection, setTurnDirection] = useState<"next" | "prev" | null>(null);

  // Eye-comfort Night Mode state persisted in localStorage
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    try {
      return localStorage.getItem("kiko_night_mode") === "true";
    } catch {
      return false;
    }
  });

  // Fluid text scale (Automatic / Small / Large / PID Extra)
  const [textScale, setTextScale] = useState<TextScaleOption>(() => {
    if (typeof window === "undefined") return 1;
    try {
      const saved = parseFloat(localStorage.getItem("kiko_text_scale") || "1");
      if (saved === 0.9 || saved === 1 || saved === 1.15 || saved === 1.3) {
        return saved;
      }
    } catch {
      // Ignore storage access errors
    }
    return 1;
  });

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Audio & Narration State
  const [bgmPlaying, setBgmPlaying] = useState(false);
  const [ambienceEnabled, setAmbienceEnabled] = useState(false);
  const [ambienceMode, setAmbienceMode] = useState<AmbienceMode>(() => {
    if (typeof window === "undefined") return "auto";
    try {
      const saved = localStorage.getItem("kiko_ambience_mode");
      if (saved === "auto" || saved === "forest" || saved === "rain" || saved === "evening") {
        return saved;
      }
    } catch {
      // Ignore storage access errors
    }
    return "auto";
  });
  const [ambienceVolume, setAmbienceVolume] = useState<number>(() => {
    if (typeof window === "undefined") return 0.45;
    try {
      const saved = parseFloat(localStorage.getItem("kiko_ambience_vol") || "0.45");
      if (!Number.isNaN(saved) && saved >= 0 && saved <= 1) return saved;
    } catch {
      // Ignore storage access errors
    }
    return 0.45;
  });
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeSentenceIdx, setActiveSentenceIdx] = useState<number | null>(null);
  const [autoPlay, setAutoPlay] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceSettings, setVoiceSettings] = useState<VoiceSettings>({
    selectedVoiceURI: "",
    voiceRate: 0.88,
    voicePitch: 1.12,
    bgmVolume: 0.25
  });

  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Refs for async speech synthesis callbacks
  const speechCancelledRef = useRef(false);
  const autoPlayRef = useRef(autoPlay);
  const currentPageRef = useRef(currentPage);
  const voiceSettingsRef = useRef(voiceSettings);

  useEffect(() => {
    autoPlayRef.current = autoPlay;
  }, [autoPlay]);

  useEffect(() => {
    currentPageRef.current = currentPage;
  }, [currentPage]);

  useEffect(() => {
    voiceSettingsRef.current = voiceSettings;
  }, [voiceSettings]);

  // Sync .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try {
      localStorage.setItem("kiko_night_mode", String(isDark));
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  // Sync CSS variable --reader-scale on <html>
  useEffect(() => {
    document.documentElement.style.setProperty("--reader-scale", String(textScale));
    try {
      localStorage.setItem("kiko_text_scale", String(textScale));
    } catch {
      // Ignore storage errors
    }
  }, [textScale]);

  const nativeFsRequestedRef = useRef(false);

  // Sync native browser Fullscreen API exit (e.g. Esc key or swipe down)
  useEffect(() => {
    const getFsElement = () =>
      document.fullscreenElement ||
      (document as unknown as { webkitFullscreenElement?: Element | null }).webkitFullscreenElement ||
      null;

    const handleFsChange = () => {
      const fsActive = Boolean(getFsElement());
      if (fsActive) {
        nativeFsRequestedRef.current = true;
        setIsFullscreen(true);
      } else if (nativeFsRequestedRef.current) {
        nativeFsRequestedRef.current = false;
        setIsFullscreen(false);
      }
    };

    document.addEventListener("fullscreenchange", handleFsChange);
    document.addEventListener("webkitfullscreenchange", handleFsChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFsChange);
      document.removeEventListener("webkitfullscreenchange", handleFsChange);
    };
  }, []);

  // Load available speech synthesis voices
  useEffect(() => {
    const refreshVoices = () => setVoices(getSortedVoices());
    refreshVoices();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.onvoiceschanged = refreshVoices;
    }
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, []);

  const showToast = useCallback((message: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-2), { id, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  const stopSpeaking = useCallback(() => {
    speechCancelledRef.current = true;
    stopAllSpeech();
    setIsSpeaking(false);
    setActiveSentenceIdx(null);
  }, []);

  const speakPageAtIndex = useCallback(
    (pageIdx: number) => {
      stopSpeaking();
      speechCancelledRef.current = false;

      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        showToast("Browser ini belum mendukung fitur suara otomatis.");
        return;
      }

      const pageData = STORY_PAGES[pageIdx];
      if (!pageData) return;

      const sentences = pageData.sentences;
      let sIdx = 0;

      setIsSpeaking(true);
      SoundEngine.duckBGM();
      AmbienceEngine.duck();

      const speakNextSentence = (useFallbackVoice = false) => {
        if (speechCancelledRef.current || sIdx >= sentences.length) {
          if (!speechCancelledRef.current) {
            setIsSpeaking(false);
            setActiveSentenceIdx(null);
            SoundEngine.unduckBGM();
            AmbienceEngine.unduck();

            if (autoPlayRef.current && pageIdx < STORY_PAGES.length - 1) {
              window.setTimeout(() => {
                if (autoPlayRef.current && !speechCancelledRef.current) {
                  const nextIdx = pageIdx + 1;
                  setTurnDirection("next");
                  setCurrentPage(nextIdx);
                  window.setTimeout(() => speakPageAtIndex(nextIdx), 350);
                }
              }, 1100);
            }
          }
          return;
        }

        setActiveSentenceIdx(sIdx);
        const text = sentences[sIdx];
        const vs = voiceSettingsRef.current;
        const utter = new SpeechSynthesisUtterance(text);

        if (!useFallbackVoice) {
          const voice = getBestSoftVoice(vs.selectedVoiceURI);
          if (voice) utter.voice = voice;
          utter.lang = "id-ID";
        }

        const isDialogue = text.includes("“") || text.includes('"');
        utter.rate = isDialogue ? Math.max(0.75, vs.voiceRate - 0.02) : vs.voiceRate;
        utter.pitch = isDialogue ? Math.min(1.32, vs.voicePitch + 0.05) : vs.voicePitch;
        utter.volume = 1.0;

        utter.onend = () => {
          sIdx += 1;
          window.setTimeout(() => speakNextSentence(false), 260);
        };

        utter.onerror = () => {
          if (!useFallbackVoice && !speechCancelledRef.current) {
            window.setTimeout(() => speakNextSentence(true), 80);
          } else {
            sIdx += 1;
            speakNextSentence(false);
          }
        };

        window.speechSynthesis.speak(utter);
      };

      window.setTimeout(() => {
        if (!speechCancelledRef.current) {
          speakNextSentence(false);
        }
      }, 60);
    },
    [showToast, stopSpeaking]
  );

  const goToPage = useCallback(
    (targetIdx: number, explicitDir?: "next" | "prev") => {
      if (targetIdx < 0 || targetIdx >= STORY_PAGES.length) return;
      const dir = explicitDir || (targetIdx > currentPageRef.current ? "next" : "prev");
      stopSpeaking();
      setTurnDirection(dir);
      setCurrentPage(targetIdx);

      if (autoPlayRef.current) {
        window.setTimeout(() => speakPageAtIndex(targetIdx), 350);
      }
    },
    [speakPageAtIndex, stopSpeaking]
  );

  const handlePrevPage = useCallback(() => {
    if (currentPageRef.current > 0) {
      goToPage(currentPageRef.current - 1, "prev");
    }
  }, [goToPage]);

  const handleNextPage = useCallback(() => {
    if (currentPageRef.current < STORY_PAGES.length - 1) {
      goToPage(currentPageRef.current + 1, "next");
    } else {
      stopSpeaking();
      setActiveTab("quiz");
    }
  }, [goToPage, stopSpeaking]);

  const handleToggleFullscreen = useCallback(async () => {
    const docEl = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void> | void;
    };
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    const hasNativeFs = Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);

    if (!isFullscreen) {
      setIsFullscreen(true);
      if (!hasNativeFs) {
        try {
          if (docEl.requestFullscreen) {
            await docEl.requestFullscreen();
          } else if (docEl.webkitRequestFullscreen) {
            await docEl.webkitRequestFullscreen();
          }
        } catch {
          // Immersive full-viewport mode remains active even when iframe/iOS blocks native fullscreen
        }
      }
      showToast("Mode Fullscreen aktif. Tekan Esc atau tombol Keluar untuk kembali.");
    } else {
      nativeFsRequestedRef.current = false;
      setIsFullscreen(false);
      if (hasNativeFs) {
        try {
          if (doc.exitFullscreen) {
            await doc.exitFullscreen();
          } else if (doc.webkitExitFullscreen) {
            await doc.webkitExitFullscreen();
          }
        } catch {
          // Ignore exit errors
        }
      }
    }
  }, [isFullscreen, showToast]);

  // Keyboard navigation & Fullscreen shortcuts (ArrowLeft, ArrowRight, F, Escape)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "SELECT" || target.tagName === "TEXTAREA")) {
        return;
      }

      if (e.key === "Escape" && isFullscreen && !settingsOpen) {
        void handleToggleFullscreen();
        return;
      }

      if ((e.key === "f" || e.key === "F") && !settingsOpen && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        void handleToggleFullscreen();
        return;
      }

      if (activeTab !== "ebook" || settingsOpen) return;

      if (e.key === "ArrowLeft") {
        handlePrevPage();
      } else if (e.key === "ArrowRight") {
        if (currentPageRef.current < STORY_PAGES.length - 1) {
          handleNextPage();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeTab, handleNextPage, handlePrevPage, handleToggleFullscreen, isFullscreen, settingsOpen]);

  const handleSwitchTab = (tab: AppTab) => {
    stopSpeaking();
    setActiveTab(tab);
  };

  const handleToggleDark = () => {
    setIsDark((prev) => {
      const next = !prev;
      showToast(
        next
          ? "Mode Malam aktif untuk kenyamanan mata saat membaca."
          : "Mode Siang aktif."
      );
      return next;
    });
  };

  const handleToggleBgm = () => {
    setBgmPlaying((prev) => {
      const next = !prev;
      if (next) {
        SoundEngine.start(voiceSettings.bgmVolume);
        showToast("Musik latar lembut Hutan Pelangi dinyalakan.");
      } else {
        SoundEngine.stop();
      }
      return next;
    });
  };

  const handleToggleNarration = () => {
    if (isSpeaking) {
      stopSpeaking();
    } else {
      speakPageAtIndex(currentPage);
    }
  };

  const handleToggleAutoPlay = () => {
    setAutoPlay((prev) => {
      const next = !prev;
      if (next) {
        showToast("Mode Auto-Lanjut aktif: halaman berpindah otomatis setelah dibacakan.");
        if (!isSpeaking) {
          speakPageAtIndex(currentPage);
        }
      }
      return next;
    });
  };

  const handleShortSpeak = (text: string, pitchBoost = 0.06) => {
    stopSpeaking();
    speechCancelledRef.current = false;
    speakShortText(text, voiceSettings, pitchBoost, false, () => speechCancelledRef.current);
  };

  const handleGreetCharacter = (char: CharacterLine) => {
    handleShortSpeak(`${char.name} berkata: ${char.line}`, 0.08);
  };

  const handleSpeakMoral = (moral: MoralValue) => {
    handleShortSpeak(`${moral.title}. ${moral.desc}`, 0.04);
  };

  const handleVoiceSettingsChange = (next: VoiceSettings) => {
    setVoiceSettings(next);
    SoundEngine.setVolume(next.bgmVolume);
  };

  const activeAmbienceScene =
    ambienceMode === "auto" ? getAmbienceSceneForPage(currentPage) : ambienceMode;

  // Keep environmental soundscape synced with current page/mode/volume when enabled
  useEffect(() => {
    if (ambienceEnabled) {
      AmbienceEngine.start(activeAmbienceScene, ambienceVolume);
    } else {
      AmbienceEngine.stop();
    }
  }, [activeAmbienceScene, ambienceEnabled, ambienceVolume]);

  // Persist ambience preferences
  useEffect(() => {
    try {
      localStorage.setItem("kiko_ambience_mode", ambienceMode);
      localStorage.setItem("kiko_ambience_vol", String(ambienceVolume));
    } catch {
      // Ignore storage errors
    }
  }, [ambienceMode, ambienceVolume]);

  const handleToggleAmbience = () => {
    setAmbienceEnabled((prev) => {
      const next = !prev;
      if (next) {
        const scene = ambienceMode === "auto" ? getAmbienceSceneForPage(currentPage) : ambienceMode;
        AmbienceEngine.start(scene, ambienceVolume);
        showToast(`Efek suara ${getAmbienceSceneLabel(scene)} diaktifkan.`);
      } else {
        AmbienceEngine.stop();
        showToast("Efek suara lingkungan dimatikan.");
      }
      return next;
    });
  };

  const handleChangeAmbienceMode = (mode: AmbienceMode) => {
    setAmbienceMode(mode);
    if (!ambienceEnabled) {
      setAmbienceEnabled(true);
      const scene = mode === "auto" ? getAmbienceSceneForPage(currentPage) : mode;
      AmbienceEngine.start(scene, ambienceVolume);
      showToast(`Efek suara ${getAmbienceSceneLabel(scene)} diaktifkan.`);
    }
  };

  const handleChangeAmbienceVolume = (vol: number) => {
    setAmbienceVolume(vol);
    AmbienceEngine.setVolume(vol);
  };

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      SoundEngine.stop();
      AmbienceEngine.stop();
      stopAllSpeech();
    };
  }, []);

  return (
    <div className="min-h-[100dvh] flex flex-col justify-between selection:bg-amber-200 dark:selection:bg-amber-600/40">
      {/* Toast Notifications */}
      <div
        aria-live="polite"
        className="fixed top-16 sm:top-20 right-3 sm:right-5 z-50 flex flex-col gap-2 pointer-events-none max-w-xs sm:max-w-sm"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto bg-emerald-900/95 dark:bg-slate-800/95 text-white dark:text-amber-100 text-xs sm:text-sm font-bold px-4 py-3 rounded-2xl shadow-lg border border-emerald-500/30 dark:border-slate-700 backdrop-blur-md"
          >
            {t.message}
          </div>
        ))}
      </div>

      {!isFullscreen ? (
        <HeaderBar
          activeTab={activeTab}
          onSwitchTab={handleSwitchTab}
          isDark={isDark}
          onToggleDark={handleToggleDark}
          bgmPlaying={bgmPlaying}
          onToggleBgm={handleToggleBgm}
          ambienceEnabled={ambienceEnabled}
          onToggleAmbience={handleToggleAmbience}
          isFullscreen={isFullscreen}
          onToggleFullscreen={handleToggleFullscreen}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      ) : (
        <div className="fixed top-3 right-3 z-40 flex items-center gap-1.5 p-1.5 rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-amber-200/80 dark:border-slate-700 shadow-lg">
          <button
            type="button"
            onClick={handleToggleDark}
            aria-label={isDark ? "Aktifkan Mode Siang" : "Aktifkan Mode Malam"}
            title={isDark ? "Mode Siang" : "Mode Malam"}
            className="min-h-[40px] min-w-[40px] px-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-amber-200 flex items-center justify-center transition-colors"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="Pengaturan Tampilan dan Suara"
            title="Pengaturan"
            className="min-h-[40px] min-w-[40px] px-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-sky-900 dark:text-sky-200 flex items-center justify-center transition-colors"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleToggleFullscreen}
            aria-label="Keluar dari mode fullscreen"
            className="min-h-[40px] px-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-display font-bold text-xs sm:text-sm flex items-center gap-1.5 whitespace-nowrap transition-colors"
          >
            <Minimize2 className="w-4 h-4 shrink-0" />
            <span>Keluar Fullscreen</span>
          </button>
        </div>
      )}

      <main
        className={`flex-1 w-full mx-auto flex flex-col justify-center gap-3 ${
          isFullscreen
            ? "max-w-[min(99vw,1900px)] px-2 sm:px-5 py-2 sm:py-3"
            : "max-w-[min(98vw,1720px)] px-2.5 sm:px-6 py-3 sm:py-5 2xl:py-7"
        }`}
      >
        {/* Mobile-only non-sticky 3-tab switcher (hidden in fullscreen so book fills screen) */}
        {!isFullscreen && (
          <nav
            aria-label="Navigasi bagian e-book"
            className="md:hidden grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-amber-100/80 dark:bg-slate-800/90 border border-amber-200/80 dark:border-slate-700"
          >
          <button
            type="button"
            onClick={() => handleSwitchTab("ebook")}
            className={`min-h-[42px] px-2 rounded-lg font-display font-bold text-xs flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors ${
              activeTab === "ebook"
                ? "bg-white dark:bg-slate-700 text-emerald-900 dark:text-amber-100 shadow-sm"
                : "text-amber-950/80 dark:text-slate-300"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 shrink-0" />
            <span>Cerita</span>
          </button>

          <button
            type="button"
            onClick={() => handleSwitchTab("moral")}
            className={`min-h-[42px] px-2 rounded-lg font-display font-bold text-xs flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors ${
              activeTab === "moral"
                ? "bg-white dark:bg-slate-700 text-emerald-900 dark:text-amber-100 shadow-sm"
                : "text-amber-950/80 dark:text-slate-300"
            }`}
          >
            <Heart className="w-3.5 h-3.5 shrink-0" />
            <span>Pesan Moral</span>
          </button>

          <button
            type="button"
            onClick={() => handleSwitchTab("quiz")}
            className={`min-h-[42px] px-2 rounded-lg font-display font-bold text-xs flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors ${
              activeTab === "quiz"
                ? "bg-white dark:bg-slate-700 text-emerald-900 dark:text-amber-100 shadow-sm"
                : "text-amber-950/80 dark:text-slate-300"
            }`}
          >
            <Star className="w-3.5 h-3.5 shrink-0" />
            <span>Kuis Ceria</span>
          </button>
        </nav>
        )}

        {activeTab === "ebook" && (
          <BookReader
            currentPage={currentPage}
            turnDirection={turnDirection}
            isSpeaking={isSpeaking}
            activeSentenceIdx={activeSentenceIdx}
            autoPlay={autoPlay}
            ambienceEnabled={ambienceEnabled}
            activeAmbienceScene={activeAmbienceScene}
            isFullscreen={isFullscreen}
            onSelectPage={(idx) => goToPage(idx)}
            onPrevPage={handlePrevPage}
            onNextPage={handleNextPage}
            onToggleNarration={handleToggleNarration}
            onReplayPage={() => speakPageAtIndex(currentPage)}
            onToggleAutoPlay={handleToggleAutoPlay}
            onToggleAmbience={handleToggleAmbience}
            onGreetCharacter={handleGreetCharacter}
          />
        )}

        {activeTab === "moral" && (
          <MoralSection
            onSpeakMoral={handleSpeakMoral}
            onGoToQuiz={() => handleSwitchTab("quiz")}
          />
        )}

        {activeTab === "quiz" && (
          <QuizSection
            onSpeakText={handleShortSpeak}
            onBackToStory={() => handleSwitchTab("ebook")}
          />
        )}
      </main>

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        isDark={isDark}
        onToggleDark={handleToggleDark}
        isFullscreen={isFullscreen}
        onToggleFullscreen={handleToggleFullscreen}
        textScale={textScale}
        onChangeTextScale={setTextScale}
        voiceSettings={voiceSettings}
        onChangeVoiceSettings={handleVoiceSettingsChange}
        ambienceEnabled={ambienceEnabled}
        onToggleAmbience={handleToggleAmbience}
        ambienceMode={ambienceMode}
        onChangeAmbienceMode={handleChangeAmbienceMode}
        ambienceVolume={ambienceVolume}
        onChangeAmbienceVolume={handleChangeAmbienceVolume}
        voices={voices}
        onTestVoice={() =>
          handleShortSpeak(
            "Halo sahabat kecil, mari kita dengarkan kisah Kiko di Hutan Pelangi dengan suara yang lembut dan hangat.",
            0.04
          )
        }
      />
    </div>
  );
}
