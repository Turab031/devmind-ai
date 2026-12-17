import { Github, Mail } from "lucide-react";

export type AuthMethod = "email" | "github";

export function AuthTabs({ method, onChange, emailLabel }: { method: AuthMethod; onChange: (m: AuthMethod) => void; emailLabel: string }) {
  const tab = (active: boolean) =>
    `flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition ${active ? "bg-brand-gradient text-white shadow-glow" : "text-muted hover:text-fg"}`;
  return (
    <div role="tablist" className="flex gap-1 rounded-xl border border-line/10 bg-bg/40 p-1">
      <button role="tab" type="button" aria-selected={method === "email"} className={tab(method === "email")} onClick={() => onChange("email")}><Mail size={15} />{emailLabel}</button>
      <button role="tab" type="button" aria-selected={method === "github"} className={tab(method === "github")} onClick={() => onChange("github")}><Github size={15} />GitHub</button>
    </div>
  );
}
