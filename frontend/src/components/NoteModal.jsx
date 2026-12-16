import React, { useState, useEffect, useContext, useRef } from "react";
import axios from "axios";
const BASE_URL = import.meta.env.VITE_API_BASE_URL;
import { useDispatch, useSelector } from "react-redux";
import { setNotes } from "../utils/NoteSlice";
import { Cross, CrossIcon, PlusIcon } from "lucide-react";
import { ThemeContext } from "../utils/ThemeContext";
import { AnimatePresence, motion } from "framer-motion";
import toast from "react-hot-toast";
import { useNavigate } from "react-router";

// Keep your existing imports. PlusIcon is still used; CrossIcon is replaced with a crisp inline SVG.

export default function NoteModal({
  close,
  editNote,
  dashTitle,
  folders = [],
}) {
  // Add Note can receive a folder-only object to preselect the current folder.
  // Only notes with an id represent an existing note that should be updated.
  const isEditing = Boolean(editNote?._id);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState([]);
  const [folderId, setFolderId] = useState("");
  const [inputTags, setInputTags] = useState("");
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  // State & ref for custom folder dropdown UI
  const [isFolderOpen, setIsFolderOpen] = useState(false);
  const folderDropdownRef = useRef(null);

  const { theme } = useContext(ThemeContext);
  const isDark = theme === "Dark";

  const dispatch = useDispatch();
  const user = useSelector((state) => state.user);
  const navigate = useNavigate();

  // Close custom dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        folderDropdownRef.current &&
        !folderDropdownRef.current.contains(event.target)
      ) {
        setIsFolderOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedFolder = folders.find((f) => f._id === folderId);

  const addClick = () => {
    const cleanTag = inputTags.trim().replace(/^#/, "");
    if (!cleanTag) return;
    if (!tags.includes(cleanTag)) {
      setTags([...tags, cleanTag]);
    }
    setInputTags("");
    if (!user) {
      navigate("/login");
      return;
    }
  };

  const removeClick = (itemIndex) => {
    setTags((prev) => prev.filter((_, index) => index !== itemIndex));
  };

  // Prefill when editing
  useEffect(() => {
    if (isEditing) {
      setTitle(editNote.title || "");
      setContent(editNote.content || "");
      setTags(editNote.tags || []);
      setFolderId(editNote.folderId || "");
    } else {
      setTitle("");
      setContent("");
      setTags([]);
      setFolderId("");
    }
    setErr("");
  }, [editNote, isEditing]);

  // Keyboard shortcuts: Esc to close, Cmd/Ctrl + Enter to save
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        if (isFolderOpen) {
          setIsFolderOpen(false);
          return;
        }
        close();
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // Save Logic (Add or Update)
  const handleSave = async () => {
    if (saving) return;
    try {
      if (!title.trim() || !content.trim()) {
        return setErr({ message: "Add a title and some content to save." });
      }
      setSaving(true);
      setErr("");

      if (isEditing) {
        await axios.put(
          `${BASE_URL}/api/note/edit-note/${editNote._id}`,
          { title, content, tags, folderId: folderId || null },
          { withCredentials: true },
        );
        toast.success("Note Updated Successfully");
      } else {
        await axios.post(
          `${BASE_URL}/api/note/add-note`,
          { title, content, tags, folderId: folderId || null },
          { withCredentials: true },
        );
        toast.success("Note Added Successfully");
      }

      const updatedNotes = await axios.get(`${BASE_URL}/api/note/all-note`, {
        withCredentials: true,
      });

      dispatch(setNotes(updatedNotes.data.data));
      close();
    } catch (err) {
      setErr(err?.response?.data || { message: "Something went wrong." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      onClick={close}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4 backdrop-blur-sm"
    >
      <AnimatePresence>
        <motion.div
          onClick={(e) => e.stopPropagation()}
          initial={{ opacity: 0, scale: 0.97, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: 12 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className={`relative w-full max-w-xl rounded-2xl border transition-colors ${
            isDark
              ? "border-white/10 bg-[#0d111a] text-zinc-100 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.75)]"
              : "border-zinc-200/90 bg-white text-zinc-900 shadow-[0_24px_60px_-12px_rgba(15,23,42,0.14)]"
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 pt-5 pb-3">
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium tracking-wide ${
                  isDark
                    ? "bg-white/[0.06] text-zinc-400"
                    : "bg-zinc-100 text-zinc-500"
                }`}
              >
                {dashTitle || (isEditing ? "Editing Note" : "New Note")}
              </span>
            </div>

            {/* Premium SVG Close Button */}
            <button
              type="button"
              onClick={close}
              aria-label="Close modal"
              className={`group flex h-8 w-8 items-center justify-center rounded-full border transition-all duration-200 active:scale-90 ${
                isDark
                  ? "border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/20 hover:bg-white/10 hover:text-white"
                  : "border-zinc-200/80 bg-zinc-50/80 text-zinc-500 hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-900"
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4 transition-transform duration-200 group-hover:rotate-90"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          </div>

          {/* Writing Area */}
          <div className="px-6 pt-1 pb-5">
            <input
              type="text"
              autoFocus
              aria-label="Title"
              placeholder="Note title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={`w-full bg-transparent text-xl font-semibold tracking-tight outline-none sm:text-2xl ${
                isDark
                  ? "text-white placeholder:text-zinc-600"
                  : "text-zinc-900 placeholder:text-zinc-300"
              }`}
            />

            <div
              className={`my-3 h-px w-full ${
                isDark ? "bg-white/[0.06]" : "bg-zinc-100"
              }`}
            />

            <textarea
              aria-label="Note content"
              placeholder="Write your note here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows="6"
              className={`w-full resize-none bg-transparent text-[15px] leading-relaxed outline-none ${
                isDark
                  ? "text-zinc-300 placeholder:text-zinc-600"
                  : "text-zinc-600 placeholder:text-zinc-400"
              }`}
            />

            {/* Updated Custom Folder Dropdown UI */}
            <div className="mt-4" ref={folderDropdownRef}>
              <span
                className={`mb-1.5 block text-xs font-medium ${
                  isDark ? "text-zinc-400" : "text-zinc-600"
                }`}
              >
                Save in folder
              </span>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsFolderOpen((prev) => !prev)}
                  aria-haspopup="listbox"
                  aria-expanded={isFolderOpen}
                  className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm transition-all duration-150 outline-none ${
                    isDark
                      ? `border-white/10 bg-white/[0.03] text-zinc-200 hover:border-white/20 hover:bg-white/[0.05] ${
                          isFolderOpen
                            ? "border-indigo-500/60 ring-2 ring-indigo-500/20"
                            : ""
                        }`
                      : `border-zinc-200/90 bg-zinc-50/70 text-zinc-700 hover:border-zinc-300 hover:bg-zinc-100/70 ${
                          isFolderOpen
                            ? "border-indigo-500 ring-2 ring-indigo-500/15"
                            : ""
                        }`
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    {/* Folder Icon */}
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className={`h-4 w-4 shrink-0 ${
                        selectedFolder
                          ? "text-indigo-500"
                          : isDark
                            ? "text-zinc-500"
                            : "text-zinc-400"
                      }`}
                    >
                      <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
                    </svg>
                    <span
                      className={`truncate font-medium ${
                        !selectedFolder
                          ? isDark
                            ? "text-zinc-400"
                            : "text-zinc-500"
                          : ""
                      }`}
                    >
                      {selectedFolder ? selectedFolder.name : "Uncategorized"}
                    </span>
                  </span>

                  {/* Chevron Icon */}
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                      isFolderOpen ? "rotate-180" : ""
                    } ${isDark ? "text-zinc-500" : "text-zinc-400"}`}
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>

                <AnimatePresence>
                  {isFolderOpen && (
                    <motion.ul
                      role="listbox"
                      initial={{ opacity: 0, y: -6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.98 }}
                      transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                      className={`absolute left-0 right-0 z-30 mt-1.5 max-h-48 overflow-y-auto rounded-xl border p-1.5 shadow-xl backdrop-blur-md ${
                        isDark
                          ? "border-white/10 bg-[#131825]/95 text-zinc-200 shadow-black/60"
                          : "border-zinc-200/90 bg-white/95 text-zinc-700 shadow-slate-900/10"
                      }`}
                    >
                      {/* Uncategorized Option */}
                      <li
                        role="option"
                        aria-selected={folderId === ""}
                        onClick={() => {
                          setFolderId("");
                          setIsFolderOpen(false);
                        }}
                        className={`flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors ${
                          folderId === ""
                            ? isDark
                              ? "bg-indigo-500/15 font-medium text-indigo-300"
                              : "bg-indigo-50 font-medium text-indigo-600"
                            : isDark
                              ? "text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-200"
                              : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-4 w-4 opacity-70"
                          >
                            <path d="M22 12h-6l-2 3h-4l-2-3H2" />
                            <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
                          </svg>
                          Uncategorized
                        </span>
                        {folderId === "" && (
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-4 w-4 text-indigo-500"
                          >
                            <path d="M20 6 9 17l-5-5" />
                          </svg>
                        )}
                      </li>

                      {/* Folder Options */}
                      {folders.map((folder) => {
                        const isSelected = folderId === folder._id;
                        return (
                          <li
                            key={folder._id}
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => {
                              setFolderId(folder._id);
                              setIsFolderOpen(false);
                            }}
                            className={`mt-0.5 flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors ${
                              isSelected
                                ? isDark
                                  ? "bg-indigo-500/15 font-medium text-indigo-300"
                                  : "bg-indigo-50 font-medium text-indigo-600"
                                : isDark
                                  ? "text-zinc-200 hover:bg-white/[0.06]"
                                  : "text-zinc-700 hover:bg-zinc-100"
                            }`}
                          >
                            <span className="flex items-center gap-2.5 truncate">
                              <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className={`h-4 w-4 shrink-0 ${
                                  isSelected ? "text-indigo-500" : "opacity-70"
                                }`}
                              >
                                <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
                              </svg>
                              <span className="truncate">{folder.name}</span>
                            </span>
                            {isSelected && (
                              <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="h-4 w-4 shrink-0 text-indigo-500"
                              >
                                <path d="M20 6 9 17l-5-5" />
                              </svg>
                            )}
                          </li>
                        );
                      })}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {err?.message && (
              <p className="mt-3 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-500">
                {err.message}
              </p>
            )}
          </div>

          {/* Tags Bar */}
          <div
            className={`border-t px-6 py-3 ${
              isDark
                ? "border-white/[0.06] bg-white/[0.02]"
                : "border-zinc-100 bg-zinc-50/70"
            }`}
          >
            <div className="flex flex-wrap items-center gap-1.5">
              {tags.map((item, index) => (
                <span
                  key={index}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ${
                    isDark
                      ? "bg-indigo-500/15 text-indigo-300"
                      : "bg-indigo-50 text-indigo-600"
                  }`}
                >
                  #{item}
                  <button
                    type="button"
                    onClick={() => removeClick(index)}
                    aria-label={`Remove tag ${item}`}
                    className="ml-0.5 inline-flex h-3.5 w-3.5 items-center justify-center rounded-sm opacity-70 transition hover:bg-indigo-500/20 hover:opacity-100"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      className="h-2.5 w-2.5"
                    >
                      <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                  </button>
                </span>
              ))}

              <div className="flex min-w-[150px] flex-1 items-center gap-1.5">
                <input
                  type="text"
                  aria-label="Add tag"
                  placeholder={
                    tags.length
                      ? "Add another tag..."
                      : "Add tags (press Enter)..."
                  }
                  value={inputTags}
                  onChange={(e) => setInputTags(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === ",") {
                      e.preventDefault();
                      addClick();
                    }
                  }}
                  className={`w-full bg-transparent text-xs outline-none ${
                    isDark
                      ? "text-zinc-300 placeholder:text-zinc-600"
                      : "text-zinc-700 placeholder:text-zinc-400"
                  }`}
                />
                {inputTags.trim() && (
                  <button
                    type="button"
                    onClick={addClick}
                    aria-label="Add tag"
                    className={`grid h-6 w-6 shrink-0 place-items-center rounded-md transition active:scale-90 ${
                      isDark
                        ? "bg-white/10 text-zinc-200 hover:bg-white/20"
                        : "bg-zinc-200/80 text-zinc-700 hover:bg-indigo-600 hover:text-white"
                    }`}
                  >
                    <PlusIcon />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div
            className={`flex items-center justify-between rounded-b-2xl border-t px-6 py-3.5 ${
              isDark ? "border-white/[0.06]" : "border-zinc-100"
            }`}
          >
            <span
              className={`hidden text-[11px] sm:inline ${
                isDark ? "text-zinc-600" : "text-zinc-400"
              }`}
            >
              Ctrl + Enter to save
            </span>

            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={close}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition active:scale-95 ${
                  isDark
                    ? "text-zinc-400 hover:bg-white/5 hover:text-zinc-200"
                    : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
                }`}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white shadow-sm shadow-indigo-600/25 transition hover:bg-indigo-500 active:scale-95 disabled:opacity-50"
              >
                {saving ? "Saving..." : isEditing ? "Update Note" : "Save Note"}
              </button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
