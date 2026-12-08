import React from "react";
import { useState, useContext } from "react";
import { Trash2, Heart, MessageCircle } from "lucide-react";
import { ThemeContext } from "../utils/ThemeContext";

const PostItem = ({
  post,
  handleLike,
  handleComment,
  handleDeletePost,
  currentUser,
}) => {
  const { theme } = useContext(ThemeContext);
  const isDark = theme === "Dark";

  const [commentText, setCommentText] = useState("");
  const [showComments, setShowComments] = useState(true);

  const comments = Array.isArray(post.comments) ? post.comments : [];
  const isOwner =
    currentUser?._id &&
    post?.userId &&
    String(post.userId) === String(currentUser._id);

  const formattedDate = new Date(post.createdAt).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <article className="group relative flex flex-col gap-3.5 transition-colors">
      {/* Author Header & Hover Delete */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <img
            src={
              post.avatar ||
              `https://api.dicebear.com/7.x/initials/svg?seed=${post.author}`
            }
            alt={post.author}
            className={`h-9 w-9 rounded-full border object-cover ${
              isDark ? "border-white/10" : "border-zinc-200/80"
            }`}
          />
          <div className="flex flex-col">
            <span
              className={`text-sm font-semibold leading-tight ${
                isDark ? "text-zinc-100" : "text-zinc-900"
              }`}
            >
              {post.author}
            </span>
            <span
              className={`text-[11px] ${
                isDark ? "text-zinc-500" : "text-zinc-400"
              }`}
            >
              {formattedDate}
            </span>
          </div>
        </div>

        {isOwner && (
          <button
            type="button"
            onClick={() => handleDeletePost(post._id)}
            title="Delete post"
            aria-label="Delete post"
            className={`flex h-8 w-8 items-center justify-center rounded-lg opacity-100 transition-all active:scale-90 sm:opacity-0 sm:group-hover:opacity-100 ${
              isDark
                ? "text-zinc-500 hover:bg-red-500/10 hover:text-red-400"
                : "text-zinc-400 hover:bg-red-50 hover:text-red-500"
            }`}
          >
            <Trash2 size={15} />
          </button>
        )}
      </div>

      {/* Post Body */}
      <div className="space-y-2 pl-0 sm:pl-12">
        {post.title && (
          <h3
            className={`text-base font-semibold tracking-tight ${
              isDark ? "text-zinc-100" : "text-zinc-900"
            }`}
          >
            {post.title}
          </h3>
        )}

        {post.description && (
          <p
            className={`whitespace-pre-wrap text-[14.5px] leading-relaxed ${
              isDark ? "text-zinc-300" : "text-zinc-600"
            }`}
          >
            {post.description}
          </p>
        )}

        {post.image && (
          <div
            className={`mt-3 overflow-hidden rounded-2xl border ${
              isDark ? "border-white/10" : "border-zinc-200/80"
            }`}
          >
            <img
              src={post.image}
              alt={post.title || "Post attachment"}
              className="max-h-[420px] w-full object-cover"
            />
          </div>
        )}

        {/* Engagement Actions */}
        <div className="flex items-center gap-5 pt-2">
          <button
            type="button"
            onClick={handleLike}
            className={`group/like flex items-center gap-1.5 rounded-full py-1 text-xs font-medium transition active:scale-95 ${
              post.likes > 0
                ? "text-rose-500"
                : isDark
                  ? "text-zinc-500 hover:text-rose-400"
                  : "text-zinc-400 hover:text-rose-500"
            }`}
          >
            <Heart
              size={15}
              className={`transition-transform duration-150 group-hover/like:scale-110 ${
                post.likes > 0 ? "fill-rose-500 text-rose-500" : ""
              }`}
            />
            <span>{post.likes || 0}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowComments((prev) => !prev)}
            className={`flex items-center gap-1.5 rounded-full py-1 text-xs font-medium transition active:scale-95 ${
              isDark
                ? "text-zinc-500 hover:text-zinc-300"
                : "text-zinc-400 hover:text-zinc-700"
            }`}
          >
            <MessageCircle size={15} />
            <span>
              {comments.length} {comments.length === 1 ? "Reply" : "Replies"}
            </span>
          </button>
        </div>

        {/* Threaded Comments & Inline Reply */}
        {showComments && (
          <div
            className={`mt-3 space-y-3 border-l-2 pl-4 pt-1 ${
              isDark ? "border-white/[0.08]" : "border-zinc-200/80"
            }`}
          >
            {comments.length > 0 && (
              <div className="max-h-52 space-y-2.5 overflow-y-auto pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {comments.map((c, i) => (
                  <div
                    key={c._id || i}
                    className={`flex items-start gap-2.5 rounded-xl px-3 py-2 ${
                      isDark ? "bg-white/[0.03]" : "bg-zinc-50/90"
                    }`}
                  >
                    <img
                      src={
                        c.avatar ||
                        `https://api.dicebear.com/7.x/initials/svg?seed=${c.author}`
                      }
                      alt={c.author}
                      className={`mt-0.5 h-6 w-6 shrink-0 rounded-full border object-cover ${
                        isDark ? "border-white/10" : "border-zinc-200/80"
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-xs font-semibold ${
                          isDark ? "text-zinc-200" : "text-zinc-800"
                        }`}
                      >
                        {c.author}
                      </p>
                      <p
                        className={`mt-0.5 text-xs leading-relaxed ${
                          isDark ? "text-zinc-400" : "text-zinc-600"
                        }`}
                      >
                        {c.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Minimal Reply Input */}
            <div className="flex items-center gap-2 pt-0.5">
              <input
                type="text"
                placeholder="Write a reply..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && commentText.trim()) {
                    handleComment(post._id, commentText, setCommentText);
                  }
                }}
                className={`flex-1 rounded-xl border px-3.5 py-2 text-xs outline-none transition focus:ring-2 focus:ring-indigo-500/15 ${
                  isDark
                    ? "border-white/[0.08] bg-white/[0.03] text-zinc-100 placeholder:text-zinc-600 focus:border-indigo-500/40"
                    : "border-zinc-200/80 bg-zinc-50/60 text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-400 focus:bg-white"
                }`}
              />
              <button
                type="button"
                disabled={!commentText.trim()}
                onClick={() =>
                  handleComment(post._id, commentText, setCommentText)
                }
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 ${
                  isDark
                    ? "bg-white text-zinc-950 hover:bg-zinc-200"
                    : "bg-zinc-900 text-white hover:bg-indigo-600"
                }`}
              >
                Reply
              </button>
            </div>
          </div>
        )}
      </div>
    </article>
  );
};
export default PostItem;
