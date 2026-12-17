import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Lock, Mail } from "lucide-react";
import { AuthLayout } from "../layouts/AuthLayout";
import { AuthTabs, type AuthMethod } from "../components/ui/AuthTabs";
import { GithubButton } from "../components/ui/GithubPanel";
import { FormField } from "../components/ui/FormField";
import { Button } from "../components/ui/Button";
import { PageTransition } from "../components/PageTransition";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { errorMessage } from "../services/api";
import { validators } from "../utils/validation";

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? "/app";

  const [method, setMethod] = useState<AuthMethod>("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const next = { email: validators.email(email), password: password ? "" : "Enter your password." };
    setErrors(next);
    if (next.email || next.password) return;
    setLoading(true);
    try {
      await login(email.trim(), password);
      toast("Welcome back.", "success");
      navigate(from, { replace: true });
    } catch (err) {
      toast(errorMessage(err), "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout tagline="Your AI-Powered Engineering Knowledge Platform" points={["Access your projects", "Chat with your codebase", "Track commits & get guidance"]}>
      <PageTransition>
        <h1 className="text-3xl font-bold">Welcome back</h1>
        <p className="mt-1.5 text-sm text-muted">Sign in to continue to DevMind AI</p>

        <div className="mt-6"><AuthTabs method={method} onChange={setMethod} emailLabel="Email Login" /></div>

        {method === "github" ? (
          <div className="mt-6 space-y-4">
            <GithubButton label="Continue with GitHub" />
            <p className="text-center text-xs text-muted">Prefer email? Switch back to Email Login.</p>
          </div>
        ) : (
          <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
            <FormField label="Email" type="email" autoComplete="email" placeholder="Enter your email" icon={<Mail size={17} />} value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
            <FormField label="Password" type="password" autoComplete="current-password" placeholder="Enter your password" icon={<Lock size={17} />} value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} />
            <div className="text-right">
              <button type="button" onClick={() => toast("Password reset isn't available yet. Ask a team admin for help.", "info")} className="text-xs text-brand-300 hover:underline">Forgot password?</button>
            </div>
            <Button type="submit" loading={loading} className="w-full py-3">Sign In <ArrowRight size={16} /></Button>
            <div className="flex items-center gap-3 text-xs text-muted"><span className="h-px flex-1 bg-line/10" />or continue with<span className="h-px flex-1 bg-line/10" /></div>
            <GithubButton label="Continue with GitHub" />
          </form>
        )}

        <p className="mt-6 text-center text-sm text-muted">Don't have an account? <Link to="/register" className="font-medium text-brand-300 hover:underline">Register</Link></p>
      </PageTransition>
    </AuthLayout>
  );
}
