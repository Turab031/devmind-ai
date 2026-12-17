import { ArrowRight } from "lucide-react";
import { ButtonLink } from "../ui/Button";
import { Logo } from "../ui/Logo";

export function FinalCta() {
  return (
    <>
      <section id="get-started" className="mx-auto max-w-4xl scroll-mt-24 px-5 py-20 text-center lg:px-8">
        <div className="glass rounded-3xl px-6 py-14">
          <h2 className="text-4xl font-bold tracking-tight">Preserve your team's knowledge today</h2>
          <p className="mx-auto mt-4 max-w-lg text-muted">Create an account, connect a repository, and give every new developer a place to start.</p>
          <div className="mt-8 flex justify-center gap-4">
            <ButtonLink to="/register" className="px-6 py-3">Create Account <ArrowRight size={16} /></ButtonLink>
            <ButtonLink to="/login" variant="outline" className="px-6 py-3">Login</ButtonLink>
          </div>
        </div>
      </section>
      <footer className="border-t border-line/10 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 text-sm text-muted sm:flex-row lg:px-8">
          <Logo /><span>© {new Date().getFullYear()} DevMind AI</span>
        </div>
      </footer>
    </>
  );
}
