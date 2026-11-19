import { Bell, Menu } from "lucide-react";

interface HeaderProps {
  onMenuOpen: () => void;
}

function Header({ onMenuOpen }: HeaderProps) {
  return (
    <header className="flex h-20 items-center justify-between border-b border-white/10 px-5 sm:px-8 lg:px-10">
      <div className="flex items-center gap-3">
        <button
          className="lg:hidden"
          onClick={onMenuOpen}
          aria-label="Open menu"
        >
          <Menu />
        </button>

        <div>
          <p className="text-sm text-slate-400">Welcome back,</p>
          <h2 className="text-lg font-bold sm:text-xl">Maulshree 👋</h2>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button
          className="relative rounded-xl border border-white/10 p-2.5 text-slate-300 hover:bg-white/5"
          aria-label="Notifications"
        >
          <Bell size={19} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#F5C451]" />
        </button>

        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F5C451]/40 bg-[#F5C451]/10 font-bold text-[#F5C451]">
          M
        </div>
      </div>
    </header>
  );
}

export default Header;

