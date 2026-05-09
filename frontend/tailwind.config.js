/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Space Grotesk", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        background: "var(--color-background)",
        card: "var(--color-card)",
        surface: "var(--color-surface)",
        border: "var(--color-border)",
        overlay: "var(--color-overlay)",
        foreground: "var(--color-foreground)",
        "muted-foreground": "var(--color-muted)",
        primary: "var(--color-primary)",
        "primary-foreground": "var(--color-primary-foreground)",
        success: "var(--color-success)",
        danger: "var(--color-danger)",
        warning: "var(--color-warning)",
        cyber: {
          bg: "var(--color-background)",
          bg2: "var(--color-surface)",
          card: "var(--color-card)",
          cyan: "var(--color-primary)",
          danger: "var(--color-danger)",
          success: "var(--color-success)",
          warning: "var(--color-warning)",
          text: "var(--color-foreground)",
          muted: "var(--color-muted)",
          border: "var(--color-border)",
        },
      },
      boxShadow: {
        glow: "0 0 34px var(--color-primary-glow)",
        danger: "0 0 32px var(--color-danger-glow)",
        panel: "0 24px 90px var(--color-panel-shadow)",
      },
      backgroundImage: {
        "cyber-grid":
          "linear-gradient(var(--color-grid-line) 1px, transparent 1px), linear-gradient(90deg, var(--color-grid-line) 1px, transparent 1px)",
        "radial-cyan": "radial-gradient(circle at center, var(--color-primary-radial), transparent 45%)",
      },
      keyframes: {
        "grid-pan": {
          "0%": { backgroundPosition: "0px 0px, 0px 0px" },
          "100%": { backgroundPosition: "64px 64px, 64px 64px" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-12px)" },
        },
        scan: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
        pulseGlow: {
          "0%, 100%": { opacity: "0.35", transform: "scale(1)" },
          "50%": { opacity: "0.75", transform: "scale(1.04)" },
        },
      },
      animation: {
        "grid-pan": "grid-pan 18s linear infinite",
        float: "float 6s ease-in-out infinite",
        scan: "scan 2s ease-in-out infinite",
        "pulse-glow": "pulseGlow 3s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
