import {
  BookOpen,
  Heart,
  Maximize2,
  Minimize2,
  Moon,
  Music,
  SlidersHorizontal,
  Star,
  Sun,
  Trees,
  VolumeX
} from "lucide-react";

export type AppTab = "ebook" | "moral" | "quiz";

interface HeaderBarProps {
  activeTab: AppTab;
  onSwitchTab: (tab: AppTab) => void;
  isDark: boolean;
  onToggleDark: () => void;
  bgmPlaying: boolean;
  onToggleBgm: () => void;
  ambienceEnabled: boolean;
  onToggleAmbience: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onOpenSettings: () => void;
}

export function HeaderBar({
  activeTab,
  onSwitchTab,
  isDark,
  onToggleDark,
  bgmPlaying,
  onToggleBgm,
  ambienceEnabled,
  onToggleAmbience,
  isFullscreen,
  onToggleFullscreen,
  onOpenSettings
}: HeaderBarProps) {
  return (
    <header className="w-full sticky top-0 z-30 bg-white/88 dark:bg-slate-900/90 backdrop-blur-md border-b border-amber-200/80 dark:border-slate-800 transition-colors">
      <div className="w-full max-w-[min(96vw,1660px)] mx-auto px-3 sm:px-6 h-14 sm:h-16 2xl:h-20 flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Brand Wordmark (Single Line) */}
        <button
          type="button"
          onClick={() => onSwitchTab("ebook")}
          className="flex items-center gap-2.5 text-left min-w-0 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded-lg py-1"
        >
          <span
            aria-hidden="true"
            className="w-9 h-9 sm:w-10 sm:h-10 2xl:w-11 2xl:h-11 rounded-xl bg-amber-500 text-white flex items-center justify-center text-lg sm:text-xl shrink-0 shadow-sm"
          >
            🐰
          </span>
          <span className="font-display font-bold text-base sm:text-lg 2xl:text-2xl text-emerald-900 dark:text-amber-100 whitespace-nowrap truncate max-w-[165px] sm:max-w-none">
            Kiko &amp; Telinga Istimewanya
          </span>
        </button>

        {/* Zone 2: Navigation Tabs (Desktop, Tablet & PID) */}
        <nav
          aria-label="Menu utama e-book"
          className="hidden md:flex items-center gap-1.5 p-1 rounded-xl bg-amber-100/75 dark:bg-slate-800/90 border border-amber-200/70 dark:border-slate-700/80 shrink-0"
        >
          <button
            type="button"
            onClick={() => onSwitchTab("ebook")}
            className={`min-h-[40px] px-3.5 2xl:px-5 rounded-lg font-display font-semibold text-sm 2xl:text-base whitespace-nowrap shrink-0 flex items-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
              activeTab === "ebook"
                ? "bg-white dark:bg-slate-700 text-emerald-900 dark:text-amber-100 shadow-sm"
                : "text-amber-950/80 dark:text-slate-300 hover:text-emerald-900 dark:hover:text-white"
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>Cerita</span>
          </button>

          <button
            type="button"
            onClick={() => onSwitchTab("moral")}
            className={`min-h-[40px] px-3.5 2xl:px-5 rounded-lg font-display font-semibold text-sm 2xl:text-base whitespace-nowrap shrink-0 flex items-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
              activeTab === "moral"
                ? "bg-white dark:bg-slate-700 text-emerald-900 dark:text-amber-100 shadow-sm"
                : "text-amber-950/80 dark:text-slate-300 hover:text-emerald-900 dark:hover:text-white"
            }`}
          >
            <Heart className="w-4 h-4 shrink-0" />
            <span>Pesan Moral</span>
          </button>

          <button
            type="button"
            onClick={() => onSwitchTab("quiz")}
            className={`min-h-[40px] px-3.5 2xl:px-5 rounded-lg font-display font-semibold text-sm 2xl:text-base whitespace-nowrap shrink-0 flex items-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
              activeTab === "quiz"
                ? "bg-white dark:bg-slate-700 text-emerald-900 dark:text-amber-100 shadow-sm"
                : "text-amber-950/80 dark:text-slate-300 hover:text-emerald-900 dark:hover:text-white"
            }`}
          >
            <Star className="w-4 h-4 shrink-0" />
            <span>Kuis Ceria</span>
          </button>
        </nav>

        {/* Zone 3: Reader Comfort & Audio Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Night Mode Toggle */}
          <button
            type="button"
            onClick={onToggleDark}
            aria-label={isDark ? "Aktifkan Mode Siang" : "Aktifkan Mode Malam"}
            title={isDark ? "Beralih ke Mode Siang" : "Beralih ke Mode Malam (nyaman untuk mata)"}
            className={`min-h-[40px] min-w-[40px] px-2.5 sm:px-3.5 rounded-xl border text-xs sm:text-sm 2xl:text-base font-bold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
              isDark
                ? "bg-amber-500/15 border-amber-400/40 text-amber-200 hover:bg-amber-500/25"
                : "bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200/80"
            }`}
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-slate-700" />}
            <span className="hidden lg:inline">{isDark ? "Mode Siang" : "Mode Malam"}</span>
          </button>

          {/* Environmental Soundscape Toggle */}
          <button
            type="button"
            onClick={onToggleAmbience}
            aria-label={ambienceEnabled ? "Matikan efek suara lingkungan" : "Nyalakan efek suara lingkungan"}
            aria-pressed={ambienceEnabled}
            title={ambienceEnabled ? "Suara Lingkungan Aktif" : "Aktifkan Suara Alam Hutan"}
            className={`min-h-[40px] min-w-[40px] px-2.5 sm:px-3 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
              ambienceEnabled
                ? "bg-emerald-100 border-emerald-300 text-emerald-900 dark:bg-emerald-900/40 dark:border-emerald-700 dark:text-emerald-200"
                : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700"
            }`}
          >
            <Trees className="w-4 h-4 shrink-0" />
            <span className="hidden xl:inline">{ambienceEnabled ? "Suara Alam: Aktif" : "Suara Alam"}</span>
          </button>

          {/* BGM Toggle */}
          <button
            type="button"
            onClick={onToggleBgm}
            aria-label={bgmPlaying ? "Matikan musik latar" : "Nyalakan musik latar"}
            aria-pressed={bgmPlaying}
            title={bgmPlaying ? "Musik Latar Aktif" : "Musik Latar Mati"}
            className={`min-h-[40px] min-w-[40px] px-2.5 sm:px-3 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
              bgmPlaying
                ? "bg-emerald-100 border-emerald-300 text-emerald-900 dark:bg-emerald-900/40 dark:border-emerald-700 dark:text-emerald-200"
                : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700"
            }`}
          >
            {bgmPlaying ? <Music className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span className="hidden xl:inline">{bgmPlaying ? "Musik Aktif" : "Musik"}</span>
          </button>

          {/* Voice & Font Scale Settings */}
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Pengaturan Suara dan Ukuran Teks"
            title="Atur Suara & Ukuran Teks"
            className="min-h-[40px] min-w-[40px] px-2.5 sm:px-3 rounded-xl border border-sky-200 dark:border-slate-700 bg-sky-50 hover:bg-sky-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-sky-900 dark:text-sky-200 text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span className="hidden xl:inline">Tampilan &amp; Suara</span>
          </button>

          {/* Fullscreen Toggle (HP, Tablet, Desktop & PID) */}
          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? "Keluar layar penuh" : "Aktifkan mode layar penuh"}
            aria-pressed={isFullscreen}
            title={isFullscreen ? "Keluar Layar Penuh" : "Mode Layar Penuh (Fullscreen)"}
            className={`min-h-[40px] min-w-[40px] px-2.5 sm:px-3 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
              isFullscreen
                ? "bg-amber-500 border-amber-600 text-white"
                : "border-amber-200 dark:border-slate-700 bg-amber-50 hover:bg-amber-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-amber-900 dark:text-slate-200"
            }`}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4 shrink-0" /> : <Maximize2 className="w-4 h-4 shrink-0" />}
            <span className="hidden xl:inline">{isFullscreen ? "Keluar Fullscreen" : "Fullscreen"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
