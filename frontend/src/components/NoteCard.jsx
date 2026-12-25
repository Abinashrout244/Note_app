import axios from "axios";
import React, { useContext, useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import {
  Pencil,
  Trash2,
  Download,
  FileDown,
  FileType,
  AlignLeft,
  FileCode2,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { deleteNote } from "../utils/NoteSlice";
import { ThemeContext } from "../utils/ThemeContext";
import {
  exportPDF,
  exportDOCX,
  exportTXT,
  exportMarkdown,
} from "../utils/exportNote";
import { sanitizeNoteHtml } from "../utils/noteContent";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const UNCATEGORIZED_COLOR = "#71717A";
const DEFAULT_FOLDER_COLOR = "#8B5CF6";

const EXPORT_OPTIONS = [
  { type: "pdf", label: "PDF", icon: FileDown, tint: "text-rose-500" },
  { type: "docx", label: "Word", icon: FileType, tint: "text-sky-500" },
  { type: "txt", label: "Text", icon: AlignLeft, tint: "text-zinc-500" },
  {
    type: "markdown",
    label: "Markdown",
    icon: FileCode2,
    tint: "text-indigo-500",
  },
];

const timeAgo = (value) => {
  const seconds = Math.round((new Date(value) - Date.now()) / 1000);
  if (Number.isNaN(seconds)) return "";
  if (Math.abs(seconds) < 60) return "just now";

  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "always" });
  const units = [
    ["year", 31536000],
    ["month", 2592000],
    ["week", 604800],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  const [unit, size] = units.find(([, s]) => Math.abs(seconds) >= s);
  return rtf.format(Math.trunc(seconds / size), unit);
};

export default function NoteCard({ note, folders = [], modal, onOpen }) {
  const dispatch = useDispatch();
  const { theme } = useContext(ThemeContext);
  const isDark = theme === "Dark";

  // null = closed, "main" = actions, "export" = file types
  const [menu, setMenu] = useState(null);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menu) return;
    const onDown = (e) => {
      if (!menuRef.current?.contains(e.target)) setMenu(null);
    };
    const onKey = (e) => e.key === "Escape" && setMenu(null);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menu]);

  // Top bar color follows the note's folder
  const folderId = note.folderId?._id || note.folderId;
  const folder = folders.find((f) => f._id === folderId);
  const barColor = folderId
    ? folder?.color || DEFAULT_FOLDER_COLOR
    : UNCATEGORIZED_COLOR;

  const stamp = note.updatedAt || note.createdAt;

  const handleDelete = async () => {
    setMenu(null);
    try {
      await axios.delete(`${BASE_URL}/api/note/delete-note/${note._id}`, {
        withCredentials: true,
      });
      dispatch(deleteNote(note._id));
      toast.success("Note deleted");
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to delete note");
    }
  };

  const handleExport = async (type) => {
    const exporters = {
      pdf: exportPDF,
      docx: exportDOCX,
      txt: exportTXT,
      markdown: exportMarkdown,
    };
    try {
      await exporters[type](note);
      setMenu(null);
      toast.success("Note exported");
    } catch (error) {
      console.error("Export error:", error);
      toast.error("Unable to export note");
    }
  };

  const item = `flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition ${
    isDark
      ? "text-zinc-200 hover:bg-white/10"
      : "text-zinc-700 hover:bg-zinc-100"
  }`;

  return (
    <motion.article
      tabIndex={0}
      aria-label={`Open note: ${note.title || "Untitled note"}`}
      onClick={(event) => {
        if (event.target.closest("button, a, [role='menu']")) return;
        onOpen?.();
      }}
      onKeyDown={(event) => {
        if (
          event.target === event.currentTarget &&
          (event.key === "Enter" || event.key === " ")
        ) {
          event.preventDefault();
          onOpen?.();
        }
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      style={{ "--glow": `${barColor}55` }}
      className={`relative flex aspect-square min-h-0 w-full max-w-xs cursor-pointer flex-col self-start rounded-3xl border px-5 pb-3 pt-6 transition duration-300 hover:-translate-y-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/70 ${
        menu ? "z-20" : "z-0"
      } ${
        isDark
          ? "border-white/10 bg-gradient-to-b from-zinc-800 to-zinc-900 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_16px_32px_-12px_rgba(0,0,0,0.9),0_8px_28px_-14px_var(--glow)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_28px_48px_-16px_rgba(0,0,0,0.95),0_16px_40px_-12px_var(--glow)]"
          : "border-zinc-200 bg-white shadow-[0_2px_4px_rgba(24,24,27,0.06),0_14px_30px_-12px_rgba(24,24,27,0.18),0_8px_28px_-14px_var(--glow)] hover:shadow-[0_4px_8px_rgba(24,24,27,0.08),0_28px_48px_-16px_rgba(24,24,27,0.25),0_16px_40px_-12px_var(--glow)]"
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px overflow-hidden rounded-3xl"
      >
        <div className="h-2.5 w-full" style={{ backgroundColor: barColor }} />
      </div>

      {/* Content: clipped so the card stays square */}
      <div className="min-h-0 flex-1 overflow-hidden">
        <h3
          className="line-clamp-2 break-words text-xl font-medium leading-snug tracking-tight"
          style={{ color: barColor }}
        >
          {note.title}
        </h3>

        <div
          className={`note-rich-content mt-2 line-clamp-4 break-words text-sm font-light leading-relaxed ${
            isDark ? "text-zinc-300" : "text-zinc-600"
          }`}
          dangerouslySetInnerHTML={{ __html: sanitizeNoteHtml(note.content || "") }}
        />

        {note.tags?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-zinc-500">
            {note.tags.map((tag, index) => (
              <span key={index}>#{tag}</span>
            ))}
          </div>
        )}
      </div>

      <div className="mt-auto pt-6">
        <div
          className={`flex items-center justify-between border-t pt-3 ${
            isDark ? "border-white/10" : "border-zinc-200"
          }`}
        >
          <time
            dateTime={stamp}
            title={new Date(stamp).toLocaleString()}
            className="text-sm font-light text-zinc-500"
          >
            {timeAgo(stamp)}
          </time>

          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setMenu((m) => (m ? null : "main"))}
              aria-label="Note actions"
              aria-haspopup="menu"
              aria-expanded={Boolean(menu)}
              className={`-mr-2 rounded-full p-2 transition ${
                isDark
                  ? "text-zinc-400 hover:bg-white/10 hover:text-white"
                  : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
              }`}
            >
              <MoreVertical size={18} />
            </button>

            <AnimatePresence>
              {menu && (
                <motion.div
                  role="menu"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.12 }}
                  className={`absolute bottom-full right-0 z-30 mb-2 w-44 origin-bottom-right rounded-xl border p-1 shadow-xl ${
                    isDark
                      ? "border-white/10 bg-zinc-900"
                      : "border-zinc-200 bg-white"
                  }`}
                >
                  {menu === "main" ? (
                    <>
                      <button
                        type="button"
                        role="menuitem"
                        className={item}
                        onClick={() => {
                          setMenu(null);
                          modal();
                        }}
                      >
                        <Pencil size={15} /> Edit
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className={item}
                        onClick={() => setMenu("export")}
                      >
                        <Download size={15} /> Export
                        <ChevronRight size={15} className="ml-auto" />
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className={`${item} !text-red-500`}
                        onClick={handleDelete}
                      >
                        <Trash2 size={15} /> Delete
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        role="menuitem"
                        className={item}
                        onClick={() => setMenu("main")}
                      >
                        <ChevronLeft size={15} /> Back
                      </button>
                      {EXPORT_OPTIONS.map(
                        ({ type, label, icon: Icon, tint }) => (
                          <button
                            key={type}
                            type="button"
                            role="menuitem"
                            className={item}
                            onClick={() => handleExport(type)}
                          >
                            <Icon size={15} className={tint} /> {label}
                          </button>
                        ),
                      )}
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
