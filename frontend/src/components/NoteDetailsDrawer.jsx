import { useContext, useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Pencil, X } from "lucide-react";
import { sanitizeNoteHtml } from "../utils/noteContent";
import { ThemeContext } from "../utils/ThemeContext";

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      });
};

export default function NoteDetailsDrawer({
  note,
  folders = [],
  onClose,
  onEdit,
}) {
  const panelRef = useRef(null);
  const { theme } = useContext(ThemeContext);
  const isDark = theme === "Dark";
  const folderId = note?.folderId?._id || note?.folderId;
  const folder = folders.find((item) => item._id === folderId);
  const accent = folderId ? folder?.color || "#8B5CF6" : "#71717A";

  useEffect(() => {
    if (!note) return undefined;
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
  }, [note, onClose]);

  const line = isDark ? "border-white/[0.08]" : "border-zinc-200/70";
  const muted = isDark ? "text-zinc-500" : "text-zinc-400";
  const strong = isDark ? "text-zinc-200" : "text-zinc-700";

  return (
    <AnimatePresence>
      {note && (
        <div className="fixed inset-0 z-[60]">
          <motion.button
            type="button"
            aria-label="Close note details"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 h-full w-full cursor-default bg-[#120c24]/50 backdrop-blur-sm"
          />
          <motion.aside
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="note-details-title"
            tabIndex={-1}
            initial={{ x: "105%" }}
            animate={{ x: 0 }}
            exit={{ x: "105%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            className={`absolute inset-y-0 right-0 flex w-full max-w-xl flex-col overflow-hidden border shadow-[0_30px_80px_-20px_rgba(18,12,36,0.55)] outline-none sm:inset-y-3 sm:right-3 sm:rounded-[28px] ${
              isDark ? "border-white/10 bg-[#121018]" : "border-white bg-white"
            }`}
          >
            {/* Soft wash in the folder color */}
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
                <span className="truncate">
                  {folder?.name || "Uncategorized"}
                </span>
              </span>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => onEdit(note)}
                  className="flex h-10 items-center gap-2 rounded-full bg-[#6941C6] px-4 text-sm font-medium text-white shadow-lg shadow-[#6941C6]/30 transition hover:bg-[#7A52D6] active:scale-95"
                >
                  <Pencil size={14} /> Edit
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close note details"
                  className={`grid h-10 w-10 place-items-center rounded-full transition ${
                    isDark
                      ? "bg-white/5 text-zinc-300 hover:bg-white/10"
                      : "bg-white/70 text-zinc-500 hover:bg-zinc-100"
                  }`}
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Reading area */}
            <div className="relative min-h-0 flex-1 overflow-y-auto px-5 pb-10 pt-10 sm:px-9">
              <h2
                id="note-details-title"
                className={`break-words text-3xl font-semibold leading-tight tracking-tight sm:text-4xl ${
                  isDark ? "text-white" : "text-zinc-900"
                }`}
              >
                {note.title || "Untitled note"}
              </h2>

              {note.tags?.length > 0 && (
                <div
                  className="mt-4 flex flex-wrap gap-2"
                  aria-label="Note tags"
                >
                  {note.tags.map((tag, index) => (
                    <span
                      key={`${tag}-${index}`}
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        isDark
                          ? "bg-white/[0.07] text-violet-300"
                          : "bg-[#F4F0FD] text-[#6941C6]"
                      }`}
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              <div
                className="mt-6 h-1 w-14 rounded-full"
                style={{ backgroundColor: accent }}
              />

              <div
                className={`note-rich-content mt-6 break-words text-base leading-8 [&_a]:text-violet-500 [&_a]:underline [&_blockquote]:my-5 [&_blockquote]:border-l-2 [&_blockquote]:border-violet-400 [&_blockquote]:pl-4 [&_h1]:mb-3 [&_h1]:mt-6 [&_h1]:text-2xl [&_h1]:font-semibold [&_h2]:mb-2 [&_h2]:mt-6 [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:mb-2 [&_h3]:mt-5 [&_h3]:text-lg [&_h3]:font-semibold [&_li]:my-1 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-3 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:p-4 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6 ${
                  isDark
                    ? "text-zinc-300 [&_pre]:bg-white/[0.06]"
                    : "text-zinc-700 [&_pre]:bg-zinc-100"
                }`}
                dangerouslySetInnerHTML={{
                  __html: sanitizeNoteHtml(note.content || ""),
                }}
              />
            </div>

            {/* Dates */}
            <dl
              className={`relative flex flex-wrap justify-between gap-3 border-t px-5 py-4 text-xs sm:px-9 ${line}`}
            >
              {[
                ["Created", note.createdAt],
                ["Last updated", note.updatedAt || note.createdAt],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className={muted}>{label}</dt>
                  <dd className={`mt-0.5 font-medium ${strong}`}>
                    <time dateTime={value}>{formatDate(value)}</time>
                  </dd>
                </div>
              ))}
            </dl>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
