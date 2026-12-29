import { useContext } from "react";
import {
  Check,
  Flag,
  CalendarDays,
  Sun,
  AlertCircle,
  ListChecks,
} from "lucide-react";
import { ThemeContext } from "../../utils/ThemeContext";
import { motion, AnimatePresence } from "framer-motion";

export function TaskRow({
  task,
  selected,
  onSelect,
  onToggle,
  onCycle,
  PRIORITY,
  T,
  dueInfo,
}) {
  const { theme } = useContext(ThemeContext);
  const isDark = theme === "Dark";
  const c = T(isDark);
  const p = PRIORITY[task.priority];
  const d = dueInfo(task.due);
  const steps = task.steps || [];
  const stepsDone = steps.filter((s) => s.done).length;
  const progress =
    steps.length > 0 ? Math.round((stepsDone / steps.length) * 100) : 0;

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      onClick={onSelect}
      className={`group relative flex cursor-pointer items-center gap-3.5 overflow-hidden rounded-2xl border py-3.5 pl-5 pr-4 transition-all ${
        selected
          ? isDark
            ? "border-indigo-400/40 bg-gradient-to-r from-indigo-500/20 via-indigo-500/10 to-[#111118] shadow-lg shadow-indigo-500/10"
            : "border-indigo-200 bg-gradient-to-r from-indigo-50 via-indigo-50/40 to-white shadow-md shadow-indigo-100/80"
          : isDark
            ? "border-white/10 bg-[#111118] hover:border-white/20 hover:bg-white/[0.04]"
            : "border-indigo-100/80 bg-white hover:border-indigo-200 hover:shadow-md hover:shadow-indigo-100/50"
      }`}
    >
      {/* Left accent bar matching DetailPanel indigo bar */}
      <span
        className={`absolute inset-y-3.5 left-0 w-1 rounded-r-full transition-opacity ${p.bar} ${
          task.done ? "opacity-20" : selected ? "opacity-100" : "opacity-80"
        }`}
      />

      {/* Check button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggle();
        }}
        aria-label={task.done ? "Mark as not done" : "Mark as done"}
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition active:scale-90 ${
          task.done
            ? "border-indigo-500 bg-indigo-500 shadow-sm shadow-indigo-500/30"
            : isDark
              ? "border-zinc-600 hover:border-indigo-400"
              : "border-zinc-300 hover:border-indigo-500"
        }`}
      >
        <AnimatePresence>
          {task.done && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 22 }}
            >
              <Check size={12} strokeWidth={3.5} className="text-white" />
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      {/* Main content */}
      <div className="min-w-0 flex-1">
        <p
          className={`truncate text-sm font-semibold tracking-tight ${
            task.done
              ? `line-through opacity-60 ${c.muted}`
              : isDark
                ? "text-zinc-100"
                : "text-zinc-900"
          }`}
        >
          {task.text}
        </p>

        {/* Pill metadata matching DetailPanel chips */}
        {((task.myDay && !task.done) ||
          (d && !task.done) ||
          steps.length > 0) && (
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] font-medium">
            {task.myDay && !task.done && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 ${
                  isDark
                    ? "bg-amber-500/15 text-amber-300"
                    : "bg-amber-50 text-amber-600"
                }`}
              >
                <Sun size={10} /> My Day
              </span>
            )}

            {d && !task.done && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 ${
                  d.late
                    ? isDark
                      ? "bg-rose-500/15 text-rose-400"
                      : "bg-rose-50 text-rose-600"
                    : isDark
                      ? "bg-white/[0.06] text-zinc-300"
                      : "bg-zinc-100 text-zinc-600"
                }`}
              >
                {d.late ? (
                  <AlertCircle size={10} />
                ) : (
                  <CalendarDays size={10} />
                )}
                {d.label}
              </span>
            )}

            {steps.length > 0 && (
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 tabular-nums ${
                  isDark
                    ? "bg-white/[0.06] text-zinc-300"
                    : "bg-zinc-100 text-zinc-600"
                }`}
              >
                <ListChecks size={10} />
                {stepsDone}/{steps.length}
                <span
                  className={`h-1 w-8 overflow-hidden rounded-full ${
                    isDark ? "bg-white/10" : "bg-zinc-300/70"
                  }`}
                >
                  <span
                    style={{ width: `${progress}%` }}
                    className="block h-full rounded-full bg-indigo-500 transition-all duration-300"
                  />
                </span>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Priority pill */}
      {!task.done && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onCycle();
          }}
          title="Change priority"
          className={`hidden items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition active:scale-95 sm:flex ${p.chip}`}
        >
          <Flag size={11} /> {p.label}
        </button>
      )}
    </motion.li>
  );
}
