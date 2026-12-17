import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Loader2, Lock, Search, X } from "lucide-react";
import { Button } from "../ui/Button";
import { githubService } from "../../services/github";
import { errorMessage } from "../../services/api";
import { useToast } from "../../contexts/ToastContext";
import type { GithubRepoOption } from "../../types";

export function ConnectRepoModal({ connected, onClose, onPick }: { connected: Set<string>; onClose: () => void; onPick: (fullName: string) => Promise<void> }) {
  const toast = useToast();
  const [repos, setRepos] = useState<GithubRepoOption[] | null>(null);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    githubService.repos().then(setRepos).catch((e) => { toast(errorMessage(e), "error"); onClose(); });
  }, [toast, onClose]);

  const shown = useMemo(() => (repos ?? []).filter((r) => r.fullName.toLowerCase().includes(query.toLowerCase())), [repos, query]);

  async function pick(fullName: string) {
    setBusy(fullName);
    try { await onPick(fullName); } finally { setBusy(null); }
  }

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-black/60 p-4" onMouseDown={onClose}>
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} onMouseDown={(e) => e.stopPropagation()}
        role="dialog" aria-modal="true" aria-label="Select repository" className="glass flex max-h-[85vh] w-full max-w-xl flex-col rounded-3xl p-6">
        <div className="flex items-start justify-between">
          <div><h2 className="text-xl font-bold">Select a repository</h2><p className="mt-1 text-sm text-muted">Showing your 100 most recently updated repositories.</p></div>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-muted hover:bg-brand-500/10"><X size={18} /></button>
        </div>
        <div className="field mt-4"><Search size={16} className="text-muted" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search repositories" aria-label="Search repositories" /></div>
        <div className="mt-3 flex-1 overflow-y-auto">
          {repos === null ? <div className="grid place-items-center py-14"><Loader2 className="animate-spin text-brand-400" /></div>
            : shown.length === 0 ? <p className="py-10 text-center text-sm text-muted">No repositories match.</p>
            : shown.map((r) => {
              const already = connected.has(r.fullName);
              return (
                <div key={r.githubId} className="flex items-center justify-between gap-3 border-b border-line/10 py-3 last:border-0">
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 truncate text-sm font-medium">{r.isPrivate && <Lock size={13} className="shrink-0 text-muted" />}{r.fullName}</p>
                    <p className="truncate text-xs text-muted">{[r.language, r.description].filter(Boolean).join(" · ") || "No description"}</p>
                  </div>
                  <Button variant="outline" className="shrink-0 !py-2" disabled={already} loading={busy === r.fullName} onClick={() => pick(r.fullName)}>{already ? "Connected" : "Connect"}</Button>
                </div>
              );
            })}
        </div>
      </motion.div>
    </div>
  );
}