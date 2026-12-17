import { useState } from "react";
import { useLocation } from "react-router-dom";
import { Github, Link2Off } from "lucide-react";
import { Button } from "../ui/Button";
import { githubService } from "../../services/github";
import { errorMessage } from "../../services/api";
import { useToast } from "../../contexts/ToastContext";
import type { GithubStatus } from "../../types";

export const GITHUB_RETURN_KEY = "devmind_github_return";

export function GithubConnectCard({ status, onChanged }: { status: GithubStatus | null; onChanged: () => void }) {
  const toast = useToast();
  const { pathname } = useLocation();
  const [busy, setBusy] = useState(false);

  async function connect() {
    setBusy(true);
    try {
      sessionStorage.setItem(GITHUB_RETURN_KEY, pathname); // come back to this page after GitHub
      window.location.href = await githubService.connectUrl();
    } catch (e) {
      toast(errorMessage(e), "error");
      setBusy(false);
    }
  }

  async function disconnect() {
    if (!window.confirm("Disconnect GitHub? Connected repositories will stop loading until you reconnect.")) return;
    setBusy(true);
    try { await githubService.disconnect(); toast("GitHub disconnected.", "info"); onChanged(); }
    catch (e) { toast(errorMessage(e), "error"); }
    finally { setBusy(false); }
  }

  return (
    <section className="glass flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
      <div className="flex items-center gap-3">
        {status?.connected && status.avatarUrl
          ? <img src={status.avatarUrl} alt="" className="h-11 w-11 rounded-full" />
          : <span className="grid h-11 w-11 place-items-center rounded-full bg-brand-500/15 text-brand-400"><Github size={22} /></span>}
        <div>
          <p className="text-sm font-semibold">{status?.connected ? `Connected as ${status.login}` : "GitHub isn't connected"}</p>
          <p className="text-xs text-muted">{status?.connected ? "DevMind can read the repositories your account can access." : "Connect GitHub to add repositories to this project."}</p>
        </div>
      </div>
      {status === null ? null : status.connected ? (
        <Button variant="outline" onClick={disconnect} loading={busy}><Link2Off size={16} />Disconnect</Button>
      ) : (
        <Button onClick={connect} loading={busy}><Github size={16} />Connect GitHub</Button>
      )}
    </section>
  );
}