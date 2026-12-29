import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Copy, Check, Terminal } from "lucide-react";

function CodeBlock({ inline, className, children, isDark }) {
  const [copied, setCopied] = useState(false);
  const code = String(children).replace(/\n$/, "");
  const match = /language-(\w+)/.exec(className || "");

  if (inline) {
    return (
      <code
        className={`rounded-md border px-1.5 py-0.5 font-mono text-[12.5px] font-medium ${
          isDark
            ? "border-white/[0.08] bg-white/[0.06] text-indigo-300"
            : "border-indigo-100 bg-indigo-50/70 text-indigo-700"
        }`}
      >
        {children}
      </code>
    );
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className={`my-5 overflow-hidden rounded-2xl border shadow-sm ${
        isDark
          ? "border-white/[0.09] bg-[#0B0B0B] shadow-black/40"
          : "border-zinc-200/80 bg-[#111116] shadow-zinc-200/60"
      }`}
    >
      {/* Minimal Glass Terminal Bar */}
      <div className="flex items-center justify-between border-b border-white/[0.07] bg-white/[0.03] px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          </div>
          <span className="ml-1 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-zinc-400">
            <Terminal size={11} className="text-indigo-400/80" />
            {match?.[1] || "code"}
          </span>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition active:scale-95 ${
            copied
              ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
              : "border-white/[0.08] bg-white/[0.04] text-zinc-300 hover:bg-white/10 hover:text-white"
          }`}
        >
          {copied ? <Check size={11} /> : <Copy size={11} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>

      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-zinc-100 sm:p-5">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function BotMessage({ text, streaming, isDark }) {
  const [copied, setCopied] = useState(false);

  // Subtle luxury thinking indicator
  if (!text && streaming) {
    return (
      <div className="inline-flex items-center gap-2 py-2">
        <span className="flex items-center gap-1">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-indigo-500 [animation-delay:-0.3s]" />
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-indigo-400 [animation-delay:-0.15s]" />
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-violet-400" />
        </span>
        <span
          className={`text-xs font-medium tracking-wide ${
            isDark ? "text-zinc-500" : "text-zinc-400"
          }`}
        >
          Thinking…
        </span>
      </div>
    );
  }

  const copyAll = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="group space-y-2.5">
      <div
        className={`text-[15px] leading-[1.75] antialiased ${
          isDark ? "text-zinc-200/95" : "text-zinc-700"
        }`}
      >
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            h1: ({ children }) => (
              <h1
                className={`mb-3.5 mt-6 text-[22px] font-semibold leading-snug tracking-tight first:mt-0 ${
                  isDark ? "text-white" : "text-zinc-900"
                }`}
              >
                {children}
              </h1>
            ),
            h2: ({ children }) => (
              <h2
                className={`mb-2.5 mt-5 border-b pb-1.5 text-[18px] font-semibold tracking-tight first:mt-0 ${
                  isDark
                    ? "border-white/[0.08] text-white"
                    : "border-zinc-200/80 text-zinc-900"
                }`}
              >
                {children}
              </h2>
            ),
            h3: ({ children }) => (
              <h3
                className={`mb-2 mt-4 text-[15.5px] font-semibold tracking-tight first:mt-0 ${
                  isDark ? "text-zinc-100" : "text-zinc-900"
                }`}
              >
                {children}
              </h3>
            ),
            p: ({ children }) => <p className="mb-3.5 last:mb-0">{children}</p>,
            ul: ({ children }) => (
              <ul className="mb-4 space-y-2 pl-5 last:mb-0 [&>li]:relative [&>li]:list-none [&>li]:before:absolute [&>li]:before:-left-4 [&>li]:before:top-[0.65em] [&>li]:before:h-1.5 [&>li]:before:w-1.5 [&>li]:before:rounded-full [&>li]:before:bg-indigo-500/70">
                {children}
              </ul>
            ),
            ol: ({ children }) => (
              <ol
                className={`mb-4 ml-5 list-decimal space-y-2 last:mb-0 marker:font-mono marker:text-xs marker:font-semibold ${
                  isDark ? "marker:text-indigo-400" : "marker:text-indigo-600"
                }`}
              >
                {children}
              </ol>
            ),
            li: ({ children }) => <li className="pl-0.5">{children}</li>,
            strong: ({ children }) => (
              <strong
                className={`font-semibold ${
                  isDark ? "text-white" : "text-zinc-900"
                }`}
              >
                {children}
              </strong>
            ),
            blockquote: ({ children }) => (
              <blockquote
                className={`my-4 rounded-r-2xl border-l-2 border-indigo-500 py-3 pl-4 pr-4 italic ${
                  isDark
                    ? "bg-white/[0.03] text-zinc-300"
                    : "bg-indigo-50/40 text-zinc-600"
                }`}
              >
                {children}
              </blockquote>
            ),
            a: ({ href, children }) => (
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                className={`font-medium underline decoration-indigo-500/40 underline-offset-4 transition ${
                  isDark
                    ? "text-indigo-300 hover:text-indigo-200 hover:decoration-indigo-400"
                    : "text-indigo-600 hover:text-indigo-700 hover:decoration-indigo-600"
                }`}
              >
                {children}
              </a>
            ),
            table: ({ children }) => (
              <div
                className={`my-4 overflow-x-auto rounded-2xl border backdrop-blur-sm ${
                  isDark
                    ? "border-white/[0.09] bg-white/[0.02]"
                    : "border-zinc-200/80 bg-white shadow-sm"
                }`}
              >
                <table className="w-full border-collapse text-left text-[13.5px]">
                  {children}
                </table>
              </div>
            ),
            thead: ({ children }) => (
              <thead
                className={`text-[11px] uppercase tracking-wider ${
                  isDark
                    ? "bg-white/[0.04] text-zinc-400"
                    : "bg-zinc-50/90 text-zinc-500"
                }`}
              >
                {children}
              </thead>
            ),
            th: ({ children }) => (
              <th
                className={`border-b px-4 py-2.5 font-semibold ${
                  isDark
                    ? "border-white/[0.08] text-zinc-200"
                    : "border-zinc-200/80 text-zinc-800"
                }`}
              >
                {children}
              </th>
            ),
            td: ({ children }) => (
              <td
                className={`border-b px-4 py-2.5 last:border-b-0 ${
                  isDark ? "border-white/[0.05]" : "border-zinc-100"
                }`}
              >
                {children}
              </td>
            ),
            hr: () => (
              <hr
                className={`my-6 border-0 border-t ${
                  isDark ? "border-white/[0.08]" : "border-zinc-200/80"
                }`}
              />
            ),
            code: (props) => <CodeBlock {...props} isDark={isDark} />,
          }}
        >
          {text}
        </ReactMarkdown>

        {/* Subtle live streaming cursor */}
        {streaming && text && (
          <span className="ml-1 inline-block h-4 w-[2px] translate-y-[3px] animate-pulse rounded-full bg-indigo-500" />
        )}
      </div>

      {/* Quiet pill copy action after streaming finishes */}
      {!streaming && text && (
        <div className="flex items-center gap-2 pt-0.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
          <button
            type="button"
            onClick={copyAll}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition active:scale-95 ${
              copied
                ? isDark
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                  : "border-emerald-200 bg-emerald-50 text-emerald-700"
                : isDark
                  ? "border-white/[0.08] bg-white/[0.03] text-zinc-400 hover:bg-white/[0.08] hover:text-zinc-200"
                  : "border-zinc-200/80 bg-white text-zinc-500 hover:bg-zinc-50 hover:text-zinc-800"
            }`}
          >
            {copied ? <Check size={11} /> : <Copy size={11} />}
            {copied ? "Copied" : "Copy response"}
          </button>
        </div>
      )}
    </div>
  );
}
