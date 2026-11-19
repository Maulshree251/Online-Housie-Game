import {
  Ticket,
  Trophy,
  Users,
  CalendarDays,
  Clock,
  ArrowRight,
  Play,
  Sparkles,
  Crown,
  CheckCircle2,
} from "lucide-react";
import { useState } from "react";
import { Navigate, Route, Routes, Outlet } from "react-router-dom";
import Sidebar from "./components/layout/Sidebar";
import Header from "./components/layout/Header";
import MyTicket from "./features/ticket/pages/MyTicket";
import { useAuth } from "./features/auth/AuthContext";
import LoginPage from "./features/auth/LoginPage";
import RegisterPage from "./features/auth/RegisterPage";
import { useCurrentGame } from "./hooks/useCurrentGame";

const stats = [
  { label: "Games Played", value: "24", icon: Ticket, detail: "Total games joined" },
  { label: "Wins", value: "08", icon: Trophy, detail: "Prizes claimed" },
  { label: "Win Rate", value: "33%", icon: Sparkles, detail: "Across all games" },
];

const winners = [
  { name: "Aarav Sharma", category: "Full House", date: "Last Saturday", initials: "AS" },
  { name: "Priya Gupta", category: "Three Lines", date: "Last Saturday", initials: "PG" },
  { name: "Rohan Verma", category: "First 5", date: "Last Saturday", initials: "RV" },
];

