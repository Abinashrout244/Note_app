import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Bar,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  StickyNote,
  ListChecks,
  Bookmark,
  Link2,
  Folder,
  Sparkles,
  Calendar,
  Plus,
  CheckCircle2,
  Circle,
  Flame,
  Zap,
  TrendingUp,
  Star,
  ArrowUpRight,
  Copy,
  Check,
  ExternalLink,
  Clock,
} from "lucide-react";
import toast from "react-hot-toast";
import { ThemeContext } from "../utils/ThemeContext";

/* ---------- Starter Dummy Data ---------- */
const COMBO_DATA = [
  { name: "Mon", bars: 12, area: 18, line: 28 },
  { name: "Tue", bars: 22, area: 14, line: 34 },
  { name: "Wed", bars: 16, area: 26, line: 20 },
  { name: "Thu", bars: 28, area: 22, line: 36 },
  { name: "Fri", bars: 24, area: 38, line: 30 },
  { name: "Sat", bars: 44, area: 32, line: 48 },
  { name: "Sun", bars: 52, area: 40, line: 44 },
];

const DONUT_DATA = [
  { name: "Completed", value: 68 },
  { name: "In Progress", value: 20 },
  { name: "Pending", value: 12 },
];

const WORKSPACE_GRID = [
  { label: "Notes", value: "24", icon: StickyNote, color: "text-indigo-500" },
  { label: "Tasks", value: "18", icon: ListChecks, color: "text-violet-500" },
  { label: "Folders", value: "7", icon: Folder, color: "text-amber-500" },
  { label: "Links", value: "12", icon: Link2, color: "text-sky-500" },
  {
    label: "Bookmarks",
    value: "31",
    icon: Bookmark,
    color: "text-emerald-500",
  },
  { label: "Events", value: "5", icon: Calendar, color: "text-rose-500" },
  { label: "Starred", value: "9", icon: Star, color: "text-amber-500" },
  { label: "Streak", value: "6d", icon: Flame, color: "text-orange-500" },
  { label: "AI Chats", value: "14", icon: Sparkles, color: "text-fuchsia-500" },
];

const STATUS_BARS = [
  { label: "High", value: 82, count: "8", color: "bg-rose-500" },
  { label: "Medium", value: 64, count: "6", color: "bg-emerald-500" },
  { label: "Low", value: 45, count: "4", color: "bg-sky-500" },
  { label: "Notes", value: 90, count: "24", color: "bg-indigo-500" },
  { label: "Links", value: 52, count: "12", color: "bg-violet-500" },
];

const RECENT_NOTES = [
  {
    id: "n1",
    title: "JDBC DriverManager Notes",
    folder: "Java",
    time: "2h ago",
    tag: "#Java",
  },
  {
    id: "n2",
    title: "System Design Checklist",
    folder: "Backend",
    time: "5h ago",
    tag: "#Arch",
  },
  {
    id: "n3",
    title: "React Recharts Setup",
    folder: "Frontend",
    time: "Yesterday",
    tag: "#UI",
  },
  {
    id: "n4",
    title: "MongoDB Indexing Tips",
    folder: "Database",
    time: "2d ago",
    tag: "#DB",
  },
];

const INITIAL_TASKS = [
  {
    id: "t1",
    title: "Finish NoteFlow dashboard UI",
    due: "Today",
    priority: "High",
    done: false,
  },
  {
    id: "t2",
    title: "Connect URL shortener API",
    due: "Today",
    priority: "Medium",
    done: false,
  },
  {
    id: "t3",
    title: "Review PR for Auth spinner",
    due: "Tomorrow",
    priority: "Low",
    done: true,
  },
  {
    id: "t4",
    title: "Practice SQL joins on LeetCode",
    due: "Fri",
    priority: "Medium",
    done: false,
  },
  {
    id: "t5",
    title: "Deploy frontend preview",
    due: "Sat",
    priority: "High",
    done: false,
  },
];

