import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Building2, Loader2, Mail, Trash2, UserPlus } from "lucide-react";
import { EmptyState } from "../../components/app/EmptyState";
import { CreateOrgModal } from "../../components/app/CreateOrgModal";
import { FormField } from "../../components/ui/FormField";
import { Button } from "../../components/ui/Button";
import { useAuth } from "../../contexts/AuthContext";
import { useOrg } from "../../contexts/OrgContext";
import { useToast } from "../../contexts/ToastContext";
import { orgService } from "../../services/orgs";
import { errorMessage } from "../../services/api";
import { validators } from "../../utils/validation";
import type { Member, Role } from "../../types";

export default function Team() {
  const { user } = useAuth();
  const { active, loading: orgsLoading } = useOrg();
  const toast = useToast();
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("developer");
  const [emailError, setEmailError] = useState("");
  const [adding, setAdding] = useState(false);

  const orgId = active?.id;
  const isAdmin = active?.role === "admin";

  const load = useCallback(async () => {
    if (!orgId) return;
    setLoading(true);
    try { setMembers(await orgService.members(orgId)); }
    catch (e) { toast(errorMessage(e), "error"); }
    finally { setLoading(false); }
  }, [orgId, toast]);

  useEffect(() => { setMembers([]); void load(); }, [load]);

  async function onAdd(e: FormEvent) {
    e.preventDefault();
    const err = validators.email(email);
    setEmailError(err);
    if (err || !orgId) return;
    setAdding(true);
    try {
      await orgService.addMember(orgId, email.trim(), role);
      toast("Member added.", "success");
      setEmail("");
      await load();
    } catch (e2) { toast(errorMessage(e2), "error"); }
    finally { setAdding(false); }
  }

  async function onRole(m: Member, next: Role) {
    if (!orgId) return;
    try { await orgService.setRole(orgId, m.userId, next); toast(`${m.name} is now ${next === "admin" ? "an admin" : "a developer"}.`, "success"); await load(); }
    catch (e) { toast(errorMessage(e), "error"); }
  }

  async function onRemove(m: Member) {
    if (!orgId || !window.confirm(`Remove ${m.name} from ${active?.name}?`)) return;
    try { await orgService.removeMember(orgId, m.userId); toast(`${m.name} was removed.`, "success"); await load(); }
    catch (e) { toast(errorMessage(e), "error"); }
  }

  if (orgsLoading) return <div className="grid place-items-center py-24"><Loader2 className="animate-spin text-brand-400" /></div>;

  if (!active) {
    return (
      <div className="glass rounded-2xl">
        <EmptyState icon={Building2} title="Create your organization" text="An organization holds your team, projects and documents, kept separate from every other organization."
          action={<Button onClick={() => setCreating(true)}>Create organization</Button>} />
        {creating && <CreateOrgModal onClose={() => setCreating(false)} />}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {isAdmin && (
        <section className="glass rounded-2xl p-5">
          <h2 className="text-sm font-semibold">Add a member</h2>
          <p className="mt-1 text-sm text-muted">They need a DevMind account first. Add them by the email they registered with.</p>
          <form onSubmit={onAdd} noValidate className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start">
            <div className="flex-1">
              <FormField label="Member email" type="email" placeholder="teammate@company.com" icon={<Mail size={17} />} value={email}
                onChange={(e) => { setEmail(e.target.value); setEmailError(""); }} error={emailError} />
            </div>
            <select value={role} onChange={(e) => setRole(e.target.value as Role)} aria-label="Role" className="field !w-auto bg-bg/50 text-fg">
              <option value="developer">Developer</option>
              <option value="admin">Admin</option>
            </select>
            <Button type="submit" loading={adding} className="py-3"><UserPlus size={16} />Add</Button>
          </form>
        </section>
      )}

      <section className="glass rounded-2xl">
        <h2 className="flex items-center justify-between border-b border-line/10 px-5 py-4 text-sm font-semibold">
          <span>Members of {active.name}</span><span className="text-xs font-normal text-muted">{members.length}</span>
        </h2>
        {loading && members.length === 0 ? (
          <div className="grid place-items-center py-12"><Loader2 className="animate-spin text-brand-400" /></div>
        ) : (
          <ul>
            {members.map((m) => (
              <li key={m.userId} className="flex flex-wrap items-center justify-between gap-3 border-b border-line/10 px-5 py-4 last:border-0">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{m.name}{m.userId === user?.id && <span className="ml-2 text-xs text-muted">(you)</span>}</p>
                  <p className="truncate text-xs text-muted">{m.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  {isAdmin ? (
                    <select value={m.role} onChange={(e) => onRole(m, e.target.value as Role)} aria-label={`Role for ${m.name}`}
                      className="rounded-lg border border-line/15 bg-bg/50 px-3 py-2 text-sm text-fg">
                      <option value="developer">Developer</option><option value="admin">Admin</option>
                    </select>
                  ) : (
                    <span className="rounded-full bg-brand-500/15 px-3 py-1 text-xs font-medium capitalize text-brand-300">{m.role}</span>
                  )}
                  {isAdmin && (
                    <button onClick={() => onRemove(m)} aria-label={`Remove ${m.name}`} className="rounded-lg p-2 text-muted transition hover:bg-rose-500/10 hover:text-rose-400"><Trash2 size={16} /></button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
      {!isAdmin && <p className="text-sm text-muted">Only admins can add, change or remove members.</p>}
    </div>
  );
}