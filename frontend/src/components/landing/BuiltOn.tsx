import { Container, Database, GitBranch, Layers, Sparkles, Zap, type LucideIcon } from "lucide-react";

const stack: { icon: LucideIcon; name: string }[] = [
  { icon: GitBranch, name: "GitHub" }, { icon: Zap, name: "Groq" }, { icon: Sparkles, name: "Gemini" },
  { icon: Layers, name: "ChromaDB" }, { icon: Database, name: "MongoDB" }, { icon: Container, name: "Docker" },
];

export function BuiltOn() {
  return (
    <section id="stack" className="mx-auto max-w-7xl scroll-mt-24 px-5 pb-6 pt-4 text-center lg:px-8">
      <p className="text-sm text-muted">Built on technology engineers already trust</p>
      <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-12 gap-y-5">
        {stack.map(({ icon: Icon, name }) => (
          <li key={name} className="flex items-center gap-2.5 text-xl font-semibold text-muted transition hover:text-fg"><Icon size={24} />{name}</li>
        ))}
      </ul>
    </section>
  );
}
