import React, { useContext } from "react";
import { ThemeContext } from "../utils/ThemeContext";

const Loader = ({ text = "Loading workspace..." }) => {
  const { theme } = useContext(ThemeContext);
  const isDark = theme === "Dark";

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center backdrop-blur-md transition-colors duration-200 ${
        isDark ? "bg-[#0b0f17]/85 text-zinc-100" : "bg-white/85 text-zinc-900"
      }`}
    >
      {/* Minimal Precision Spinner */}
      <div className="relative flex h-12 w-12 items-center justify-center">
        {/* Subtle Track Ring */}
        <div
          className={`absolute inset-0 rounded-full border-2 ${
            isDark ? "border-white/[0.08]" : "border-zinc-200/80"
          }`}
        />

        {/* Active Indigo Arc */}
        <div className="h-12 w-12 animate-spin rounded-full border-2 border-transparent border-t-indigo-600 dark:border-t-indigo-400" />

        {/* Center Anchor Dot */}
        <span className="absolute h-1.5 w-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400" />
      </div>

      {/* Subtle Label */}
      {text && (
        <p
          className={`mt-4 text-xs font-medium tracking-wide ${
            isDark ? "text-zinc-400" : "text-zinc-500"
          }`}
        >
          {text}
        </p>
      )}
    </div>
  );
};

export default Loader;
