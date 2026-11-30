import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";

type Theme = "light" | "dark";
const storageKey = "feedback-theme";

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const preference = window.matchMedia("(prefers-color-scheme: dark)");
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(storageKey);
    } catch {
      // System preference still works when browser storage is unavailable.
    }
    let hasChoice = saved === "light" || saved === "dark";
    function apply(next: Theme) {
      document.documentElement.classList.toggle("dark", next === "dark");
      setTheme(next);
    }
    apply(saved === "light" || saved === "dark" ? saved : preference.matches ? "dark" : "light");
    function syncSystem(event: MediaQueryListEvent) {
      if (!hasChoice) apply(event.matches ? "dark" : "light");
    }
    function syncStorage(event: StorageEvent) {
      if (event.key !== storageKey) return;
      hasChoice = event.newValue === "light" || event.newValue === "dark";
      apply(event.newValue === "light" || event.newValue === "dark" ? event.newValue : preference.matches ? "dark" : "light");
    }
    function markChoice() {
      hasChoice = true;
    }
    preference.addEventListener("change", syncSystem);
    window.addEventListener("storage", syncStorage);
    window.addEventListener("feedback-theme-change", markChoice);
    return () => {
      preference.removeEventListener("change", syncSystem);
      window.removeEventListener("storage", syncStorage);
      window.removeEventListener("feedback-theme-change", markChoice);
    };
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.classList.toggle("dark", next === "dark");
    setTheme(next);
    window.dispatchEvent(new Event("feedback-theme-change"));
    try {
      localStorage.setItem(storageKey, next);
    } catch {
      // Keep the switch usable even when storage is blocked.
    }
  }

  const label = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      className="fixed top-4 right-4 z-10 size-11 rounded-xl bg-card text-foreground sm:top-6 sm:right-6"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
    >
      {theme === "dark" ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
    </Button>
  );
}