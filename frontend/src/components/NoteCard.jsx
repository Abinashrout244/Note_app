import axios from "axios";
import React, { useContext } from "react";
const BASE_URL = import.meta.env.VITE_API_BASE_URL;
import { useDispatch } from "react-redux";
import { deleteNote } from "../utils/NoteSlice";
import { motion } from "framer-motion";
import { ThemeContext } from "../utils/ThemeContext";
import toast from "react-hot-toast";
import { Pencil, Trash2 } from "lucide-react";

export default function NoteCard({ note, modal }) {
  const dispatch = useDispatch();
  const { theme } = useContext(ThemeContext);
  const isDark = theme === "Dark";

  // Edited more than a second after creation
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
      const res = await axios.delete(
        BASE_URL + "/api/note/delete-note/" + note._id,
        { withCredentials: true },
      );
      dispatch(deleteNote(note?._id));
      toast.success("Note Deleted Successfully ");
      //console.log(res);
    } catch (err) {
      console.log(err.response);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.25 }}
      className={`flex h-full w-full flex-col rounded-2xl border p-5 transition-[border-color,box-shadow] duration-200 ${
        isDark
          ? "border-white/5 bg-slate-900 hover:border-white/15"
          : "border-zinc-200 bg-white hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-500/5"
      }`}
    >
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

      <div
        className={`mt-auto flex items-center justify-between gap-3 border-t pt-4 ${
          isDark ? "border-white/5" : "border-zinc-100"
        } ${note.tags?.length ? "mt-5" : "mt-5"}`}
      >
        <p className="text-xs leading-5 text-zinc-500">
          {isUpdated ? "Edited" : "Created"} {date}
          <br />
          <span className="text-zinc-400">{time}</span>
        </p>

        <div className="flex items-center gap-1">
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
          <button
            onClick={handleDelete}
            className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-red-500 transition hover:bg-red-500/10 active:scale-95"
          >
            <Trash2 size={14} /> Delete
          </button>
        </div>
      </div>
    </motion.div>
  );
}
