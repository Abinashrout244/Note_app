import axios from "axios";
import React, { useContext, useEffect, useRef, useState } from "react";
const BASE_URL = import.meta.env.VITE_API_BASE_URL;
import { useDispatch } from "react-redux";
import { deleteNote } from "../utils/NoteSlice";
import { motion, AnimatePresence } from "framer-motion";
import { ThemeContext } from "../utils/ThemeContext";
import toast from "react-hot-toast";
import {
  Pencil,
  Trash2,
  Download,
  Clock,
  FileDown,
  FileType,
  AlignLeft,
  FileCode2,
} from "lucide-react";
import {
  exportPDF,
  exportDOCX,
  exportTXT,
  exportMarkdown,
} from "../utils/exportNote";

const EXPORT_OPTIONS = [
  {
    type: "pdf",
    label: "PDF",
    icon: FileDown,
    chip: "bg-rose-500/10 text-rose-500",
  },
  {
    type: "docx",
    label: "Word",
    icon: FileType,
    chip: "bg-sky-500/10 text-sky-500",
  },
  {
    type: "txt",
    label: "Text",
    icon: AlignLeft,
    chip: "bg-zinc-500/10 text-zinc-500",
  },
  {
    type: "markdown",
    label: "Markdown",
    icon: FileCode2,
    chip: "bg-indigo-500/10 text-indigo-500",
  },
];

export default function NoteCard({ note, modal }) {
  const dispatch = useDispatch();
  const { theme } = useContext(ThemeContext);
  const isDark = theme === "Dark";

  const [showExport, setShowExport] = useState(false);
  const exportRef = useRef(null);

  // close on outside click / Escape
  useEffect(() => {
    if (!showExport) return;
    const onDown = (e) => {
      if (exportRef.current && !exportRef.current.contains(e.target)) {
        setShowExport(false);
      }
    };
    const onKey = (e) => e.key === "Escape" && setShowExport(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [showExport]);

  const isUpdated =
    new Date(note?.updatedAt) - new Date(note?.createdAt) > 1000;
  const stamp = new Date(isUpdated ? note.updatedAt : note.createdAt);
  const date = stamp.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const time = stamp.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  const handleDelete = async () => {
    try {
      await axios.delete(BASE_URL + "/api/note/delete-note/" + note._id, {
        withCredentials: true,
      });
      dispatch(deleteNote(note?._id));
      toast.success("Note Deleted Successfully ");
    } catch (err) {
      console.log(err.response);
    }
  };

  const handleExport = async (type) => {
    try {
      switch (type) {
        case "pdf":
          exportPDF(note);
          break;
        case "docx":
          await exportDOCX(note);
          break;
        case "txt":
          exportTXT(note);
          break;
        case "markdown":
          exportMarkdown(note);
          break;
        default:
          return;
      }
      setShowExport(false);
      toast.success("Note exported successfully!");
    } catch (error) {
      console.error("Export error:", error);
      toast.error("Unable to export note");
    }
  };

  const divider = isDark ? "border-white/5" : "border-zinc-100";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.25 }}
      className={`relative flex h-full w-full flex-col rounded-2xl border p-5 transition-[border-color,box-shadow] duration-200 ${
        showExport ? "z-20" : "z-0"
      } ${
        isDark
          ? "border-white/5 bg-slate-900 hover:border-white/15"
          : "border-zinc-200 bg-white hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-500/5"
      }`}
    >
      {/* CONTENT (unchanged) */}
      <h3
        className={`text-lg font-semibold leading-snug tracking-tight ${
          isDark ? "text-zinc-100" : "text-zinc-900"
        }`}
      >
        {note.title}
      </h3>

      <p
        className={`mt-2 line-clamp-4 text-[15px] leading-relaxed ${
          isDark ? "text-zinc-400" : "text-zinc-600"
        }`}
      >
        {note.content}
      </p>

      {note.tags && note.tags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {note.tags.map((tag, index) => (
            <span
              key={index}
              className={`rounded-md px-2 py-0.5 text-xs font-medium ${
                isDark
                  ? "bg-indigo-500/15 text-indigo-300"
                  : "bg-indigo-50 text-indigo-600"
              }`}
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* SECTION 2: ACTIONS */}
      <div
        className={`mt-auto flex items-center gap-1 border-t pt-4 ${divider} mt-5`}
      >
        <button
          onClick={modal}
          className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition active:scale-95 ${
            isDark
              ? "text-zinc-300 hover:bg-white/5 hover:text-white"
              : "text-zinc-600 hover:bg-indigo-50 hover:text-indigo-600"
          }`}
        >
          <Pencil size={14} /> Edit
        </button>

        {/* Export: icon only, menu opens to the right */}
        <div ref={exportRef} className="relative">
          <button
            onClick={() => setShowExport((s) => !s)}
            aria-label="Export note"
            title="Export"
            aria-haspopup="menu"
            aria-expanded={showExport}
            className={`flex items-center rounded-lg p-2 transition active:scale-95 ${
              showExport
                ? isDark
                  ? "bg-white/10 text-white"
                  : "bg-indigo-50 text-indigo-600"
                : isDark
                  ? "text-zinc-300 hover:bg-white/5 hover:text-white"
                  : "text-zinc-600 hover:bg-indigo-50 hover:text-indigo-600"
            }`}
          >
            <Download size={15} />
          </button>

          <AnimatePresence>
            {showExport && (
              <motion.div
                role="menu"
                initial={{ opacity: 0, x: -6, scale: 0.96 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: -4, scale: 0.97 }}
                transition={{ duration: 0.15, ease: "easeOut" }}
                className={`absolute bottom-0 left-full z-30 ml-2 w-40 origin-bottom-left rounded-xl border p-1 shadow-xl backdrop-blur-xl ${
                  isDark
                    ? "border-white/10 bg-slate-950/95 shadow-black/50"
                    : "border-zinc-200 bg-white/95 shadow-zinc-900/10"
                }`}
              >
                {EXPORT_OPTIONS.map(({ type, label, icon: Icon, chip }) => (
                  <button
                    key={type}
                    role="menuitem"
                    onClick={() => handleExport(type)}
                    className={`group/item flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-sm font-medium transition active:scale-[0.98] ${
                      isDark
                        ? "text-zinc-200 hover:bg-white/5"
                        : "text-zinc-800 hover:bg-zinc-100"
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-transform duration-200 group-hover/item:scale-110 ${chip}`}
                    >
                      <Icon size={13} />
                    </span>
                    {label}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button
          onClick={handleDelete}
          className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-red-500 transition hover:bg-red-500/10 active:scale-95"
        >
          <Trash2 size={14} /> Delete
        </button>
      </div>

      {/* FOOTER: time */}
      <div
        className={`mt-3 flex items-center gap-1.5 border-t pt-3 text-xs text-zinc-500 ${divider}`}
      >
        <Clock size={12} className="shrink-0" />
        <span>
          {isUpdated ? "Edited" : "Created"} {date}
          <span className="mx-1.5 text-zinc-400">·</span>
          <span className="text-zinc-400">{time}</span>
        </span>
      </div>
    </motion.div>
  );
}
