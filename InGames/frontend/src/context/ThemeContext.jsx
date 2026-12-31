import { createContext, useContext, useEffect } from "react";

// FOLD is a dark-only design (ultra-dark obsidian surfaces with neon accents),
// so there is no theme switching any more. The context is kept so existing
// imports keep working; `theme` is always "dark".
const ThemeContext = createContext({ theme: "dark" });

export function ThemeProvider({ children }) {
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);
  return <ThemeContext.Provider value={{ theme: "dark" }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
