/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "rgb(var(--bg) / <alpha-value>)",
        surface: "rgb(var(--surface) / <alpha-value>)",
        fg: "rgb(var(--fg) / <alpha-value>)",
        muted: "rgb(var(--muted) / <alpha-value>)",
        line: "rgb(var(--line) / <alpha-value>)",
        brand: { 300: "#B3A6FF", 400: "#9585FF", 500: "#7C5CFF", 600: "#6A46F5", sky: "#3B9BFF" },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      },
      backgroundImage: {
        "brand-gradient": "linear-gradient(90deg,#7C5CFF 0%,#4F7BFF 100%)",
        "brand-text": "linear-gradient(90deg,#B3A6FF 0%,#7C9BFF 60%,#5CC8FF 100%)",
      },
      boxShadow: { glow: "0 0 32px rgba(124,92,255,.45)" },
      keyframes: {
        drift: { "0%,100%": { transform: "translate3d(0,0,0)" }, "50%": { transform: "translate3d(30px,-24px,0)" } },
        spinSlow: { to: { transform: "rotate(360deg)" } },
      },
      animation: { drift: "drift 14s ease-in-out infinite", spinSlow: "spinSlow 40s linear infinite" },
    },
  },
  plugins: [],
};
