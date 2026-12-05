import { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  CloudRain,
  ImageOff,
  Lightbulb,
  MoonStar,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Trees,
  Volume2,
  X
} from "lucide-react";
import { CharacterLine, STORY_PAGES } from "../data/ebookData";
import { AmbienceScene, getAmbienceSceneLabel } from "../utils/soundEngine";

interface BookReaderProps {
  currentPage: number;
  turnDirection: "next" | "prev" | null;
  isSpeaking: boolean;
  activeSentenceIdx: number | null;
  autoPlay: boolean;
  ambienceEnabled: boolean;
  activeAmbienceScene: AmbienceScene;
  isFullscreen?: boolean;
  onSelectPage: (idx: number) => void;
  onPrevPage: () => void;
  onNextPage: () => void;
  onToggleNarration: () => void;
  onReplayPage: () => void;
  onToggleAutoPlay: () => void;
  onToggleAmbience: () => void;
  onGreetCharacter: (char: CharacterLine) => void;
}

export function BookReader({
  currentPage,
  turnDirection,
  isSpeaking,
  activeSentenceIdx,
  autoPlay,
  ambienceEnabled,
  activeAmbienceScene,
  isFullscreen = false,
  onSelectPage,
  onPrevPage,
  onNextPage,
  onToggleNarration,
  onReplayPage,
  onToggleAutoPlay,
  onToggleAmbience,
  onGreetCharacter
}: BookReaderProps) {
  const pageData = STORY_PAGES[currentPage];
  const [activeBubble, setActiveBubble] = useState<CharacterLine | null>(null);
  const [imgErrorPage, setImgErrorPage] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);
  const prevPageRef = useRef<number>(currentPage);
  const [flipState, setFlipState] = useState<{
    fromIdx: number;
    toIdx: number;
    direction: "next" | "prev";
    id: number;
  } | null>(null);

  // Preload adjacent illustrations so 3D flip faces render instantly without flicker
  useEffect(() => {
    [currentPage - 1, currentPage + 1].forEach((idx) => {
      const target = STORY_PAGES[idx];
      if (target) {
        const img = new Image();
        img.src = target.imageSrc;
      }
    });
  }, [currentPage]);

  // Trigger 3D physical page-flip animation whenever currentPage changes
  useEffect(() => {
    const prevIdx = prevPageRef.current;
    if (prevIdx !== currentPage) {
      const dir: "next" | "prev" =
        turnDirection || (currentPage > prevIdx ? "next" : "prev");
      const id = Date.now();
      setFlipState({ fromIdx: prevIdx, toIdx: currentPage, direction: dir, id });
      prevPageRef.current = currentPage;

      const timer = window.setTimeout(() => {
        setFlipState((curr) => (curr && curr.id === id ? null : curr));
      }, 630);

      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [currentPage, turnDirection]);

  const handlePageSelect = (idx: number) => {
    setActiveBubble(null);
    onSelectPage(idx);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = endX - touchStartX.current;
    touchStartX.current = null;

    if (Math.abs(diff) > 55) {
      setActiveBubble(null);
      if (diff < 0 && currentPage < STORY_PAGES.length - 1) {
        onNextPage();
      } else if (diff > 0 && currentPage > 0) {
        onPrevPage();
      }
    }
  };

  const handleCharacterClick = (char: CharacterLine) => {
    setActiveBubble(char);
    onGreetCharacter(char);
  };

  const isLastPage = currentPage === STORY_PAGES.length - 1;
  const mobileTurnClass = flipState
    ? flipState.direction === "next"
      ? "animate-turn-next"
      : "animate-turn-prev"
    : "";

  return (
    <section
      aria-label="Pembaca Cerita E-Book"
      className="w-full flex flex-col items-center gap-3 sm:gap-4 2xl:gap-5"
    >
      {/* Open Storybook Frame: Fluidly scales from Mobile to Tablet to 4K PID */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className={`w-full rounded-2xl sm:rounded-3xl bg-amber-800/90 dark:bg-slate-800/95 p-1.5 sm:p-3 2xl:p-4 shadow-xl border-2 sm:border-4 border-amber-900/35 dark:border-slate-700/80 transition-colors ${
          isFullscreen ? "max-w-[min(98vw,1860px)]" : "max-w-[min(96vw,1660px)]"
        } ${mobileTurnClass}`}
      >
        <div className="relative grid grid-cols-1 min-[900px]:grid-cols-12 rounded-xl sm:rounded-2xl overflow-hidden bg-[#FFFDF7] dark:bg-[#1B232C] border border-amber-200/70 dark:border-slate-700/60">
          {/* LEFT PAGE: Interactive Story Illustration */}
          <div className="min-[900px]:col-span-6 book-paper book-left-spine p-3 sm:p-5 2xl:p-7 flex flex-col justify-between gap-3 border-b min-[900px]:border-b-0 min-[900px]:border-r border-amber-200/80 dark:border-slate-700/80">
            {/* Top Page Caption (Zero-Pill Typography) */}
            <div className="flex items-center justify-between gap-2 text-xs sm:text-sm 2xl:text-base">
              <span className="font-display font-semibold text-emerald-800 dark:text-emerald-300 truncate">
                {pageData.sceneBadge}
              </span>
              <span className="font-semibold text-amber-800/90 dark:text-amber-300/90 flex items-center gap-1 whitespace-nowrap shrink-0">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>Ketuk tokoh di bawah</span>
              </span>
            </div>

            {/* Illustration Stage (3:4 aspect ratio, height-aware for HP/Tablet/PID) */}
            <div
              className={`relative mx-auto w-full max-w-[330px] sm:max-w-[390px] min-[900px]:max-w-[min(42vw,520px)] 2xl:max-w-[min(38vw,620px)] aspect-[3/4] rounded-xl sm:rounded-2xl overflow-hidden border-2 sm:border-4 border-white dark:border-slate-700 shadow-md bg-amber-50 dark:bg-slate-800 ${
                isFullscreen
                  ? "max-h-[54dvh] min-[900px]:max-h-[75dvh]"
                  : "max-h-[46dvh] min-[900px]:max-h-[64dvh]"
              }`}
            >
              {imgErrorPage === pageData.page ? (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-b from-amber-50 to-emerald-50 dark:from-slate-800 dark:to-slate-900">
                  <ImageOff className="w-10 h-10 text-amber-600 dark:text-amber-400 mb-2" />
                  <p className="font-display font-bold text-base text-emerald-900 dark:text-amber-100">
                    Ilustrasi Halaman {pageData.page}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                    {pageData.heading}
                  </p>
                </div>
              ) : (
                <img
                  src={pageData.imageSrc}
                  alt={`Ilustrasi ${pageData.heading}`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgErrorPage(pageData.page)}
                  className="w-full h-full object-cover select-none transition-all duration-300 dark:brightness-[0.88] dark:contrast-[0.98]"
                />
              )}

              {/* Subtle Eye-Comfort Vignette in Night Mode */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 dark:bg-amber-950/10"
              />

              {/* Character Greeting Speech Bubble */}
              {activeBubble && (
                <div
                  role="status"
                  className="absolute bottom-2.5 left-2.5 right-2.5 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-xl sm:rounded-2xl p-3 shadow-lg border border-amber-300 dark:border-amber-500/40 z-20"
                >
                  <div className="flex items-start gap-2.5">
                    <span className="text-2xl shrink-0" aria-hidden="true">
                      {activeBubble.emoji}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="font-display font-bold text-sm 2xl:text-base text-emerald-900 dark:text-amber-200">
                        {activeBubble.name}
                      </p>
                      <p className="text-xs sm:text-sm 2xl:text-base text-slate-700 dark:text-slate-200 font-semibold leading-snug mt-0.5">
                        {activeBubble.line}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveBubble(null)}
                      aria-label="Tutup balon sapaan"
                      className="min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Interactive Character Hotbar */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
              {pageData.characters.map((char) => {
                const isSelected = activeBubble?.name === char.name;
                return (
                  <button
                    key={char.name}
                    type="button"
                    onClick={() => handleCharacterClick(char)}
                    className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs sm:text-sm 2xl:text-base font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                      isSelected
                        ? "bg-amber-100 border-amber-400 text-amber-950 dark:bg-amber-500/20 dark:border-amber-400/60 dark:text-amber-100"
                        : "bg-white/90 hover:bg-amber-50 border-amber-200/90 text-slate-700 dark:bg-slate-800/90 dark:hover:bg-slate-700 dark:border-slate-700 dark:text-slate-200"
                    }`}
                  >
                    <span aria-hidden="true">{char.emoji}</span>
                    <span>{char.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* RIGHT PAGE: Narrative Text, Reflection & Voice Controls */}
          <div className="min-[900px]:col-span-6 book-paper book-right-spine p-4 sm:p-6 min-[900px]:p-7 2xl:p-10 flex flex-col justify-between gap-4 sm:gap-5">
            {/* Page Info Header (Clean Unboxed Metadata + Tabular Numerals) */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-amber-200/80 dark:border-slate-700/80">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 2xl:w-11 2xl:h-11 rounded-xl bg-amber-500 dark:bg-amber-600 text-white font-display font-bold flex items-center justify-center text-sm 2xl:text-lg tabular-nums shrink-0 shadow-sm">
                  {pageData.page}
                </span>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm 2xl:text-base font-bold text-amber-800 dark:text-amber-300 tabular-nums truncate">
                    {pageData.chapterLabel}
                  </p>
                  <p className="text-xs 2xl:text-sm text-slate-600 dark:text-slate-400 font-semibold truncate">
                    {pageData.moodLabel}
                  </p>
                </div>
              </div>

              {isSpeaking && (
                <div
                  role="status"
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-100/90 dark:bg-amber-500/20 border border-amber-300 dark:border-amber-500/40 text-amber-950 dark:text-amber-200 text-xs sm:text-sm font-bold shrink-0"
                >
                  <div className="flex items-end gap-0.5 h-3.5" aria-hidden="true">
                    <span className="w-1 h-full bg-amber-600 dark:bg-amber-400 rounded-full wave-bar" />
                    <span className="w-1 h-full bg-orange-500 dark:bg-amber-300 rounded-full wave-bar" />
                    <span className="w-1 h-full bg-amber-600 dark:bg-amber-400 rounded-full wave-bar" />
                    <span className="w-1 h-full bg-orange-500 dark:bg-amber-300 rounded-full wave-bar" />
                  </div>
                  <span>Sedang Bercerita</span>
                </div>
              )}
            </div>

            {/* Main Story Prose Area */}
            <div className="my-auto flex flex-col justify-center gap-4 2xl:gap-6">
              <h1 className="font-display font-bold reader-heading text-emerald-950 dark:text-amber-100">
                {pageData.heading}
              </h1>

              <div className="bg-amber-50/80 dark:bg-slate-800/70 border border-amber-200/90 dark:border-slate-700 rounded-2xl p-4 sm:p-5 2xl:p-7">
                <p className="reader-prose font-semibold text-slate-800 dark:text-[#EAE4D7] tracking-[0.01em]">
                  {pageData.sentences.map((sentence, sIdx) => {
                    const isActive = activeSentenceIdx === sIdx;
                    return (
                      <span
                        key={sIdx}
                        className={`inline rounded-lg px-1.5 py-0.5 transition-colors duration-200 ${
                          isActive
                            ? "bg-amber-200/90 text-amber-950 dark:bg-amber-500/30 dark:text-amber-100"
                            : ""
                        }`}
                      >
                        {sentence}{" "}
                      </span>
                    );
                  })}
                </p>
              </div>

              {/* Learning Reflection Prompt (Clean Hairline Border, No Left Accent Bar) */}
              <div className="bg-emerald-50/85 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/60 rounded-2xl p-3.5 sm:p-4 2xl:p-5 flex items-start gap-3">
                <Lightbulb
                  aria-hidden="true"
                  className="w-5 h-5 2xl:w-6 2xl:h-6 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5"
                />
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-emerald-800 dark:text-emerald-300">
                    Ayo Berpikir &amp; Belajar
                  </p>
                  <p className="reader-prompt text-emerald-950 dark:text-emerald-100/90 font-semibold mt-1">
                    {pageData.learningPrompt}
                  </p>
                </div>
              </div>
            </div>

            {/* Narration Action Controls */}
            <div className="pt-3 border-t border-amber-200/80 dark:border-slate-700/80 flex flex-wrap items-center gap-2 sm:gap-2.5">
              <button
                type="button"
                onClick={onToggleNarration}
                className="flex-1 min-w-[170px] min-h-[46px] 2xl:min-h-[54px] py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-display font-bold text-sm sm:text-base 2xl:text-lg shadow-sm transition-colors flex items-center justify-center gap-2 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                {isSpeaking ? (
                  <>
                    <Pause className="w-4 h-4 2xl:w-5 2xl:h-5 shrink-0" />
                    <span>Hentikan Suara</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4 2xl:w-5 2xl:h-5 shrink-0" />
                    <span>Dengarkan Cerita</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onReplayPage}
                title="Ulangi baca halaman ini"
                className="min-h-[46px] 2xl:min-h-[54px] px-3.5 sm:px-4 rounded-xl bg-amber-100 hover:bg-amber-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-amber-950 dark:text-amber-200 font-bold text-xs sm:text-sm 2xl:text-base border border-amber-300/80 dark:border-slate-700 transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
              >
                <RotateCcw className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">Ulangi</span>
              </button>

              <button
                type="button"
                onClick={onToggleAutoPlay}
                aria-pressed={autoPlay}
                className={`min-h-[46px] 2xl:min-h-[54px] px-3.5 sm:px-4 rounded-xl font-bold text-xs sm:text-sm 2xl:text-base border transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                  autoPlay
                    ? "bg-emerald-100 border-emerald-400 text-emerald-950 dark:bg-emerald-900/45 dark:border-emerald-600 dark:text-emerald-200"
                    : "bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:border-slate-700 dark:text-slate-300"
                }`}
              >
                <Play className="w-3.5 h-3.5 shrink-0" />
                <span>{autoPlay ? "Auto-Lanjut: Aktif" : "Auto-Lanjut"}</span>
              </button>

              <button
                type="button"
                onClick={onToggleAmbience}
                aria-pressed={ambienceEnabled}
                title={`Efek suara lingkungan (${getAmbienceSceneLabel(activeAmbienceScene)}) bersamaan dengan narasi`}
                className={`min-h-[46px] 2xl:min-h-[54px] px-3.5 sm:px-4 rounded-xl font-bold text-xs sm:text-sm 2xl:text-base border transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                  ambienceEnabled
                    ? "bg-sky-100 border-sky-400 text-sky-950 dark:bg-sky-900/45 dark:border-sky-600 dark:text-sky-200"
                    : "bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:border-slate-700 dark:text-slate-300"
                }`}
              >
                {activeAmbienceScene === "rain" ? (
                  <CloudRain className="w-4 h-4 shrink-0" />
                ) : activeAmbienceScene === "evening" ? (
                  <MoonStar className="w-4 h-4 shrink-0" />
                ) : (
                  <Trees className="w-4 h-4 shrink-0" />
                )}
                <span>
                  {ambienceEnabled
                    ? `${getAmbienceSceneLabel(activeAmbienceScene)}`
                    : "Suara Alam"}
                </span>
              </button>
            </div>
          </div>

          {/* Realistic 3D Physical Book Flip Overlay (Tablet Landscape / Desktop / PID >= 900px) */}
          {flipState && (
            <div
              key={flipState.id}
              aria-hidden="true"
              className="hidden min-[900px]:block absolute inset-0 z-30 pointer-events-none book-stage-3d"
            >
              {/* Static half covering the underlying destination opposite side until the leaf lands */}
              {flipState.direction === "next" ? (
                <div className="absolute inset-y-0 left-0 w-1/2 z-10 overflow-hidden">
                  <LeftFlipFace page={STORY_PAGES[flipState.fromIdx]} />
                </div>
              ) : (
                <div className="absolute inset-y-0 right-0 w-1/2 z-10 overflow-hidden">
                  <RightFlipFace page={STORY_PAGES[flipState.fromIdx]} />
                </div>
              )}

              {/* Subtle cast shadow on the newly revealed underlying page */}
              <div
                className={`absolute inset-y-0 w-1/2 z-10 animate-under-shadow ${
                  flipState.direction === "next"
                    ? "right-0 bg-gradient-to-r from-black/45 via-black/15 to-transparent"
                    : "left-0 bg-gradient-to-l from-black/45 via-black/15 to-transparent"
                }`}
              />

              {/* Double-sided 3D turning leaf hinged at the center spine */}
              <div
                className={`absolute inset-y-0 w-1/2 z-20 flip-leaf-3d ${
                  flipState.direction === "next"
                    ? "right-0 animate-leaf-next"
                    : "left-0 animate-leaf-prev"
                }`}
              >
                {/* Front Face of turning sheet */}
                <div className="absolute inset-0 flip-face overflow-hidden">
                  {flipState.direction === "next" ? (
                    <RightFlipFace page={STORY_PAGES[flipState.fromIdx]} />
                  ) : (
                    <LeftFlipFace page={STORY_PAGES[flipState.fromIdx]} />
                  )}
                  <div
                    className={`absolute inset-0 animate-curl-shade ${
                      flipState.direction === "next"
                        ? "bg-gradient-to-r from-black/35 via-transparent to-black/10"
                        : "bg-gradient-to-l from-black/35 via-transparent to-black/10"
                    }`}
                  />
                </div>

                {/* Back Face of turning sheet (pre-rotated 180deg) */}
                <div className="absolute inset-0 flip-face flip-face-back overflow-hidden">
                  {flipState.direction === "next" ? (
                    <LeftFlipFace page={STORY_PAGES[flipState.toIdx]} />
                  ) : (
                    <RightFlipFace page={STORY_PAGES[flipState.toIdx]} />
                  )}
                  <div
                    className={`absolute inset-0 animate-curl-shade ${
                      flipState.direction === "next"
                        ? "bg-gradient-to-l from-black/30 via-transparent to-black/10"
                        : "bg-gradient-to-r from-black/30 via-transparent to-black/10"
                    }`}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Page Navigation Bar (Adaptive across HP, Tablet, and PID) */}
      <div className="w-full max-w-[min(96vw,1660px)] bg-white/92 dark:bg-slate-900/90 backdrop-blur-md px-3 sm:px-5 py-2.5 sm:py-3 rounded-2xl shadow-sm border border-amber-200/80 dark:border-slate-800 flex flex-col min-[720px]:flex-row items-center justify-between gap-2.5 sm:gap-4 transition-colors">
        <div className="w-full min-[720px]:w-auto flex items-center justify-between gap-2 min-[720px]:contents">
          <button
            type="button"
            onClick={() => {
              setActiveBubble(null);
              onPrevPage();
            }}
            disabled={currentPage === 0}
            className="flex-1 min-[720px]:flex-initial min-h-[44px] 2xl:min-h-[52px] px-4 sm:px-5 rounded-xl bg-amber-100 hover:bg-amber-200 disabled:opacity-40 disabled:pointer-events-none dark:bg-slate-800 dark:hover:bg-slate-700 text-amber-950 dark:text-amber-100 font-display font-bold text-sm 2xl:text-base flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
          >
            <ChevronLeft className="w-4 h-4 2xl:w-5 2xl:h-5 shrink-0" />
            <span>Sebelumnya</span>
          </button>

          {/* Compact mobile counter visible only below 720px */}
          <span className="min-[720px]:hidden px-3 font-display font-bold text-sm text-slate-700 dark:text-slate-200 tabular-nums whitespace-nowrap">
            {pageData.page} / {STORY_PAGES.length}
          </span>

          <button
            type="button"
            onClick={() => {
              setActiveBubble(null);
              onNextPage();
            }}
            className="flex-1 min-[720px]:flex-initial min-[720px]:order-3 min-h-[44px] 2xl:min-h-[52px] px-4 sm:px-5 rounded-xl bg-amber-600 hover:bg-amber-700 dark:bg-amber-600 dark:hover:bg-amber-500 text-white font-display font-bold text-sm 2xl:text-base shadow-sm flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <span>{isLastPage ? "Lanjut ke Kuis" : "Berikutnya"}</span>
            <ChevronRight className="w-4 h-4 2xl:w-5 2xl:h-5 shrink-0" />
          </button>
        </div>

        {/* Page Number Jump Buttons */}
        <div
          role="navigation"
          aria-label="Pilih nomor halaman"
          className="flex flex-wrap items-center justify-center gap-1 sm:gap-1.5 min-[720px]:order-2"
        >
          {STORY_PAGES.map((p, idx) => {
            const isCurrent = idx === currentPage;
            return (
              <button
                key={p.page}
                type="button"
                onClick={() => handlePageSelect(idx)}
                aria-label={`Halaman ${p.page}: ${p.heading}`}
                aria-current={isCurrent ? "page" : undefined}
                className={`min-w-[36px] min-h-[36px] sm:min-w-[40px] sm:min-h-[40px] 2xl:min-w-[46px] 2xl:min-h-[46px] rounded-xl font-display font-bold text-xs sm:text-sm 2xl:text-base tabular-nums transition-colors flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                  isCurrent
                    ? "bg-emerald-700 dark:bg-emerald-600 text-white shadow-sm"
                    : "bg-amber-100/80 hover:bg-amber-200 text-amber-950 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200"
                }`}
              >
                {p.page}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function LeftFlipFace({ page }: { page: (typeof STORY_PAGES)[number] }) {
  return (
    <div className="w-full h-full book-paper book-left-spine p-3 sm:p-5 2xl:p-7 flex flex-col justify-between gap-3 border-r border-amber-200/80 dark:border-slate-700/80">
      <div className="flex items-center justify-between gap-2 text-xs sm:text-sm 2xl:text-base">
        <span className="font-display font-semibold text-emerald-800 dark:text-emerald-300 truncate">
          {page.sceneBadge}
        </span>
        <span className="font-semibold text-amber-800/90 dark:text-amber-300/90 flex items-center gap-1 whitespace-nowrap shrink-0">
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          <span>Ketuk tokoh di bawah</span>
        </span>
      </div>

      <div className="relative mx-auto w-full max-w-[min(42vw,520px)] 2xl:max-w-[min(38vw,620px)] aspect-[3/4] max-h-[64dvh] rounded-xl sm:rounded-2xl overflow-hidden border-2 sm:border-4 border-white dark:border-slate-700 shadow-md bg-amber-50 dark:bg-slate-800">
        <img
          src={page.imageSrc}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover select-none dark:brightness-[0.88] dark:contrast-[0.98]"
        />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
        {page.characters.map((char) => (
          <span
            key={char.name}
            className="min-h-[40px] px-3 py-1.5 rounded-xl border bg-white/90 border-amber-200/90 text-slate-700 dark:bg-slate-800/90 dark:border-slate-700 dark:text-slate-200 text-xs sm:text-sm 2xl:text-base font-bold flex items-center gap-1.5 whitespace-nowrap"
          >
            <span>{char.emoji}</span>
            <span>{char.name}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function RightFlipFace({ page }: { page: (typeof STORY_PAGES)[number] }) {
  return (
    <div className="w-full h-full book-paper book-right-spine p-4 sm:p-6 min-[900px]:p-7 2xl:p-10 flex flex-col justify-between gap-4 sm:gap-5">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-amber-200/80 dark:border-slate-700/80">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-9 h-9 2xl:w-11 2xl:h-11 rounded-xl bg-amber-500 dark:bg-amber-600 text-white font-display font-bold flex items-center justify-center text-sm 2xl:text-lg tabular-nums shrink-0 shadow-sm">
            {page.page}
          </span>
          <div className="min-w-0">
            <p className="text-xs sm:text-sm 2xl:text-base font-bold text-amber-800 dark:text-amber-300 tabular-nums truncate">
              {page.chapterLabel}
            </p>
            <p className="text-xs 2xl:text-sm text-slate-600 dark:text-slate-400 font-semibold truncate">
              {page.moodLabel}
            </p>
          </div>
        </div>
      </div>

      <div className="my-auto flex flex-col justify-center gap-4 2xl:gap-6">
        <p className="font-display font-bold reader-heading text-emerald-950 dark:text-amber-100">
          {page.heading}
        </p>
        <div className="bg-amber-50/80 dark:bg-slate-800/70 border border-amber-200/90 dark:border-slate-700 rounded-2xl p-4 sm:p-5 2xl:p-7">
          <p className="reader-prose font-semibold text-slate-800 dark:text-[#EAE4D7] tracking-[0.01em]">
            {page.sentences.join(" ")}
          </p>
        </div>
        <div className="bg-emerald-50/85 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/60 rounded-2xl p-3.5 sm:p-4 2xl:p-5 flex items-start gap-3">
          <Lightbulb className="w-5 h-5 2xl:w-6 2xl:h-6 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-bold text-emerald-800 dark:text-emerald-300">
              Ayo Berpikir &amp; Belajar
            </p>
            <p className="reader-prompt text-emerald-950 dark:text-emerald-100/90 font-semibold mt-1">
              {page.learningPrompt}
            </p>
          </div>
        </div>
      </div>

      <div className="pt-3 border-t border-amber-200/80 dark:border-slate-700/80 flex flex-wrap items-center gap-2 sm:gap-2.5">
        <div className="flex-1 min-w-[170px] min-h-[46px] 2xl:min-h-[54px] py-2.5 px-4 rounded-xl bg-emerald-700 dark:bg-emerald-600 text-white font-display font-bold text-sm sm:text-base 2xl:text-lg shadow-sm flex items-center justify-center gap-2 whitespace-nowrap">
          <Volume2 className="w-4 h-4 2xl:w-5 2xl:h-5 shrink-0" />
          <span>Dengarkan Cerita</span>
        </div>
        <div className="min-h-[46px] 2xl:min-h-[54px] px-3.5 sm:px-4 rounded-xl bg-amber-100 dark:bg-slate-800 text-amber-950 dark:text-amber-200 font-bold text-xs sm:text-sm 2xl:text-base border border-amber-300/80 dark:border-slate-700 flex items-center justify-center gap-1.5 whitespace-nowrap">
          <RotateCcw className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline">Ulangi</span>
        </div>
        <div className="min-h-[46px] 2xl:min-h-[54px] px-3.5 sm:px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs sm:text-sm 2xl:text-base border border-slate-300 dark:border-slate-700 flex items-center justify-center gap-1.5 whitespace-nowrap">
          <Play className="w-3.5 h-3.5 shrink-0" />
          <span>Auto-Lanjut</span>
        </div>
        <div className="min-h-[46px] 2xl:min-h-[54px] px-3.5 sm:px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs sm:text-sm 2xl:text-base border border-slate-300 dark:border-slate-700 flex items-center justify-center gap-1.5 whitespace-nowrap">
          <Trees className="w-4 h-4 shrink-0" />
          <span>Suara Alam</span>
        </div>
      </div>
    </div>
  );
}
