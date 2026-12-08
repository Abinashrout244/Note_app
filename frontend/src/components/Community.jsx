import React, { useState, useEffect, useRef, useContext } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
const BASE_URL = import.meta.env.VITE_API_BASE_URL;
import PostItem from "./PostItem";
import { ThemeContext } from "../utils/ThemeContext";
import {
  Image as ImageIcon,
  Send,
  X,
  Paperclip,
  ArrowLeft,
} from "lucide-react";

const API = `${BASE_URL}/api/community`;
const MAX_FILE_SIZE_MB = 5;

const Community = () => {
  const user = useSelector((state) => state.user);
  const { theme } = useContext(ThemeContext);
  const isDark = theme === "Dark";

  const [posts, setPosts] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [popupMsg, setPopupMsg] = useState("");
  const [posting, setPosting] = useState(false);

  const textareaRef = useRef(null);

  const fetchPosts = async () => {
    try {
      const res = await axios.get(`${API}/posts`);
      setPosts(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error(err);
      setPosts([]);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  useEffect(() => {
    if (popupMsg) {
      const timer = setTimeout(() => setPopupMsg(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [popupMsg]);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size / 1024 / 1024 > MAX_FILE_SIZE_MB) {
      setPopupMsg(`Max ${MAX_FILE_SIZE_MB}MB allowed`);
      return;
    }

    setImageFile(file);

    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const clearImage = () => {
    setImagePreview(null);
    setImageFile(null);
  };

  const handleCreatePost = async () => {
    if ((!description.trim() && !imageFile) || posting) return;

    try {
      setPosting(true);
      const formData = new FormData();
      formData.append("title", title);
      formData.append("description", description);

      if (imageFile) {
        formData.append("image", imageFile);
      }

      await axios.post(`${API}/post`, formData, {
        withCredentials: true,
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setTitle("");
      setDescription("");
      clearImage();

      fetchPosts();
      window.scrollTo({ top: 0, behavior: "smooth" });

      if (textareaRef.current) textareaRef.current.style.height = "auto";
    } catch (err) {
      console.error(err);
      setPopupMsg("Failed to post!");
    } finally {
      setPosting(false);
    }
  };

  const handleDeletePost = async (id) => {
    if (!window.confirm("Delete this post?")) return;
    try {
      await axios.delete(`${API}/posts/${id}`, { withCredentials: true });
      fetchPosts();
      setPopupMsg("Deleted");
    } catch (err) {
      setPopupMsg("Error deleting");
    }
  };

  const handleLike = async (post) => {
    try {
      await axios.put(
        `${API}/posts/${post._id}/like`,
        {},
        { withCredentials: true },
      );
      fetchPosts();
    } catch (err) {
      setPopupMsg("Like failed");
    }
  };

  const handleComment = async (postId, commentText, setCommentText) => {
    if (!commentText.trim()) return;
    try {
      await axios.post(
        `${API}/posts/${postId}/comment`,
        { text: commentText },
        { withCredentials: true },
      );
      setCommentText("");
      fetchPosts();
    } catch (err) {
      setPopupMsg("Comment failed");
    }
  };

  const canSubmit = Boolean(description.trim() || imagePreview) && !posting;

  return (
    <div
      className={`min-h-screen w-full pb-36 transition-colors duration-200 ${
        isDark ? "bg-[#0b0f17] text-zinc-100" : "bg-white text-zinc-900"
      }`}
    >
      {/* Minimal Sticky Glass Header */}
      <header
        className={`sticky top-0 z-40 border-b backdrop-blur-md ${
          isDark
            ? "border-white/[0.07] bg-[#0b0f17]/80"
            : "border-zinc-200/70 bg-white/80"
        }`}
      >
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-3.5">
          <div>
            <h1 className="text-base font-semibold tracking-tight">
              Community{" "}
              <span className="text-indigo-600 dark:text-indigo-400">Feed</span>
            </h1>
            <p
              className={`text-[11px] ${
                isDark ? "text-zinc-500" : "text-zinc-400"
              }`}
            >
              {posts.length} {posts.length === 1 ? "discussion" : "discussions"}
            </p>
          </div>

          <Link
            to="/"
            className={`group flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all active:scale-95 ${
              isDark
                ? "border-white/10 bg-white/[0.03] text-zinc-300 hover:bg-white/10 hover:text-white"
                : "border-zinc-200/80 bg-zinc-50/80 text-zinc-600 hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-900"
            }`}
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
            <span>Back to Notes</span>
          </Link>
        </div>
      </header>

      {/* Sleek Floating Pill Toast */}
      {popupMsg && (
        <div
          className={`fixed top-20 left-1/2 z-50 -translate-x-1/2 rounded-full border px-4 py-1.5 text-xs font-medium shadow-lg backdrop-blur-md transition-all ${
            isDark
              ? "border-white/10 bg-zinc-900/95 text-zinc-100"
              : "border-zinc-200 bg-zinc-900 text-white"
          }`}
        >
          {popupMsg}
        </div>
      )}

      {/* Main Feed Container */}
      <main className="mx-auto w-full max-w-2xl px-4 pt-8 sm:px-6">
        {posts.length === 0 ? (
          <div className="py-24 text-center">
            <p className="text-base font-semibold tracking-tight">
              No discussions yet
            </p>
            <p
              className={`mt-1 text-xs ${
                isDark ? "text-zinc-500" : "text-zinc-400"
              }`}
            >
              Start a topic or share an update below.
            </p>
          </div>
        ) : (
          <div
            className={`divide-y ${
              isDark ? "divide-white/[0.07]" : "divide-zinc-200/80"
            }`}
          >
            {posts.map((post) => (
              <div key={post._id} className="py-6 first:pt-2">
                <PostItem
                  post={post}
                  handleLike={() => handleLike(post)}
                  handleComment={handleComment}
                  handleDeletePost={handleDeletePost}
                  currentUser={user}
                />
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Floating Bottom Composer */}
      <div
        className={`fixed bottom-0 left-0 z-40 w-full px-4 pb-5 pt-3 sm:px-6 ${
          isDark
            ? "bg-gradient-to-t from-[#0b0f17] via-[#0b0f17]/95 to-transparent"
            : "bg-gradient-to-t from-white via-white/95 to-transparent"
        }`}
      >
        <div className="relative mx-auto max-w-2xl">
          {/* Floating Image Preview */}
          {imagePreview && (
            <div className="absolute bottom-full left-1 mb-3">
              <div className="relative inline-block">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className={`h-20 w-20 rounded-2xl border object-cover shadow-lg ${
                    isDark ? "border-white/15" : "border-zinc-200"
                  }`}
                />
                <button
                  type="button"
                  onClick={clearImage}
                  aria-label="Remove image"
                  className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-zinc-900 text-white shadow-md transition hover:bg-red-500 active:scale-90"
                >
                  <X size={12} />
                </button>
              </div>
            </div>
          )}

          {/* Unified Composer Card */}
          <div
            className={`flex items-end gap-2 rounded-2xl border p-2 transition-all focus-within:ring-4 ${
              isDark
                ? "border-white/10 bg-[#121723]/95 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.65)] backdrop-blur-xl focus-within:border-indigo-500/50 focus-within:ring-indigo-500/10"
                : "border-zinc-200/90 bg-white/95 shadow-[0_12px_32px_-8px_rgba(15,23,42,0.08)] backdrop-blur-xl focus-within:border-indigo-400 focus-within:ring-indigo-500/10"
            }`}
          >
            {/* Attachment Button */}
            <label
              title="Attach image"
              className={`flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl transition active:scale-90 ${
                isDark
                  ? "text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-200"
                  : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
              }`}
            >
              <Paperclip size={18} />
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                hidden
              />
            </label>

            {/* Topic + Auto-expanding Textarea */}
            <div className="flex min-w-0 flex-1 flex-col py-0.5">
              <input
                type="text"
                placeholder="Add a topic..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={`w-full bg-transparent px-1.5 text-xs font-semibold tracking-tight outline-none ${
                  isDark
                    ? "text-indigo-400 placeholder:text-zinc-600"
                    : "text-indigo-600 placeholder:text-zinc-400"
                }`}
              />
              <textarea
                ref={textareaRef}
                placeholder="Share your thoughts with the community..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                    e.preventDefault();
                    handleCreatePost();
                  }
                }}
                rows="1"
                className={`mt-0.5 max-h-36 w-full resize-none overflow-y-auto bg-transparent px-1.5 text-[14.5px] leading-snug outline-none ${
                  isDark
                    ? "text-zinc-100 placeholder:text-zinc-500"
                    : "text-zinc-900 placeholder:text-zinc-400"
                }`}
                onInput={(e) => {
                  e.target.style.height = "auto";
                  e.target.style.height = e.target.scrollHeight + "px";
                }}
              />
            </div>

            {/* Send Button */}
            <button
              type="button"
              onClick={handleCreatePost}
              disabled={!canSubmit}
              aria-label="Publish post"
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all active:scale-90 disabled:cursor-not-allowed disabled:opacity-35 ${
                isDark
                  ? "bg-white text-zinc-950 hover:bg-zinc-200"
                  : "bg-zinc-900 text-white hover:bg-indigo-600"
              }`}
            >
              {posting ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              ) : (
                <Send size={16} />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Community;
