import type { LucideIcon } from "lucide-react";

export function StatCard({ icon: Icon, label, value, hint }: { icon: LucideIcon; label: string; value: number; hint: string }) {
  return (
    <div className="glass glass-hover rounded-2xl p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted">{label}</span>
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-500/15 text-brand-400"><Icon size={18} /></span>
      </div>
      <p className="mt-3 text-3xl font-bold tabular-nums">{value.toLocaleString()}</p>
      <p className="mt-1 text-xs text-muted">{hint}</p>
    </div>
  );
}