"use client";

import { useEffect, useState } from "react";

type Theme = "light" | "dark" | "system";

function applyTheme(theme: Theme) {
  if (typeof document === "undefined") {
    return;
  }
  const root = document.documentElement;
  if (theme === "system") {
    root.removeAttribute("data-theme");
    return;
  }
  root.setAttribute("data-theme", theme);
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("system");
  const [systemTheme, setSystemTheme] = useState<"light" | "dark">("light");
  const nextTheme = (current: Theme): Theme => {
    if (current === "system") return "light";
    if (current === "light") return "dark";
    return "system";
  };

  useEffect(() => {
    const stored = window.localStorage.getItem("hydra-ui-theme") as Theme | null;
    setTheme(stored ?? "system");

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const updateSystemTheme = () =>
      setSystemTheme(media.matches ? "dark" : "light");
    updateSystemTheme();

    const onChange = () => {
      updateSystemTheme();
      applyTheme("system");
    };

    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    window.localStorage.setItem("hydra-ui-theme", theme);
    applyTheme(theme);
  }, [theme]);

  const label = theme === "system" ? `System (${systemTheme})` : theme;

  return (
    <button
      type="button"
      className="theme-toggle-button"
      onClick={() => setTheme((current) => nextTheme(current))}
      title={`Theme: ${label}`}
    >
      {label}
    </button>
  );
}
