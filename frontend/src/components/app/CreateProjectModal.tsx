import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { FolderGit2, X } from "lucide-react";
import { Button } from "../ui/Button";
import { FormField } from "../ui/FormField";
import { useToast } from "../../contexts/ToastContext";
import { errorMessage } from "../../services/api";
import { projectService } from "../../services/projects";
import type { Project } from "../../types";

export function CreateProjectModal({ orgId, onClose, onCreated }: { orgId: string; onClose: () => void; onCreated: (p: Project) => void }) {
  const toast = useToast();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) return setError("Project name needs at least 2 characters.");
    setLoading(true);
    try {
      const project = await projectService.create(orgId, name.trim(), description.trim());
      toast("Project created.", "success");
      onCreated(project);
    } catch (err) { toast(errorMessage(err), "error"); }
    finally { setLoading(false); }
  }

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-black/60 p-4" onMouseDown={onClose}>
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} onMouseDown={(e) => e.stopPropagation()}
        role="dialog" aria-modal="true" aria-label="Create project" className="glass w-full max-w-md rounded-3xl p-7">
        <div className="flex items-start justify-between">
          <h2 className="text-xl font-bold">Create project</h2>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-muted hover:bg-brand-500/10"><X size={18} /></button>
        </div>
        <form onSubmit={submit} noValidate className="mt-5 space-y-4">
          <FormField label="Project name" placeholder="e.g. Payments API" icon={<FolderGit2 size={17} />} value={name} autoFocus
            onChange={(e) => { setName(e.target.value); setError(""); }} error={error} />
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={300} rows={3} placeholder="Short description (optional)" aria-label="Description"
            className="field w-full resize-none bg-bg/50 text-fg placeholder:text-muted/70" />
          <Button type="submit" loading={loading} className="w-full py-3">Create project</Button>
        </form>
      </motion.div>
    </div>
  );
}