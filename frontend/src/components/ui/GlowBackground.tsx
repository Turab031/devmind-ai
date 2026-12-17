/** Animated purple/blue glows + faint grid. Purely decorative. */
export function GlowBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-bg" />
      <div className="absolute -left-40 -top-40 h-[34rem] w-[34rem] animate-drift rounded-full bg-brand-500/25 blur-[120px]" />
      <div className="absolute right-[-10rem] top-1/4 h-[30rem] w-[30rem] animate-drift rounded-full bg-brand-sky/20 blur-[130px] [animation-delay:-6s]" />
      <div className="absolute bottom-[-12rem] left-1/3 h-[32rem] w-[40rem] animate-drift rounded-full bg-fuchsia-600/15 blur-[140px] [animation-delay:-10s]" />
      <div className="absolute inset-0 opacity-[0.07]"
        style={{ backgroundImage: "linear-gradient(rgb(var(--line)) 1px,transparent 1px),linear-gradient(90deg,rgb(var(--line)) 1px,transparent 1px)", backgroundSize: "56px 56px",
          maskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)", WebkitMaskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)" }} />
    </div>
  );
}
