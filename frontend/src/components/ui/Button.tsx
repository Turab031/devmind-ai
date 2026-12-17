import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Link, type LinkProps } from "react-router-dom";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";

type Variant = "primary" | "outline" | "ghost";
const base = "inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition duration-200 disabled:cursor-not-allowed disabled:opacity-60";
const variants: Record<Variant, string> = {
  primary: "bg-brand-gradient text-white shadow-glow hover:brightness-110",
  outline: "border border-line/20 text-fg hover:border-brand-400 hover:bg-brand-500/10",
  ghost: "text-muted hover:text-fg",
};

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  loading?: boolean;
  children: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { variant = "primary", loading, children, className = "", disabled, ...rest }, ref) {
  return (
    <button ref={ref} disabled={disabled || loading} className={`${base} ${variants[variant]} ${className}`} {...rest}>
      {loading && <Loader2 size={16} className="animate-spin" />}
      {children}
    </button>
  );
});

export function ButtonLink({ variant = "primary", className = "", children, ...rest }: LinkProps & { variant?: Variant; children: ReactNode }) {
  return (
    <motion.span whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} className="inline-flex">
      <Link className={`${base} ${variants[variant]} ${className}`} {...rest}>{children}</Link>
    </motion.span>
  );
}
