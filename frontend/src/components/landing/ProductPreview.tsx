import { motion } from "framer-motion";
import { Briefcase, Brain, CheckCircle2, FileCode2, FolderGit2, GitCommitHorizontal, LayoutGrid, MessageSquare, Settings, Users, Send, type LucideIcon } from "lucide-react";
import { ButtonLink } from "../ui/Button";

const points = ["AI Chat with your codebase & docs", "Track commits and changes", "Get step-by-step onboarding guidance", "Secure & multi-tenant by design"];
const nav: { icon: LucideIcon; label: string; active?: boolean }[] = [
  { icon: LayoutGrid, label: "Overview" }, { icon: FolderGit2, label: "Projects" }, { icon: MessageSquare, label: "AI Assistant", active: true },
  { icon: GitCommitHorizontal, label: "Commits" }, { icon: Briefcase, label: "Onboarding" }, { icon: Users, label: "Team" }, { icon: Settings, label: "Settings" },
];

export function ProductPreview() {
  return (
    <section id="platform" className="mx-auto grid max-w-7xl scroll-mt-24 items-center gap-12 px-5 py-20 lg:grid-cols-[1fr_1.1fr] lg:px-8">
      <div>
        <span className="glass inline-block rounded-full px-3.5 py-1.5 text-xs font-medium text-brand-300">Built for Modern Engineering Teams</span>
        <h2 className="mt-5 text-4xl font-bold leading-tight tracking-tight">Turn Your Codebase into a Knowledge Powerhouse</h2>
        <p className="mt-4 max-w-md leading-relaxed text-muted">From lengthy documentation to complex repositories, DevMind AI helps your team understand, onboard faster, and build with confidence.</p>
        <ul className="mt-6 space-y-3">
          {points.map((p) => (
            <li key={p} className="flex items-center gap-3 text-sm"><CheckCircle2 size={18} className="text-brand-400" />{p}</li>
          ))}
        </ul>
        <div className="mt-8"><ButtonLink to="/register">Explore Features</ButtonLink></div>
      </div>

      <motion.div initial={{ opacity: 0, x: 40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}
        className="glass overflow-hidden rounded-2xl" aria-label="Product preview (illustrative)">
        <div className="grid grid-cols-[150px_1fr] text-xs">
          <aside className="border-r border-line/10 p-3">
            <div className="mb-4 flex items-center gap-2 font-semibold"><Brain size={16} className="text-brand-400" />DevMind AI</div>
            {nav.map(({ icon: Icon, label, active }) => (
              <div key={label} className={`mb-1 flex items-center gap-2 rounded-lg px-2.5 py-2 ${active ? "bg-brand-500/20 text-fg" : "text-muted"}`}><Icon size={14} />{label}</div>
            ))}
          </aside>
          <div className="flex flex-col p-4">
            <div className="mb-4 flex items-center justify-between"><span className="font-semibold">AI Assistant</span><span className="rounded-md bg-brand-gradient px-2.5 py-1 font-medium text-white">New Chat</span></div>
            <div className="self-end rounded-xl bg-brand-500/25 px-3 py-2">How does authentication work in this project?</div>
            <div className="mt-3 max-w-[92%] rounded-xl bg-line/5 p-3 leading-relaxed">
              Authentication is implemented with JWT tokens. Here's the relevant code:
              <div className="mt-2 flex items-center justify-between rounded-lg border border-line/10 bg-bg/50 px-2.5 py-2">
                <span className="flex items-center gap-2 font-mono text-[11px]"><FileCode2 size={13} className="text-brand-400" />auth.controller.ts</span>
                <span className="text-brand-300">View file</span>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-line/10 bg-bg/50 px-3 py-2.5 text-muted">
              <span className="flex-1">Ask anything about your project…</span><Send size={14} />
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
