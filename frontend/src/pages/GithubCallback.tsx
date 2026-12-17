import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AlertCircle, Loader2 } from "lucide-react";
import { GlowBackground } from "../components/ui/GlowBackground";
import { GITHUB_RETURN_KEY } from "../components/app/GithubConnectCard";
import { githubService } from "../services/github";
import { errorMessage } from "../services/api";
import { useToast } from "../contexts/ToastContext";

/** GitHub sends the user here with ?code=...&state=... . The code works only once. */
export default function GithubCallback() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const ran = useRef(false); // React StrictMode runs effects twice in dev; a second exchange would fail
  const [error, setError] = useState("");

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    const code = params.get("code");
    const state = params.get("state");
    if (params.get("error") || !code || !state) {
      setError("GitHub didn't complete the connection. You can try again.");
      return;
    }
    githubService.finish(code, state)
      .then((s) => {
        toast(`GitHub connected as ${s.login}.`, "success");
        const back = sessionStorage.getItem(GITHUB_RETURN_KEY) ?? "/app/projects";
        sessionStorage.removeItem(GITHUB_RETURN_KEY);
        navigate(back, { replace: true });
      })
      .catch((e) => setError(errorMessage(e)));
  }, [params, navigate, toast]);

  return (
    <div className="grid min-h-screen place-items-center px-5 text-center">
      <GlowBackground />
      {error ? (
        <div className="glass max-w-sm rounded-3xl p-8">
          <AlertCircle className="mx-auto text-rose-400" size={32} />
          <h1 className="mt-4 text-lg font-semibold">Couldn't connect GitHub</h1>
          <p className="mt-2 text-sm text-muted">{error}</p>
          <Link to="/app/projects" className="mt-5 inline-block text-sm font-medium text-brand-300 hover:underline">Back to projects</Link>
        </div>
      ) : (
        <div><Loader2 className="mx-auto animate-spin text-brand-400" size={32} /><p className="mt-4 text-sm text-muted">Connecting your GitHub account…</p></div>
      )}
    </div>
  );
}