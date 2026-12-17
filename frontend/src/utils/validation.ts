const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validators = {
  name: (v: string) => (v.trim().length < 2 ? "Enter your full name." : ""),
  email: (v: string) => (EMAIL.test(v.trim()) ? "" : "Enter a valid email address."),
  password: (v: string) => (v.length < 8 ? "Use at least 8 characters." : ""),
  confirm: (v: string, original: string) => (v === original ? "" : "Passwords don't match."),
};
