import { NavLink } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronsLeft, ChevronsRight, LogOut, X } from "lucide-react";
import { Logo } from "../ui/Logo";
import { navItems } from "../../config/navigation";
import { useAuth } from "../../contexts/AuthContext";

interface Props {
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onLogout: () => void;
}

function Content({ collapsed, onToggle, onCloseMobile, onLogout, mobile }: Omit<Props, "mobileOpen"> & { mobile?: boolean }) {
  const { user } = useAuth();
  const compact = collapsed && !mobile;
  const initials = (user?.name ?? "?").split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div className="flex h-full flex-col">
      <div className={`flex h-16 items-center border-b border-line/10 px-4 ${compact ? "justify-center" : "justify-between"}`}>
        {compact ? <Logo iconOnly /> : <Logo />}
        {mobile && <button onClick={onCloseMobile} aria-label="Close menu" className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-brand-500/10"><X size={18} /></button>}
      </div>

      <nav aria-label="Dashboard" className="flex-1 space-y-1 overflow-y-auto p-3">
        {navItems.map(({ label, path, icon: Icon, end }) => (
          <NavLink key={path} to={path} end={end} onClick={onCloseMobile} title={compact ? label : undefined}
            className={({ isActive }) => `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${compact ? "justify-center" : ""} ${isActive ? "text-fg" : "text-muted hover:text-fg"}`}>
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span layoutId={mobile ? "pill-m" : "pill"} className="absolute inset-0 rounded-xl border border-brand-400/30 bg-brand-500/15 shadow-[0_0_20px_rgba(124,92,255,.18)]"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }} />
                )}
                <Icon size={18} className={`relative shrink-0 ${isActive ? "text-brand-400" : ""}`} />
                {!compact && <span className="relative truncate">{label}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="space-y-2 border-t border-line/10 p-3">
        <div className={`flex items-center gap-3 rounded-xl p-2 ${compact ? "justify-center" : ""}`}>
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-gradient text-xs font-bold text-white" aria-hidden="true">{initials}</div>
          {!compact && (
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{user?.name}</p>
              <p className="truncate text-xs text-muted">{user?.email}</p>
            </div>
          )}
        </div>
        <button onClick={onLogout} title={compact ? "Log out" : undefined}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted transition hover:bg-rose-500/10 hover:text-rose-400 ${compact ? "justify-center" : ""}`}>
          <LogOut size={18} />{!compact && "Log out"}
        </button>
        {!mobile && (
          <button onClick={onToggle} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted transition hover:bg-brand-500/10 hover:text-fg ${compact ? "justify-center" : ""}`}>
            {collapsed ? <ChevronsRight size={18} /> : <><ChevronsLeft size={18} />Collapse</>}
          </button>
        )}
      </div>
    </div>
  );
}

export function Sidebar(props: Props) {
  return (
    <>
      {/* Desktop */}
      <aside className={`glass fixed inset-y-0 left-0 z-30 hidden rounded-none border-y-0 border-l-0 transition-[width] duration-300 lg:block ${props.collapsed ? "w-[76px]" : "w-64"}`}>
        <Content {...props} />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {props.mobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={props.onCloseMobile} className="fixed inset-0 z-40 bg-black/60 lg:hidden" />
            <motion.aside initial={{ x: -288 }} animate={{ x: 0 }} exit={{ x: -288 }} transition={{ type: "tween", duration: 0.25 }}
              className="glass fixed inset-y-0 left-0 z-50 w-72 rounded-none !bg-bg/95 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
              <Content {...props} mobile />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}