import { useEffect, useRef, useState } from "react";
import { Building2, Check, ChevronDown, Plus } from "lucide-react";
import { useOrg } from "../../contexts/OrgContext";
import { CreateOrgModal } from "./CreateOrgModal";

export function OrgSwitcher() {
  const { orgs, active, select } = useOrg();
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  return (
    <>
      <div className="relative" ref={ref}>
        <button onClick={() => setOpen((o) => !o)} aria-expanded={open}
          className="flex max-w-[11rem] items-center gap-2 rounded-xl border border-line/10 bg-surface/50 px-3 py-2 text-sm transition hover:border-brand-400 sm:max-w-[15rem]">
          <Building2 size={16} className="shrink-0 text-brand-400" />
          <span className="truncate">{active ? active.name : "No organization"}</span>
          <ChevronDown size={14} className={`shrink-0 text-muted transition ${open ? "rotate-180" : ""}`} />
        </button>
        {open && (
          <div className="glass absolute left-0 top-full z-30 mt-2 w-64 rounded-2xl p-2">
            {orgs.map((o) => (
              <button key={o.id} onClick={() => { select(o.id); setOpen(false); }} className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm hover:bg-brand-500/10">
                <span className="truncate">{o.name}<span className="ml-2 text-xs capitalize text-muted">{o.role}</span></span>
                {active?.id === o.id && <Check size={15} className="text-brand-400" />}
              </button>
            ))}
            <button onClick={() => { setOpen(false); setCreating(true); }} className="mt-1 flex w-full items-center gap-2 rounded-xl border-t border-line/10 px-3 py-2.5 text-sm text-brand-300 hover:bg-brand-500/10">
              <Plus size={15} />Create organization
            </button>
          </div>
        )}
      </div>
      {creating && <CreateOrgModal onClose={() => setCreating(false)} />}
    </>
  );
}