import { useState, useEffect, useRef, useContext } from "react";
const BASE_URL = import.meta.env.VITE_API_BASE_URL;
import { Link } from "react-router-dom";
import { MessageSquare, ArrowLeft } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { addMessage, updateMessage, setActiveUser } from "../utils/ChatSlice";
import { ThemeContext } from "../utils/ThemeContext";
const getUserChatKey = (user) => {
  if (!user) return "guest";
  return user._id || user.id || user.emailId || "guest";
};

export default function ChatBot() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user);
  const messages = useSelector((state) => state.chat.messages);
  const userChatKey = getUserChatKey(user);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const { theme } = useContext(ThemeContext);

  const isDark = theme === "Dark";

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    dispatch(setActiveUser(userChatKey));
  }, [dispatch, userChatKey]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    const userId = Date.now();
    const botId = userId + 1;

    setInput("");
    setLoading(true);

    // Add user message
    dispatch(
      addMessage({
        id: userId,
        role: "user",
        text: userMessage,
      }),
    );

    // Add empty bot message (streaming)
    dispatch(
      addMessage({
        id: botId,
        role: "bot",
        text: "",
        streaming: true,
      }),
    );

    try {
      const response = await fetch(`${BASE_URL}/api/msg/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage }),
      });

      if (!response.ok || !response.body) throw new Error("Failed to fetch.");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let botText = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split("\n\n");
        buffer = events.pop() || "";

        for (const event of events) {
          if (!event.startsWith("data: ")) continue;

          const payloadText = event.replace(/^data:\s*/, "");
          let payload;
          try {
            payload = JSON.parse(payloadText);
          } catch {
            continue;
          }

          if (payload.type === "token") {
            botText += payload.token;

            dispatch(
              updateMessage({
                id: botId,
                updates: {
                  text: botText,
                  streaming: true,
                },
              }),
            );
          }

          if (payload.type === "error") {
            throw new Error(payload.error || "Streaming failed.");
          }

          if (payload.type === "done") {
            dispatch(
              updateMessage({
                id: botId,
                updates: { streaming: false },
              }),
            );
          }
        }
      }
    } catch (err) {
      dispatch(
        updateMessage({
          id: botId,
          updates: {
            text: err.message || "Something went wrong.",
            streaming: false,
          },
        }),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    // Keep your existing imports (Link, ArrowLeft, etc.) + ThemeContext if used in your app

    <div
      className={`flex h-screen flex-col transition-colors duration-200 ${
        isDark ? "bg-[#0b0f17] text-zinc-100" : "bg-white text-zinc-900"
      }`}
    >
      {/* Minimal Glass Header */}
      <header
        className={`sticky top-0 z-40 border-b backdrop-blur-md ${
          isDark
            ? "border-white/[0.07] bg-[#0b0f17]/80"
            : "border-zinc-200/70 bg-white/80"
        }`}
      >
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-3.5">
          <div className="flex items-center gap-3">
            <div
              className={`relative flex h-9 w-9 items-center justify-center rounded-xl border ${
                isDark
                  ? "border-white/10 bg-white/[0.04] text-indigo-400"
                  : "border-zinc-200/80 bg-zinc-50 text-indigo-600"
              }`}
            >
              {/* Crisp AI Sparkle SVG */}
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
              >
                <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
              </svg>
              <span
                className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 bg-emerald-500 ${
                  isDark ? "border-[#0b0f17]" : "border-white"
                }`}
              />
            </div>

            <div>
              <h1 className="text-sm font-semibold tracking-tight">
                Note
                <span className="text-indigo-600 dark:text-indigo-400">AI</span>
              </h1>
              <p
                className={`text-[11px] ${
                  isDark ? "text-zinc-500" : "text-zinc-400"
                }`}
              >
                Workspace Assistant · Online
              </p>
            </div>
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

      {/* Messages Feed */}
      <div className="no-scrollbar flex-1 overflow-y-auto px-4 py-8 sm:px-6">
        <div className="mx-auto max-w-3xl space-y-7">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div
                className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border ${
                  isDark
                    ? "border-white/10 bg-white/[0.03] text-indigo-400"
                    : "border-zinc-200/80 bg-zinc-50 text-indigo-600"
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  className="h-5 w-5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"
                  />
                </svg>
              </div>
              <h2 className="text-lg font-semibold tracking-tight">
                How can I help with your notes?
              </h2>
              <p
                className={`mt-1 max-w-sm text-xs leading-relaxed ${
                  isDark ? "text-zinc-500" : "text-zinc-400"
                }`}
              >
                Summarize ideas, brainstorm outlines, or draft clean notes
                directly in your workspace.
              </p>
            </div>
          )}

          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-3.5 ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {/* Bot Minimal Avatar */}
              {msg.role === "bot" && (
                <div
                  className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-[11px] font-semibold ${
                    isDark
                      ? "border-indigo-500/30 bg-indigo-500/10 text-indigo-300"
                      : "border-indigo-100 bg-indigo-50 text-indigo-600"
                  }`}
                >
                  AI
                </div>
              )}

              {/* Message Content */}
              {msg.role === "user" ? (
                <div
                  className={`max-w-lg rounded-2xl rounded-tr-sm px-4 py-2.5 text-[14.5px] leading-relaxed ${
                    isDark
                      ? "bg-white/10 text-zinc-100"
                      : "bg-zinc-900 text-white shadow-sm"
                  }`}
                >
                  {msg.text}
                </div>
              ) : (
                <div className="max-w-2xl flex-1 space-y-1.5 pt-0.5">
                  <div
                    className={`whitespace-pre-wrap text-[15px] leading-relaxed ${
                      isDark ? "text-zinc-200" : "text-zinc-700"
                    }`}
                  >
                    {msg.text ||
                      (msg.streaming && (
                        <span className="inline-flex items-center gap-1 py-1">
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500 [animation-delay:-0.3s]" />
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500 [animation-delay:-0.15s]" />
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500" />
                        </span>
                      ))}
                  </div>
                </div>
              )}
            </div>
          ))}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Floating Pill Input Bar */}
      <div
        className={`px-4 pb-5 pt-2 sm:px-6 ${
          isDark
            ? "bg-gradient-to-t from-[#0b0f17] via-[#0b0f17] to-transparent"
            : "bg-gradient-to-t from-white via-white to-transparent"
        }`}
      >
        <div
          className={`mx-auto flex max-w-3xl items-center gap-2 rounded-2xl border p-1.5 pl-4 transition-all focus-within:ring-4 ${
            isDark
              ? "border-white/10 bg-[#121723] shadow-[0_12px_32px_-8px_rgba(0,0,0,0.6)] focus-within:border-indigo-500/50 focus-within:ring-indigo-500/10"
              : "border-zinc-200/90 bg-white shadow-[0_12px_32px_-8px_rgba(15,23,42,0.08)] focus-within:border-indigo-400 focus-within:ring-indigo-500/10"
          }`}
        >
          <input
            className={`flex-1 bg-transparent py-2 text-[14.5px] outline-none ${
              isDark
                ? "text-zinc-100 placeholder:text-zinc-500"
                : "text-zinc-900 placeholder:text-zinc-400"
            }`}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !loading && sendMessage()}
            placeholder="Ask AI anything..."
          />

          <button
            onClick={sendMessage}
            disabled={loading || !input.trim()}
            aria-label="Send message"
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all active:scale-90 disabled:cursor-not-allowed disabled:opacity-35 ${
              isDark
                ? "bg-white text-zinc-950 hover:bg-zinc-200"
                : "bg-zinc-900 text-white hover:bg-indigo-600"
            }`}
          >
            {loading ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            ) : (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
