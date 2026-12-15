import { useLayoutEffect, useState } from "react";
import { ThemeContext } from "../hooks/useTheme";

export function ThemeProvider({ children }) {
  const [theme, updateTheme] = useState(() =>
    document.documentElement.classList.contains("dark") ? "dark" : "light",
  );

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.style.colorScheme = theme;
    document.querySelector('meta[name="theme-color"]').content =
      theme === "dark" ? "#121212" : "#ffffff";
  }, [theme]);

  function setTheme(next) {
    updateTheme(next);
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Keep the selection in memory when storage is blocked.
    }
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
