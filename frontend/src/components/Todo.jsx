import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import {
  Plus,
  Flag,
  CalendarDays,
  ChevronDown,
  Sun,
  Star,
  Inbox,
  X,
  Menu,
} from "lucide-react";

import { ThemeContext } from "../utils/ThemeContext";
import { DetailPanel } from "./task/DetailPanel";
import { TaskRow } from "./task/TaskRow";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { addTask, setTasks, removeTask } from "../utils/TaskSlice";

/* ---------- constants ---------- */

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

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

/* ---------- smart views ---------- */

const SMART = [
  {
    id: "myday",
    label: "My Day",
    icon: Sun,
    color: "indigo",
    test: (task) => task.myDay,
  },
  {
    id: "important",
    label: "Important",
    icon: Star,
    color: "rose",
    test: (task) => task.priority === "high",
  },
  {
    id: "planned",
    label: "Planned",
    icon: CalendarDays,
    color: "sky",
    test: (task) => Boolean(task.due),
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

const fmt = (date) =>
  date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
  });

const dueInfo = (due) => {
  if (!due) return null;

  const date = new Date(due.length === 10 ? `${due}T00:00:00` : due);

  if (Number.isNaN(date.getTime())) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dueDate = new Date(date);
  dueDate.setHours(0, 0, 0, 0);

  const diff = Math.round((dueDate - today) / 86400000);

  if (diff < 0) {
    return {
      label: `Overdue · ${fmt(dueDate)}`,
      late: true,
    };
  }

  if (diff === 0) {
    return { label: "Today", late: false };
  }

  if (diff === 1) {
    return { label: "Tomorrow", late: false };
  }

  return {
    label: fmt(dueDate),
    late: false,
  };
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

/* ---------- navigation item ---------- */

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

/* ---------- app ---------- */

export default function Todo() {
  const [searchParams, setSearchParams] = useSearchParams();

  const taskInputRef = useRef(null);

  const { theme, search } = useContext(ThemeContext);

  const isDark = theme === "Dark";
  const c = T(isDark);

  /* ---------- state ---------- */

  const [view, setView] = useState("myday");
  const [selectedId, setSelectedId] = useState(null);
  const [showDone, setShowDone] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  /* ---------- creation form state ---------- */

  const [text, setText] = useState("");
  const [priority, setPriority] = useState("medium");
  const [due, setDue] = useState("");
  const [composerMyDay, setComposerMyDay] = useState(true);

  const dispatch = useDispatch();

  const tasks = useSelector((state) => state.task.data || []);

  const fetchTasks = async () => {
    try {
      const result = await axios.get(`${BASE_URL}/api/task/get-all-tasks`, {
        withCredentials: true,
      });
      dispatch(
        setTasks(Array.isArray(result.data.data) ? result.data.data : []),
      );
    } catch (e) {
      console.log(e);
    }
  };

  /* ---------- persist tasks ---------- */

  useEffect(() => {
    fetchTasks();
  }, []);

  /* ---------- URL create action ---------- */

  const createAction = searchParams.get("create");

  useEffect(() => {
    if (createAction !== "task") return;

    setView("myday");
    setText("");

    taskInputRef.current?.focus();

    setSearchParams(new URLSearchParams(), {
      replace: true,
    });
  }, [createAction, setSearchParams]);

  /* ---------- keyboard events ---------- */

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") {
        setSelectedId(null);
      }
    };

    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  /* ---------- current view ---------- */

  const meta = SMART.find((item) => item.id === view) ?? SMART[0];

  /* ---------- search ---------- */

  const q = (search || "").trim().toLowerCase();

  /* ---------- filtered tasks ---------- */

  const inView = useMemo(() => {
    return tasks
      .filter(Boolean)
      .filter(meta.test)
      .filter(
        (task) =>
          !q ||
          (task.text || "").toLowerCase().includes(q) ||
          (task.notes || "").toLowerCase().includes(q),
      );
  }, [tasks, view, search]);

  /* ---------- active tasks ---------- */

  const active = useMemo(() => {
    return inView
      .filter((task) => !task.done)
      .sort(
        (a, b) =>
          PRIORITY[a.priority].rank - PRIORITY[b.priority].rank ||
          (a.due || "9999").localeCompare(b.due || "9999") ||
          (b.createdAt || b.id) - (a.createdAt || a.id),
      );
  }, [inView]);

  /* ---------- completed tasks ---------- */

  const done = useMemo(() => {
    return inView
      .filter((task) => task.done)
      .sort((a, b) => (b.createdAt || b.id) - (a.createdAt || a.id));
  }, [inView]);

  /* ---------- progress ---------- */

  const total = inView.length;

  const pct = total ? Math.round((done.length / total) * 100) : 0;

  const overallPct = tasks.length
    ? Math.round(
        (tasks.filter((task) => task.done).length / tasks.length) * 100,
      )
    : 0;

  const overdue = active.filter((task) => dueInfo(task.due)?.late).length;

  const highLeft = active.filter((task) => task.priority === "high").length;

  /* ---------- sidebar counts ---------- */

  const countFor = (test) =>
    tasks.filter((task) => !task.done && test(task)).length;

  /* ---------- selected task ---------- */

  const selected =
    tasks.find((task) => (task._id ?? task.id) === selectedId) || null;

  /* ---------- update task ---------- */

  // 1. Update task title
  const editTask = async (taskId, updates) => {
    try {
      const res = await axios.patch(
        `${BASE_URL}/api/task/edit-task/${taskId}`,
        updates,
        { withCredentials: true },
      );

      dispatch(
        setTasks(
          tasks.map((task) =>
            (task._id ?? task.id) === taskId ? res.data.data : task,
          ),
        ),
      );

      toast.success("Task updated");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update task");
    }
  };

  // 2. Toggle My Day
  const toggleMyDay = async (taskId) => {
    try {
      const res = await axios.patch(
        `${BASE_URL}/api/task/my-day/${taskId}`,
        {},
        { withCredentials: true },
      );

      dispatch(
        setTasks(
          tasks.map((task) =>
            (task._id ?? task.id) === taskId ? res.data.data : task,
          ),
        ),
      );
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update My Day");
    }
  };

  // 3. Toggle task completion
  const toggleTask = async (taskId) => {
    try {
      const res = await axios.patch(
        `${BASE_URL}/api/task/toogle/${taskId}`,
        {},
        { withCredentials: true },
      );

      dispatch(
        setTasks(
          tasks.map((task) =>
            (task._id ?? task.id) === taskId ? res.data.data : task,
          ),
        ),
      );
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update task");
    }
  };

  //

  /* ---------- create task ---------- */

  const createTask = async () => {
    if (!text.trim()) {
      toast.error("Please enter a task");
      return;
    }

    const body = {
      text: text.trim(),
      done: false,
      priority,
      due,
      myDay: composerMyDay,
      notes: "",
      steps: [],
    };

    try {
      const response = await axios.post(`${BASE_URL}/api/task/add-task`, body, {
        withCredentials: true,
      });

      const newTask = response.data.task;

      if (!newTask || !newTask._id) {
        console.error("Invalid created task:", newTask);
        toast.error("Server did not return the created task");
        return;
      }

      dispatch(addTask(newTask));

      setText("");
      setPriority("medium");
      setDue("");
      setComposerMyDay(true);

      toast.success("Task created successfully");
    } catch (error) {
      console.error("Create task error:", error);
      toast.error(error.response?.data?.message || "Failed to create task");
    }
  };

  /* ---------- delete task ---------- */

  const DeleteTask = async (task_id) => {
    if (!task_id) {
      toast.error("Invalid Task ID .");
      return;
    }
    try {
      const res = await axios.delete(
        `${BASE_URL}/api/task/delete-task/${task_id}`,
        { withCredentials: true },
      );
      dispatch(removeTask(res.data?.data));
      fetchTasks();
      toast.success("Task Deleted Sucessfuly.");
    } catch (error) {
      console.log(error);
      toast.error(error.res.data?.message);
    }
  };

  /* ---------- clear completed ---------- */

  const clearDone = () => {
    const ids = new Set(done.map((task) => task._id ?? task.id));

    dispatch(setTasks(tasks.filter((task) => !ids.has(task._id ?? task.id))));

    toast.success("Completed tasks cleared");
  };

  /* ---------- change priority ---------- */

  const cyclePriority = (task) => {
    const currentIndex = ORDER.indexOf(task.priority);

    const nextPriority = ORDER[(currentIndex + 1) % ORDER.length];
    // taskPriority(task._id ?? task.id, nextPriority);
    editTask(task._id ?? task.id, {
      priority: nextPriority,
    });
  };

  // const taskPriority = async (taskId, priority) => {
  //   try {
  //     const res = await axios.patch(
  //       `${BASE_URL}/api/task/priority/${taskId}`,
  //       { priority },
  //       { withCredentials: true },
  //     );

  //     dispatch(
  //       setTasks(
  //         tasks.map((task) =>
  //           (task._id ?? task.id) === taskId ? res.data.data : task,
  //         ),
  //       ),
  //     );

  //     toast.success("Priority updated");
  //   } catch (error) {
  //     toast.error(error.response?.data?.message || "Failed to update priority");
  //   }
  // };

  const pickView = (id) => {
    setView(id);
    setSelectedId(null);
    setMenuOpen(false);
  };

  /* ---------- empty state ---------- */

  const emptyText = q
    ? "No tasks match your search."
    : view === "myday"
      ? "Plan your day. Add a task above to get started."
      : "Nothing here yet.";

  /* ---------- UI ---------- */

  return (
    <div
      className={`flex h-[calc(100vh-4rem)] w-full overflow-hidden ${
        isDark ? "bg-[#0B0A0F]" : "bg-[#F7F7FC]"
      }`}
    >
      {/* MOBILE BACKDROP */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 z-30 bg-black/25 md:hidden"
          />
        )}
      </AnimatePresence>

      {/* SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r p-3.5 transition-transform duration-300 ease-out md:static md:z-auto md:translate-x-0 ${
          isDark
            ? "border-white/10 bg-[#121018]"
            : "border-indigo-100/80 bg-white"
        } ${menuOpen ? "translate-x-0 shadow-2xl md:shadow-none" : "-translate-x-full"}`}
      >
        {/* MOBILE HEADER */}
        <div className="mb-3 flex items-center justify-between px-2.5 md:hidden">
          <span
            className={`text-[11px] font-semibold uppercase tracking-widest ${c.muted}`}
          >
            Views
          </span>

          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Close views"
            className={`grid h-8 w-8 place-items-center rounded-full transition active:scale-95 ${
              isDark
                ? "bg-white/[0.06] text-zinc-300 hover:bg-white/10"
                : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200/70"
            }`}
          >
            <X size={15} />
          </button>
        </div>

        {/* SECTION LABEL (DESKTOP) */}
        <p
          className={`mb-2 hidden px-3 pt-1 text-[11px] font-semibold uppercase tracking-widest md:block ${c.muted}`}
        >
          Views
        </p>

        {/* NAVIGATION */}
        <nav className="flex-1 space-y-1">
          {SMART.map((item) => (
            <NavItem
              key={item.id}
              icon={item.icon}
              label={item.label}
              color={item.color}
              count={countFor(item.test)}
              active={view === item.id}
              onClick={() => pickView(item.id)}
            />
          ))}
        </nav>

        {/* OVERALL PROGRESS */}
        <div
          className={`relative mt-4 overflow-hidden rounded-3xl border p-4 ${
            isDark
              ? "border-white/10 bg-gradient-to-br from-[#6941C6]/35 via-[#1C162E] to-[#121018] text-white"
              : "border-[#6941C6]/20 bg-gradient-to-br from-[#6941C6] to-[#7F56D9] text-white shadow-lg shadow-[#6941C6]/25"
          }`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-white/10 blur-xl"
          />

          <div className="relative flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-white/75">
              Overall progress
            </p>
            <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold text-white">
              Live
            </span>
          </div>

          <p className="relative mt-2 text-3xl font-bold tracking-tight tabular-nums">
            {overallPct}%
          </p>

          <div className="relative mt-3 h-1.5 overflow-hidden rounded-full bg-white/20">
            <motion.div
              className="h-full rounded-full bg-white"
              initial={{ width: 0 }}
              animate={{ width: `${overallPct}%` }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            />
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main className="min-w-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
          {/* VIEW HEADER */}
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3.5">
              {/* MOBILE MENU BUTTON */}
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label="Open views"
                className={`grid h-10 w-10 place-items-center rounded-2xl border transition active:scale-95 md:hidden ${
                  isDark
                    ? "border-white/10 bg-[#121018] text-zinc-300 hover:bg-white/[0.06]"
                    : "border-indigo-100/80 bg-white text-zinc-600 shadow-sm hover:bg-zinc-50"
                }`}
              >
                <Menu size={18} />
              </button>

              {/* VIEW ICON */}
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl shadow-sm ${COLORS[meta.color].badge}`}
              >
                <meta.icon size={21} />
              </span>

              {/* VIEW TITLE */}
              <div>
                <h1
                  className={`text-2xl font-bold tracking-tight sm:text-[26px] ${
                    isDark ? "text-white" : "text-zinc-900"
                  }`}
                >
                  {meta.label}
                </h1>

                <div
                  className={`mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs ${c.muted}`}
                >
                  <span>
                    {total === 0
                      ? "A clean slate."
                      : `${active.length} to do · ${done.length} done`}
                  </span>

                  {highLeft > 0 && (
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${
                        isDark
                          ? "bg-amber-500/15 text-amber-300"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {highLeft} high priority
                    </span>
                  )}

                  {overdue > 0 && (
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${
                        isDark
                          ? "bg-rose-500/15 text-rose-400"
                          : "bg-rose-50 text-rose-600"
                      }`}
                    >
                      {overdue} overdue
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* VIEW PROGRESS */}
            {total > 0 && (
              <div
                className={`flex items-center gap-3 rounded-full border px-3.5 py-2 ${
                  isDark
                    ? "border-white/10 bg-[#121018]"
                    : "border-indigo-100/80 bg-white shadow-sm"
                }`}
              >
                <div
                  className={`h-1.5 w-20 overflow-hidden rounded-full sm:w-24 ${
                    isDark ? "bg-white/10" : "bg-zinc-200/80"
                  }`}
                >
                  <motion.div
                    className="h-full rounded-full bg-[#6941C6]"
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                  />
                </div>

                <span
                  className={`text-xs font-semibold tabular-nums ${
                    isDark ? "text-zinc-200" : "text-zinc-700"
                  }`}
                >
                  {pct}%
                </span>
              </div>
            )}
          </motion.div>

          {/* TASK CREATION FORM - ONLY MY DAY */}
          {view === "myday" && (
            <div
              className={`rounded-3xl border p-4 transition-all focus-within:ring-2 focus-within:ring-[#6941C6]/25 sm:p-5 ${
                isDark
                  ? "border-white/10 bg-[#121018] focus-within:border-[#6941C6]/50"
                  : "border-indigo-100/80 bg-white shadow-sm shadow-indigo-100/50 focus-within:border-[#6941C6]/40 focus-within:shadow-md"
              }`}
            >
              {/* TASK INPUT */}
              <div className="flex items-center gap-3">
                <span
                  className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${
                    isDark
                      ? "bg-[#6941C6]/20 text-violet-300"
                      : "bg-[#F4F0FD] text-[#6941C6]"
                  }`}
                >
                  <Plus size={15} strokeWidth={2.5} />
                </span>

                <input
                  ref={taskInputRef}
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  onKeyDown={(event) => event.key === "Enter" && createTask()}
                  placeholder="Add a task to My Day..."
                  className={`w-full bg-transparent text-sm font-medium outline-none sm:text-[15px] ${
                    isDark
                      ? "text-zinc-100 placeholder:text-zinc-500"
                      : "text-zinc-900 placeholder:text-zinc-400"
                  }`}
                />
              </div>

              <div
                className={`mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t pt-3.5 ${
                  isDark ? "border-white/[0.08]" : "border-zinc-100"
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  {/* PRIORITY SELECTOR */}
                  <div
                    className={`flex rounded-full p-1 ${
                      isDark ? "bg-white/[0.05]" : "bg-zinc-100/90"
                    }`}
                  >
                    {ORDER.map((key) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setPriority(key)}
                        className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium transition active:scale-95 ${
                          priority === key
                            ? `${PRIORITY[key].active} shadow-sm`
                            : c.muted
                        }`}
                      >
                        <Flag size={11} />
                        {PRIORITY[key].label}
                      </button>
                    ))}
                  </div>

                  {/* DUE DATE */}
                  <div className="flex items-center gap-1">
                    <div
                      className={`relative flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                        due
                          ? isDark
                            ? "bg-[#6941C6]/20 text-violet-300"
                            : "bg-[#F4F0FD] text-[#6941C6]"
                          : isDark
                            ? "bg-white/[0.05] text-zinc-300 hover:bg-white/[0.09]"
                            : "bg-zinc-100/90 text-zinc-600 hover:bg-zinc-200/70"
                      }`}
                    >
                      <CalendarDays size={13} />
                      <span>
                        {due
                          ? new Date(`${due}T00:00:00`).toLocaleDateString(
                              undefined,
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              },
                            )
                          : "Due date"}
                      </span>
                      <input
                        type="date"
                        value={due}
                        onChange={(event) => setDue(event.target.value)}
                        onClick={(e) => e.currentTarget.showPicker?.()}
                        aria-label="Due date"
                        className={`absolute inset-0 h-full w-full cursor-pointer opacity-0 ${
                          isDark ? "[color-scheme:dark]" : ""
                        }`}
                      />
                    </div>

                    {due && (
                      <button
                        type="button"
                        onClick={() => setDue("")}
                        aria-label="Clear due date"
                        className={`rounded-full p-1.5 transition hover:text-red-500 ${c.muted} ${c.hover}`}
                      >
                        <X size={13} />
                      </button>
                    )}
                  </div>

                  {/* MY DAY TOGGLE */}
                  <button
                    type="button"
                    onClick={() => setComposerMyDay((previous) => !previous)}
                    aria-pressed={composerMyDay}
                    className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition active:scale-95 ${
                      composerMyDay
                        ? isDark
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-amber-50 text-amber-600"
                        : isDark
                          ? "bg-white/[0.05] text-zinc-300 hover:bg-white/[0.09]"
                          : "bg-zinc-100/90 text-zinc-600 hover:bg-zinc-200/70"
                    }`}
                  >
                    <Sun size={12} />
                    My Day
                  </button>
                </div>

                {/* ADD TASK BUTTON */}
                <button
                  type="button"
                  onClick={createTask}
                  disabled={!text.trim()}
                  className="rounded-full bg-[#6941C6] px-5 py-2 text-xs font-semibold text-white shadow-md shadow-[#6941C6]/25 transition hover:bg-[#7A52D6] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
                >
                  Add task
                </button>
              </div>
            </div>
          )}

          {/* TASK LIST */}
          {total === 0 ? (
            <div
              className={`flex flex-col items-center rounded-3xl border border-dashed py-16 text-center ${
                isDark
                  ? "border-white/10 bg-[#121018]/60"
                  : "border-indigo-200/80 bg-white/70"
              }`}
            >
              <span
                className={`mb-3.5 grid h-12 w-12 place-items-center rounded-2xl shadow-sm ${COLORS[meta.color].badge}`}
              >
                <meta.icon size={22} />
              </span>

              <p
                className={`text-sm font-semibold ${
                  isDark ? "text-zinc-100" : "text-zinc-900"
                }`}
              >
                {meta.label}
              </p>

              <p className={`mt-1 max-w-xs text-xs ${c.muted}`}>{emptyText}</p>
            </div>
          ) : (
            <>
              {/* ACTIVE TASKS */}
              <ul className="space-y-2.5">
                <AnimatePresence initial={false}>
                  {active.map((task) => (
                    <TaskRow
                      key={task._id ?? task.id}
                      task={task}
                      selected={selectedId === (task._id ?? task.id)}
                      onSelect={() => setSelectedId(task._id ?? task.id)}
                      onToggle={() => toggleTask(task._id ?? task.id)}
                      onCycle={() => cyclePriority(task)}
                      PRIORITY={PRIORITY}
                      T={T}
                      dueInfo={dueInfo}
                    />
                  ))}
                </AnimatePresence>
              </ul>

              {/* COMPLETED TASKS */}
              {done.length > 0 && (
                <div className="pt-2">
                  <div className="mb-2.5 flex items-center justify-between px-1">
                    <button
                      type="button"
                      onClick={() => setShowDone((previous) => !previous)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                        isDark
                          ? "bg-white/[0.05] text-zinc-300 hover:bg-white/10"
                          : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200/70"
                      }`}
                    >
                      <ChevronDown
                        size={14}
                        className={`transition-transform duration-200 ${
                          showDone ? "" : "-rotate-90"
                        }`}
                      />
                      Completed
                      <span className="ml-0.5 tabular-nums opacity-70">
                        {done.length}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={clearDone}
                      className={`rounded-full px-2.5 py-1 text-xs font-medium transition hover:bg-red-500/10 hover:text-red-500 ${c.muted}`}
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
                        transition={{ duration: 0.22, ease: "easeOut" }}
                        className="space-y-2.5 overflow-hidden"
                      >
                        <AnimatePresence initial={false}>
                          {done.map((task) => (
                            <TaskRow
                              key={task._id ?? task.id}
                              task={task}
                              selected={selectedId === (task._id ?? task.id)}
                              onSelect={() =>
                                setSelectedId(task._id ?? task.id)
                              }
                              onToggle={() => toggleTask(task._id ?? task.id)}
                              onCycle={() => cyclePriority(task)}
                              PRIORITY={PRIORITY}
                              T={T}
                              dueInfo={dueInfo}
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

      {/* TASK DETAILS PANEL */}

      <AnimatePresence mode="wait">
        {selected && (
          <DetailPanel
            key={selected._id ?? selected.id}
            task={selected}
            onChange={(patch) => editTask(selected._id ?? selected.id, patch)}
            onToggleMyDay={() => toggleMyDay(selected._id ?? selected.id)}
            onToggleTask={() => toggleTask(selected._id ?? selected.id)}
            onClose={() => setSelectedId(null)}
            onDelete={() => DeleteTask(selected._id ?? selected.id)}
            ORDER={ORDER}
            PRIORITY={PRIORITY}
            T={T}
            fmt={fmt}
            onTogglePriority={(priority) =>
              editTask(selected._id ?? selected.id, {
                priority,
              })
            }
          />
        )}
      </AnimatePresence>
    </div>
  );
}
