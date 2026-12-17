import { ButtonLink } from "../components/ui/Button";
import { GlowBackground } from "../components/ui/GlowBackground";

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center px-5 text-center">
      <GlowBackground />
      <div>
        <p className="text-gradient text-7xl font-extrabold">404</p>
        <p className="mt-4 text-muted">That page doesn't exist.</p>
        <div className="mt-6"><ButtonLink to="/">Back to home</ButtonLink></div>
      </div>
    </div>
  );
}
