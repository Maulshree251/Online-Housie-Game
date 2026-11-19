import { Check } from "lucide-react";

export interface TambolaTicketData {
  id: string;
  rows: (number | null)[][];
}

interface TambolaTicketProps {
  ticket: TambolaTicketData;
  markedNumbers: number[];
  announcedNumbers: number[];
  onNumberClick: (number: number) => void;
  interactive?: boolean;
}

function TambolaTicket({
  ticket,
  markedNumbers,
  announcedNumbers,
  onNumberClick,
  interactive = true,
}: TambolaTicketProps) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-[#F5C451]/20 bg-[#151C30] p-3 sm:p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-xs text-slate-400">TICKET NUMBER</p>
          <h3 className="mt-1 font-bold text-[#F5C451]">{ticket.id}</h3>
        </div>
        <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs text-emerald-400">
          Assigned
        </span>
      </div>

      <div className="grid min-w-[540px] grid-cols-9 gap-1.5 sm:gap-2">
        {ticket.rows.flatMap((row, rowIndex) =>
          row.map((number, columnIndex) => {
            const isMarked = number !== null && markedNumbers.includes(number);
            const isAnnounced =
              number !== null && announcedNumbers.includes(number);

            return (
              <button
                key={`${rowIndex}-${columnIndex}`}
                disabled={
                  !interactive ||
                  number === null ||
                  !isAnnounced ||
                  isMarked
                }
                onClick={() => number !== null && onNumberClick(number)}
                className={`relative flex aspect-square items-center justify-center rounded-lg border text-sm font-bold transition sm:text-base ${
                  number === null
                    ? "border-transparent bg-[#0B1020]"
                    : isMarked
                      ? "border-[#F5C451] bg-[#F5C451] text-[#10172A]"
                      : isAnnounced
                        ? "border-emerald-400/50 bg-emerald-400/10 text-emerald-300 hover:bg-emerald-400/20"
                        : "border-white/10 bg-[#202940] text-slate-200"
                }`}
              >
                {number !== null && number}
                {isMarked && (
                  <Check
                    size={12}
                    className="absolute right-1 top-1"
                    strokeWidth={3}
                  />
                )}
              </button>
            );
          })
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded bg-[#202940]" />
          Not announced
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded bg-emerald-400/30" />
          Announced
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded bg-[#F5C451]" />
          Marked
        </div>
      </div>
    </div>
  );
}

export default TambolaTicket;

