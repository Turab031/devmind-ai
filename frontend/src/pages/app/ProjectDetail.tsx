import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, GitBranch, Loader2, Plus, Trash2 } from "lucide-react";
import { EmptyState } from "../../components/app/EmptyState";
import { GithubConnectCard } from "../../components/app/GithubConnectCard";
import { ConnectRepoModal } from "../../components/app/ConnectRepoModal";
import { RepoCard } from "../../components/app/RepoCard";
import { Button } from "../../components/ui/Button";
import { useOrg } from "../../contexts/OrgContext";
import { useToast } from "../../contexts/ToastContext";
import { useGithubStatus } from "../../hooks/useGithubStatus";
import { errorMessage } from "../../services/api";
import { projectService } from "../../services/projects";
import type { Project, Repository } from "../../types";

export default function ProjectDetail() {
  const { projectId = "" } = useParams();
  const { active } = useOrg();
  const toast = useToast();
  const navigate = useNavigate();
  const { status, refresh } = useGithubStatus();
  const [project, setProject] = useState<Project | null>(null);
  const [repos, setRepos] = useState<Repository[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "missing">("loading");
  const [picking, setPicking] = useState(false);

  const orgId = active?.id;
  const isAdmin = active?.role === "admin";

  const load = useCallback(async () => {
    if (!orgId) return;
    try {
      const data = await projectService.get(orgId, projectId);
      setProject(data.project); setRepos(data.repositories); setState("ready");
    } catch { setState("missing"); }
  }, [orgId, projectId]);

  useEffect(() => { setState("loading"); void load(); }, [load]);

  async function connect(fullName: string) {
    if (!orgId) return;
    try {
      const repo = await projectService.connectRepo(orgId, projectId, fullName);
      setRepos((r) => [...r, repo]);
      toast(`${repo.fullName} connected.`, "success");
      setPicking(false);
    } catch (e) { toast(errorMessage(e), "error"); }
  }

  async function removeRepo(repo: Repository) {
    if (!orgId || !window.confirm(`Disconnect ${repo.fullName} from this project?`)) return;
    try { await projectService.removeRepo(orgId, projectId, repo.id); setRepos((r) => r.filter((x) => x.id !== repo.id)); toast("Repository disconnected.", "success"); }
    catch (e) { toast(errorMessage(e), "error"); }
  }

  async function deleteProject() {
    if (!orgId || !project || !window.confirm(`Delete "${project.name}" and disconnect its repositories?`)) return;
    try { await projectService.remove(orgId, projectId); toast("Project deleted.", "success"); navigate("/app/projects"); }
    catch (e) { toast(errorMessage(e), "error"); }
  }

  if (state === "loading") return <div className="grid place-items-center py-24"><Loader2 className="animate-spin text-brand-400" /></div>;
  if (state === "missing" || !project) {
    return (
      <div className="glass rounded-2xl">
        <EmptyState icon={GitBranch} title="Project not found" text="It may have been deleted, or it belongs to a different organization."
          action={<Link to="/app/projects" className="text-sm font-medium text-brand-300 hover:underline">Back to projects</Link>} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link to="/app/projects" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg"><ArrowLeft size={15} />All projects</Link>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><h2 className="text-2xl font-bold">{project.name}</h2><p className="mt-1 text-sm text-muted">{project.description || "No description"}</p></div>
        {isAdmin && <Button variant="outline" onClick={deleteProject} className="hover:!border-rose-400 hover:!text-rose-400"><Trash2 size={16} />Delete project</Button>}
      </div>

      <GithubConnectCard status={status} onChanged={refresh} />

      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Repositories <span className="ml-1 text-sm font-normal text-muted">{repos.length}</span></h3>
        {isAdmin && <Button onClick={() => setPicking(true)} disabled={!status?.connected}><Plus size={16} />Connect repository</Button>}
      </div>

      {repos.length === 0 ? (
        <div className="glass rounded-2xl">
          <EmptyState icon={GitBranch} title="No repository connected"
            text={!status?.connected ? "Connect your GitHub account above, then pick a repository." : isAdmin ? "Pick a repository to see its branches and contributors." : "An admin needs to connect a repository."} />
        </div>
      ) : (
        <div className="space-y-4">{repos.map((r) => <RepoCard key={r.id} orgId={orgId!} projectId={projectId} repo={r} isAdmin={isAdmin} onRemove={removeRepo} />)}</div>
      )}
      {!isAdmin && <p className="text-sm text-muted">Only admins can connect or remove repositories.</p>}

      {picking && <ConnectRepoModal connected={new Set(repos.map((r) => r.fullName))} onClose={() => setPicking(false)} onPick={connect} />}
    </div>
  );
}