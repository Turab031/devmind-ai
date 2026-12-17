import { Github } from "lucide-react";
import { useToast } from "../../contexts/ToastContext";

/** GitHub OAuth is built in Milestone 2; until then we say so instead of faking a sign-in. */
export function GithubButton({ label }: { label: string }) {
  const toast = useToast();
  return (
    <button type="button" onClick={() => toast("GitHub sign-in arrives with repository connection (Milestone 2). Use email for now.", "info")}
      className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-line/15 bg-bg/40 py-3 text-sm font-medium transition hover:border-brand-400 hover:bg-brand-500/10">
      <Github size={18} />{label}
    </button>
  );
}
