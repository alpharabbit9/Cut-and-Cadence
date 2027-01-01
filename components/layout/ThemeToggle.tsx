"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { readTheme, setTheme, subscribeTheme, type Theme } from "@/lib/theme/theme";

const serverTheme = (): Theme => "light";

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribeTheme, readTheme, serverTheme);

  return (
    <button
      type="button"
      role="switch"
      aria-checked={theme === "dark"}
      aria-label="Dark theme"
      className="theme-toggle"
      onClick={() => void setTheme(readTheme() === "dark" ? "light" : "dark", flushSync)}
    >
      <span className="theme-toggle__track" aria-hidden="true">
        <span className="theme-toggle__thumb" />
        <Sun size={16} strokeWidth={2} className="theme-toggle__sun" />
        <Moon size={16} strokeWidth={2} className="theme-toggle__moon" />
      </span>
    </button>
  );
}
