import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import {
  Check,
  Plus,
  Trash2,
  Flag,
  CalendarDays,
  ChevronDown,
  Sun,
  Star,
  Inbox,
  X,
  Menu,
  AlertCircle,
} from "lucide-react";
import { ThemeContext } from "../utils/ThemeContext";

/* ---------- constants ---------- */

const STORE_TASKS = "noteflow-todos-v2";

const PRIORITY = {
  high: {
    label: "High",
    rank: 0,
    bar: "bg-rose-500",
    chip: "bg-rose-500/10 text-rose-500",
    active: "bg-rose-500 text-white shadow-sm shadow-rose-500/25",
  },
  medium: {
    label: "Medium",
    rank: 1,
    bar: "bg-amber-500",
    chip: "bg-amber-500/10 text-amber-500",
    active: "bg-amber-500 text-white shadow-sm shadow-amber-500/25",
  },
  low: {
    label: "Low",
    rank: 2,
    bar: "bg-sky-500",
    chip: "bg-sky-500/10 text-sky-500",
    active: "bg-sky-500 text-white shadow-sm shadow-sky-500/25",
  },
};
const ORDER = ["high", "medium", "low"];

const COLORS = {
  indigo: {
    active: "bg-indigo-500/15 text-indigo-500",
    badge: "bg-indigo-500/15 text-indigo-500",
  },
  rose: {
    active: "bg-rose-500/15 text-rose-500",
    badge: "bg-rose-500/15 text-rose-500",
  },
  sky: {
    active: "bg-sky-500/15 text-sky-500",
    badge: "bg-sky-500/15 text-sky-500",
  },
  emerald: {
    active: "bg-emerald-500/15 text-emerald-500",
    badge: "bg-emerald-500/15 text-emerald-500",
  },
};

const SMART = [
  {
    id: "myday",
    label: "My Day",
    icon: Sun,
    color: "indigo",
    test: (t) => t.myDay,
  },
  {
    id: "important",
    label: "Important",
    icon: Star,
    color: "rose",
    test: (t) => t.priority === "high",
  },
  {
    id: "planned",
    label: "Planned",
    icon: CalendarDays,
    color: "sky",
    test: (t) => !!t.due,
  },
  {
    id: "all",
    label: "All tasks",
    icon: Inbox,
    color: "emerald",
    test: () => true,
  },
];

/* ---------- helpers ---------- */

const read = (key, fallback) => {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return v ?? fallback;
  } catch {
    return fallback;
  }
};

const toISO = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;

const fmt = (d) =>
  d.toLocaleDateString(undefined, { day: "numeric", month: "short" });

