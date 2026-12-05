import { Volume2, ArrowRight } from "lucide-react";
import { MORAL_VALUES, MoralValue } from "../data/ebookData";

interface MoralSectionProps {
  onSpeakMoral: (moral: MoralValue) => void;
  onGoToQuiz: () => void;
}

export function MoralSection({ onSpeakMoral, onGoToQuiz }: MoralSectionProps) {
  return (
    <section
      aria-label="Pesan Moral dan Karakter"
      className="w-full max-w-[min(96vw,1440px)] mx-auto"
    >
      <div className="book-paper rounded-2xl sm:rounded-3xl p-5 sm:p-8 2xl:p-10 shadow-xl border-2 sm:border-4 border-amber-200/90 dark:border-slate-700/80 transition-colors">
        <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-8">
          <p className="text-xs sm:text-sm font-bold text-amber-800 dark:text-amber-300 mb-1.5">
            Pendidikan Karakter Hutan Pelangi
          </p>
          <h1 className="font-display font-bold reader-heading text-emerald-950 dark:text-amber-100">
            Pelajaran Berharga dari Kiko &amp; Sahabat
          </h1>
          <p className="text-sm sm:text-base 2xl:text-lg text-slate-600 dark:text-slate-300 font-semibold mt-2">
            Ketuk kartu di bawah ini untuk mendengarkan penjelasan lembut tentang nilai-nilai kebaikan dalam cerita.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 2xl:gap-5">
          {MORAL_VALUES.map((moral) => (
            <button
              key={moral.title}
              type="button"
              onClick={() => onSpeakMoral(moral)}
              className={`text-left p-5 2xl:p-6 rounded-2xl border ${moral.lightClass} ${moral.darkClass} shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-3xl 2xl:text-4xl" aria-hidden="true">
                  {moral.emoji}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold opacity-85">
                  <Volume2 className="w-4 h-4 shrink-0" />
                  <span>Dengarkan</span>
                </span>
              </div>

              <div>
                <h2 className="font-display font-bold text-lg 2xl:text-xl leading-snug">
                  {moral.title}
                </h2>
                <p className="text-sm 2xl:text-base font-semibold opacity-90 leading-relaxed mt-1.5">
                  {moral.desc}
                </p>
              </div>
            </button>
          ))}
        </div>

        <div className="mt-7 sm:mt-8 text-center">
          <button
            type="button"
            onClick={onGoToQuiz}
            className="min-h-[48px] 2xl:min-h-[56px] px-6 py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-display font-bold text-sm sm:text-base 2xl:text-lg shadow-sm transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            <span>Lanjut ke Kuis Ceria Hutan Pelangi</span>
            <ArrowRight className="w-4 h-4 2xl:w-5 2xl:h-5 shrink-0" />
          </button>
        </div>
      </div>
    </section>
  );
}
