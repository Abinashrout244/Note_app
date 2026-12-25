import React, { useState, useEffect, useContext, useRef } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Hash, X } from "lucide-react";
import toast from "react-hot-toast";
import { setNotes } from "../utils/NoteSlice";
import { ThemeContext } from "../utils/ThemeContext";
import RichTextEditor from "./RichTextEditor";
import { noteHtmlToText, sanitizeNoteHtml } from "../utils/noteContent";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;
const colorOf = (folder) => (folder ? folder.color || "#8B5CF6" : "#71717A");

export default function NoteModal({
  close,
  editNote,
  dashTitle,
  folders = [],
}) {
  // Only notes with an id are existing notes; a folder-only object preselects a folder
  const isEditing = Boolean(editNote?._id);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState([]);
  const [folderId, setFolderId] = useState("");
  const [inputTags, setInputTags] = useState("");
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);
  const [isFolderOpen, setIsFolderOpen] = useState(false);
  const folderRef = useRef(null);

  const { theme } = useContext(ThemeContext);
  const isDark = theme === "Dark";
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user);
  const navigate = useNavigate();

  const selectedFolder = folders.find((f) => f._id === folderId);
  const accent = colorOf(selectedFolder);

  useEffect(() => {
    const onDown = (e) => {
      if (!folderRef.current?.contains(e.target)) setIsFolderOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  useEffect(() => {
    setTitle(editNote?.title || "");
    setContent(editNote?.content || "");
    setTags(editNote?.tags || []);
    setFolderId(editNote?.folderId?._id || editNote?.folderId || "");
    setErr("");
  }, [editNote]);

  const addTag = () => {
    const tag = inputTags.trim().replace(/^#/, "");
    if (!tag) return;
    if (!tags.includes(tag)) setTags([...tags, tag]);
    setInputTags("");
    if (!user) navigate("/login");
  };

  const handleSave = async () => {
    if (saving) return;
    try {
      const cleanContent = sanitizeNoteHtml(content);
      if (!title.trim() || !noteHtmlToText(cleanContent).trim()) {
        return setErr({ message: "Add a title and some content to save." });
      }
      setSaving(true);
      setErr("");

      const body = {
        title,
        content: cleanContent,
        tags,
        folderId: folderId || null,
      };
      const config = { withCredentials: true };

      if (isEditing) {
        await axios.put(
          `${BASE_URL}/api/note/edit-note/${editNote._id}`,
          body,
          config,
        );
        toast.success("Note updated");
      } else {
        await axios.post(`${BASE_URL}/api/note/add-note`, body, config);
        toast.success("Note added");
      }

      const { data } = await axios.get(`${BASE_URL}/api/note/all-note`, config);
      dispatch(setNotes(data.data));
      close();
    } catch (error) {
      setErr(error?.response?.data || { message: "Something went wrong." });
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        if (isFolderOpen) setIsFolderOpen(false);
        else close();
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const line = isDark ? "border-white/[0.08]" : "border-zinc-200/70";
  const soft = isDark
    ? "bg-white/5 text-zinc-300 hover:bg-white/10"
    : "bg-white/70 text-zinc-600 hover:bg-zinc-100";

  return (
    <div
      onClick={close}
      className="fixed inset-0 z-[70] flex items-end justify-center bg-[#120c24]/50 backdrop-blur-sm sm:items-center sm:p-4"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={dashTitle || (isEditing ? "Edit note" : "New note")}
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 340, damping: 30 }}
        className={`relative flex max-h-[92dvh] w-full max-w-2xl flex-col rounded-t-[28px] border shadow-[0_30px_80px_-20px_rgba(18,12,36,0.55)] sm:rounded-[28px] ${
          isDark
            ? "border-white/10 bg-[#121018] text-zinc-100"
            : "border-white bg-white text-zinc-900"
        }`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-40 rounded-t-[28px]"
          style={{
            background: `linear-gradient(180deg, ${accent}2E, transparent)`,
          }}
        />

        {/* Folder picker and close */}
        <div className="relative z-10 flex items-center justify-between gap-3 px-5 pt-5 sm:px-8">
          <div ref={folderRef} className="relative min-w-0">
            <button
              type="button"
              onClick={() => setIsFolderOpen((v) => !v)}
              aria-haspopup="listbox"
              aria-expanded={isFolderOpen}
              className={`flex max-w-full items-center gap-2.5 rounded-full border py-2 pl-3 pr-3.5 text-xs font-medium transition ${line} ${soft}`}
            >
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: accent }}
              />
              <span className="truncate">
                {selectedFolder?.name || "Uncategorized"}
              </span>
              <ChevronDown
                size={14}
                className={`shrink-0 transition-transform ${isFolderOpen ? "rotate-180" : ""}`}
              />
            </button>

            <AnimatePresence>
              {isFolderOpen && (
                <motion.ul
                  role="listbox"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className={`absolute left-0 top-full z-30 mt-2 max-h-56 w-60 overflow-y-auto rounded-2xl border p-1.5 shadow-2xl ${line} ${
                    isDark ? "bg-[#1b1824]" : "bg-white"
                  }`}
                >
                  {[{ _id: "", name: "Uncategorized" }, ...folders].map((f) => (
                    <li
                      key={f._id || "none"}
                      role="option"
                      aria-selected={folderId === f._id}
                      onClick={() => {
                        setFolderId(f._id);
                        setIsFolderOpen(false);
                      }}
                      className={`flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm ${
                        isDark ? "hover:bg-white/[0.07]" : "hover:bg-[#F4F0FD]"
                      }`}
                    >
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: colorOf(f._id ? f : null) }}
                      />
                      <span className="truncate">{f.name}</span>
                      {folderId === f._id && (
                        <Check
                          size={15}
                          className="ml-auto shrink-0 text-violet-500"
                        />
                      )}
                    </li>
                  ))}
                </motion.ul>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className={`grid h-9 w-9 shrink-0 place-items-center rounded-full transition ${soft}`}
          >
            <X size={18} />
          </button>
        </div>

        {/* Writing area */}
        <div className="relative min-h-0 flex-1 overflow-y-auto px-5 pb-5 pt-6 sm:px-8">
          <input
            type="text"
            autoFocus
            aria-label="Title"
            placeholder="Untitled note"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={`w-full bg-transparent text-3xl font-semibold tracking-tight outline-none ${
              isDark ? "placeholder:text-zinc-700" : "placeholder:text-zinc-300"
            }`}
          />
          <div
            className="mb-5 mt-4 h-1 w-14 rounded-full"
            style={{ backgroundColor: accent }}
          />

          <RichTextEditor
            value={content}
            onChange={setContent}
            isDark={isDark}
          />

          <div className="mt-5 flex flex-wrap items-center gap-2">
            {tags.map((tag, index) => (
              <span
                key={tag}
                className={`flex items-center gap-1.5 rounded-full py-1 pl-3 pr-1.5 text-xs font-medium ${
                  isDark
                    ? "bg-white/[0.07] text-violet-300"
                    : "bg-[#F4F0FD] text-[#6941C6]"
                }`}
              >
                #{tag}
                <button
                  type="button"
                  onClick={() => setTags(tags.filter((_, i) => i !== index))}
                  aria-label={`Remove tag ${tag}`}
                  className="rounded-full p-0.5 hover:bg-violet-500/20"
                >
                  <X size={12} />
                </button>
              </span>
            ))}
            <label className="flex min-w-[140px] flex-1 items-center gap-1.5 text-zinc-500">
              <Hash size={14} />
              <input
                type="text"
                aria-label="Add tag"
                placeholder="Add a tag, then press Enter"
                value={inputTags}
                onChange={(e) => setInputTags(e.target.value)}
                onBlur={addTag}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === ",") {
                    e.preventDefault();
                    addTag();
                  }
                }}
                className="w-full bg-transparent py-1 text-xs outline-none"
              />
            </label>
          </div>

          {err?.message && (
            <p
              role="alert"
              className="mt-4 rounded-xl bg-red-500/10 px-3 py-2 text-xs font-medium text-red-500"
            >
              {err.message}
            </p>
          )}
        </div>

        {/* Footer */}
        <div
          className={`flex items-center justify-end gap-2 border-t px-5 py-4 sm:px-8 ${line}`}
        >
          <span className="mr-auto hidden text-xs text-zinc-500 sm:inline">
            Ctrl + Enter to save
          </span>
          <button
            type="button"
            onClick={close}
            className={`rounded-full px-4 py-2.5 text-sm font-medium transition ${soft}`}
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="rounded-full bg-[#6941C6] px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#6941C6]/30 transition hover:bg-[#7A52D6] active:scale-95 disabled:opacity-50"
          >
            {saving ? "Saving..." : isEditing ? "Update note" : "Save note"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