const dueInfo = (due) => {
  if (!due) return null;
  const d = new Date(due + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((d - today) / 86400000);
  if (diff < 0) return { label: `Overdue · ${fmt(d)}`, late: true };
  if (diff === 0) return { label: "Today", late: false };
  if (diff === 1) return { label: "Tomorrow", late: false };
  return { label: fmt(d), late: false };
};

const T = (isDark) => ({
  page: isDark ? "bg-[#0B0B0B]" : "bg-[#F8F7FC]",
  panel: isDark
    ? "bg-[#0B0B0B] border-white/[0.07]"
    : "bg-white border-zinc-200/80",
  card: isDark
    ? "bg-white/[0.02] border-white/[0.07]"
    : "bg-white border-zinc-200/80",
  line: isDark ? "border-white/[0.07]" : "border-zinc-200/80",
  title: isDark ? "text-zinc-100" : "text-zinc-900",
  muted: isDark ? "text-zinc-400" : "text-zinc-500",
  hover: isDark ? "hover:bg-white/[0.04]" : "hover:bg-zinc-100/80",
  field: isDark
    ? "bg-white/[0.04] text-zinc-100 placeholder:text-zinc-500"
    : "bg-zinc-100/80 text-zinc-900 placeholder:text-zinc-400",
});

/* ---------- small pieces ---------- */

function NavItem({ icon: Icon, label, count, active, color, onClick }) {
  const { theme } = useContext(ThemeContext);
  const c = T(theme === "Dark");
  return (
    <button
      onClick={onClick}
      className={`group flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition active:scale-[0.98] ${
        active ? COLORS[color].active : `${c.muted} ${c.hover}`
      }`}
    >
      <Icon size={16} className="shrink-0" />
      <span className="flex-1 truncate text-left">{label}</span>
      {count > 0 && (
        <span className="text-xs tabular-nums opacity-70">{count}</span>
      )}
    </button>
  );
}

function TaskRow({ task, selected, onSelect, onToggle, onCycle }) {
  const { theme } = useContext(ThemeContext);
  const isDark = theme === "Dark";
  const c = T(isDark);
  const p = PRIORITY[task.priority];
  const d = dueInfo(task.due);
  const steps = task.steps || [];
  const stepsDone = steps.filter((s) => s.done).length;

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ duration: 0.2 }}
      onClick={onSelect}
      className={`group relative flex cursor-pointer items-center gap-3.5 overflow-hidden rounded-xl border py-3 pl-5 pr-3.5 shadow-sm transition-all ${
        selected
          ? isDark
            ? "border-indigo-400/50 bg-indigo-500/10"
            : "border-indigo-400 bg-indigo-50/70"
          : isDark
            ? "border-white/[0.07] bg-white/[0.02] hover:border-white/15 hover:bg-white/[0.04]"
            : "border-zinc-200/80 bg-white hover:border-indigo-300/80 hover:shadow"
      }`}
    >
      <span
        className={`absolute inset-y-3 left-0 w-1 rounded-r-full ${p.bar} ${
          task.done ? "opacity-20" : ""
        }`}
      />

      <button
        onClick={(e) => {
          e.stopPropagation();
          onToggle();
        }}
        aria-label={task.done ? "Mark as not done" : "Mark as done"}
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition active:scale-90 ${
          task.done
            ? "border-indigo-500 bg-indigo-500"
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

      <div className="min-w-0 flex-1">
        <p
          className={`truncate text-sm font-medium ${
            task.done ? `line-through ${c.muted}` : c.title
          }`}
        >
          {task.text}
        </p>
        <div
          className={`mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs ${c.muted}`}
        >
          {task.myDay && !task.done && (
            <span className="flex items-center gap-1 font-medium text-indigo-500">
              <Sun size={11} /> My Day
            </span>
          )}
          {d && !task.done && (
            <span
              className={`flex items-center gap-1 ${
                d.late ? "font-medium text-rose-500" : ""
              }`}
            >
              {d.late ? <AlertCircle size={11} /> : <CalendarDays size={11} />}
              {d.label}
            </span>
          )}
          {steps.length > 0 && (
            <span>
              {stepsDone}/{steps.length} steps
            </span>
          )}
        </div>
      </div>

      {!task.done && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onCycle();
          }}
          title="Change priority"
          className={`hidden items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition active:scale-95 sm:flex ${p.chip}`}
        >
          <Flag size={11} /> {p.label}
        </button>
      )}
    </motion.li>
  );
}

