import { createContext, useContext, useEffect, useState } from "react";

type Theme = "light" | "dark";
type ViewMode = "light" | "wire";

interface ThemeContextValue {
  theme: Theme;
  viewMode: ViewMode;
  toggleTheme: () => void;
  setViewMode: (m: ViewMode) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  viewMode: "light",
  toggleTheme: () => {},
  setViewMode: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem("theme");
    if (saved === "dark" || saved === "light") return saved;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });
  const [viewMode, setViewMode] = useState<ViewMode>("light");

  useEffect(() => {
    const html = document.documentElement;
    if (theme === "dark") {
      html.classList.add("dark");
    } else {
      html.classList.remove("dark");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  function toggleTheme() {
    setTheme((t) => (t === "light" ? "dark" : "light"));
  }

  return (
    <ThemeContext.Provider value={{ theme, viewMode, toggleTheme, setViewMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
