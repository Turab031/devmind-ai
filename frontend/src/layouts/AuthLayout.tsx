import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { Logo } from "../components/ui/Logo";
import { GlowBackground } from "../components/ui/GlowBackground";

interface Props { tagline: string; heading?: string; points: string[]; children: ReactNode }

/** Shared split layout for login and register: brand panel left, glass card right. */
export function AuthLayout({ tagline, heading, points, children }: Props) {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <GlowBackground />
      <div className="mx-auto grid min-h-screen max-w-6xl items-center gap-8 px-5 py-10 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }} className="hidden flex-col items-center text-center lg:flex">
          <Logo size="xl" stacked />
          {heading && <h2 className="mt-10 text-2xl font-semibold">{heading}</h2>}
          <p className="mt-4 max-w-xs text-lg leading-relaxed text-muted">{tagline}</p>
          <ul className="mt-10 space-y-3.5 text-left text-sm">
            {points.map((p) => (
              <li key={p} className="flex items-center gap-3"><CheckCircle2 size={18} className="text-brand-400" />{p}</li>
            ))}
          </ul>
        </motion.div>

        <div className="mx-auto w-full max-w-md">
          <div className="mb-6 flex justify-center lg:hidden"><Logo /></div>
          <motion.div initial={{ opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.5, ease: "easeOut" }}
            className="glass rounded-3xl p-7 sm:p-9">
            {children}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
