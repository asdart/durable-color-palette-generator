"use client";

import { Sun, Moon } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

interface ThemeToggleProps {
  onThemeChange?: (theme: "light" | "dark") => void;
}

export function ThemeToggle({ onThemeChange }: ThemeToggleProps) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleThemeChange = (newTheme: "light" | "dark") => {
    setTheme(newTheme);
    onThemeChange?.(newTheme);
  };

  if (!mounted) return null;

  return (
    <div className="inline-flex gap-0.5 bg-black/5 dark:bg-white/5 rounded-xl p-0.5">
      <button
        onClick={() => handleThemeChange("light")}
        className={`flex items-center gap-1 px-2 py-0.5 rounded-[10px] text-sm font-medium transition-colors whitespace-nowrap ${
          theme === "light"
            ? "bg-white/80 dark:bg-grayDark-4 text-gray-12 dark:text-grayDark-12"
            : "text-gray-11 dark:text-grayDark-11 hover:opacity-70"
        }`}
      >
        <Sun className="w-5 h-5" />
        <span>Light</span>
      </button>
      <button
        onClick={() => handleThemeChange("dark")}
        className={`flex items-center gap-1 px-2 py-0.5 rounded-[10px] text-sm font-medium transition-colors whitespace-nowrap ${
          theme === "dark"
            ? "bg-white/80 dark:bg-grayDark-4 text-gray-12 dark:text-grayDark-12"
            : "text-gray-11 dark:text-grayDark-11 hover:opacity-70"
        }`}
      >
        <Moon className="w-5 h-5" />
        <span>Dark</span>
      </button>
    </div>
  );
}

