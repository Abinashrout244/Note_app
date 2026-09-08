import React from "react";

const Loader = () => {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/80 backdrop-blur-md transition-all duration-500">
      {/* Outer pulsing ring */}
      <div className="relative flex items-center justify-center">
        <div className="h-16 w-16 rounded-full border-4 border-cyan-500/20 border-t-cyan-400 animate-spin" />
        <div className="absolute h-8 w-8 rounded-full bg-cyan-400/20 blur-sm animate-pulse" />
      </div>

      {/* Loading message */}
      <p className="mt-4 text-sm font-medium tracking-wider text-slate-300 animate-pulse">
        INITIALIZING...
      </p>
    </div>
  );
};

export default Loader;