function DetailPanel({ task, onChange, onClose, onDelete }) {
  const { theme } = useContext(ThemeContext);
  const isDark = theme === "Dark";
  const c = T(isDark);
  const [step, setStep] = useState("");
  const steps = task.steps || [];

  const addStep = () => {
    const v = step.trim();
    if (!v) return;
    onChange({ steps: [...steps, { id: Date.now(), text: v, done: false }] });
    setStep("");
  };

  const label = `mb-2 text-[11px] font-semibold uppercase tracking-widest ${c.muted}`;

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 z-30 bg-black/40 backdrop-blur-[1px] lg:hidden"
      />
      <motion.aside
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 40 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className={`fixed inset-y-0 right-0 z-40 flex w-full max-w-sm flex-col border-l lg:static lg:z-auto lg:w-80 lg:max-w-none lg:shrink-0 xl:w-96 ${c.panel}`}
      >
        <div
          className={`flex items-center justify-between border-b px-5 py-3.5 ${c.line}`}
        >
          <p className={`text-sm font-semibold ${c.title}`}>Task details</p>
          <button
            onClick={onClose}
            aria-label="Close"
            className={`rounded-lg p-1.5 transition ${c.muted} ${c.hover}`}
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
          <input
            value={task.text}
            onChange={(e) => onChange({ text: e.target.value })}
            className={`w-full bg-transparent text-lg font-semibold tracking-tight outline-none ${c.title}`}
          />

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => onChange({ done: !task.done })}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition active:scale-95 ${
                task.done ? "bg-indigo-600 text-white" : `${c.field} ${c.hover}`
              }`}
            >
              <Check size={14} /> {task.done ? "Completed" : "Mark complete"}
            </button>
            <button
              onClick={() => onChange({ myDay: !task.myDay })}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition active:scale-95 ${
                task.myDay
                  ? "bg-indigo-500/15 text-indigo-500"
                  : `${c.field} ${c.hover}`
              }`}
            >
              <Sun size={14} /> {task.myDay ? "In My Day" : "Add to My Day"}
            </button>
          </div>

          <div>
            <p className={label}>Priority</p>
            <div
              className={`flex rounded-xl p-1 ${isDark ? "bg-white/[0.04]" : "bg-zinc-100"}`}
            >
              {ORDER.map((k) => (
                <button
                  key={k}
                  onClick={() => onChange({ priority: k })}
                  className={`flex flex-1 items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-medium transition ${
                    task.priority === k ? PRIORITY[k].active : c.muted
                  }`}
                >
                  <Flag size={11} /> {PRIORITY[k].label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className={label}>Due date</p>
            <div className="flex items-center gap-2">
              <label
                className={`flex flex-1 cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-sm ${c.field}`}
              >
                <CalendarDays size={15} className={c.muted} />
                <input
                  type="date"
                  value={task.due || ""}
                  onChange={(e) => onChange({ due: e.target.value })}
                  className={`w-full bg-transparent outline-none ${
                    isDark ? "[color-scheme:dark]" : ""
                  }`}
                />
              </label>
              {task.due && (
                <button
                  onClick={() => onChange({ due: "" })}
                  aria-label="Clear date"
                  className={`rounded-lg p-2 transition ${c.muted} ${c.hover}`}
                >
                  <X size={15} />
                </button>
              )}
            </div>
          </div>

          <div>
            <p className={label}>
              Steps
              {steps.length > 0 && (
                <span className="tracking-normal">
                  {" "}
                  · {steps.filter((s) => s.done).length}/{steps.length}
                </span>
              )}
            </p>
            <ul className="space-y-1">
              {steps.map((s) => (
                <li key={s.id} className="group flex items-center gap-2.5">
                  <button
                    onClick={() =>
                      onChange({
                        steps: steps.map((x) =>
                          x.id === s.id ? { ...x, done: !x.done } : x,
                        ),
                      })
                    }
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 transition ${
                      s.done
                        ? "border-indigo-500 bg-indigo-500"
                        : isDark
                          ? "border-zinc-600"
                          : "border-zinc-300"
                    }`}
                  >
                    {s.done && (
                      <Check size={9} strokeWidth={4} className="text-white" />
                    )}
                  </button>
                  <span
                    className={`flex-1 py-1 text-sm ${
                      s.done ? `line-through ${c.muted}` : c.title
                    }`}
                  >
                    {s.text}
                  </span>
                  <button
                    onClick={() =>
                      onChange({ steps: steps.filter((x) => x.id !== s.id) })
                    }
                    aria-label="Remove step"
                    className="rounded p-1 text-red-500 opacity-0 transition hover:bg-red-500/10 group-hover:opacity-100"
                  >
                    <X size={13} />
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={addStep}
                disabled={!step.trim()}
                aria-label="Add step"
                className="shrink-0 rounded-md p-1 text-indigo-500 transition hover:bg-indigo-500/10 active:scale-95 disabled:opacity-40 disabled:hover:bg-transparent"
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

          <div>
            <p className={label}>Notes</p>
            <textarea
              value={task.notes || ""}
              onChange={(e) => onChange({ notes: e.target.value })}
              rows={4}
              placeholder="Add a note"
              className={`w-full resize-none rounded-xl p-3 text-sm outline-none ${c.field}`}
            />
          </div>
        </div>

        <div
          className={`flex items-center justify-between border-t px-5 py-3 ${c.line}`}
        >
          <p className={`text-xs ${c.muted}`}>
            Created {fmt(new Date(task.createdAt || task.id))}
          </p>
          <button
            onClick={onDelete}
            className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-red-500 transition hover:bg-red-500/10 active:scale-95"
          >
            <Trash2 size={14} /> Delete
          </button>
        </div>
      </motion.aside>
    </>
  );
}

/* ---------- app ---------- */

export default function Todo() {
  const [searchParams, setSearchParams] = useSearchParams();
  const taskInputRef = useRef(null);
  const { theme, search } = useContext(ThemeContext);
  const isDark = theme === "Dark";
  const c = T(isDark);

  const [tasks, setTasks] = useState(() => read(STORE_TASKS, []));
  const [view, setView] = useState("myday");
  const [selectedId, setSelectedId] = useState(null);
  const [showDone, setShowDone] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  const [text, setText] = useState("");
  const [priority, setPriority] = useState("medium");
  const [due, setDue] = useState("");
  const [composerMyDay, setComposerMyDay] = useState(true);

  useEffect(() => {
    try {
      localStorage.setItem(STORE_TASKS, JSON.stringify(tasks));
    } catch {
      /* storage unavailable */
    }
  }, [tasks]);

  const createAction = searchParams.get("create");
  useEffect(() => {
    if (createAction !== "task") return;
    setText("");
    taskInputRef.current?.focus();
    setSearchParams(new URLSearchParams(), { replace: true });
  }, [createAction, setSearchParams]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setSelectedId(null);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const meta = SMART.find((v) => v.id === view) ?? SMART[0];

  const q = (search || "").trim().toLowerCase();
  const inView = useMemo(
    () =>
      tasks
        .filter(meta.test)
        .filter(
          (t) =>
            !q ||
            t.text.toLowerCase().includes(q) ||
            (t.notes || "").toLowerCase().includes(q),
        ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tasks, view, q],
  );

  const active = useMemo(
    () =>
      inView
        .filter((t) => !t.done)
        .sort(
          (a, b) =>
            PRIORITY[a.priority].rank - PRIORITY[b.priority].rank ||
            (a.due || "9999").localeCompare(b.due || "9999") ||
            b.id - a.id,
        ),
    [inView],
  );
  const done = useMemo(
    () => inView.filter((t) => t.done).sort((a, b) => b.id - a.id),
    [inView],
  );

  const total = inView.length;
  const pct = total ? Math.round((done.length / total) * 100) : 0;
  const overallPct = tasks.length
    ? Math.round((tasks.filter((t) => t.done).length / tasks.length) * 100)
    : 0;
  const overdue = active.filter((t) => dueInfo(t.due)?.late).length;
  const highLeft = active.filter((t) => t.priority === "high").length;

  const countFor = (test) => tasks.filter((t) => !t.done && test(t)).length;
  const selected = tasks.find((t) => t.id === selectedId) || null;
  const todayISO = toISO(new Date());

  const update = (id, patch) =>
    setTasks((p) => p.map((t) => (t.id === id ? { ...t, ...patch } : t)));

  const addTask = () => {
    const value = text.trim();
    if (!value) return;
    const t = {
      id: Date.now(),
      text: value,
      done: false,
      priority: view === "important" ? "high" : priority,
      due: view === "planned" && !due ? todayISO : due,
      myDay: view === "myday" ? true : composerMyDay,
      notes: "",
      steps: [],
      createdAt: Date.now(),
    };
    setTasks((p) => [t, ...p]);
    toast.success("Task created");
    setText("");
    setDue("");
    setPriority(view === "important" ? "high" : "medium");
    if (view !== "myday") setComposerMyDay(false);
  };

  const removeTask = (id) => {
    setTasks((p) => p.filter((t) => t.id !== id));
    setSelectedId(null);
    toast.success("Task deleted");
  };

  const clearDone = () => {
    const ids = new Set(done.map((t) => t.id));
    setTasks((p) => p.filter((t) => !ids.has(t.id)));
    toast.success("Completed tasks cleared");
  };

  const cyclePriority = (t) =>
    update(t.id, {
      priority: ORDER[(ORDER.indexOf(t.priority) + 1) % ORDER.length],
    });

  const pickView = (id) => {
    setView(id);
    setSelectedId(null);
    setMenuOpen(false);
    setComposerMyDay(id === "myday");
    setPriority(id === "important" ? "high" : "medium");
  };

  const emptyText = q
    ? "No tasks match your search."
    : view === "myday"
      ? "Plan your day. Add a task above to get started."
      : "Nothing here yet. Add a task above.";

  return (
    <div
      className={`flex h-[calc(100vh-4rem)] w-full overflow-hidden ${c.page}`}
    >
      {/* MOBILE DRAWER BACKDROP */}
      {menuOpen && (
        <div
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
        />
      )}

      {/* TASKS SUB-SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-60 shrink-0 flex-col border-r p-3 transition-transform duration-200 md:static md:z-auto md:translate-x-0 ${c.panel} ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-2 flex items-center justify-between px-2 md:hidden">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Views
          </span>
          <button
            onClick={() => setMenuOpen(false)}
            aria-label="Close views"
            className={`rounded-lg p-1 ${c.muted} ${c.hover}`}
          >
            <X size={16} />
          </button>
        </div>

        <nav className="flex-1 space-y-1">
          {SMART.map((v) => (
            <NavItem
              key={v.id}
              icon={v.icon}
              label={v.label}
              color={v.color}
              count={countFor(v.test)}
              active={view === v.id}
              onClick={() => pickView(v.id)}
            />
          ))}
        </nav>

        <div
          className={`mt-3 rounded-2xl bg-gradient-to-br p-4 text-white ${
            isDark
              ? "from-indigo-950 to-violet-950"
              : "from-indigo-600 to-violet-600"
          }`}
        >
          <p className="text-xs font-medium text-white/75">Overall progress</p>
          <p className="mt-1 text-2xl font-bold tabular-nums">{overallPct}%</p>
          <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/20">
            <motion.div
              className="h-full rounded-full bg-white"
              initial={{ width: 0 }}
              animate={{ width: `${overallPct}%` }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            />
          </div>
        </div>
      </aside>

      {/* MAIN */}
      <main className="min-w-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl space-y-5 px-4 py-6 sm:px-6">
          {/* COMPACT VIEW HEADER */}
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="flex flex-wrap items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMenuOpen(true)}
                aria-label="Open views"
                className={`rounded-lg border p-2 md:hidden ${c.card} ${c.muted} ${c.hover}`}
              >
                <Menu size={17} />
              </button>
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${COLORS[meta.color].badge}`}
              >
                <meta.icon size={20} />
              </span>
              <div>
                <h1
                  className={`text-xl font-bold tracking-tight sm:text-2xl ${c.title}`}
                >
                  {meta.label}
                </h1>
                <p className={`text-xs ${c.muted}`}>
                  {total === 0
                    ? "A clean slate."
                    : `${active.length} to do · ${done.length} done`}
                  {highLeft > 0 && ` · ${highLeft} high priority`}
                  {overdue > 0 && ` · ${overdue} overdue`}
                </p>
              </div>
            </div>

            {total > 0 && (
              <div className="flex items-center gap-2.5">
                <div
                  className={`h-2 w-24 overflow-hidden rounded-full ${
                    isDark ? "bg-white/10" : "bg-zinc-200"
                  }`}
                >
                  <motion.div
                    className="h-full rounded-full bg-indigo-600"
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                  />
                </div>
                <span
                  className={`text-xs font-semibold tabular-nums ${c.muted}`}
                >
                  {pct}%
                </span>
              </div>
            )}
          </motion.div>

          {/* COMPOSER */}
          <div
            className={`rounded-2xl border p-4 shadow-sm transition-shadow focus-within:border-indigo-500/40 focus-within:shadow-md ${c.card}`}
          >
            <div className="flex items-center gap-3">
              <Plus size={18} className="shrink-0 text-indigo-500" />
              <input
                ref={taskInputRef}
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addTask()}
                placeholder={`Add a task to ${meta.label}...`}
                className={`w-full bg-transparent text-sm outline-none sm:text-[15px] ${
                  isDark
                    ? "text-zinc-100 placeholder:text-zinc-500"
                    : "text-zinc-900 placeholder:text-zinc-400"
                }`}
              />
            </div>

            <div
              className={`mt-3.5 flex flex-wrap items-center justify-between gap-2.5 border-t pt-3 ${c.line}`}
            >
              <div className="flex flex-wrap items-center gap-2">
                {/* Priority Selector */}
                <div
                  className={`flex rounded-lg p-0.5 ${isDark ? "bg-white/[0.04]" : "bg-zinc-100"}`}
                >
                  {ORDER.map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setPriority(k)}
                      className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                        priority === k ? PRIORITY[k].active : c.muted
                      }`}
                    >
                      <Flag size={11} /> {PRIORITY[k].label}
                    </button>
                  ))}
                </div>

                {/* Date Picker */}
                <div className="flex items-center gap-1">
                  <label
                    className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                      due
                        ? "bg-sky-500/15 text-sky-500"
                        : isDark
                          ? "bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08]"
                          : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
                    }`}
                  >
                    <CalendarDays size={13} />
                    <input
                      type="date"
                      value={due}
                      onChange={(e) => setDue(e.target.value)}
                      className={`bg-transparent outline-none ${
                        isDark ? "[color-scheme:dark]" : ""
                      }`}
                    />
                  </label>
                  {due && (
                    <button
                      type="button"
                      onClick={() => setDue("")}
                      aria-label="Clear due date"
                      className={`rounded-lg p-1.5 transition ${c.muted} ${c.hover}`}
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>

                {/* My Day Toggle */}
                {view !== "myday" && (
                  <button
                    type="button"
                    onClick={() => setComposerMyDay((v) => !v)}
                    className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                      composerMyDay
                        ? "bg-indigo-500/15 text-indigo-500"
                        : `${c.field} ${c.hover}`
                    }`}
                  >
                    <Sun size={12} /> My Day
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={addTask}
                disabled={!text.trim()}
                className="rounded-xl bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white shadow-sm shadow-indigo-500/20 transition hover:bg-indigo-500 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Add task
              </button>
            </div>
          </div>

          {/* LIST */}
          {total === 0 ? (
            <div
              className={`flex flex-col items-center rounded-2xl border border-dashed py-14 ${
                isDark
                  ? "border-white/10 bg-white/[0.01]"
                  : "border-zinc-300 bg-white/60"
              }`}
            >
              <span
                className={`mb-3 grid h-11 w-11 place-items-center rounded-xl ${COLORS[meta.color].badge}`}
              >
                <meta.icon size={22} />
              </span>
              <p className={`text-sm font-semibold ${c.title}`}>{meta.label}</p>
              <p className={`mt-1 text-xs ${c.muted}`}>{emptyText}</p>
            </div>
          ) : (
            <>
              <ul className="space-y-2">
                <AnimatePresence initial={false}>
                  {active.map((t) => (
                    <TaskRow
                      key={t.id}
                      task={t}
                      selected={selectedId === t.id}
                      onSelect={() => setSelectedId(t.id)}
                      onToggle={() => update(t.id, { done: !t.done })}
                      onCycle={() => cyclePriority(t)}
                    />
                  ))}
                </AnimatePresence>
              </ul>

              {done.length > 0 && (
                <div>
                  <div className="mb-2 mt-5 flex items-center justify-between">
                    <button
                      onClick={() => setShowDone((s) => !s)}
                      className={`flex items-center gap-1.5 text-sm font-medium ${c.muted}`}
                    >
                      <ChevronDown
                        size={15}
                        className={`transition-transform duration-200 ${
                          showDone ? "" : "-rotate-90"
                        }`}
                      />
                      Completed
                      <span className="text-xs tabular-nums opacity-60">
                        {done.length}
                      </span>
                    </button>
                    <button
                      onClick={clearDone}
                      className={`text-xs font-medium transition hover:text-red-500 ${c.muted}`}
                    >
                      Clear completed
                    </button>
                  </div>

                  <AnimatePresence initial={false}>
                    {showDone && (
                      <motion.ul
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="space-y-2 overflow-hidden"
                      >
                        <AnimatePresence initial={false}>
                          {done.map((t) => (
                            <TaskRow
                              key={t.id}
                              task={t}
                              selected={selectedId === t.id}
                              onSelect={() => setSelectedId(t.id)}
                              onToggle={() => update(t.id, { done: !t.done })}
                              onCycle={() => cyclePriority(t)}
                            />
                          ))}
                        </AnimatePresence>
                      </motion.ul>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {/* DETAILS */}
      <AnimatePresence>
        {selected && (
          <DetailPanel
            key="detail"
            task={selected}
            onChange={(patch) => update(selected.id, patch)}
            onClose={() => setSelectedId(null)}
            onDelete={() => removeTask(selected.id)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