const RECENT_URLS = [
  {
    id: "u1",
    short: "nf.ly/jdbc-docs",
    original: "docs.oracle.com/javase/8/docs/api/java/sql/DriverManager.html",
    clicks: 42,
  },
  {
    id: "u2",
    short: "nf.ly/recharts",
    original: "recharts.org/en-US/api/ComposedChart",
    clicks: 28,
  },
  {
    id: "u3",
    short: "nf.ly/portfolio",
    original: "abinash-portfolio.pages.dev",
    clicks: 64,
  },
];

/* ---------- Custom Tooltip ---------- */
function CustomTooltip({ active, payload, label, isDark }) {
  if (!active || !payload?.length) return null;
  return (
    <div
      className={`rounded-xl border px-3 py-2 text-xs shadow-xl backdrop-blur-md ${
        isDark
          ? "border-white/10 bg-[#121521]/95 text-zinc-100"
          : "border-white bg-white/95 text-zinc-800 shadow-indigo-500/15"
      }`}
    >
      <p className="mb-1 font-semibold">{label}</p>
      {payload.map((entry) => (
        <div
          key={entry.dataKey}
          className="flex items-center justify-between gap-4"
        >
          <span className="flex items-center gap-1.5 text-zinc-500">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            {entry.name}
          </span>
          <span className="font-mono font-semibold tabular-nums">
            {entry.value}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const user = useSelector((s) => s.user);
  const { theme } = useContext(ThemeContext);
  const isDark = theme === "Dark";

  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [copiedId, setCopiedId] = useState(null);

  const toggleTask = (id) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    );
  };

  const copyShortUrl = async (id, shortUrl) => {
    try {
      await navigator.clipboard.writeText(`https://${shortUrl}`);
      setCopiedId(id);
      toast.success("Copied short URL");
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      toast.error("Failed to copy URL");
    }
  };

  /* Skeuomorphic / Soft-Purple Card Surface */
  const card = `break-inside-avoid rounded-3xl border p-5 transition-all duration-200 ${
    isDark
      ? "border-white/[0.08] bg-gradient-to-b from-[#171a26] to-[#10121a] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),inset_0_-1px_0_rgba(0,0,0,0.45),0_14px_34px_rgba(0,0,0,0.5)] hover:border-indigo-400/35"
      : "border-white bg-gradient-to-b from-[#ffffff] to-[#f6f4fc] shadow-[inset_0_2px_0_rgba(255,255,255,1),inset_0_-3px_8px_rgba(99,102,241,0.06),0_14px_34px_rgba(99,102,241,0.12)] hover:shadow-[inset_0_2px_0_#fff,0_18px_40px_rgba(99,102,241,0.16)]"
  }`;

  const well = `rounded-2xl border transition-all ${
    isDark
      ? "border-black/40 bg-[#0e1018] shadow-[inset_0_2px_6px_rgba(0,0,0,0.6),0_1px_0_rgba(255,255,255,0.04)]"
      : "border-indigo-100/70 bg-[#f1effa] shadow-[inset_0_2px_5px_rgba(79,70,229,0.08),0_1px_0_rgba(255,255,255,0.95)]"
  }`;

  const heading = isDark ? "text-zinc-100" : "text-zinc-900";
  const muted = isDark ? "text-zinc-400" : "text-zinc-500";
  const axisTick = { fontSize: 11, fill: isDark ? "#94a3b8" : "#64748b" };
  const gridStroke = isDark ? "rgba(255,255,255,0.06)" : "rgba(99,102,241,0.1)";
  const donutColors = ["#6366f1", "#a78bfa", isDark ? "#232636" : "#e4e0fa"];

  const priorityBadge = (priority) => {
    if (priority === "High") return "bg-rose-500/12 text-rose-500";
    if (priority === "Medium") return "bg-amber-500/12 text-amber-500";
    return "bg-emerald-500/12 text-emerald-500";
  };

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div
      className={`min-h-[calc(100vh-4rem)] w-full px-4 py-6 sm:px-6 lg:px-8 ${
        isDark ? "bg-[#090b10] text-zinc-100" : "bg-[#f3f1fa] text-zinc-900"
      }`}
    >
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className={`text-2xl font-bold tracking-tight ${heading}`}>
              {greeting},{" "}
              <span className="bg-gradient-to-r from-indigo-600 to-violet-500 bg-clip-text text-transparent">
                {user?.firstName || "Abinash"}
              </span>
            </h1>
            <p className={`mt-0.5 text-xs ${muted}`}>
              Your NoteFlow workspace overview &amp; productivity metrics.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate("/note")}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition active:scale-[0.97] ${
                isDark
                  ? "border-white/10 bg-[#171a26] text-zinc-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] hover:border-indigo-400/40"
                  : "border-white bg-white text-zinc-700 shadow-[0_6px_16px_rgba(99,102,241,0.12),inset_0_1px_0_#fff] hover:text-indigo-600"
              }`}
            >
              <Plus size={14} /> New Note
            </button>
            <button
              type="button"
              onClick={() => navigate("/chat")}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-indigo-500 to-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_8px_20px_rgba(79,70,229,0.35)] transition hover:brightness-105 active:scale-[0.97]"
            >
              <Sparkles size={14} /> Ask AI
            </button>
          </div>
        </div>

        {/* Full-Width Hero Combo Graph */}
        <section className={card}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <TrendingUp size={16} className="text-indigo-500" />
              <h2 className={`text-sm font-semibold ${heading}`}>
                Weekly Productivity Overview
              </h2>
            </div>
            <div className="flex items-center gap-3 text-[11px]">
              <span className={`flex items-center gap-1.5 ${muted}`}>
                <span className="h-2 w-2 rounded-sm bg-indigo-500" />
                Tasks
              </span>
              <span className={`flex items-center gap-1.5 ${muted}`}>
                <span className="h-2 w-2 rounded-full bg-violet-400" />
                Notes
              </span>
              <span className={`flex items-center gap-1.5 ${muted}`}>
                <span className="h-0.5 w-3 rounded bg-indigo-900 dark:bg-indigo-200" />
                Trend
              </span>
            </div>
          </div>

          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={COMBO_DATA}
                margin={{ top: 10, right: 8, left: -24, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="nfAreaSkeu" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.55} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.12} />
                  </linearGradient>
                  <linearGradient id="nfBarSkeu" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#818cf8" />
                    <stop offset="100%" stopColor="#6366f1" />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={gridStroke}
                />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={axisTick}
                />
                <YAxis axisLine={false} tickLine={false} tick={axisTick} />
                <Tooltip content={<CustomTooltip isDark={isDark} />} />
                <Area
                  type="monotone"
                  dataKey="area"
                  name="Notes"
                  fill="url(#nfAreaSkeu)"
                  stroke="#8b5cf6"
                  strokeWidth={1.5}
                />
                <Bar
                  dataKey="bars"
                  name="Tasks"
                  fill="url(#nfBarSkeu)"
                  radius={[8, 8, 0, 0]}
                  barSize={26}
                />
                <Line
                  type="monotone"
                  dataKey="line"
                  name="Trend"
                  stroke={isDark ? "#c4b5fd" : "#312e81"}
                  strokeWidth={2.5}
                  dot={{
                    r: 3.5,
                    fill: isDark ? "#171a26" : "#fff",
                    strokeWidth: 2,
                  }}
                  activeDot={{ r: 5.5 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 flex items-center justify-between rounded-xl bg-gradient-to-r from-indigo-600 via-violet-500 to-indigo-500 px-4 py-2 text-[11px] font-medium text-white shadow-[0_6px_16px_rgba(79,70,229,0.28)]">
            <span className="flex items-center gap-1.5">
              <Zap size={12} /> +18% more productive than last week
            </span>
            <span className="font-mono opacity-90">Mon – Sun</span>
          </div>
        </section>

        {/* SCATTERED / MASONRY CARDS (Varied Heights) */}
        <div className="columns-1 gap-5 space-y-5 md:columns-2 lg:columns-3">
          {/* 1. Donut Chart Card (Compact) */}
          <section className={`${card} flex items-center gap-4`}>
            <div
              className={`relative grid h-[120px] w-[120px] shrink-0 place-items-center rounded-full ${
                isDark
                  ? "bg-[#0e1018] shadow-[inset_0_4px_10px_rgba(0,0,0,0.7),0_1px_0_rgba(255,255,255,0.05)]"
                  : "bg-[#f1effa] shadow-[inset_0_4px_10px_rgba(79,70,229,0.14),0_2px_0_#fff]"
              }`}
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={DONUT_DATA}
                    dataKey="value"
                    innerRadius={36}
                    outerRadius={50}
                    paddingAngle={4}
                    stroke="none"
                  >
                    {DONUT_DATA.map((entry, idx) => (
                      <Cell key={entry.name} fill={donutColors[idx]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip isDark={isDark} />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className={`font-mono text-lg font-bold ${heading}`}>
                  68%
                </span>
                <span
                  className={`text-[9px] uppercase tracking-wider ${muted}`}
                >
                  Done
                </span>
              </div>
            </div>

            <div className="min-w-0 flex-1 space-y-2">
              {[
                { label: "Completed", val: "68%", dot: "bg-indigo-500" },
                { label: "In Progress", val: "20%", dot: "bg-violet-400" },
                {
                  label: "Pending",
                  val: "12%",
                  dot: isDark ? "bg-zinc-600" : "bg-indigo-200",
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between text-xs"
                >
                  <span className={`flex items-center gap-2 ${muted}`}>
                    <span className={`h-2 w-2 rounded-full ${row.dot}`} />
                    {row.label}
                  </span>
                  <span className={`font-mono font-semibold ${heading}`}>
                    {row.val}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* 2. Recent Notes Card (Tall) */}
          <section className={card}>
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className={`grid h-8 w-8 place-items-center rounded-xl ${
                    isDark
                      ? "bg-indigo-500/15 text-indigo-400"
                      : "bg-indigo-50 text-indigo-600"
                  }`}
                >
                  <StickyNote size={15} />
                </span>
                <h2 className={`text-sm font-semibold ${heading}`}>
                  Recent Notes
                </h2>
              </div>
              <Link
                to="/note"
                className="inline-flex items-center gap-0.5 text-xs font-medium text-indigo-500 hover:underline"
              >
                View all <ArrowUpRight size={12} />
              </Link>
            </div>
            <div className="space-y-2.5">
              {RECENT_NOTES.map((note) => (
                <Link
                  key={note.id}
                  to="/note"
                  className={`${well} flex items-center justify-between gap-3 px-3 py-2.5 hover:border-indigo-400/50`}
                >
                  <div className="min-w-0">
                    <p className={`truncate text-xs font-semibold ${heading}`}>
                      {note.title}
                    </p>
                    <p
                      className={`mt-0.5 flex items-center gap-2 text-[10px] ${muted}`}
                    >
                      <span>{note.folder}</span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock size={10} /> {note.time}
                      </span>
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] font-medium ${
                      isDark
                        ? "bg-indigo-500/15 text-indigo-300"
                        : "bg-indigo-100/80 text-indigo-600"
                    }`}
                  >
                    {note.tag}
                  </span>
                </Link>
              ))}
            </div>
          </section>

          {/* 3. Recent Tasks Card (Extra Tall) */}
          <section className={card}>
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className={`grid h-8 w-8 place-items-center rounded-xl ${
                    isDark
                      ? "bg-violet-500/15 text-violet-400"
                      : "bg-violet-50 text-violet-600"
                  }`}
                >
                  <ListChecks size={15} />
                </span>
                <h2 className={`text-sm font-semibold ${heading}`}>
                  Recent Tasks
                </h2>
              </div>
              <Link
                to="/todos"
                className="inline-flex items-center gap-0.5 text-xs font-medium text-indigo-500 hover:underline"
              >
                View all <ArrowUpRight size={12} />
              </Link>
            </div>
            <div className="space-y-2.5">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className={`${well} flex items-center gap-2.5 px-3 py-2.5`}
                >
                  <button
                    type="button"
                    onClick={() => toggleTask(task.id)}
                    aria-label="Toggle task"
                    className="shrink-0 text-zinc-400 transition hover:text-indigo-500"
                  >
                    {task.done ? (
                      <CheckCircle2 size={16} className="text-emerald-500" />
                    ) : (
                      <Circle size={16} />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate text-xs font-semibold ${
                        task.done ? `${muted} line-through` : heading
                      }`}
                    >
                      {task.title}
                    </p>
                    <p className={`mt-0.5 text-[10px] ${muted}`}>
                      Due: {task.due}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${priorityBadge(
                      task.priority,
                    )}`}
                  >
                    {task.priority}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* 4. Status Bars Card (Short) */}
          <section className={card}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className={`text-sm font-semibold ${heading}`}>Status</h2>
              <span className={`text-[11px] font-medium ${muted}`}>
                Overview
              </span>
            </div>
            <div className="space-y-2.5">
              {STATUS_BARS.map((row) => (
                <div
                  key={row.label}
                  className="flex items-center gap-3 text-xs"
                >
                  <span
                    className={`w-14 shrink-0 font-mono text-[11px] font-semibold ${muted}`}
                  >
                    {row.count} {row.label.slice(0, 3)}
                  </span>
                  <div
                    className={`h-2 flex-1 overflow-hidden rounded-full ${
                      isDark
                        ? "bg-[#0c0e15] shadow-[inset_0_1px_3px_rgba(0,0,0,0.75)]"
                        : "bg-[#eae7f9] shadow-[inset_0_1px_3px_rgba(79,70,229,0.14)]"
                    }`}
                  >
                    <div
                      className={`h-full rounded-full ${row.color} transition-all duration-500`}
                      style={{ width: `${row.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 5. 3x3 Workspace Icon Stats Grid (Medium) */}
          <section className={card}>
            <div className="grid grid-cols-3 gap-2.5">
              {WORKSPACE_GRID.map(({ label, value, icon: Icon, color }) => (
                <div
                  key={label}
                  className={`${well} flex flex-col items-center justify-center gap-1 p-2.5 text-center`}
                >
                  <div className="flex items-center gap-1">
                    <Icon size={13} className={color} />
                    <span className={`font-mono text-xs font-bold ${heading}`}>
                      {value}
                    </span>
                  </div>
                  <span className={`truncate text-[10px] ${muted}`}>
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* 6. Recent Generated URLs Card (Medium) */}
          <section className={card}>
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className={`grid h-8 w-8 place-items-center rounded-xl ${
                    isDark
                      ? "bg-sky-500/15 text-sky-400"
                      : "bg-sky-50 text-sky-600"
                  }`}
                >
                  <Link2 size={15} />
                </span>
                <h2 className={`text-sm font-semibold ${heading}`}>
                  Recent URLs
                </h2>
              </div>
              <Link
                to="/shortener"
                className="inline-flex items-center gap-0.5 text-xs font-medium text-indigo-500 hover:underline"
              >
                View all <ArrowUpRight size={12} />
              </Link>
            </div>
            <div className="space-y-2.5">
              {RECENT_URLS.map((item) => (
                <div
                  key={item.id}
                  className={`${well} flex items-center justify-between gap-2.5 px-3 py-2.5`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-mono text-xs font-semibold text-indigo-500">
                      {item.short}
                    </p>
                    <p className={`mt-0.5 truncate text-[10px] ${muted}`}>
                      {item.original}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <span
                      className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                        isDark
                          ? "bg-white/[0.06] text-zinc-300"
                          : "bg-white text-zinc-600"
                      }`}
                    >
                      {item.clicks}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyShortUrl(item.id, item.short)}
                      aria-label="Copy short URL"
                      className={`grid h-7 w-7 place-items-center rounded-lg transition ${
                        isDark
                          ? "text-zinc-400 hover:bg-white/10 hover:text-white"
                          : "text-zinc-500 hover:bg-white hover:text-indigo-600"
                      }`}
                    >
                      {copiedId === item.id ? (
                        <Check size={13} className="text-emerald-500" />
                      ) : (
                        <Copy size={13} />
                      )}
                    </button>
                    <a
                      href={`https://${item.original}`}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Open original URL"
                      className={`grid h-7 w-7 place-items-center rounded-lg transition ${
                        isDark
                          ? "text-zinc-400 hover:bg-white/10 hover:text-white"
                          : "text-zinc-500 hover:bg-white hover:text-indigo-600"
                      }`}
                    >
                      <ExternalLink size={13} />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
