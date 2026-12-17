import { useCallback, useEffect, useState } from "react";
import { githubService } from "../services/github";
import type { GithubStatus } from "../types";

export function useGithubStatus() {
  const [status, setStatus] = useState<GithubStatus | null>(null);
  const [error, setError] = useState(false);

  const refresh = useCallback(async () => {
    try { setStatus(await githubService.status()); setError(false); }
    catch { setError(true); }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);
  return { status, error, refresh };
}