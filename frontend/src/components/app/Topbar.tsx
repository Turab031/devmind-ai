import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown, LogOut, Menu, Moon, Settings, Sun } from "lucide-react";
import { navItems } from "../../config/navigation";
import { useTheme } from "../../contexts/ThemeContext";
import { useAuth } from "../../contexts/AuthContext";
import { OrgSwitcher } from "./OrgSwitcher";

export function Topbar({ onOpenMenu, onLogout }: { onOpenMenu: () => void; onLogout: () => void }) {
  const { pathname } = useLocation();
  const { theme, toggle } = useTheme();
  const { user } = useAuth();
  const [menu, setMenu] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const title = navItems.find((n) => (n.end ? pathname === n.path : pathname.startsWith(n.path)))?.label ?? "Dashboard";
  const initials = (user?.name ?? "?").split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();

  useEffect(() => {
    const close = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setMenu(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-line/10 bg-bg/60 px-4 backdrop-blur-xl sm:px-6">
      <div className="flex items-center gap-3">
        <button onClick={onOpenMenu} aria-label="Open menu" className="grid h-10 w-10 place-items-center rounded-xl text-muted hover:bg-brand-500/10 lg:hidden"><Menu size={20} /></button>
        <h1 className="hidden text-lg font-semibold sm:block">{title}</h1>
        <OrgSwitcher />
      </div>

      <div className="flex items-center gap-2">
        <button onClick={toggle} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`} className="grid h-10 w-10 place-items-center rounded-xl text-muted transition hover:bg-brand-500/10 hover:text-fg">
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <div className="relative" ref={ref}>
          <button onClick={() => setMenu((m) => !m)} aria-expanded={menu} className="flex items-center gap-2 rounded-xl p-1.5 pr-2.5 transition hover:bg-brand-500/10">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-gradient text-xs font-bold text-white">{initials}</span>
            <ChevronDown size={14} className={`text-muted transition ${menu ? "rotate-180" : ""}`} />
          </button>
          {menu && (
            <div className="glass absolute right-0 top-full mt-2 w-56 rounded-2xl p-2">
              <div className="border-b border-line/10 px-3 pb-2 pt-1"><p className="truncate text-sm font-medium">{user?.name}</p><p className="truncate text-xs text-muted">{user?.email}</p></div>
              <Link to="/app/settings" onClick={() => setMenu(false)} className="mt-1 flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm hover:bg-brand-500/10"><Settings size={16} />Settings</Link>
              <button onClick={onLogout} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-rose-400 hover:bg-rose-500/10"><LogOut size={16} />Log out</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}