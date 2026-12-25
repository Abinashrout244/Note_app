import React, { useContext } from "react";
import { Link, useNavigate } from "react-router";
import { motion } from "framer-motion";
import { ArrowLeft, Home } from "lucide-react";
import { ThemeContext } from "../utils/ThemeContext";

const ErrorPage = () => {
  const isDark = useContext(ThemeContext)?.theme === "Dark";
  const navigate = useNavigate();

  return (
    <main
      className={`grid min-h-dvh place-items-center px-6 py-12 text-center ${
        isDark ? "bg-[#0B0A10] text-white" : "bg-[#F8F7FC] text-zinc-900"
      }`}
    >
      <div className="w-full max-w-md">
        {/* The missing note */}
        <div className="relative mx-auto h-60 w-56" aria-hidden="true">
          <div className="absolute inset-0 -rotate-6 rounded-3xl border-2 border-dashed border-[#6941C6]/35" />
          <motion.div
            initial={{ rotate: 0, y: -12, opacity: 0 }}
            animate={{ rotate: 6, y: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 180, damping: 14 }}
            className={`absolute inset-0 overflow-hidden rounded-3xl border shadow-[0_30px_60px_-20px_rgba(105,65,198,0.45)] ${
              isDark ? "border-white/10 bg-[#17141f]" : "border-white bg-white"
            }`}
          >
            <div className="h-2.5 bg-[#6941C6]" />
            <p className="mt-9 text-7xl font-bold tracking-tighter text-[#6941C6]">
              404
            </p>
            <div className="mx-auto mt-7 w-36 space-y-2.5">
              <div className="h-2 rounded-full bg-zinc-500/20" />
              <div className="h-2 w-4/5 rounded-full bg-zinc-500/20" />
              <div className="h-2 w-1/2 rounded-full bg-zinc-500/20" />
            </div>
          </motion.div>
        </div>

        <h1 className="mt-12 text-3xl font-semibold tracking-tight">
          This page isn’t here
        </h1>
        <p
          className={`mx-auto mt-3 max-w-xs text-base leading-relaxed ${isDark ? "text-zinc-400" : "text-zinc-500"}`}
        >
          The link may be broken, or the page was moved or deleted.
        </p>

        <div className="mt-8 flex flex-col-reverse justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className={`flex items-center justify-center gap-2 rounded-full border px-6 py-3 text-sm font-medium transition active:scale-95 ${
              isDark
                ? "border-white/10 hover:bg-white/5"
                : "border-zinc-200 bg-white hover:bg-zinc-50"
            }`}
          >
            <ArrowLeft size={16} /> Go back
          </button>
          <Link
            to="/"
            className="flex items-center justify-center gap-2 rounded-full bg-[#6941C6] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#6941C6]/30 transition hover:-translate-y-0.5 hover:bg-[#7A52D6] active:scale-95"
          >
            <Home size={16} /> Go to home
          </Link>
        </div>
      </div>
    </main>
  );
};

export default ErrorPage;
