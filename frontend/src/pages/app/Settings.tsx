import { Moon, Sun } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { useTheme } from "../../contexts/ThemeContext";
import { GithubConnectCard } from "../../components/app/GithubConnectCard";
import { useGithubStatus } from "../../hooks/useGithubStatus";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 border-b border-line/10 px-5 py-4 last:border-0 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-sm text-muted">{label}</span><span className="text-sm font-medium">{value}</span>
    </div>
  );
}

export default function Settings() {
  const { user } = useAuth();
  const { theme, toggle } = useTheme();
  const { status, refresh } = useGithubStatus();
  return (
    <div className="max-w-2xl space-y-6">
      <section className="glass rounded-2xl">
        <h2 className="border-b border-line/10 px-5 py-4 text-sm font-semibold">Profile</h2>
        <Row label="Name" value={user?.name ?? ""} />
        <Row label="Email" value={user?.email ?? ""} />
        <Row label="Member since" value={user?.createdAt ? new Date(user.createdAt).toLocaleDateString(undefined, { dateStyle: "long" }) : "—"} />
      </section>
      <GithubConnectCard status={status} onChanged={refresh} />
      <section className="glass rounded-2xl">
        <h2 className="border-b border-line/10 px-5 py-4 text-sm font-semibold">Appearance</h2>
        <div className="flex items-center justify-between px-5 py-4">
          <span className="text-sm text-muted">Theme: <span className="font-medium text-fg">{theme === "dark" ? "Dark" : "Light"}</span></span>
          <button onClick={toggle} className="inline-flex items-center gap-2 rounded-xl border border-line/20 px-4 py-2.5 text-sm font-medium transition hover:border-brand-400 hover:bg-brand-500/10">
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}Switch to {theme === "dark" ? "light" : "dark"}
          </button>
        </div>
      </section>
    </div>
  );
}