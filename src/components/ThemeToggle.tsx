"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

type Scheme = "system" | "light" | "dark";

export function ThemeToggle() {
  const [scheme, setScheme] = useState<Scheme>("system");
  const [effectiveDark, setEffectiveDark] = useState(false);

  useEffect(() => {
    const syncState = () => {
      let stored: string | null = null;
      try {
        stored = localStorage.getItem("color-scheme");
      } catch {
        stored = null;
      }
      const next: Scheme =
        stored === "light" || stored === "dark" ? stored : "system";
      setScheme(next);
      const sysDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      setEffectiveDark(next === "dark" || (next === "system" && sysDark));
    };

    syncState();
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", syncState);
    window.addEventListener("storage", syncState);
    return () => {
      mq.removeEventListener("change", syncState);
      window.removeEventListener("storage", syncState);
    };
  }, []);

  const toggleScheme = () => {
    const sysDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const targetIsDark = !effectiveDark;
    const targetLiteral = targetIsDark ? "dark" : "light";

    const meta = document.querySelector('meta[name="color-scheme"]');
    if (targetIsDark === sysDark) {
      try {
        localStorage.removeItem("color-scheme");
      } catch {
        // ignore storage restrictions
      }
      if (meta) meta.setAttribute("content", "light dark");
      setScheme("system");
    } else {
      try {
        localStorage.setItem("color-scheme", targetLiteral);
      } catch {
        // ignore storage restrictions
      }
      if (meta) meta.setAttribute("content", targetLiteral);
      setScheme(targetLiteral);
    }
    setEffectiveDark(targetIsDark);
  };

  return (
    <button
      type="button"
      onClick={toggleScheme}
      className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--saffron)] transition-colors cursor-pointer"
      aria-label={
        effectiveDark ? "Switch to light theme" : "Switch to dark theme"
      }
      title={
        scheme === "system"
          ? "Theme: System"
          : scheme === "dark"
            ? "Theme: Dark"
            : "Theme: Light"
      }
    >
      {effectiveDark ? (
        <Sun className="w-4 h-4 text-[var(--saffron)]" />
      ) : (
        <Moon className="w-4 h-4 text-[var(--maroon)]" />
      )}
    </button>
  );
}
