import { useState, useContext, useMemo, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  BookOpen,
  CheckSquare,
  Sparkles,
  Users,
  ShieldCheck,
  ChevronDown,
  Mail,
  MessageSquare,
  Keyboard,
  X,
  LayoutGrid,
} from "lucide-react";
import { ThemeContext } from "../utils/ThemeContext";

const CATEGORIES = [
  { id: "all", title: "All topics", icon: LayoutGrid },
  { id: "notes", title: "Notes & Folders", icon: BookOpen },
  { id: "tasks", title: "Tasks & Views", icon: CheckSquare },
  { id: "ai", title: "AI Assistant", icon: Sparkles },
  { id: "community", title: "Community", icon: Users },
  { id: "account", title: "Account", icon: ShieldCheck },
  { id: "shortcuts", title: "Shortcuts", icon: Keyboard },
];

const FAQS = [
  {
    category: "notes",
    q: "How do nested folders work in NoteApp?",
    a: "Create root folders for broad topics (like Java or React) and place sub-folders inside them (like JDBC or Hooks). Notes assigned to a folder stay organized in that hierarchy, while unassigned notes appear under Uncategorized. Deleting a folder also removes the sub-folders and notes inside it.",
  },
  {
    category: "notes",
    q: "Can I add tags, search, and export my notes?",
    a: "Yes. Add tags when creating or editing a note to group related ideas across folders. Use the search bar and sort controls to find notes quickly, and use the export option whenever you want to save a copy outside the app.",
  },
  {
    category: "tasks",
    q: "What are Smart Views (My Day, Important, Planned)?",
    a: "Smart Views dynamically filter your single task list instead of duplicating tasks. 'My Day' shows tasks you marked for today, 'Important' shows high-priority tasks, and 'Planned' shows any task that has a due date. Updates in one view immediately reflect everywhere else.",
  },
  {
    category: "tasks",
    q: "How do I break a big task into smaller steps?",
    a: "Click any task row to open the Task Details drawer on the right. From there you can add checklist steps, track your completion progress bar, set a due date, adjust priority, and attach notes directly to that task.",
  },
  {
    category: "ai",
    q: "Where is my AI Assistant chat history saved?",
    a: "Your AI chat history is saved locally in your browser and grouped by your account so it loads fast on the same device. Notes, folders, and tasks are stored on the server and synced to your account across devices.",
  },
  {
    category: "ai",
    q: "How does the AI Assistant respond so quickly?",
    a: "Responses stream in word-by-word as they are generated so you can start reading right away. You can copy any individual code block or the full response with one click.",
  },
  {
    category: "community",
    q: "What can I share in the Community Feed?",
    a: "You can start discussions with an optional topic title, write updates or questions, and attach images up to 5MB. Community members can like posts and add comments, and you can delete your own posts at any time.",
  },
  {
    category: "account",
    q: "How do I reset my password if I forget it?",
    a: "Use the Forgot Password option on the login screen to receive a one-time password (OTP) via email, verify it, and set a new password. You can also sign in with Google or update your profile and password in account settings.",
  },
  {
    category: "account",
    q: "Is my personal workspace private?",
    a: "Yes. Your notes, folders, and tasks are tied to your authenticated session and scoped exclusively to your account. Other users cannot view or modify your private items—only posts you publish to the Community Feed are visible to others.",
  },
  {
    category: "shortcuts",
    q: "What keyboard shortcuts are available?",
    a: "Press Escape to close drawers or modals. In the Community composer, press Ctrl + Enter (or Cmd + Enter on Mac) to publish a post. In the Task Details panel and AI Assistant, press Enter to submit titles, steps, or messages.",
  },
];

