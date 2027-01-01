import React, { useState, useEffect, useRef, useContext, useMemo } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
const BASE_URL = import.meta.env.VITE_API_BASE_URL;
import PostItem from "./PostItem";
import { ThemeContext } from "../utils/ThemeContext";
import {
  Send,
  X,
  Paperclip,
  ArrowLeft,
  Search,
  MessageSquare,
  Heart,
  Flame,
  Clock,
  Sparkles,
} from "lucide-react";

const API = `${BASE_URL}/api/community`;
const MAX_FILE_SIZE_MB = 5;

const TABS = [
  { id: "latest", label: "Latest", icon: Clock },
  { id: "popular", label: "Popular", icon: Flame },
  { id: "discussed", label: "Most discussed", icon: MessageSquare },
];

const Community = () => {
  const user = useSelector((state) => state.user);
  const { theme } = useContext(ThemeContext);
  const isDark = theme === "Dark";

  const [posts, setPosts] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [popupMsg, setPopupMsg] = useState("");
  const [posting, setPosting] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("latest");

  const textareaRef = useRef(null);

  const fetchPosts = async () => {
    try {
      const res = await axios.get(`${API}/posts`);
      setPosts(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error(err);
      setPosts([]);
    } finally {
      setLoadingPosts(false);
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
      setActiveTab("latest");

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
    } catch {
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
    } catch {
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
    } catch {
      setPopupMsg("Comment failed");
    }
  };

  // Community metrics derived from loaded posts
  const stats = useMemo(() => {
    const likes = posts.reduce(
      (sum, p) => sum + (Array.isArray(p.likes) ? p.likes.length : 0),
      0,
    );
    const comments = posts.reduce(
      (sum, p) => sum + (Array.isArray(p.comments) ? p.comments.length : 0),
      0,
    );
    return { discussions: posts.length, likes, comments };
  }, [posts]);

  // Filtered and sorted feed
  const visiblePosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = q
      ? posts.filter(
          (p) =>
            p.title?.toLowerCase().includes(q) ||
            p.description?.toLowerCase().includes(q) ||
            p.user?.firstName?.toLowerCase().includes(q) ||
            p.user?.name?.toLowerCase().includes(q),
        )
      : [...posts];

    if (activeTab === "popular") {
      list.sort((a, b) => (b.likes?.length || 0) - (a.likes?.length || 0));
    } else if (activeTab === "discussed") {
      list.sort(
        (a, b) => (b.comments?.length || 0) - (a.comments?.length || 0),
      );
    }
    return list;
  }, [posts, searchQuery, activeTab]);

  const canSubmit = Boolean(description.trim() || imagePreview) && !posting;

  return (
    <div
      className={`min-h-screen w-full pb-40 transition-colors duration-200 ${
        isDark ? "bg-[#0B0B0F] text-zinc-100" : "bg-[#F7F7FC] text-zinc-900"
      }`}
    >
      {/* Minimal Sticky Glass Header */}
      <header
        className={`sticky top-0 z-40 border-b backdrop-blur-xl ${
          isDark
            ? "border-white/[0.07] bg-[#0B0B0F]/80"
            : "border-indigo-100/80 bg-white/80"
        }`}
      >
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div
              className={`grid h-9 w-9 place-items-center rounded-xl border ${
                isDark
                  ? "border-indigo-500/30 bg-indigo-500/10 text-indigo-400"
                  : "border-indigo-100 bg-indigo-50 text-indigo-600"
              }`}
            >
              <Sparkles size={16} />
            </div>
            <div>
              <h1 className="text-sm font-semibold tracking-tight sm:text-base">
                Community{" "}
                <span className="text-indigo-600 dark:text-indigo-400">
                  Feed
                </span>
              </h1>
              <p
                className={`text-[11px] ${
                  isDark ? "text-zinc-500" : "text-zinc-500"
                }`}
              >
                {stats.discussions}{" "}
                {stats.discussions === 1 ? "discussion" : "discussions"} ·{" "}
                {stats.comments} replies
              </p>
            </div>
          </div>

          <Link
            to="/"
            className={`group flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all active:scale-95 ${
              isDark
                ? "border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/10 hover:text-white"
                : "border-zinc-200/80 bg-white text-zinc-600 shadow-sm hover:border-indigo-200 hover:text-zinc-900"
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
          className={`fixed left-1/2 top-20 z-50 -translate-x-1/2 rounded-full border px-4 py-1.5 text-xs font-medium shadow-xl backdrop-blur-md transition-all ${
            isDark
              ? "border-white/10 bg-zinc-900/95 text-zinc-100"
              : "border-zinc-800 bg-zinc-900 text-white"
          }`}
        >
          {popupMsg}
        </div>
      )}

      {/* Main Community Feed */}
      <main className="mx-auto w-full max-w-2xl px-4 pt-6 sm:px-6 sm:pt-8">
        {/* Community Intro & Stats Banner */}
        <section
          className={`relative mb-6 overflow-hidden rounded-3xl border p-5 sm:p-6 ${
            isDark
              ? "border-white/[0.08] bg-gradient-to-br from-indigo-500/[0.12] via-[#121018] to-[#121018]"
              : "border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-white shadow-sm shadow-indigo-100/60"
          }`}
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${
                  isDark
                    ? "bg-white/[0.07] text-indigo-300"
                    : "bg-indigo-100/70 text-indigo-700"
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Open workspace
              </span>
              <h2 className="mt-2.5 text-xl font-bold tracking-tight sm:text-2xl">
                Share ideas & learn together
              </h2>
              <p
                className={`mt-1 max-w-md text-xs leading-relaxed sm:text-[13px] ${
                  isDark ? "text-zinc-400" : "text-zinc-500"
                }`}
              >
                Post updates, ask questions, and trade feedback with everyone in
                the community.
              </p>
            </div>

            <div className="flex items-center gap-4 text-xs">
              <div>
                <p className="text-base font-bold tabular-nums">
                  {stats.discussions}
                </p>
                <p className={isDark ? "text-zinc-500" : "text-zinc-400"}>
                  Posts
                </p>
              </div>
              <div
                className={`h-7 w-px ${isDark ? "bg-white/10" : "bg-zinc-200"}`}
              />
              <div>
                <p className="flex items-center gap-1 text-base font-bold tabular-nums">
                  <Heart size={13} className="text-rose-500" />
                  {stats.likes}
                </p>
                <p className={isDark ? "text-zinc-500" : "text-zinc-400"}>
                  Likes
                </p>
              </div>
              <div
                className={`h-7 w-px ${isDark ? "bg-white/10" : "bg-zinc-200"}`}
              />
              <div>
                <p className="flex items-center gap-1 text-base font-bold tabular-nums">
                  <MessageSquare size={13} className="text-indigo-500" />
                  {stats.comments}
                </p>
                <p className={isDark ? "text-zinc-500" : "text-zinc-400"}>
                  Replies
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Filter Tabs + Search Bar */}
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            className={`inline-flex w-fit items-center rounded-full border p-1 ${
              isDark
                ? "border-white/[0.08] bg-[#121018]"
                : "border-indigo-100/80 bg-white shadow-sm"
            }`}
          >
            {TABS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition active:scale-95 ${
                    active
                      ? "bg-[#6941C6] text-white shadow-sm shadow-[#6941C6]/30"
                      : isDark
                        ? "text-zinc-400 hover:text-zinc-200"
                        : "text-zinc-500 hover:text-zinc-900"
                  }`}
                >
                  <Icon size={12} />
                  {label}
                </button>
              );
            })}
          </div>

          <div
            className={`flex items-center gap-2 rounded-full border px-3.5 py-2 transition focus-within:ring-2 focus-within:ring-indigo-500/20 ${
              isDark
                ? "border-white/[0.08] bg-[#121018] focus-within:border-indigo-500/40"
                : "border-indigo-100/80 bg-white shadow-sm focus-within:border-indigo-300"
            }`}
          >
            <Search
              size={14}
              className={isDark ? "text-zinc-500" : "text-zinc-400"}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search discussions..."
              className={`w-full bg-transparent text-xs outline-none sm:w-44 ${
                isDark
                  ? "text-zinc-100 placeholder:text-zinc-500"
                  : "text-zinc-900 placeholder:text-zinc-400"
              }`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="text-zinc-400 hover:text-zinc-200"
              >
                <X size={13} />
              </button>
            )}
          </div>
        </div>

        {/* Feed List */}
        {loadingPosts ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className={`h-36 animate-pulse rounded-3xl border ${
                  isDark
                    ? "border-white/[0.06] bg-white/[0.03]"
                    : "border-zinc-200/70 bg-white"
                }`}
              />
            ))}
          </div>
        ) : visiblePosts.length === 0 ? (
          <div
            className={`flex flex-col items-center rounded-3xl border border-dashed px-6 py-20 text-center ${
              isDark
                ? "border-white/10 bg-[#121018]/60"
                : "border-indigo-200/80 bg-white/70"
            }`}
          >
            <div
              className={`mb-3 grid h-11 w-11 place-items-center rounded-2xl ${
                isDark
                  ? "bg-white/[0.06] text-indigo-400"
                  : "bg-indigo-50 text-indigo-600"
              }`}
            >
              <MessageSquare size={20} />
            </div>
            <p className="text-sm font-semibold tracking-tight">
              {searchQuery ? "No matching discussions" : "No discussions yet"}
            </p>
            <p
              className={`mt-1 max-w-xs text-xs ${
                isDark ? "text-zinc-500" : "text-zinc-400"
              }`}
            >
              {searchQuery
                ? "Try a different keyword or clear your search filter."
                : "Start the first topic or share an update using the composer below."}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {visiblePosts.map((post) => (
              <article
                key={post._id}
                className={`rounded-3xl border p-4 transition-all sm:p-5 ${
                  isDark
                    ? "border-white/[0.08] bg-[#121018] hover:border-white/[0.14]"
                    : "border-indigo-100/80 bg-white shadow-sm shadow-indigo-100/40 hover:border-indigo-200 hover:shadow-md"
                }`}
              >
                <PostItem
                  post={post}
                  handleLike={() => handleLike(post)}
                  handleComment={handleComment}
                  handleDeletePost={handleDeletePost}
                  currentUser={user}
                />
              </article>
            ))}
          </div>
        )}
      </main>

      {/* Floating Bottom Composer */}
      <div
        className={`fixed bottom-0 left-0 z-40 w-full px-4 pb-5 pt-3 sm:px-6 ${
          isDark
            ? "bg-gradient-to-t from-[#0B0B0F] via-[#0B0B0F]/95 to-transparent"
            : "bg-gradient-to-t from-[#F7F7FC] via-[#F7F7FC]/95 to-transparent"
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
                  className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-zinc-900 text-white shadow-md transition hover:bg-red-500 active:scale-90"
                >
                  <X size={12} />
                </button>
              </div>
            </div>
          )}

          {/* Unified Composer Card */}
          <div
            className={`flex items-end gap-2 rounded-3xl border p-2 transition-all focus-within:ring-4 ${
              isDark
                ? "border-white/10 bg-[#121018]/95 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.65)] backdrop-blur-xl focus-within:border-[#6941C6]/60 focus-within:ring-[#6941C6]/15"
                : "border-indigo-100 bg-white/95 shadow-[0_12px_32px_-8px_rgba(15,23,42,0.08)] backdrop-blur-xl focus-within:border-[#6941C6]/50 focus-within:ring-[#6941C6]/10"
            }`}
          >
            {/* Attachment Button */}
            <label
              title="Attach image"
              className={`flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition active:scale-90 ${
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
                placeholder="Add a topic (optional)..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={`w-full bg-transparent px-1.5 text-xs font-semibold tracking-tight outline-none ${
                  isDark
                    ? "text-violet-300 placeholder:text-zinc-600"
                    : "text-[#6941C6] placeholder:text-zinc-400"
                }`}
              />
              <textarea
                ref={textareaRef}
                placeholder="Start a discussion with the community..."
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
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#6941C6] text-white shadow-md shadow-[#6941C6]/30 transition-all hover:bg-[#7A52D6] active:scale-90 disabled:cursor-not-allowed disabled:opacity-35 disabled:shadow-none"
            >
              {posting ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              ) : (
                <Send size={16} />
              )}
            </button>
          </div>
          <p
            className={`mt-1.5 hidden text-center text-[10.5px] sm:block ${
              isDark ? "text-zinc-600" : "text-zinc-400"
            }`}
          >
            Press Ctrl/⌘ + Enter to publish · Images up to {MAX_FILE_SIZE_MB}MB
          </p>
        </div>
      </div>
    </div>
  );
};

export default Community;
