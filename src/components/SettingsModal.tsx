import { CloudRain, Maximize2, Minimize2, Moon, MoonStar, Sparkles, Sun, Trees, Volume2, X } from "lucide-react";
import { AmbienceMode, VoiceSettings } from "../utils/soundEngine";

export type TextScaleOption = 0.9 | 1 | 1.15 | 1.3;

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  isDark: boolean;
  onToggleDark: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  textScale: TextScaleOption;
  onChangeTextScale: (scale: TextScaleOption) => void;
  voiceSettings: VoiceSettings;
  onChangeVoiceSettings: (next: VoiceSettings) => void;
  ambienceEnabled: boolean;
  onToggleAmbience: () => void;
  ambienceMode: AmbienceMode;
  onChangeAmbienceMode: (mode: AmbienceMode) => void;
  ambienceVolume: number;
  onChangeAmbienceVolume: (vol: number) => void;
  voices: SpeechSynthesisVoice[];
  onTestVoice: () => void;
}

const SCALE_OPTIONS: { label: string; value: TextScaleOption }[] = [
  { label: "Kecil", value: 0.9 },
  { label: "Otomatis", value: 1 },
  { label: "Besar", value: 1.15 },
  { label: "PID Ekstra", value: 1.3 }
];

const AMBIENCE_OPTIONS: { label: string; value: AmbienceMode; icon: "auto" | "forest" | "rain" | "evening" }[] = [
  { label: "Otomatis", value: "auto", icon: "auto" },
  { label: "Burung Hutan", value: "forest", icon: "forest" },
  { label: "Hujan Hutan", value: "rain", icon: "rain" },
  { label: "Senja Hutan", value: "evening", icon: "evening" }
];

