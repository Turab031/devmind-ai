import { useEffect, useState } from "react";
import { useOrg } from "../contexts/OrgContext";
import { projectService } from "../services/projects";

export interface DashboardStats {
  repositories: number;
  indexedFiles: number;
  commits: number;
  documents: number;
  conversations: number;
  onboardingTasks: number;
}

const EMPTY: DashboardStats = { repositories: 0, indexedFiles: 0, commits: 0, documents: 0, conversations: 0, onboardingTasks: 0 };

/**
 * Repositories is a real count from the API. The rest are genuinely zero because those
 * features (indexing, docs, chat, onboarding) don't exist yet. Wire each one as it ships.
 */
export function useDashboardStats(): { data: DashboardStats; isLoading: boolean } {
  const { active } = useOrg();
  const [data, setData] = useState<DashboardStats>(EMPTY);
  const [isLoading, setLoading] = useState(false);

  useEffect(() => {
    if (!active) { setData(EMPTY); return; }
    let cancelled = false;
    setLoading(true);
    projectService.stats(active.id)
      .then((s) => { if (!cancelled) setData({ ...EMPTY, repositories: s.repositories }); })
      .catch(() => { if (!cancelled) setData(EMPTY); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [active]);

  return { data, isLoading };
}