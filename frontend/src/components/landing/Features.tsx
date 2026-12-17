import { motion } from "framer-motion";
import { Brain, GitBranch, Network, Rocket, type LucideIcon } from "lucide-react";

const features: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Brain, title: "RAG-Powered Answers", text: "Get accurate answers from your docs and code." },
  { icon: GitBranch, title: "Commit Intelligence", text: "Understand what changed, why, and impact." },
  { icon: Rocket, title: "Developer Onboarding", text: "Know where to start and what to learn." },
  { icon: Network, title: "Codebase Knowledge Graph", text: "See the big picture." },
];

export function Features() {
  return (
    <section id="features" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-10 lg:px-8">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {features.map(({ icon: Icon, title, text }, i) => (
          <motion.article key={title} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ delay: i * 0.08, duration: 0.5 }}
            className="glass glass-hover rounded-2xl p-6">
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-brand-500/15 text-brand-400"><Icon size={26} strokeWidth={1.6} /></div>
            <h3 className="mt-5 text-lg font-semibold leading-snug">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
