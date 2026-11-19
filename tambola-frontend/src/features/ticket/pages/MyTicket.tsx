
import { Ticket, Trophy, CheckCircle2, Info } from "lucide-react";
import TambolaTicket, {
  type TambolaTicketData,
} from "../components/TambolaTicket";
import NumberBoard from "../../game/components/NumberBoard";
import { useCurrentGame } from "../../../hooks/useCurrentGame";
import { useMyTicket } from "../../../hooks/useMyTicket";

// Temporary until we connect live game announcements.
const sampleAnnouncements = [5, 21, 32, 47, 59, 76];

const prizeCategories = [
  "First 5",
  "One Line",
  "Two Lines",
  "Three Lines",
  "Full House",
];

function MyTicket() {
  const { game, isLoading: isGameLoading } = useCurrentGame();

  const {
    ticket: ticketData,
    isLoading: isTicketLoading,
    error,
    refetchTicket,
  } = useMyTicket(game?.id ?? null);

  // Convert backend ticket format into the format
  // expected by the existing TambolaTicket component.
  const ticket: TambolaTicketData | null = ticketData
    ? {
      id: ticketData.gameId,
      rows: ticketData.ticket,
    }
    : null;

  const markedNumbers = ticketData?.markedNumbers ?? [];

  const markedCount = markedNumbers.length;

  if (isGameLoading || isTicketLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-sm text-slate-400">
          Loading your ticket...
        </p>
      </div>
    );
  }

  if (!game) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#151C30] p-8 text-center">
        <Ticket className="mx-auto mb-3 text-[#F5C451]" size={32} />
        <h2 className="text-xl font-bold">No Active Game</h2>
        <p className="mt-2 text-sm text-slate-400">
          There is currently no game available.
        </p>
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#151C30] p-8 text-center">
        <Ticket className="mx-auto mb-3 text-[#F5C451]" size={32} />
        <h2 className="text-xl font-bold">Your Ticket Isn't Available</h2>
        <p className="mt-2 text-sm text-slate-400">
          {error || "You may not have joined this game yet."}
        </p>
        <button
          onClick={refetchTicket}
          className="mt-5 rounded-xl bg-[#F5C451] px-5 py-2 text-sm font-semibold text-[#10172A]"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-7">
      <div>
        <div className="mb-2 flex items-center gap-2 text-[#F5C451]">
          <Ticket size={18} />
          <span className="text-xs font-semibold uppercase tracking-wider">
            Your Game Ticket
          </span>
        </div>

        <h1 className="text-3xl font-bold">My Ticket</h1>
        <p className="mt-2 text-sm text-slate-400">
          Keep an eye on the announced numbers and mark your ticket.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-[#151C30] p-5">
          <Ticket className="mb-3 text-[#F5C451]" />
          <p className="text-xs text-slate-400">Game ID</p>
          <p className="mt-1 break-all text-sm font-bold">
            {ticketData.gameId}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#151C30] p-5">
          <CheckCircle2 className="mb-3 text-emerald-400" />
          <p className="text-xs text-slate-400">Numbers Marked</p>
          <p className="mt-1 text-xl font-bold">{markedCount} / 15</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#151C30] p-5">
          <Trophy className="mb-3 text-[#F5C451]" />
          <p className="text-xs text-slate-400">Announcements</p>
          <p className="mt-1 text-xl font-bold">
            {sampleAnnouncements.length}
          </p>
        </div>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          <TambolaTicket
            ticket={ticket}
            markedNumbers={markedNumbers}
            announcedNumbers={sampleAnnouncements}
            onNumberClick={() => { }}
            interactive={false}
          />

          <div className="flex items-start gap-3 rounded-xl border border-blue-400/20 bg-blue-400/5 p-4">
            <Info className="mt-0.5 shrink-0 text-blue-400" size={18} />
            <p className="text-xs leading-5 text-slate-400">
              Your ticket is now loaded from the backend. Number marking
              will be connected to the game API in the next step.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#151C30] p-5">
          <h3 className="font-bold">Winning Categories</h3>
          <p className="mb-5 mt-1 text-xs text-slate-400">
            Available prize categories
          </p>

          <div className="space-y-3">
            {prizeCategories.map((category, index) => (
              <div
                key={category}
                className="flex items-center gap-3 rounded-xl bg-white/[0.03] p-3"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F5C451]/10 text-sm font-bold text-[#F5C451]">
                  {index + 1}
                </div>
                <span className="text-sm font-medium">{category}</span>
              </div>
            ))}
          </div>

          <p className="mt-5 text-xs leading-5 text-slate-500">
            Winner claims will be enabled once the real game API is connected.
          </p>
        </div>
      </div>

      <NumberBoard announcedNumbers={sampleAnnouncements} />
    </div>
  );
}

export default MyTicket;
