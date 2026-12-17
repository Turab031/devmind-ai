import { Brain } from "lucide-react";
import { Link } from "react-router-dom";

export function Logo({ size = "md", stacked = false, iconOnly = false }: { size?: "md" | "xl"; stacked?: boolean; iconOnly?: boolean }) {
  const icon = size === "xl" ? 64 : 30;
  return (
    <Link to="/" aria-label="DevMind AI home"
      className={`inline-flex items-center gap-2.5 font-bold ${stacked ? "flex-col" : ""} ${size === "xl" ? "text-4xl" : "text-lg"}`}>
      <Brain size={icon} strokeWidth={1.6} className="text-brand-400 drop-shadow-[0_0_12px_rgba(124,92,255,.8)]" />
      {!iconOnly && <span>DevMind <span className="text-brand-sky">AI</span></span>}
    </Link>
  );
}