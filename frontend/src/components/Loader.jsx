import React, { useContext } from "react";
import { ThemeContext } from "../utils/ThemeContext";

const KNOT_PATH =
  "M29.76 18.72 c0 7.28-3.92 13.6-9.84 16.96 c-2.88 1.68-6.24 2.64-9.84 2.64 c-3.6 0-6.88-0.96-9.76-2.64 c0-7.28 3.92-13.52 9.84-16.96 c2.88-1.68 6.24-2.64 9.76-2.64 S26.88 17.04 29.76 18.72 c5.84 3.36 9.76 9.68 9.84 16.96 c-2.88 1.68-6.24 2.64-9.76 2.64 c-3.6 0-6.88-0.96-9.84-2.64 c-5.84-3.36-9.76-9.68-9.76-16.96 c0-7.28 3.92-13.6 9.76-16.96 C25.84 5.12 29.76 11.44 29.76 18.72z";

const animationKeyframes = `
  @keyframes infinity-loader-travel {
    0% { stroke-dashoffset: 0; }
    100% { stroke-dashoffset: -100; }
  }
`;

const Loader = ({ text = "Loading workspace...", size = 96 }) => {
  const { theme } = useContext(ThemeContext);
  const isDark = theme === "Dark";

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center backdrop-blur-xl transition-colors duration-200 ${
        isDark ? "bg-[#070709]/95" : "bg-[#0B0B0F]/85"
      }`}
    >
      <style>{animationKeyframes}</style>

      <div className="relative flex items-center justify-center">
        {/* Energetic red ambient glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-24 w-24 rounded-full blur-2xl"
          style={{
            background: "rgba(239, 68, 68, 0.3)",
          }}
        />

        <svg
          viewBox="-2 -2 44 44"
          height={size}
          width={size}
          aria-hidden="true"
          className="relative drop-shadow-[0_0_10px_rgba(239,68,68,0.5)]"
        >
          {/* Dark subtle track */}
          <path
            d={KNOT_PATH}
            fill="none"
            strokeWidth={3.6}
            pathLength={100}
            className="stroke-white/[0.08]"
          />

          {/* Color 1: Vivid Red (#EF4444) */}
          <path
            d={KNOT_PATH}
            fill="none"
            stroke="#EF4444"
            strokeWidth={4}
            strokeDasharray="18, 82"
            strokeLinecap="round"
            pathLength={100}
            style={{
              animation: "infinity-loader-travel 1.8s linear infinite",
            }}
          />

          {/* Color 2: Electric Orange (#F97316) */}
          <path
            d={KNOT_PATH}
            fill="none"
            stroke="#F97316"
            strokeWidth={4}
            strokeDasharray="14, 86"
            strokeLinecap="round"
            pathLength={100}
            style={{
              animation: "infinity-loader-travel 1.8s linear infinite",
              animationDelay: "-0.6s",
            }}
          />

          {/* Color 3: Bright Coral / Rose (#FB7185) */}
          <path
            d={KNOT_PATH}
            fill="none"
            stroke="#FB7185"
            strokeWidth={4}
            strokeDasharray="14, 86"
            strokeLinecap="round"
            pathLength={100}
            style={{
              animation: "infinity-loader-travel 1.8s linear infinite",
              animationDelay: "-1.2s",
            }}
          />
        </svg>
      </div>

      {/* Label */}
      {text && (
        <p className="mt-4 text-xs font-medium tracking-wide text-zinc-300">
          {text}
        </p>
      )}
      <span className="sr-only">{text || "Loading..."}</span>
    </div>
  );
};

export default Loader;
