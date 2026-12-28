"use client";
import { createContext, useContext, useEffect, useState } from "react";

type Mode = "light" | "dark" | "system";
const Ctx = createContext<{ mode: Mode; setMode: (m: Mode) => void; isDark: boolean }>({ mode: "system", setMode: () => {}, isDark: false });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<Mode>("system");
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const saved = (typeof localStorage !== "undefined" && (localStorage.getItem("cb_theme") as Mode)) || "system";
    setModeState(saved);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = mode === "dark" || (mode === "system" && mq.matches);
      document.documentElement.classList.toggle("dark", dark);
      setIsDark(dark);
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [mode]);

  const setMode = (m: Mode) => { setModeState(m); try { localStorage.setItem("cb_theme", m); } catch {} };
  return <Ctx.Provider value={{ mode, setMode, isDark }}>{children}</Ctx.Provider>;
}
export const useTheme = () => useContext(Ctx);
