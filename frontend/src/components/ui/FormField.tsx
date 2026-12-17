import { useState, type InputHTMLAttributes, type ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon: ReactNode;
  error?: string;
}

export function FormField({ label, icon, error, type = "text", id, ...rest }: Props) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  const inputId = id ?? label.replace(/\s+/g, "-").toLowerCase();
  return (
    <div>
      <label htmlFor={inputId} className="sr-only">{label}</label>
      <div className={`field ${error ? "!border-rose-400/70" : ""}`}>
        <span className="text-muted" aria-hidden="true">{icon}</span>
        <input id={inputId} type={isPassword && show ? "text" : type} aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-err` : undefined} {...rest} />
        {isPassword && (
          <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} className="text-muted hover:text-fg">
            {show ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        )}
      </div>
      {error && <p id={`${inputId}-err`} className="mt-1.5 text-xs text-rose-400">{error}</p>}
    </div>
  );
}
