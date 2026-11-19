import { useMemo } from "react";
import { CheckCircle2, Clock, Hash } from "lucide-react";

interface NumberBoardProps {
  announcedNumbers: number[];
}

function NumberBoard({ announcedNumbers }: NumberBoardProps) {
  const announcedSet = useMemo(
    () => new Set(announcedNumbers),
    [announcedNumbers]
  );

  const remainingNumbers = useMemo(
    () =>
      Array.from({ length: 90 }, (_, index) => index + 1).filter(
        (number) => !announcedSet.has(number)
      ),
    [announcedSet]
  );

  const progress = (announcedNumbers.length / 90) * 100;

  return (
    <section className="rounded-2xl border border-white/10 bg-[#151C30] p-5 sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-[#F5C451]">
            <Hash size={18} />
            <span className="text-xs font-semibold uppercase tracking-wider">
              Live Number Board
            </span>
          </div>
          <h2 className="mt-2 text-xl font-bold">Numbers 1–90</h2>
          <p className="mt-1 text-xs text-slate-400">
            Track every number announced during the game.
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
          <p className="text-xs text-slate-400">Numbers called</p>
          <p className="mt-1 text-2xl font-bold text-[#F5C451]">
            {announcedNumbers.length}
            <span className="text-sm font-medium text-slate-500"> / 90</span>
          </p>
        </div>
      </div>

      {/* Progress */}
      <div className="mt-6">
        <div className="mb-2 flex justify-between text-xs">
          <span className="text-slate-400">Game progress</span>
          <span className="font-semibold text-[#F5C451]">
            {Math.round(progress)}%
          </span>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-[#0B1020]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#7957D5] to-[#F5C451] transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Legend */}
      <div className="my-6 flex flex-wrap gap-5 text-xs">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded bg-[#F5C451]" />
          <span className="text-slate-300">Announced ({announcedNumbers.length})</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded border border-white/20 bg-[#202940]" />
          <span className="text-slate-300">Remaining ({remainingNumbers.length})</span>
        </div>
      </div>

      {/* Number grid */}
      <div className="grid grid-cols-6 gap-2 sm:grid-cols-9 md:grid-cols-10 lg:grid-cols-9 xl:grid-cols-10">
        {Array.from({ length: 90 }, (_, index) => index + 1).map((number) => {
          const isAnnounced = announcedSet.has(number);

          return (
            <div
              key={number}
              aria-label={`Number ${number}, ${
                isAnnounced ? "announced" : "remaining"
              }`}
              className={`flex aspect-square items-center justify-center rounded-lg border text-sm font-bold transition-all duration-300 ${
                isAnnounced
                  ? "scale-[1.02] border-[#F5C451] bg-[#F5C451] text-[#10172A] shadow-md shadow-[#F5C451]/10"
                  : "border-white/10 bg-[#202940] text-slate-400"
              }`}
            >
              {isAnnounced ? (
                <span className="flex items-center gap-0.5">
                  {number}
                  <CheckCircle2 size={11} />
                </span>
              ) : (
                number
              )}
            </div>
          );
        })}
      </div>

      {/* Remaining summary */}
      <div className="mt-6 flex items-center gap-3 rounded-xl border border-white/10 bg-[#0B1020]/60 p-4">
        <Clock className="shrink-0 text-slate-400" size={20} />
        <div>
          <p className="text-sm font-semibold">
            {remainingNumbers.length} numbers remaining
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {remainingNumbers.length === 90
              ? "Waiting for the first announcement."
              : remainingNumbers.length === 0
                ? "All 90 numbers have been announced."
                : "Keep watching the board for the next announcement."}
          </p>
        </div>
      </div>
    </section>
  );
}

export default NumberBoard;

