import { useState } from "react";
import { ArrowRight, BookOpen, CheckCircle2, RotateCcw, Trophy, Volume2, XCircle } from "lucide-react";
import { QUIZ_QUESTIONS } from "../data/ebookData";

interface QuizSectionProps {
  onSpeakText: (text: string, pitchBoost?: number) => void;
  onBackToStory: () => void;
}

export function QuizSection({ onSpeakText, onBackToStory }: QuizSectionProps) {
  const [quizIndex, setQuizIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  const [studentName, setStudentName] = useState("");

  const currentQuestion = QUIZ_QUESTIONS[quizIndex];
  const letters = ["A", "B", "C"];
  const answered = selectedIdx !== null;
  const isCorrect = answered && selectedIdx === currentQuestion.correctIndex;

  const handleSelectOption = (idx: number) => {
    if (answered) return;
    setSelectedIdx(idx);
    if (idx === currentQuestion.correctIndex) {
      setScore((prev) => prev + 1);
    }
    onSpeakText(currentQuestion.explanation, 0.05);
  };

  const handleSpeakQuestion = () => {
    const fullText = `${currentQuestion.question}. Pilihan A: ${currentQuestion.options[0]}. Pilihan B: ${currentQuestion.options[1]}. Pilihan C: ${currentQuestion.options[2]}.`;
    onSpeakText(fullText, 0.04);
  };

  const handleNext = () => {
    if (quizIndex < QUIZ_QUESTIONS.length - 1) {
      setQuizIndex((prev) => prev + 1);
      setSelectedIdx(null);
    } else {
      setFinished(true);
      onSpeakText(
        `Selamat! Kamu berhasil menjawab benar ${score} dari ${QUIZ_QUESTIONS.length} pertanyaan. Kamu adalah Sahabat Baik Hutan Pelangi!`,
        0.06
      );
    }
  };

  const handleReset = () => {
    setQuizIndex(0);
    setScore(0);
    setSelectedIdx(null);
    setFinished(false);
  };

  return (
    <section
      aria-label="Kuis Ceria Hutan Pelangi"
      className="w-full max-w-[min(96vw,1080px)] mx-auto"
    >
      <div className="book-paper rounded-2xl sm:rounded-3xl p-5 sm:p-8 2xl:p-10 shadow-xl border-2 sm:border-4 border-amber-200/90 dark:border-slate-700/80 transition-colors">
        {!finished ? (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-amber-200/80 dark:border-slate-700/80 mb-5">
              <div>
                <p className="text-xs sm:text-sm font-bold text-amber-800 dark:text-amber-300 tabular-nums">
                  Pertanyaan {quizIndex + 1} dari {QUIZ_QUESTIONS.length}
                </p>
                <h1 className="font-display font-bold text-xl sm:text-2xl 2xl:text-3xl text-emerald-950 dark:text-amber-100 mt-0.5">
                  Kuis Ceria Hutan Pelangi
                </h1>
              </div>

              <button
                type="button"
                onClick={handleSpeakQuestion}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-sky-100 hover:bg-sky-200 dark:bg-sky-950/50 dark:hover:bg-sky-900/60 text-sky-900 dark:text-sky-200 border border-sky-200 dark:border-sky-800/70 font-bold text-xs sm:text-sm 2xl:text-base flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                <Volume2 className="w-4 h-4 shrink-0" />
                <span>Bacakan Soal</span>
              </button>
            </div>

            <div className="bg-amber-50/90 dark:bg-slate-800/80 border border-amber-200 dark:border-slate-700 rounded-2xl p-4 sm:p-6 mb-5">
              <p className="font-display font-bold text-lg sm:text-xl 2xl:text-2xl text-slate-900 dark:text-amber-50 leading-snug">
                {currentQuestion.question}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {currentQuestion.options.map((opt, idx) => {
                const isOptionCorrect = idx === currentQuestion.correctIndex;
                const isChosenWrong = answered && idx === selectedIdx && !isCorrect;

                let btnStyle =
                  "bg-white hover:bg-amber-50 border-amber-200 text-slate-800 dark:bg-slate-800/90 dark:hover:bg-slate-700 dark:border-slate-700 dark:text-slate-100";
                let badgeStyle =
                  "bg-amber-100 text-amber-900 dark:bg-slate-700 dark:text-amber-200";

                if (answered && isOptionCorrect) {
                  btnStyle =
                    "bg-emerald-100 border-emerald-500 text-emerald-950 dark:bg-emerald-950/60 dark:border-emerald-500 dark:text-emerald-100";
                  badgeStyle =
                    "bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-950";
                } else if (isChosenWrong) {
                  btnStyle =
                    "bg-rose-100 border-rose-400 text-rose-950 dark:bg-rose-950/50 dark:border-rose-500 dark:text-rose-100";
                  badgeStyle = "bg-rose-600 text-white";
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={answered}
                    onClick={() => handleSelectOption(idx)}
                    className={`w-full min-h-[52px] text-left p-4 rounded-2xl border-2 font-bold text-sm sm:text-base 2xl:text-lg flex items-center gap-3.5 transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${btnStyle}`}
                  >
                    <span
                      className={`w-8 h-8 2xl:w-10 2xl:h-10 rounded-xl font-display font-bold flex items-center justify-center shrink-0 tabular-nums ${badgeStyle}`}
                    >
                      {letters[idx]}
                    </span>
                    <span className="flex-1">{opt}</span>
                    {answered && isOptionCorrect && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                    )}
                    {isChosenWrong && (
                      <XCircle className="w-5 h-5 text-rose-700 dark:text-rose-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {answered && (
              <div
                role="status"
                className={`mt-5 p-4 rounded-2xl border font-bold text-sm sm:text-base 2xl:text-lg flex items-start gap-2.5 ${
                  isCorrect
                    ? "bg-emerald-50 border-emerald-300 text-emerald-950 dark:bg-emerald-950/45 dark:border-emerald-700 dark:text-emerald-100"
                    : "bg-amber-50 border-amber-300 text-amber-950 dark:bg-amber-950/40 dark:border-amber-700 dark:text-amber-100"
                }`}
              >
                {isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                )}
                <span>
                  {isCorrect ? "Benar! " : "Hampir tepat! "}
                  {currentQuestion.explanation}
                </span>
              </div>
            )}

            {answered && (
              <div className="mt-6 flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="min-h-[48px] 2xl:min-h-[54px] px-6 py-3 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white font-display font-bold text-sm sm:text-base 2xl:text-lg shadow-sm inline-flex items-center gap-2 whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <span>
                    {quizIndex === QUIZ_QUESTIONS.length - 1
                      ? "Lihat Hasil & Sertifikat"
                      : "Pertanyaan Selanjutnya"}
                  </span>
                  <ArrowRight className="w-4 h-4 2xl:w-5 2xl:h-5 shrink-0" />
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-300 mb-3">
              <Trophy className="w-10 h-10" />
            </div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl 2xl:text-4xl text-emerald-950 dark:text-amber-100">
              Hebat Sekali, Sahabat Kiko!
            </h1>
            <p className="text-base sm:text-lg 2xl:text-xl font-bold text-amber-800 dark:text-amber-300 mt-1 tabular-nums">
              Kamu menjawab benar {score} dari {QUIZ_QUESTIONS.length} pertanyaan.
            </p>

            {/* Interactive Certificate */}
            <div className="mt-6 max-w-xl mx-auto bg-gradient-to-br from-amber-50 via-white to-emerald-50 dark:from-slate-800 dark:via-slate-900 dark:to-emerald-950/40 border-4 border-double border-amber-400 dark:border-amber-500/50 rounded-3xl p-6 sm:p-8 shadow-md">
              <p className="text-xs font-bold tracking-wider uppercase text-amber-800 dark:text-amber-300">
                Sertifikat Penghargaan
              </p>
              <h2 className="font-display font-bold text-xl sm:text-2xl text-emerald-950 dark:text-amber-100 mt-1">
                Sahabat Baik Hutan Pelangi
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-2">
                Diberikan dengan bangga kepada:
              </p>

              <label htmlFor="studentNameInput" className="sr-only">
                Ketik nama lengkap
              </label>
              <input
                id="studentNameInput"
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Ketik namamu di sini..."
                className="mt-2.5 w-full max-w-xs text-center font-display font-bold text-lg sm:text-xl text-emerald-950 dark:text-amber-100 bg-amber-100/75 dark:bg-slate-800 border-b-2 border-amber-500 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500 placeholder:text-slate-400 dark:placeholder:text-slate-500"
              />

              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-semibold mt-4 leading-relaxed">
                Telah menyelesaikan e-book <strong>“Kiko dan Telinga Istimewanya”</strong> serta
                belajar untuk selalu menghargai perbedaan, menyayangi teman, dan bekerja sama.
              </p>
              <div className="mt-4 flex justify-center gap-3 text-2xl" aria-hidden="true">
                <span>🐰</span>
                <span>🦌</span>
                <span>🐒</span>
                <span>🐿️</span>
                <span>🦉</span>
                <span>🐦</span>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={handleReset}
                className="min-h-[46px] px-5 py-2.5 rounded-xl bg-amber-100 hover:bg-amber-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-amber-950 dark:text-amber-100 font-display font-bold text-sm sm:text-base inline-flex items-center gap-2 whitespace-nowrap transition-colors"
              >
                <RotateCcw className="w-4 h-4 shrink-0" />
                <span>Ulangi Kuis</span>
              </button>
              <button
                type="button"
                onClick={onBackToStory}
                className="min-h-[46px] px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-display font-bold text-sm sm:text-base shadow-sm inline-flex items-center gap-2 whitespace-nowrap transition-colors"
              >
                <BookOpen className="w-4 h-4 shrink-0" />
                <span>Kembali ke Buku Cerita</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