function DashboardApp() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { game, isLoading, error, refetchGame } = useCurrentGame();

  return (
    <div className="min-h-screen bg-[#0B1020] text-slate-100">
      <div className="flex min-h-screen">
        <Sidebar
          activePage={activePage}
          onNavigate={setActivePage}
          mobileMenuOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
        />

        <main className="min-w-0 flex-1">
          <Header onMenuOpen={() => setMobileMenuOpen(true)} />

          {activePage === "My Ticket" ? (
            <div className="mx-auto max-w-7xl p-5 sm:p-8 lg:p-10">
              <MyTicket />
            </div>
          ) : (
            <div className="mx-auto max-w-7xl space-y-8 p-5 sm:p-8 lg:p-10">
              {/* Welcome banner */}
              <section className="relative overflow-hidden rounded-3xl border border-[#F5C451]/20 bg-gradient-to-br from-[#242344] via-[#191D38] to-[#151C30] p-7 sm:p-10">
                <div className="pointer-events-none absolute -right-10 -top-20 h-72 w-72 rounded-full bg-[#7957D5]/20 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-28 right-40 h-64 w-64 rounded-full bg-[#F5C451]/10 blur-3xl" />
                <div className="relative max-w-2xl">
                  <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#F5C451]/30 bg-[#F5C451]/10 px-3 py-1.5 text-xs font-semibold text-[#F5C451]">
                    <Sparkles size={14} /> YOUR FAMILY GAME SPACE
                  </div>
                  <h2 className="text-3xl font-bold leading-tight sm:text-5xl">
                    Ready for another <span className="block text-[#F5C451]">exciting game night?</span>
                  </h2>
                  <p className="mt-4 max-w-lg text-sm leading-6 text-slate-300 sm:text-base">
                    Gather your family, grab your ticket, and get ready to shout TAMBOLA! The next game is just around the corner.
                  </p>
                  <button
                    onClick={() => setActivePage("My Ticket")}
                    className="mt-7 inline-flex items-center gap-3 rounded-xl bg-[#F5C451] px-6 py-3.5 font-bold text-[#10172A] shadow-lg shadow-[#F5C451]/10 transition hover:-translate-y-0.5 hover:bg-[#ffda78]"
                  >
                    <Ticket size={19} /> View My Ticket <ArrowRight size={18} />
                  </button>
                </div>
              </section>

              {/* Stats */}
              <section>
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold">Your Game Overview</h3>
                    <p className="mt-1 text-sm text-slate-400">Your Tambola journey so far</p>
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {stats.map((stat) => {
                    const Icon = stat.icon;
                    return (
                      <div
                        key={stat.label}
                        className="rounded-2xl border border-white/10 bg-[#151C30] p-5 transition hover:border-[#F5C451]/30"
                      >
                        <div className="flex items-center justify-between">
                          <p className="text-sm text-slate-400">{stat.label}</p>
                          <div className="rounded-xl bg-[#F5C451]/10 p-2.5 text-[#F5C451]">
                            <Icon size={19} />
                          </div>
                        </div>
                        <h4 className="mt-4 text-3xl font-bold">{stat.value}</h4>
                        <p className="mt-1 text-xs text-slate-500">{stat.detail}</p>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Upcoming game and prize categories */}
              <section className="grid gap-5 xl:grid-cols-3">

                <div className="rounded-2xl border border-[#F5C451]/20 bg-[#151C30] p-6 xl:col-span-2">
                  {isLoading ? (
                    <div className="py-10 text-center text-slate-400">
                      Loading current game...
                    </div>
                  ) : error ? (
                    <div className="py-8 text-center">
                      <p className="text-sm text-red-400">{error}</p>
                      <button
                        onClick={refetchGame}
                        className="mt-4 rounded-lg bg-[#F5C451] px-4 py-2 text-sm font-bold text-[#10172A]"
                      >
                        Try Again
                      </button>
                    </div>
                  ) : game ? (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="mb-2 flex items-center gap-2 text-[#F5C451]">
                            <CalendarDays size={17} />
                            <span className="text-xs font-semibold uppercase tracking-wider">
                              {game.status === "ACTIVE"
                                ? "Live Game"
                                : game.status === "WAITING"
                                  ? "Upcoming Game"
                                  : "Completed Game"}
                            </span>
                          </div>

                          <h3 className="text-2xl font-bold">
                            {game.status === "ACTIVE"
                              ? "Your game is in progress!"
                              : game.status === "WAITING"
                                ? "Get ready for game night!"
                                : "Game completed"}
                          </h3>

                          <p className="mt-2 text-sm text-slate-400">
                            {game.status === "ACTIVE"
                              ? "The Tambola game is currently live."
                              : game.status === "WAITING"
                                ? "Waiting for players to join."
                                : "This game has finished."}
                          </p>
                        </div>

                        <span
                          className={`rounded-full border px-3 py-1.5 text-xs font-medium ${game.status === "ACTIVE"
                              ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-400"
                              : game.status === "WAITING"
                                ? "border-yellow-400/20 bg-yellow-400/10 text-yellow-400"
                                : "border-slate-400/20 bg-slate-400/10 text-slate-400"
                            }`}
                        >
                          {game.status}
                        </span>
                      </div>

                      <div className="my-6 grid grid-cols-2 gap-3">
                        <div className="rounded-xl bg-white/[0.04] p-4">
                          <Users className="mb-3 text-[#F5C451]" size={20} />
                          <p className="text-xs text-slate-400">Players Joined</p>
                          <p className="mt-1 font-semibold">
                            {game.playerCount} / {game.maxPlayers}
                          </p>
                        </div>

                        <div className="rounded-xl bg-white/[0.04] p-4">
                          <CalendarDays className="mb-3 text-[#F5C451]" size={20} />
                          <p className="text-xs text-slate-400">Game Created</p>
                          <p className="mt-1 font-semibold">
                            {new Date(game.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
                        <div className="flex items-center gap-2 text-sm text-slate-400">
                          <Users size={17} />
                          Minimum {game.minPlayers} players required
                        </div>

                        <button
                          onClick={() => setActivePage("My Ticket")}
                          className="flex items-center gap-2 rounded-xl bg-[#F5C451] px-4 py-2.5 text-sm font-bold text-[#10172A] transition hover:bg-[#ffda78]"
                        >
                          <Play size={16} fill="currentColor" />
                          View Ticket
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="py-10 text-center text-slate-400">
                      No current game is available.
                    </div>
                  )}
                </div>


                {/* Prize categories */}
                <div className="rounded-2xl border border-white/10 bg-[#151C30] p-6">
                  <h3 className="text-lg font-bold">Prize Categories</h3>
                  <p className="mb-5 mt-1 text-sm text-slate-400">Five ways to win!</p>
                  <div className="space-y-4">
                    {["First 5", "One Line", "Two Lines", "Three Lines", "Full House"].map(
                      (prize, index) => (
                        <div key={prize} className="flex items-center gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F5C451]/10 text-xs font-bold text-[#F5C451]">
                            {index + 1}
                          </div>
                          <span className="flex-1 text-sm font-medium">{prize}</span>
                          {index === 4 && <Crown size={17} className="text-[#F5C451]" />}
                        </div>
                      )
                    )}
                  </div>
                </div>
              </section>

              {/* Recent winners */}
              <section className="rounded-2xl border border-white/10 bg-[#151C30] p-6 sm:p-7">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold">Recent Winners</h3>
                    <p className="mt-1 text-sm text-slate-400">Celebrating our lucky players</p>
                  </div>
                  <button
                    onClick={() => setActivePage("Winners")}
                    className="flex items-center gap-1 text-sm font-semibold text-[#F5C451] hover:text-[#ffda78]"
                  >
                    View all <ArrowRight size={16} />
                  </button>
                </div>

                <div className="space-y-4">
                  {winners.map((winner) => (
                    <div
                      key={winner.name}
                      className="flex flex-wrap items-center gap-3 rounded-xl bg-white/[0.03] p-3 sm:gap-4"
                    >
                      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#7957D5]/20 text-sm font-bold text-[#C5B5FF]">
                        {winner.initials}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold">{winner.name}</p>
                        <p className="mt-1 text-xs text-slate-400">{winner.date}</p>
                      </div>
                      <div className="flex items-center gap-2 rounded-full bg-[#F5C451]/10 px-3 py-1.5 text-xs font-medium text-[#F5C451]">
                        <CheckCircle2 size={14} /> {winner.category}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Footer */}
              <footer className="border-t border-white/10 pt-6 text-center text-xs text-slate-500">
                Made with ❤️ for family game nights
              </footer>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B1020] text-[#F5C451]">
        Checking your session...
      </div>
    );
  }

  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardApp />} />
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;
