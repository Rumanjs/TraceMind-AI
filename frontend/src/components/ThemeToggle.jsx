import { Moon, SunMedium } from "lucide-react";
import { useTheme } from "@/theme/ThemeContext";

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const nextTheme = theme === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      aria-label="Toggle theme"
      className="group inline-flex h-11 w-20 items-center justify-between rounded-full border border-border bg-surface px-1.5 text-sm transition-all duration-300 hover:border-primary/70 hover:bg-surface/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25"
      onClick={() => setTheme(nextTheme)}
    >
      <span
        className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition-transform duration-300 ${
          theme === "dark" ? "translate-x-9 bg-primary text-primary-foreground" : "translate-x-0 bg-card text-primary"
        }`}
      >
        {theme === "dark" ? <Moon className="h-4 w-4" /> : <SunMedium className="h-4 w-4" />}
      </span>
      <span className="sr-only">Switch to {nextTheme} mode</span>
    </button>
  );
}