export function SettingsModal({
  open,
  onClose,
  isDark,
  onToggleDark,
  isFullscreen,
  onToggleFullscreen,
  textScale,
  onChangeTextScale,
  voiceSettings,
  onChangeVoiceSettings,
  ambienceEnabled,
  onToggleAmbience,
  ambienceMode,
  onChangeAmbienceMode,
  ambienceVolume,
  onChangeAmbienceVolume,
  voices,
  onTestVoice
}: SettingsModalProps) {
  if (!open) return null;

  const rateLabel =
    voiceSettings.voiceRate <= 0.82
      ? "Perlahan"
      : voiceSettings.voiceRate <= 0.96
      ? "Lembut"
      : "Ceria";

  const pitchLabel =
    voiceSettings.voicePitch <= 1.0
      ? "Tenang"
      : voiceSettings.voicePitch <= 1.18
      ? "Hangat"
      : "Ceria Anak";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settingsModalTitle"
      className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl border-2 border-amber-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 max-h-[90dvh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
          <h2 id="settingsModalTitle" className="font-display font-bold text-lg sm:text-xl text-emerald-950 dark:text-amber-100">
            Pengaturan Tampilan &amp; Suara
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengaturan"
            className="min-w-[36px] min-h-[36px] rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-5">
          {/* Eye-Comfort Theme Switch */}
          <div>
            <p className="text-xs font-bold text-slate-600 dark:text-slate-400 mb-2">
              Mode Kenyamanan Mata
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => isDark && onToggleDark()}
                className={`min-h-[44px] px-3 py-2 rounded-xl border text-sm font-bold flex items-center justify-center gap-2 transition-colors ${
                  !isDark
                    ? "bg-amber-100 border-amber-400 text-amber-950"
                    : "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700"
                }`}
              >
                <Sun className="w-4 h-4" />
                <span>Mode Siang</span>
              </button>
              <button
                type="button"
                onClick={() => !isDark && onToggleDark()}
                className={`min-h-[44px] px-3 py-2 rounded-xl border text-sm font-bold flex items-center justify-center gap-2 transition-colors ${
                  isDark
                    ? "bg-amber-500/20 border-amber-400/60 text-amber-200"
                    : "bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <Moon className="w-4 h-4" />
                <span>Mode Malam</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onToggleFullscreen}
              aria-pressed={isFullscreen}
              className={`mt-2 w-full min-h-[44px] px-3 py-2 rounded-xl border text-sm font-bold flex items-center justify-center gap-2 transition-colors ${
                isFullscreen
                  ? "bg-amber-500 border-amber-600 text-white"
                  : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:border-slate-700 dark:text-slate-200"
              }`}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              <span>{isFullscreen ? "Keluar Mode Fullscreen" : "Aktifkan Mode Fullscreen (Layar Penuh)"}</span>
            </button>
          </div>

          {/* Fluid Text Scale for HP / Tablet / PID */}
          <div>
            <p className="text-xs font-bold text-slate-600 dark:text-slate-400 mb-2">
              Skala Ukuran Teks Cerita
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {SCALE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChangeTextScale(opt.value)}
                  className={`min-h-[40px] px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-colors whitespace-nowrap ${
                    textScale === opt.value
                      ? "bg-emerald-700 border-emerald-700 text-white dark:bg-emerald-600 dark:border-emerald-600"
                      : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:border-slate-700 dark:text-slate-300"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Voice Selector */}
          <div>
            <label
              htmlFor="voiceSelect"
              className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5"
            >
              Pilihan Suara Tersedia
            </label>
            <select
              id="voiceSelect"
              value={voiceSettings.selectedVoiceURI}
              onChange={(e) =>
                onChangeVoiceSettings({ ...voiceSettings, selectedVoiceURI: e.target.value })
              }
              className="w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-600"
            >
              <option value="">Otomatis (Bahasa Indonesia Lembut)</option>
              {voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>

          {/* Speech Rate */}
          <div>
            <div className="flex justify-between text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
              <label htmlFor="rateSlider">Kecepatan Bercerita</label>
              <span className="text-emerald-700 dark:text-emerald-400 tabular-nums">
                {rateLabel} ({voiceSettings.voiceRate.toFixed(2)}x)
              </span>
            </div>
            <input
              id="rateSlider"
              type="range"
              min="0.7"
              max="1.15"
              step="0.03"
              value={voiceSettings.voiceRate}
              onChange={(e) =>
                onChangeVoiceSettings({
                  ...voiceSettings,
                  voiceRate: parseFloat(e.target.value)
                })
              }
              className="w-full accent-emerald-600"
            />
          </div>

          {/* Speech Pitch */}
          <div>
            <div className="flex justify-between text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
              <label htmlFor="pitchSlider">Kelembutan Nada (Pitch)</label>
              <span className="text-emerald-700 dark:text-emerald-400 tabular-nums">
                {pitchLabel} ({voiceSettings.voicePitch.toFixed(2)})
              </span>
            </div>
            <input
              id="pitchSlider"
              type="range"
              min="0.85"
              max="1.35"
              step="0.03"
              value={voiceSettings.voicePitch}
              onChange={(e) =>
                onChangeVoiceSettings({
                  ...voiceSettings,
                  voicePitch: parseFloat(e.target.value)
                })
              }
              className="w-full accent-amber-500"
            />
          </div>

          {/* BGM Volume */}
          <div>
            <div className="flex justify-between text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
              <label htmlFor="bgmVolSlider">Volume Musik Latar</label>
              <span className="text-emerald-700 dark:text-emerald-400 tabular-nums">
                {Math.round(voiceSettings.bgmVolume * 100)}%
              </span>
            </div>
            <input
              id="bgmVolSlider"
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={voiceSettings.bgmVolume}
              onChange={(e) =>
                onChangeVoiceSettings({
                  ...voiceSettings,
                  bgmVolume: parseFloat(e.target.value)
                })
              }
              className="w-full accent-emerald-600"
            />
          </div>

          {/* Environmental Soundscape Layer */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-slate-600 dark:text-slate-400">
                  Efek Suara Lingkungan (Bersamaan dengan Narasi)
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Kicauan burung, angin hutan, atau rintik hujan lembut.
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleAmbience}
                aria-pressed={ambienceEnabled}
                className={`min-h-[36px] px-3 rounded-xl border text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                  ambienceEnabled
                    ? "bg-emerald-700 border-emerald-700 text-white dark:bg-emerald-600 dark:border-emerald-600"
                    : "bg-slate-100 border-slate-300 text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300"
                }`}
              >
                {ambienceEnabled ? "Aktif" : "Nonaktif"}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {AMBIENCE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChangeAmbienceMode(opt.value)}
                  className={`min-h-[38px] px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors ${
                    ambienceMode === opt.value
                      ? "bg-sky-100 border-sky-400 text-sky-950 dark:bg-sky-900/50 dark:border-sky-500 dark:text-sky-100"
                      : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:border-slate-700 dark:text-slate-300"
                  }`}
                >
                  {opt.icon === "auto" && <Sparkles className="w-3.5 h-3.5 shrink-0" />}
                  {opt.icon === "forest" && <Trees className="w-3.5 h-3.5 shrink-0" />}
                  {opt.icon === "rain" && <CloudRain className="w-3.5 h-3.5 shrink-0" />}
                  {opt.icon === "evening" && <MoonStar className="w-3.5 h-3.5 shrink-0" />}
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                <label htmlFor="ambienceVolSlider">Volume Efek Lingkungan</label>
                <span className="text-sky-700 dark:text-sky-400 tabular-nums">
                  {Math.round(ambienceVolume * 100)}%
                </span>
              </div>
              <input
                id="ambienceVolSlider"
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={ambienceVolume}
                onChange={(e) => onChangeAmbienceVolume(parseFloat(e.target.value))}
                className="w-full accent-sky-600"
              />
            </div>
          </div>

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={onTestVoice}
              className="flex-1 min-h-[44px] py-2.5 px-4 rounded-xl bg-amber-100 hover:bg-amber-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-amber-950 dark:text-amber-200 font-display font-bold text-sm flex items-center justify-center gap-1.5"
            >
              <Volume2 className="w-4 h-4 shrink-0" />
              <span>Tes Suara</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[44px] py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-display font-bold text-sm"
            >
              Selesai
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