function HighlightText({ text, query, isDark }) {
  if (!query.trim()) return text;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${escaped})`, "gi"));
  return parts.map((part, i) =>
    part.toLowerCase() === query.toLowerCase() ? (
      <mark
        key={i}
        className={`rounded px-0.5 ${
          isDark
            ? "bg-indigo-500/35 text-indigo-100"
            : "bg-indigo-100 text-indigo-800"
        }`}
      >
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

export default function HelpSupport() {
  const { theme } = useContext(ThemeContext);
  const isDark = theme === "Dark";

  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [openKey, setOpenKey] = useState(FAQS[0].q);
  const searchRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "/" && document.activeElement !== searchRef.current) {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (e.key === "Escape" && search) {
        setSearch("");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [search]);

  const categoryCounts = useMemo(() => {
    const counts = { all: FAQS.length };
    FAQS.forEach((f) => {
      counts[f.category] = (counts[f.category] || 0) + 1;
    });
    return counts;
  }, []);

  const filteredFaqs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FAQS.filter((item) => {
      const matchesCat =
        activeCategory === "all" || item.category === activeCategory;
      const matchesQuery =
        !q ||
        item.q.toLowerCase().includes(q) ||
        item.a.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [search, activeCategory]);

  const cardSurface = isDark
    ? "border-white/[0.08] bg-[#121018]"
    : "border-indigo-100/80 bg-white shadow-sm shadow-indigo-100/40";
  const muted = isDark ? "text-zinc-400" : "text-zinc-500";

  return (
    <div
      className={`min-h-screen w-full transition-colors duration-200 ${
        isDark ? "bg-[#0B0B0F] text-zinc-100" : "bg-[#F7F7FC] text-zinc-900"
      }`}
    >
      <main className="mx-auto max-w-5xl px-4 pb-16 pt-6 sm:px-6">
        {/* Clean Inline Page Header */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Help &{" "}
              <span className="text-indigo-600 dark:text-indigo-400">
                Support
              </span>
            </h1>
            <p className={`mt-0.5 text-xs ${muted}`}>
              Quick answers, guides, and workspace tips
            </p>
          </div>

          <div
            className={`flex w-full items-center gap-2 rounded-2xl border px-3.5 py-2 transition-all focus-within:ring-2 focus-within:ring-[#6941C6]/20 sm:w-72 ${
              isDark
                ? "border-white/10 bg-[#121018] focus-within:border-[#6941C6]/60"
                : "border-indigo-100/90 bg-white shadow-sm focus-within:border-[#6941C6]/40"
            }`}
          >
            <Search size={14} className={muted} />
            <input
              ref={searchRef}
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                if (e.target.value.trim()) setActiveCategory("all");
              }}
              placeholder="Filter FAQs... ( / )"
              className={`w-full bg-transparent text-xs outline-none sm:text-sm ${
                isDark
                  ? "text-zinc-100 placeholder:text-zinc-500"
                  : "text-zinc-900 placeholder:text-zinc-400"
              }`}
            />
            {search ? (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear filter"
                className="rounded-full p-0.5 text-zinc-400 hover:text-zinc-200"
              >
                <X size={14} />
              </button>
            ) : (
              <kbd
                className={`hidden rounded border px-1.5 py-0.5 font-mono text-[10px] sm:inline ${
                  isDark
                    ? "border-white/10 text-zinc-500"
                    : "border-zinc-200 text-zinc-400"
                }`}
              >
                /
              </kbd>
            )}
          </div>
        </div>

        {/* Mobile Category Pill Strip */}
        <div className="no-scrollbar mb-5 flex items-center gap-1.5 overflow-x-auto pb-1 lg:hidden">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition active:scale-95 ${
                  active
                    ? "bg-[#6941C6] text-white shadow-sm shadow-[#6941C6]/30"
                    : isDark
                      ? "bg-white/[0.05] text-zinc-300 hover:bg-white/10"
                      : "bg-white text-zinc-600 shadow-sm"
                }`}
              >
                <Icon size={12} />
                {cat.title}
              </button>
            );
          })}
        </div>

        {/* 2-Column Layout */}
        <div className="grid gap-6 lg:grid-cols-[240px_1fr] lg:items-start">
          {/* Left Sticky Sidebar (Desktop) */}
          <aside className="hidden space-y-4 lg:sticky lg:top-6 lg:block">
            <div className={`rounded-3xl border p-2.5 ${cardSurface}`}>
              <p
                className={`mb-1.5 px-3 pt-1 text-[10px] font-semibold uppercase tracking-widest ${muted}`}
              >
                Topics
              </p>
              <nav className="space-y-0.5">
                {CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  const active = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveCategory(cat.id)}
                      className={`flex w-full items-center justify-between rounded-2xl px-3 py-2 text-left text-xs font-medium transition active:scale-[0.98] ${
                        active
                          ? "bg-[#6941C6] text-white shadow-sm shadow-[#6941C6]/30"
                          : isDark
                            ? "text-zinc-300 hover:bg-white/[0.05]"
                            : "text-zinc-600 hover:bg-zinc-100/80 hover:text-zinc-900"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon size={14} />
                        {cat.title}
                      </span>
                      <span
                        className={`text-[11px] tabular-nums ${
                          active ? "text-white/80" : muted
                        }`}
                      >
                        {categoryCounts[cat.id]}
                      </span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Compact Support Card */}
            <div
              className={`rounded-3xl border p-4 ${
                isDark
                  ? "border-white/10 bg-gradient-to-br from-[#6941C6]/25 via-[#181326] to-[#121018]"
                  : "border-[#6941C6]/20 bg-gradient-to-br from-[#6941C6] to-[#7F56D9] text-white shadow-md shadow-[#6941C6]/20"
              }`}
            >
              <p className="text-sm font-semibold">Need more help?</p>
              <p
                className={`mt-1 text-xs leading-relaxed ${
                  isDark ? "text-zinc-300" : "text-white/80"
                }`}
              >
                Ask the community or send us an email.
              </p>
              <div className="mt-3.5 flex flex-col gap-2">
                <Link
                  to="/community"
                  className={`inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${
                    isDark
                      ? "bg-white/10 text-white hover:bg-white/15"
                      : "bg-white/15 text-white hover:bg-white/25"
                  }`}
                >
                  <MessageSquare size={13} /> Community
                </Link>
                <a
                  href="mailto:support@noteapp.local"
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#6941C6] transition hover:bg-indigo-50 active:scale-95"
                >
                  <Mail size={13} /> Email Support
                </a>
              </div>
            </div>
          </aside>

          {/* Right: Instant Results List */}
          <section className="space-y-4">
            <div className="flex items-center justify-between px-1">
              <div>
                <h2 className="text-lg font-bold tracking-tight">
                  {search.trim()
                    ? `Results for "${search.trim()}"`
                    : CATEGORIES.find((c) => c.id === activeCategory)?.title}
                </h2>
                <p className={`text-xs tabular-nums ${muted}`}>
                  {filteredFaqs.length}{" "}
                  {filteredFaqs.length === 1 ? "answer" : "answers"} available
                </p>
              </div>
              {(search || activeCategory !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setActiveCategory("all");
                  }}
                  className="rounded-full px-3 py-1 text-xs font-medium text-indigo-500 transition hover:bg-indigo-500/10"
                >
                  Reset
                </button>
              )}
            </div>

            {filteredFaqs.length === 0 ? (
              <div
                className={`rounded-3xl border border-dashed py-14 text-center ${
                  isDark
                    ? "border-white/10"
                    : "border-indigo-200/80 bg-white/70"
                }`}
              >
                <p className="text-sm font-semibold">No matching answers</p>
                <p className={`mt-1 text-xs ${muted}`}>
                  Try a shorter keyword or pick another topic.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredFaqs.map((item) => {
                  const isOpen = search.trim() ? true : openKey === item.q;
                  const catMeta = CATEGORIES.find(
                    (c) => c.id === item.category,
                  );
                  return (
                    <div
                      key={item.q}
                      className={`overflow-hidden rounded-2xl border transition ${cardSurface} ${
                        isOpen
                          ? isDark
                            ? "border-[#6941C6]/50"
                            : "border-indigo-200 shadow-md shadow-indigo-100/50"
                          : ""
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenKey(isOpen ? "" : item.q)}
                        className={`flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition ${
                          isDark
                            ? "hover:bg-white/[0.02]"
                            : "hover:bg-zinc-50/70"
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <span
                            className={`mb-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                              isDark
                                ? "bg-white/[0.06] text-indigo-300"
                                : "bg-indigo-50 text-indigo-600"
                            }`}
                          >
                            {catMeta?.title}
                          </span>
                          <p className="text-sm font-semibold tracking-tight">
                            <HighlightText
                              text={item.q}
                              query={search}
                              isDark={isDark}
                            />
                          </p>
                        </div>
                        <ChevronDown
                          size={16}
                          className={`shrink-0 transition-transform duration-200 ${muted} ${
                            isOpen ? "rotate-180 text-indigo-500" : ""
                          }`}
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.18, ease: "easeOut" }}
                            className="overflow-hidden"
                          >
                            <p
                              className={`px-5 pb-4 text-sm leading-relaxed ${muted}`}
                            >
                              <HighlightText
                                text={item.a}
                                query={search}
                                isDark={isDark}
                              />
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Mobile Support Footer */}
            <div
              className={`flex items-center justify-between gap-3 rounded-2xl border p-4 lg:hidden ${cardSurface}`}
            >
              <p className="text-xs font-medium">Still need help?</p>
              <div className="flex items-center gap-2">
                <Link
                  to="/community"
                  className="rounded-full bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-500"
                >
                  Community
                </Link>
                <a
                  href="mailto:support@noteapp.local"
                  className="rounded-full bg-[#6941C6] px-3 py-1.5 text-xs font-semibold text-white"
                >
                  Email
                </a>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
