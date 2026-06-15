import React from "react";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

const ThemeToggle = ({ className = "" }) => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={`relative flex items-center justify-center w-10 h-10 rounded-xl border-2 transition-all duration-300 shadow-lg ${
        isDark
          ? "bg-indigo-500/30 border-indigo-400/70 text-indigo-200 shadow-indigo-500/40 hover:bg-indigo-500/50 hover:border-indigo-300 hover:shadow-indigo-400/60"
          : "bg-amber-400/25 border-amber-400/70 text-amber-300 shadow-amber-400/40 hover:bg-amber-400/40 hover:border-amber-300 hover:shadow-amber-300/60"
      } ${className}`}
    >
      {/* glow ring */}
      <span className={`absolute inset-0 rounded-xl animate-pulse opacity-40 ${
        isDark ? "bg-indigo-400/30" : "bg-amber-400/30"
      }`} />
      {isDark
        ? <Moon className="w-4 h-4 relative z-10" />
        : <Sun  className="w-4 h-4 relative z-10" />
      }
    </button>
  );
};

export default ThemeToggle;
