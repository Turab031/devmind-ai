import { motion } from "framer-motion";
import { Brain, Code2, GitBranch, MessageSquare, Rocket, type LucideIcon } from "lucide-react";

interface Chip { icon: LucideIcon; title: string; pos: string; rotate: string; delay: number }
const chips: Chip[] = [
  { icon: MessageSquare, title: "Ask Anything About Your Code", pos: "left-0 top-6", rotate: "rotateY(18deg) rotateZ(-6deg)", delay: 0 },
  { icon: GitBranch, title: "Track Commits & Understand Changes", pos: "right-0 top-2", rotate: "rotateY(-18deg) rotateZ(6deg)", delay: 1.2 },
  { icon: Rocket, title: "Get Onboarding Roadmap", pos: "bottom-8 left-2", rotate: "rotateY(18deg) rotateZ(8deg)", delay: 2.1 },
  { icon: Code2, title: "Explore Your Codebase", pos: "bottom-4 right-0", rotate: "rotateY(-18deg) rotateZ(-8deg)", delay: 0.6 },
];

/** Glowing isometric core with orbit rings and four floating feature cards. */
export function FloatingCube() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[560px] [perspective:1200px]" aria-hidden="true">
      <div className="absolute inset-[12%] rounded-full bg-brand-500/30 blur-[90px]" />

      {/* orbit rings */}
      <div className="absolute inset-0 grid place-items-center [transform:rotateX(68deg)]">
        <div className="absolute h-[78%] w-[78%] animate-spinSlow rounded-full border border-brand-sky/60 shadow-[0_0_30px_rgba(59,155,255,.5)]" />
        <div className="absolute h-[96%] w-[96%] animate-spinSlow rounded-full border border-brand-400/30 [animation-direction:reverse]" />
      </div>

      {/* core cube */}
      <motion.div className="absolute left-1/2 top-1/2 w-[46%] -translate-x-1/2 -translate-y-1/2" animate={{ y: [0, -14, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}>
        <svg viewBox="0 0 200 220" className="drop-shadow-[0_0_40px_rgba(90,110,255,.8)]">
          <defs>
            <linearGradient id="top" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8D7BFF" /><stop offset="1" stopColor="#4F7BFF" /></linearGradient>
            <linearGradient id="left" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4B3BD6" /><stop offset="1" stopColor="#1B1B73" /></linearGradient>
            <linearGradient id="right" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2F6BFF" /><stop offset="1" stopColor="#142A8F" /></linearGradient>
          </defs>
          <polygon points="100,10 190,60 100,110 10,60" fill="url(#top)" stroke="#C9C2FF" strokeOpacity=".7" />
          <polygon points="10,60 100,110 100,210 10,160" fill="url(#left)" stroke="#9585FF" strokeOpacity=".6" />
          <polygon points="190,60 100,110 100,210 190,160" fill="url(#right)" stroke="#5CC8FF" strokeOpacity=".6" />
        </svg>
        <Brain className="absolute left-1/2 top-[44%] h-[42%] w-[42%] -translate-x-1/2 -translate-y-1/2 text-white drop-shadow-[0_0_14px_rgba(255,255,255,.9)]" strokeWidth={1.4} />
      </motion.div>

      {/* floating cards */}
      {chips.map(({ icon: Icon, title, pos, rotate, delay }) => (
        <motion.div key={title} className={`glass absolute w-[38%] rounded-2xl p-3.5 ${pos}`} style={{ transform: rotate }}
          animate={{ y: [0, -12, 0] }} transition={{ duration: 5 + delay, repeat: Infinity, ease: "easeInOut", delay }}>
          <Icon size={22} className="mb-2 text-brand-400" />
          <p className="text-[13px] font-semibold leading-snug">{title}</p>
        </motion.div>
      ))}
    </div>
  );
}
