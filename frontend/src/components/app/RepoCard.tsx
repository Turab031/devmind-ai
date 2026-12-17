import { useState } from "react";
import { ChevronDown, ExternalLink, GitBranch, Loader2, Lock, Trash2, Users } from "lucide-react";
import { projectService } from "../../services/projects";
import { errorMessage } from "../../services/api";
import { useToast } from "../../contexts/ToastContext";
import type { RepoDetails, Repository } from "../../types";

interface Props { orgId: string; projectId: string; repo: Repository; isAdmin: boolean; onRemove: (repo: Repository) => void }

export function RepoCard({ orgId, projectId, repo, isAdmin, onRemove }: Props) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [details, setDetails] = useState<RepoDetails | null>(null);

  async function toggle() {
    const next = !open;
    setOpen(next);
    if (next && !details) {
      setLoading(true);
      try { setDetails(await projectService.repoDetails(orgId, projectId, repo.id)); }
      catch (e) { toast(errorMessage(e), "error"); setOpen(false); }
      finally { setLoading(false); }
    }
  }

  return (
    <article className="glass rounded-2xl">
      <div className="flex flex-wrap items-center justify-between gap-3 p-5">
        <div className="min-w-0">
          <h3 className="flex items-center gap-2 truncate font-semibold">{repo.isPrivate && <Lock size={14} className="text-muted" />}{repo.fullName}</h3>
          <p className="mt-1 text-sm text-muted">{repo.description || "No description"}</p>
          <p className="mt-2 flex flex-wrap gap-x-4 text-xs text-muted">
            {repo.language && <span>{repo.language}</span>}<span className="flex items-center gap-1"><GitBranch size={12} />{repo.defaultBranch}</span>
          </p>
        </div>
        <div className="flex items-center gap-1">
          {repo.htmlUrl && <a href={repo.htmlUrl} target="_blank" rel="noreferrer" aria-label="Open on GitHub" className="rounded-lg p-2 text-muted hover:bg-brand-500/10 hover:text-fg"><ExternalLink size={16} /></a>}
          {isAdmin && <button onClick={() => onRemove(repo)} aria-label={`Remove ${repo.fullName}`} className="rounded-lg p-2 text-muted hover:bg-rose-500/10 hover:text-rose-400"><Trash2 size={16} /></button>}
          <button onClick={toggle} aria-expanded={open} className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-brand-300 hover:bg-brand-500/10">
            Details <ChevronDown size={14} className={`transition ${open ? "rotate-180" : ""}`} />
          </button>
        </div>
      </div>
      {open && (
        <div className="grid gap-6 border-t border-line/10 p-5 sm:grid-cols-2">
          {loading || !details ? <div className="col-span-full grid place-items-center py-4"><Loader2 className="animate-spin text-brand-400" /></div> : (
            <>
              <div>
                <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold"><GitBranch size={15} className="text-brand-400" />Branches ({details.branches.length})</h4>
                <ul className="space-y-1.5 text-sm">
                  {details.branches.map((b) => (
                    <li key={b.name} className="flex items-center justify-between rounded-lg bg-line/5 px-3 py-2">
                      <span className="truncate font-mono text-xs">{b.name}</span>
                      <span className="text-xs text-muted">{b.name === details.defaultBranch ? "default" : b.protected ? "protected" : ""}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold"><Users size={15} className="text-brand-400" />Contributors ({details.contributors.length})</h4>
                <ul className="space-y-1.5 text-sm">
                  {details.contributors.length === 0 && <li className="text-muted">No contributor data.</li>}
                  {details.contributors.map((c) => (
                    <li key={c.login} className="flex items-center justify-between gap-3 rounded-lg bg-line/5 px-3 py-2">
                      <span className="flex items-center gap-2 truncate"><img src={c.avatarUrl} alt="" className="h-5 w-5 rounded-full" />{c.login}</span>
                      <span className="text-xs text-muted">{c.contributions} commits</span>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </div>
      )}
    </article>
  );
}