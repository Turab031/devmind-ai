import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { orgService } from "../services/orgs";
import { errorMessage } from "../services/api";
import { useToast } from "./ToastContext";
import type { Organization } from "../types";

interface OrgState {
  orgs: Organization[];
  active: Organization | null;
  loading: boolean;
  select: (id: string) => void;
  create: (name: string) => Promise<void>;
}

const OrgContext = createContext<OrgState | null>(null);
const KEY = "devmind_active_org";

export function OrgProvider({ children }: { children: ReactNode }) {
  const toast = useToast();
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [activeId, setActiveId] = useState<string | null>(() => localStorage.getItem(KEY));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orgService.list().then(setOrgs).catch((e) => toast(errorMessage(e), "error")).finally(() => setLoading(false));
  }, [toast]);

  const select = useCallback((id: string) => { setActiveId(id); localStorage.setItem(KEY, id); }, []);

  const create = useCallback(async (name: string) => {
    const org = await orgService.create(name);
    setOrgs((o) => [...o, org]);
    select(org.id);
  }, [select]);

  // Falls back to the first organization if the saved one is gone.
  const active = useMemo(() => orgs.find((o) => o.id === activeId) ?? orgs[0] ?? null, [orgs, activeId]);
  const value = useMemo(() => ({ orgs, active, loading, select, create }), [orgs, active, loading, select, create]);
  return <OrgContext.Provider value={value}>{children}</OrgContext.Provider>;
}

export function useOrg(): OrgState {
  const ctx = useContext(OrgContext);
  if (!ctx) throw new Error("useOrg must be used inside OrgProvider");
  return ctx;
}