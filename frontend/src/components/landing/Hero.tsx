import { motion, type Variants } from "framer-motion";
import { ArrowRight, Play, Rocket, ShieldCheck } from "lucide-react";
import { ButtonLink } from "../ui/Button";
import { FloatingCube } from "./FloatingCube";

const container: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.12 } } };
const item: Variants = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } } };

export function Hero() {
  return (
    <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 pt-14 lg:grid-cols-2 lg:px-8 lg:pt-20">
      <motion.div variants={container} initial="hidden" animate="show">
        <motion.span variants={item} className="glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium text-brand-300">
          <Rocket size={13} /> AI-Powered Developer Assistant
        </motion.span>
        <motion.h1 variants={item} className="mt-6 text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
          <span className="text-gradient">DevMind AI</span>
          <span className="mt-2 block text-4xl sm:text-5xl">Never Lose Engineering <span className="text-brand-400">Knowledge</span></span>
        </motion.h1>
        <motion.p variants={item} className="mt-6 max-w-lg text-lg leading-relaxed text-muted">
          An intelligent platform that understands your codebase, tracks development history, and guides new developers with AI-powered insights.
        </motion.p>
        <motion.div variants={item} className="mt-8 flex flex-wrap items-center gap-4">
          <ButtonLink to="/register" className="px-6 py-3">Start Free Trial <ArrowRight size={16} /></ButtonLink>
          <a href="#platform" className="inline-flex items-center gap-2 rounded-xl border border-line/20 px-6 py-3 text-sm font-semibold transition hover:border-brand-400 hover:bg-brand-500/10">
            Watch Demo <Play size={14} fill="currentColor" />
          </a>
        </motion.div>
        <motion.p variants={item} className="mt-8 flex items-center gap-2 text-sm text-muted">
          <ShieldCheck size={16} className="text-brand-400" /> Every answer cites the files and commits it came from.
        </motion.p>
      </motion.div>

      <motion.div initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, delay: 0.2 }}>
        <FloatingCube />
      </motion.div>
    </section>
  );
}
