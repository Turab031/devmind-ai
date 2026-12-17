import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FolderGit2, Loader2, Plus } from "lucide-react";
import { EmptyState } from "../../components/app/EmptyState";
import { CreateProjectModal } from "../../components/app/CreateProjectModal";
import { CreateOrgModal } from "../../components/app/CreateOrgModal";
import { Button } from "../../components/ui/Button";
import { useOrg } from "../../contexts/OrgContext";
import { useToast } from "../../contexts/ToastContext";
import { errorMessage } from "../../services/api";
import { projectService } from "../../services/projects";
import type { Project } from "../../types";

export default function Projects() {
  const { active, loading: orgsLoading } = useOrg();
  const toast = useToast();
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [creating, setCreating] = useState(false);
  const [creatingOrg, setCreatingOrg] = useState(false);
  const isAdmin = active?.role === "admin";
  const orgId = active?.id;

  const load = useCallback(async () => {
    if (!orgId) return;
    setProjects(null);
    try { setProjects(await projectService.list(orgId)); }
    catch (e) { toast(errorMessage(e), "error"); setProjects([]); }
  }, [orgId, toast]);

  useEffect(() => { void load(); }, [load]);

  if (orgsLoading) return <div className="grid place-items-center py-24"><Loader2 className="animate-spin text-brand-400" /></div>;

  if (!active) {
    return (
      <div className="glass rounded-2xl">
        <EmptyState icon={FolderGit2} title="Create an organization first" text="Projects belong to an organization. Create one to get started."
          action={<Button onClick={() => setCreatingOrg(true)}>Create organization</Button>} />
        {creatingOrg && <CreateOrgModal onClose={() => setCreatingOrg(false)} />}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">Each project connects to one or more GitHub repositories.</p>
        {isAdmin && <Button onClick={() => setCreating(true)}><Plus size={16} />New project</Button>}
      </div>

      {projects === null ? <div className="grid place-items-center py-20"><Loader2 className="animate-spin text-brand-400" /></div>
        : projects.length === 0 ? (
          <div className="glass rounded-2xl">
            <EmptyState icon={FolderGit2} title="No projects yet"
              text={isAdmin ? "Create your first project, then connect a GitHub repository to it." : "An admin needs to create the first project."}
              action={isAdmin ? <Button onClick={() => setCreating(true)}><Plus size={16} />New project</Button> : undefined} />
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {projects.map((p) => (
              <Link key={p.id} to={`/app/projects/${p.id}`} className="glass glass-hover rounded-2xl p-6">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-500/15 text-brand-400"><FolderGit2 size={22} /></span>
                <h3 className="mt-4 font-semibold">{p.name}</h3>
                <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm text-muted">{p.description || "No description"}</p>
                <p className="mt-4 text-xs text-muted">{p.repositoryCount ?? 0} {p.repositoryCount === 1 ? "repository" : "repositories"}</p>
              </Link>
            ))}
          </div>
        )}
      {creating && <CreateProjectModal orgId={active.id} onClose={() => setCreating(false)} onCreated={() => { setCreating(false); void load(); }} />}
    </div>
  );
}