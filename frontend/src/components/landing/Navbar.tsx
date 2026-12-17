import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown, Menu, Moon, Sun, X } from "lucide-react";
import { Logo } from "../ui/Logo";
import { useTheme } from "../../contexts/ThemeContext";
import { useAuth } from "../../contexts/AuthContext";

interface Item { label: string; href: string; desc: string }
const menus: { label: string; items: Item[] }[] = [
  { label: "Product", items: [
    { label: "AI Assistant", href: "#features", desc: "Ask questions about your codebase" },
    { label: "Commit Intelligence", href: "#features", desc: "Understand what changed and why" },
    { label: "Developer Onboarding", href: "#features", desc: "Task-based implementation roadmaps" },
  ]},
  { label: "Solutions", items: [
    { label: "Developer handover", href: "#platform", desc: "Keep knowledge when people leave" },
    { label: "Onboarding new hires", href: "#platform", desc: "Know where to start on day one" },
  ]},
  { label: "Resources", items: [
    { label: "How it works", href: "#platform", desc: "From repository to evidence-backed answers" },
    { label: "Built on", href: "#stack", desc: "The technology behind DevMind" },
  ]},
];

export function Navbar() {
  const { theme, toggle } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-line/10 bg-bg/60 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5 lg:px-8" aria-label="Main">
        <Logo />

        <ul className="hidden items-center gap-8 md:flex">
          {menus.map((m) => (
            <li key={m.label} className="relative" onMouseEnter={() => setOpen(m.label)} onMouseLeave={() => setOpen(null)}>
              <button className="flex items-center gap-1 text-sm text-muted transition hover:text-fg" aria-expanded={open === m.label}
                onClick={() => setOpen(open === m.label ? null : m.label)}>
                {m.label}
                <ChevronDown size={14} className={`transition ${open === m.label ? "rotate-180" : ""}`} />
              </button>
              <AnimatePresence>
                {open === m.label && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.15 }}
                    className="glass absolute left-1/2 top-full w-72 -translate-x-1/2 rounded-2xl p-2 pt-2">
                    {m.items.map((it) => (
                      <a key={it.label} href={it.href} onClick={() => setOpen(null)} className="block rounded-xl p-3 transition hover:bg-brand-500/10">
                        <div className="text-sm font-medium">{it.label}</div>
                        <div className="text-xs text-muted">{it.desc}</div>
                      </a>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          ))}
          <li><a href="#get-started" className="text-sm text-muted transition hover:text-fg">Pricing</a></li>
        </ul>

        <div className="flex items-center gap-2.5">
          <button onClick={toggle} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            className="grid h-10 w-10 place-items-center rounded-xl text-muted transition hover:bg-brand-500/10 hover:text-fg">
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          {user ? (
            <button onClick={() => navigate("/app")} className="rounded-xl bg-brand-gradient px-4 py-2.5 text-sm font-semibold text-white shadow-glow">Open dashboard</button>
          ) : (
            <>
              <Link to="/login" className="hidden rounded-xl border border-line/15 bg-surface/60 px-5 py-2.5 text-sm font-medium transition hover:border-brand-400 sm:block">Login</Link>
              <Link to="/register" className="hidden items-center gap-1.5 rounded-xl bg-brand-gradient px-4 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:brightness-110 sm:flex">
                Get Started <ArrowRight size={15} />
              </Link>
            </>
          )}
          <button className="grid h-10 w-10 place-items-center rounded-xl md:hidden" onClick={() => setMobile((m) => !m)} aria-label="Toggle menu" aria-expanded={mobile}>
            {mobile ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobile && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-line/10 md:hidden">
            <div className="flex flex-col gap-1 p-4">
              {["#features", "#platform", "#stack", "#get-started"].map((h, i) => (
                <a key={h} href={h} onClick={() => setMobile(false)} className="rounded-lg px-3 py-3 text-sm hover:bg-brand-500/10">
                  {["Product", "Solutions", "Resources", "Pricing"][i]}
                </a>
              ))}
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link to="/login" className="rounded-xl border border-line/15 py-3 text-center text-sm">Login</Link>
                <Link to="/register" className="rounded-xl bg-brand-gradient py-3 text-center text-sm font-semibold text-white">Get Started</Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
