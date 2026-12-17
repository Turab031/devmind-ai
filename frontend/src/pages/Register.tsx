import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Lock, Mail, User } from "lucide-react";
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

type Errors = Partial<Record<"name" | "email" | "password" | "confirm", string>>;

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [method, setMethod] = useState<AuthMethod>("email");
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const next: Errors = {
      name: validators.name(form.name), email: validators.email(form.email),
      password: validators.password(form.password), confirm: validators.confirm(form.confirm, form.password),
    };
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;
    setLoading(true);
    try {
      await register(form.name.trim(), form.email.trim(), form.password);
      toast("Account created. Welcome to DevMind AI.", "success");
      navigate("/app", { replace: true });
    } catch (err) {
      toast(errorMessage(err), "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout heading="Create your account" tagline="Join developers building with confidence." points={["Get started for free", "Access powerful AI tools", "Collaborate with your team"]}>
      <PageTransition>
        <h1 className="text-3xl font-bold">Create account</h1>
        <p className="mt-1.5 text-sm text-muted">Start your journey with DevMind AI</p>

        <div className="mt-6"><AuthTabs method={method} onChange={setMethod} emailLabel="Email Register" /></div>

        {method === "github" ? (
          <div className="mt-6 space-y-4">
            <GithubButton label="Sign up with GitHub" />
            <p className="text-center text-xs text-muted">Prefer email? Switch back to Email Register.</p>
          </div>
        ) : (
          <form onSubmit={onSubmit} noValidate className="mt-6 space-y-3.5">
            <FormField label="Full name" autoComplete="name" placeholder="Full name" icon={<User size={17} />} value={form.name} onChange={set("name")} error={errors.name} />
            <FormField label="Email" type="email" autoComplete="email" placeholder="Enter your email" icon={<Mail size={17} />} value={form.email} onChange={set("email")} error={errors.email} />
            <FormField label="Password" type="password" autoComplete="new-password" placeholder="Create a password" icon={<Lock size={17} />} value={form.password} onChange={set("password")} error={errors.password} />
            <FormField label="Confirm password" type="password" autoComplete="new-password" placeholder="Confirm password" icon={<Lock size={17} />} value={form.confirm} onChange={set("confirm")} error={errors.confirm} />
            <Button type="submit" loading={loading} className="mt-2 w-full py-3">Create Account <ArrowRight size={16} /></Button>
            <p className="pt-1 text-center text-xs text-muted">By creating an account, you agree to our Terms of Service and Privacy Policy.</p>
          </form>
        )}

        <p className="mt-6 border-t border-line/10 pt-5 text-center text-sm text-muted">Already have an account? <Link to="/login" className="font-medium text-brand-300 hover:underline">Sign In</Link></p>
      </PageTransition>
    </AuthLayout>
  );
}
