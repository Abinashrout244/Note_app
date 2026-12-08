import React, { useContext } from "react";
import { ThemeContext } from "../utils/ThemeContext";

export default function Footer() {
  const { theme } = useContext(ThemeContext);
  const isDark = theme === "Dark";

  return (
    <footer
      className={`w-full border-t transition-colors duration-200 ${
        isDark
          ? "border-white/[0.07] bg-[#0b0f17] text-zinc-500"
          : "border-zinc-200/80 bg-white text-zinc-400"
      }`}
    >
      <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-2 px-6 py-5 text-xs sm:flex-row">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
          <span
            className={`font-medium ${
              isDark ? "text-zinc-300" : "text-zinc-700"
            }`}
          >
            NoteFlow
          </span>
          <span>·</span>
          <span>© {new Date().getFullYear()} All rights reserved.</span>
        </div>

        <span
          className={`text-[11px] ${
            isDark ? "text-zinc-600" : "text-zinc-400"
          }`}
        >
          Minimal workspace for ideas &amp; notes
        </span>
      </div>
    </footer>
  );
}
