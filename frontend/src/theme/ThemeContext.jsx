import { createContext, useContext, useEffect, useState } from "react";
import { useTraceStore } from "@/store/useTraceStore";

const ThemeContext = createContext({ theme: "dark", setTheme: () => {} });

export function ThemeProvider({ children }) {
  const theme = useTraceStore((state) => state.theme);
  const setTheme = useTraceStore((state) => state.setTheme);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("tracemind-theme");
    if (savedTheme === "light" || savedTheme === "dark") {
      setTheme(savedTheme);
    } else {
      setTheme(window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    }
    setLoaded(true);
  }, [setTheme]);

  useEffect(() => {
    if (!loaded) return;
    window.localStorage.setItem("tracemind-theme", theme);
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.classList.toggle("light", theme === "light");
    document.documentElement.dataset.theme = theme;
  }, [theme, loaded]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
