import {
  LayoutDashboard,
  Ticket,
  Trophy,
  History,
  Users,
  Settings,
  Sparkles,
  X,
} from "lucide-react";

interface SidebarProps {
  activePage: string;
  onNavigate: (page: string) => void;
  mobileMenuOpen: boolean;
  onClose: () => void;
}

const navigation = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "My Ticket", icon: Ticket },
  { label: "Winners", icon: Trophy },
  { label: "Game History", icon: History },
  { label: "Family Members", icon: Users },
];

function Sidebar({
  activePage,
  onNavigate,
  mobileMenuOpen,
  onClose,
}: SidebarProps) {
  return (
    <>
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/10 bg-[#10172A] p-6 transition-transform duration-300 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-12 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5C451] text-[#10172A]">
              <Ticket size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-wide">Tambola</h1>
              <p className="text-xs text-slate-400">FAMILY GAME NIGHT</p>
            </div>
          </div>

          <button className="lg:hidden" onClick={onClose} aria-label="Close menu">
            <X />
          </button>
        </div>

        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
          Menu
        </p>

        <nav className="space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.label;

            return (
              <button
                key={item.label}
                onClick={() => onNavigate(item.label)}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-[#F5C451] text-[#10172A]"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon size={19} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <div className="mb-3 flex items-center gap-2 text-[#F5C451]">
            <Sparkles size={17} />
            <span className="text-sm font-semibold">Family Tambola</span>
          </div>

          <p className="mb-4 text-xs leading-5 text-slate-400">
            Bringing everyone together, one number at a time.
          </p>

          <button
            onClick={() => onNavigate("Settings")}
            className="flex items-center gap-2 text-xs text-slate-300 hover:text-[#F5C451]"
          >
            <Settings size={15} />
            Settings
          </button>
        </div>
      </aside>

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={onClose}
        />
      )}
    </>
  );
}

export default Sidebar;

