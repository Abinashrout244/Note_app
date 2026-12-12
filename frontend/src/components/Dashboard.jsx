import React, { useContext, useEffect, useState } from "react";
import NoteCard from "./NoteCard";
import NoteModal from "./NoteModal";
import { Link } from "react-router-dom";
import {
  Plus,
  FileText,
  Menu,
  X,
  Users,
  MessageCircle,
  Sunrise,
  Sun,
  Sunset,
  Moon,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
const BASE_URL = import.meta.env.VITE_API_BASE_URL;
import axios from "axios";
import { setNotes } from "../utils/NoteSlice";
import { ThemeContext } from "../utils/ThemeContext";

const TONES = {
  indigo: {
    light: "bg-indigo-50 text-indigo-600",
    dark: "bg-indigo-500/15 text-indigo-300",
  },
  emerald: {
    light: "bg-emerald-50 text-emerald-600",
    dark: "bg-emerald-500/15 text-emerald-300",
  },
  amber: {
    light: "bg-amber-50 text-amber-600",
    dark: "bg-amber-400/15 text-amber-300",
  },
};

function SideItem({ name, value, desc, Icon, tone, isDark }) {
  const chip = TONES[tone][isDark ? "dark" : "light"];
  return (
    <div
      className={`group rounded-2xl border p-4 transition-colors ${
        isDark
          ? "border-white/5 bg-white/[0.03] hover:border-white/15"
          : "border-zinc-200 bg-white hover:border-indigo-300"
      }`}
    >
      <div className="flex items-center gap-3">
        <span
          className={`grid h-10 w-10 place-items-center rounded-xl ${chip}`}
        >
          <Icon size={18} />
        </span>
        <span
          className={`text-sm font-medium ${isDark ? "text-zinc-400" : "text-zinc-500"}`}
        >
          {name}
        </span>
      </div>

      {value !== undefined && (
        <p className="mt-3 text-4xl font-semibold tabular-nums tracking-tight">
          {value}
        </p>
      )}

      {desc && (
        <p
          className={`mt-3 text-[15px] font-medium leading-snug transition-colors ${
            isDark
              ? "text-zinc-100 group-hover:text-indigo-300"
              : "text-zinc-800 group-hover:text-indigo-600"
          }`}
        >
          {desc}
        </p>
      )}
    </div>
  );
}

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) {
    return {
      text: "Good morning",
      Icon: Sunrise,
      tint: "bg-amber-500/10 text-amber-500 ring-1 ring-amber-500/20",
    };
  }
  if (hour < 17) {
    return {
      text: "Good afternoon",
      Icon: Sun,
      tint: "bg-orange-500/10 text-orange-500 ring-1 ring-orange-500/20",
    };
  }
  if (hour < 21) {
    return {
      text: "Good evening",
      Icon: Sunset,
      tint: "bg-indigo-500/10 text-indigo-500 ring-1 ring-indigo-500/20",
    };
  }
  return {
    text: "Good night",
    Icon: Moon,
    tint: "bg-violet-500/10 text-violet-400 ring-1 ring-violet-500/20",
  };
};

