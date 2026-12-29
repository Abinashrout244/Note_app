import { useState, useContext, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Plus, Trash2, Flag, CalendarDays, Sun, X } from "lucide-react";
import { ThemeContext } from "../../utils/ThemeContext";

export function DetailPanel({
  task,
  onChange,
  onToggleMyDay,
  onToggleTask,
  onClose,
  onDelete,
  fmt,
  T,
  PRIORITY,
  ORDER,
  onTogglePriority,
}) {
  const panelRef = useRef(null);
  const { theme } = useContext(ThemeContext);
  const isDark = theme === "Dark";
  const c = T(isDark);

  const [step, setStep] = useState("");
  const [title, setTitle] = useState(task?.text || "");
  const [notes, setNotes] = useState(task?.notes || "");

  // Keep local inputs in sync when switching tasks
  useEffect(() => {
    setTitle(task?.text || "");
    setNotes(task?.notes || "");
    setStep("");
  }, [task?.id, task?._id, task?.text, task?.notes]);

  // Body scroll lock, focus panel, and close on Escape (same as NoteDetailsDrawer)
  useEffect(() => {
    if (!task) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [task, onClose]);

  const steps = task.steps || [];
  const doneCount = steps.filter((s) => s.done).length;
  const progress =
    steps.length > 0 ? Math.round((doneCount / steps.length) * 100) : 0;

  const getStepKey = (s) => s.id ?? s._id;

  const addStep = () => {
    const v = step.trim();
    if (!v) return;
    onChange({ steps: [...steps, { id: Date.now(), text: v, done: false }] });
    setStep("");
  };

  const toggleStep = (target) => {
    const targetKey = getStepKey(target);
    onChange({
      steps: steps.map((x) =>
        getStepKey(x) === targetKey ? { ...x, done: !x.done } : x,
      ),
    });
  };

  const removeStep = (target) => {
    const targetKey = getStepKey(target);
    onChange({
      steps: steps.filter((x) => getStepKey(x) !== targetKey),
    });
  };

  const commitTitle = () => {
    const updatedTitle = title.trim();
    if (updatedTitle && updatedTitle !== task.text) {
      onChange({ text: updatedTitle });
    } else {
      setTitle(task.text || "");
    }
  };

  // Safe due date parsing (works for both "YYYY-MM-DD" and ISO strings)
  const dueValue = task.due ? String(task.due).slice(0, 10) : "";
  const dueDate = dueValue ? new Date(`${dueValue}T00:00:00`) : null;
  const dueLabel =
    dueDate && !Number.isNaN(dueDate.getTime()) ? fmt(dueDate) : "Select date";

  const accent = task.done ? "#10B981" : "#6941C6";
  const line = isDark ? "border-white/[0.08]" : "border-zinc-200/70";
  const muted = isDark ? "text-zinc-500" : "text-zinc-400";
  const strong = isDark ? "text-zinc-200" : "text-zinc-700";
  const label = `mb-2 text-[11px] font-semibold uppercase tracking-widest ${c.muted}`;

  return (
    <div className="fixed inset-0 z-[60]">
      {/* Exact backdrop animation from NoteDetailsDrawer */}
      <motion.button
        type="button"
        aria-label="Close task details"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 h-full w-full cursor-default bg-black/20"
      />

      {/* Exact drawer spring animation & shell from NoteDetailsDrawer */}
      <motion.aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-details-title"
        tabIndex={-1}
        initial={{ x: "105%" }}
        animate={{ x: 0 }}
        exit={{ x: "105%" }}
        transition={{ type: "spring", stiffness: 320, damping: 34 }}
        className={`absolute inset-y-0 right-0 flex w-full max-w-sm flex-col overflow-hidden border shadow-[0_30px_80px_-20px_rgba(18,12,36,0.55)] outline-none sm:inset-y-3 sm:right-3 sm:rounded-[28px] ${
          isDark ? "border-white/10 bg-[#121018]" : "border-white bg-white"
        }`}
      >
        {/* Soft top gradient wash */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-56"
          style={{
            background: `linear-gradient(180deg, ${accent}2E, transparent)`,
          }}
        />

        {/* Toolbar */}
        <div className="relative flex items-center justify-between gap-3 px-5 pt-5 sm:px-9">
          <span
            className={`flex min-w-0 items-center gap-2 rounded-full border py-1.5 pl-2.5 pr-3.5 text-xs font-medium backdrop-blur ${line} ${strong} ${
              isDark ? "bg-white/5" : "bg-white/70"
            }`}
          >
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{
                backgroundColor: accent,
                boxShadow: `0 0 0 4px ${accent}33`,
              }}
            />
            <span className="truncate">{task.done ? "Completed" : "Task"}</span>
          </span>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close task details"
            className={`grid h-10 w-10 shrink-0 place-items-center rounded-full transition ${
              isDark
                ? "bg-white/5 text-zinc-300 hover:bg-white/10"
                : "bg-white/70 text-zinc-500 hover:bg-zinc-100"
            }`}
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="relative min-h-0 flex-1 space-y-6 overflow-y-auto px-5 pb-10 pt-8 sm:px-9">
          {/* Title & Action Pills */}
          <div>
            <input
              id="task-details-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={commitTitle}
              onKeyDown={(e) => {
                if (e.key === "Enter") e.currentTarget.blur();
              }}
              placeholder="Task title"
              className={`w-full bg-transparent text-3xl font-semibold leading-tight tracking-tight outline-none sm:text-4xl ${
                task.done
                  ? `line-through opacity-60 ${c.muted}`
                  : isDark
                    ? "text-white placeholder:text-zinc-500"
                    : "text-zinc-900 placeholder:text-zinc-400"
              }`}
            />

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onToggleTask}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition active:scale-95 ${
                  task.done
                    ? "bg-[#6941C6] text-white shadow-sm shadow-[#6941C6]/30"
                    : isDark
                      ? "bg-white/[0.07] text-violet-300 hover:bg-white/10"
                      : "bg-[#F4F0FD] text-[#6941C6] hover:bg-[#EAE2FB]"
                }`}
              >
                <Check size={13} strokeWidth={2.5} />
                {task.done ? "Completed" : "Mark complete"}
              </button>

              <button
                type="button"
                onClick={onToggleMyDay}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition active:scale-95 ${
                  task.myDay
                    ? isDark
                      ? "bg-amber-500/20 text-amber-300"
                      : "bg-amber-50 text-amber-600"
                    : isDark
                      ? "bg-white/[0.07] text-zinc-300 hover:bg-white/10"
                      : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200/70"
                }`}
              >
                <Sun size={13} />
                {task.myDay ? "In My Day" : "Add to My Day"}
              </button>
            </div>

            <div
              className="mt-6 h-1 w-14 rounded-full"
              style={{ backgroundColor: accent }}
            />
          </div>

          {/* Priority */}
          <div>
            <p className={label}>Priority</p>
            <div
              className={`flex rounded-2xl p-1 ${
                isDark ? "bg-white/[0.04]" : "bg-zinc-100/80"
              }`}
            >
              {ORDER.map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => onTogglePriority(k)}
                  className={`flex flex-1 items-center justify-center gap-1 rounded-xl py-1.5 text-xs font-medium transition active:scale-95 ${
                    task.priority === k
                      ? `${PRIORITY[k].active} shadow-sm`
                      : c.muted
                  }`}
                >
                  <Flag size={11} /> {PRIORITY[k].label}
                </button>
              ))}
            </div>
          </div>

          {/* Due Date */}
          <div>
            <p className={label}>Due date</p>
            <div className="flex items-center gap-2">
              <div
                className={`relative flex flex-1 cursor-pointer items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-sm transition ${
                  isDark
                    ? "bg-white/[0.04] hover:bg-white/[0.06]"
                    : "bg-zinc-100/80 hover:bg-zinc-100"
                }`}
              >
                <CalendarDays
                  size={15}
                  className={dueValue ? "text-violet-500" : c.muted}
                />
                <span
                  className={`flex-1 font-medium ${
                    dueValue
                      ? isDark
                        ? "text-zinc-100"
                        : "text-zinc-900"
                      : c.muted
                  }`}
                >
                  {dueLabel}
                </span>
                <input
                  type="date"
                  value={dueValue}
                  onChange={(e) => onChange({ due: e.target.value })}
                  onClick={(e) => e.currentTarget.showPicker?.()}
                  aria-label="Due date"
                  className={`absolute inset-0 h-full w-full cursor-pointer opacity-0 ${
                    isDark ? "[color-scheme:dark]" : ""
                  }`}
                />
              </div>
              {dueValue && (
                <button
                  type="button"
                  onClick={() => onChange({ due: "" })}
                  aria-label="Clear date"
                  className={`rounded-xl p-2.5 transition ${c.muted} hover:text-red-500 ${c.hover}`}
                >
                  <X size={15} />
                </button>
              )}
            </div>
          </div>

          {/* Steps */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <p
                className={`text-[11px] font-semibold uppercase tracking-widest ${c.muted}`}
              >
                Steps
              </p>
              {steps.length > 0 && (
                <span
                  className={`text-[11px] font-medium tabular-nums ${c.muted}`}
                >
                  {doneCount}/{steps.length} · {progress}%
                </span>
              )}
            </div>

            {steps.length > 0 && (
              <div
                className={`mb-3 h-1.5 w-full overflow-hidden rounded-full ${
                  isDark ? "bg-white/[0.06]" : "bg-zinc-200/80"
                }`}
              >
                <motion.div
                  initial={false}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="h-full rounded-full bg-[#6941C6]"
                />
              </div>
            )}

            <ul className="space-y-1">
              <AnimatePresence initial={false}>
                {steps.map((s) => (
                  <motion.li
                    key={getStepKey(s)}
                    layout
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.15 }}
                    className={`group flex items-center gap-2.5 rounded-xl px-2 py-1.5 transition ${
                      isDark ? "hover:bg-white/[0.04]" : "hover:bg-zinc-100/70"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleStep(s)}
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 transition ${
                        s.done
                          ? "border-[#6941C6] bg-[#6941C6]"
                          : isDark
                            ? "border-zinc-600 hover:border-violet-400"
                            : "border-zinc-300 hover:border-[#6941C6]"
                      }`}
                    >
                      {s.done && (
                        <Check
                          size={9}
                          strokeWidth={4}
                          className="text-white"
                        />
                      )}
                    </button>
                    <span
                      className={`flex-1 text-sm ${
                        s.done ? `line-through ${c.muted}` : c.title
                      }`}
                    >
                      {s.text}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeStep(s)}
                      aria-label="Remove step"
                      className="rounded-md p-1 text-red-500 opacity-0 transition hover:bg-red-500/10 group-hover:opacity-100"
                    >
                      <X size={13} />
                    </button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>

            <div
              className={`mt-2 flex items-center gap-2 rounded-2xl px-3 py-2 ${
                isDark ? "bg-white/[0.04]" : "bg-zinc-100/80"
              }`}
            >
              <button
                type="button"
                onClick={addStep}
                disabled={!step.trim()}
                aria-label="Add step"
                className="shrink-0 rounded-md p-1 text-violet-500 transition hover:bg-violet-500/10 active:scale-95 disabled:opacity-40"
              >
                <Plus size={15} />
              </button>
              <input
                value={step}
                onChange={(e) => setStep(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addStep()}
                placeholder="Add a step"
                className={`w-full bg-transparent text-sm outline-none ${
                  isDark
                    ? "text-zinc-100 placeholder:text-zinc-500"
                    : "text-zinc-900 placeholder:text-zinc-400"
                }`}
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <p className={label}>Notes</p>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              onBlur={() => {
                if (notes !== (task.notes || "")) {
                  onChange({ notes });
                }
              }}
              rows={4}
              placeholder="Add a note..."
              className={`w-full resize-none rounded-2xl p-3.5 text-sm leading-relaxed outline-none transition focus:ring-2 focus:ring-violet-500/30 ${
                isDark
                  ? "bg-white/[0.04] text-zinc-100 placeholder:text-zinc-500"
                  : "bg-zinc-100/80 text-zinc-900 placeholder:text-zinc-400"
              }`}
            />
          </div>
        </div>

        {/* Footer */}
        <div
          className={`relative flex flex-wrap items-center justify-between gap-3 border-t px-5 py-4 text-xs sm:px-9 ${line}`}
        >
          <div>
            <p className={muted}>Created</p>
            <p className={`mt-0.5 font-medium ${strong}`}>
              {fmt(new Date(task.createdAt || task.id))}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onDelete();
              onClose();
            }}
            className="flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-red-500 transition hover:bg-red-500/10 active:scale-95"
          >
            <Trash2 size={14} /> Delete
          </button>
        </div>
      </motion.aside>
    </div>
  );
}
