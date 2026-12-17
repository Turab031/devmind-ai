import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { Building2, X } from "lucide-react";
import { Button } from "../ui/Button";
import { FormField } from "../ui/FormField";
import { useOrg } from "../../contexts/OrgContext";
import { useToast } from "../../contexts/ToastContext";
import { errorMessage } from "../../services/api";

export function CreateOrgModal({ onClose }: { onClose: () => void }) {
  const { create } = useOrg();
  const toast = useToast();
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) return setError("Organization name needs at least 2 characters.");
    setLoading(true);
    try {
      await create(name.trim());
      toast(`${name.trim()} created. You're its admin.`, "success");
      onClose();
    } catch (err) {
      toast(errorMessage(err), "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-black/60 p-4" onMouseDown={onClose}>
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} onMouseDown={(e) => e.stopPropagation()}
        role="dialog" aria-modal="true" aria-label="Create organization" className="glass w-full max-w-md rounded-3xl p-7">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-bold">Create organization</h2>
            <p className="mt-1 text-sm text-muted">Your team's projects, documents and chats live here, separate from other organizations.</p>
          </div>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-muted hover:bg-brand-500/10"><X size={18} /></button>
        </div>
        <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
          <FormField label="Organization name" placeholder="e.g. Acme Engineering" icon={<Building2 size={17} />} value={name} autoFocus
            onChange={(e) => { setName(e.target.value); setError(""); }} error={error} />
          <Button type="submit" loading={loading} className="w-full py-3">Create organization</Button>
        </form>
      </motion.div>
    </div>
  );
}