export default function Dashboard() {
  const [openModal, setOpenModal] = useState(false);
  const [editNote, setEditNote] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dashTitle, setDashTitle] = useState("Add Notes");

  const { filteredNotes, theme } = useContext(ThemeContext);
  const isDark = theme === "Dark";

  const dispatch = useDispatch();
  const fetch_Notes = async () => {
    try {
      const res = await axios.get(BASE_URL + "/api/note/all-note", {
        withCredentials: true,
      });
      console.log(res);
      dispatch(setNotes(res?.data?.data));
    } catch (err) {
      console.log(err.response);
    }
  };
  useEffect(() => {
    fetch_Notes();
  }, []);

  const notes = useSelector((state) => state.note.data);
  const user = useSelector((state) => state.user);

  const { text: greeting, Icon: GreetingIcon, tint } = getGreeting();
  const today = new Date().toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

  // Open for adding
  const openAddModal = () => {
    setEditNote(null);
    setDashTitle("Add Note");
    setOpenModal(true);
  };

  // Open for editing
  const openEditModal = (note) => {
    setEditNote(note);
    setDashTitle("Edit Note");
    setOpenModal(true);
  };

  // Close modal
  const closeModal = () => {
    setOpenModal(false);
    setEditNote(null);
  };

  return (
    <div
      className={`min-h-screen ${
        isDark ? "bg-slate-950 text-zinc-100" : "bg-zinc-50 text-zinc-900"
      }`}
    >
      {/* Mobile menu button */}
      <button
        onClick={() => setSidebarOpen(true)}
        aria-label="Open menu"
        className={`fixed left-4 top-20 z-30 rounded-lg border p-2 transition active:scale-95 md:hidden ${
          isDark
            ? "border-white/10 bg-slate-900 text-zinc-300"
            : "border-zinc-200 bg-white text-zinc-600"
        }`}
      >
        <Menu size={20} />
      </button>

      {/* Mobile backdrop */}
      <div
        onClick={() => setSidebarOpen(false)}
        className={`fixed inset-0 z-30 bg-black/40 transition-opacity duration-300 md:hidden ${
          sidebarOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* SIDEBAR */}
      <aside
        className={`fixed left-0 top-16 z-40 h-[calc(100vh-4rem)] w-72 overflow-y-auto border-r p-5 backdrop-blur-xl transition-transform duration-300 md:w-1/5 md:min-w-64 md:translate-x-0 ${
          isDark
            ? "border-white/5 bg-slate-900/60"
            : "border-zinc-200/80 bg-white/70"
        } ${sidebarOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"} md:shadow-none`}
      >
        {/* Mobile close */}
        <div className="mb-4 flex items-center justify-between md:hidden">
          <h2 className="font-semibold">Menu</h2>
          <button
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
            className={`rounded-lg p-1.5 transition ${isDark ? "hover:bg-white/5" : "hover:bg-zinc-100"}`}
          >
            <X size={20} />
          </button>
        </div>

        {/* Time-aware Greeting */}
        <div className="mb-5 flex items-center gap-3 px-1">
          <span
            className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${tint}`}
          >
            <GreetingIcon size={18} />
          </span>
          <div className="min-w-0">
            <h2
              className={`truncate text-base font-bold tracking-tight ${
                isDark ? "text-zinc-100" : "text-zinc-900"
              }`}
            >
              {greeting}
              {user?.firstName && (
                <span className="bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 bg-clip-text text-transparent">
                  , {user.firstName}
                </span>
              )}
            </h2>
            <p
              className={`truncate text-xs ${
                isDark ? "text-zinc-400" : "text-zinc-500"
              }`}
            >
              {today} · Workspace
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <SideItem
            name="Total notes"
            value={notes?.length ?? 0}
            Icon={FileText}
            tone="indigo"
            isDark={isDark}
          />
          <Link to="/community" className="block">
            <SideItem
              name="Community"
              desc="Enter community"
              Icon={Users}
              tone="emerald"
              isDark={isDark}
            />
          </Link>

          <Link to="/chat" className="block">
            <SideItem
              name="Chatbot"
              desc="Ask anything to the chatbot"
              Icon={MessageCircle}
              tone="amber"
              isDark={isDark}
            />
          </Link>
        </div>
      </aside>

      {/* NOTES */}
      <main className="px-6 pb-28 pt-24 md:ml-[20%] md:px-8">
        {filteredNotes.length === 0 ? (
          <div className="mx-auto flex max-w-md flex-col items-center justify-center px-4 py-24 text-center">
            <div
              className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border transition-colors ${
                isDark
                  ? "border-white/10 bg-white/[0.03] text-indigo-400"
                  : "border-zinc-200/80 bg-zinc-50 text-indigo-600"
              }`}
            >
              <FileText size={20} strokeWidth={1.75} />
            </div>

            <h3
              className={`text-base font-semibold tracking-tight ${
                isDark ? "text-zinc-100" : "text-zinc-900"
              }`}
            >
              No notes yet
            </h3>

            <p
              className={`mt-1.5 max-w-xs text-xs leading-relaxed ${
                isDark ? "text-zinc-500" : "text-zinc-400"
              }`}
            >
              Create your first note using the{" "}
              <span className="font-medium">+</span> button above, or clear any
              active search filter.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredNotes.map((note) => (
              <NoteCard
                key={note._id}
                note={note}
                modal={() => openEditModal(note)}
              />
            ))}
          </div>
        )}
      </main>

      {/* Add button */}
      <button
        onClick={() => openAddModal()}
        aria-label="Add note"
        className="fixed bottom-8 right-8 z-30 grid h-14 w-14 place-items-center rounded-full bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 transition hover:-translate-y-0.5 hover:bg-indigo-500 active:scale-95"
      >
        <Plus size={24} />
      </button>

      {openModal && (
        <NoteModal
          close={() => closeModal()}
          dashTitle={dashTitle}
          editNote={editNote}
        />
      )}
    </div>
  );
}
