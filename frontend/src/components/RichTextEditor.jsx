import { useEffect, useRef } from "react";
import {
  Bold,
  Heading2,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Underline,
} from "lucide-react";
import { sanitizeNoteHtml } from "../utils/noteContent";

const TOOLS = [
  { label: "Bold", icon: Bold, command: "bold" },
  { label: "Italic", icon: Italic, command: "italic" },
  { label: "Underline", icon: Underline, command: "underline" },
  { label: "Heading", icon: Heading2, command: "formatBlock", value: "h2" },
  { label: "Bulleted list", icon: List, command: "insertUnorderedList" },
  { label: "Numbered list", icon: ListOrdered, command: "insertOrderedList" },
  { label: "Quote", icon: Quote, command: "formatBlock", value: "blockquote" },
];

export default function RichTextEditor({ value, onChange, isDark }) {
  const editorRef = useRef(null);

  useEffect(() => {
    const editor = editorRef.current;
    if (editor && editor.innerHTML !== value) {
      editor.innerHTML = sanitizeNoteHtml(value || "");
    }
  }, [value]);

  const runCommand = (command, commandValue) => {
    editorRef.current?.focus();
    if (command === "formatBlock") {
      document.execCommand(command, false, `<${commandValue}>`);
    } else {
      document.execCommand(command, false, commandValue);
    }
    onChange(editorRef.current?.innerHTML || "");
  };

  const addLink = () => {
    const url = window.prompt("Enter a link URL");
    if (!url) return;
    const trimmed = url.trim();
    if (!/^https?:\/\//i.test(trimmed) && !/^mailto:/i.test(trimmed)) {
      window.alert("Use a link that starts with https://, http://, or mailto:");
      return;
    }
    editorRef.current?.focus();
    document.execCommand("createLink", false, trimmed);
    onChange(editorRef.current?.innerHTML || "");
  };

  return (
    <div
      className={`mt-3 overflow-hidden rounded-xl border ${
        isDark ? "border-white/10 bg-white/[0.025]" : "border-zinc-200 bg-white"
      }`}
    >
      <div
        role="toolbar"
        aria-label="Note formatting"
        className={`flex flex-wrap gap-1 border-b p-1.5 ${
          isDark ? "border-white/10 bg-white/[0.025]" : "border-zinc-100 bg-zinc-50"
        }`}
      >
        {TOOLS.map(({ label, icon: Icon, command, value: commandValue }) => (
          <button
            key={label}
            type="button"
            title={label}
            aria-label={label}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => runCommand(command, commandValue)}
            className={`grid h-8 w-8 place-items-center rounded-lg transition hover:bg-indigo-500/10 hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              isDark ? "text-zinc-300" : "text-zinc-600"
            }`}
          >
            <Icon size={16} />
          </button>
        ))}
        <button
          type="button"
          title="Insert link"
          aria-label="Insert link"
          onMouseDown={(event) => event.preventDefault()}
          onClick={addLink}
          className={`grid h-8 w-8 place-items-center rounded-lg transition hover:bg-indigo-500/10 hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
            isDark ? "text-zinc-300" : "text-zinc-600"
          }`}
        >
          <Link2 size={16} />
        </button>
      </div>
      <div
        ref={editorRef}
        role="textbox"
        aria-label="Note content"
        aria-multiline="true"
        contentEditable
        suppressContentEditableWarning
        data-placeholder="Write your note here..."
        onInput={(event) => onChange(event.currentTarget.innerHTML)}
        className={`min-h-36 max-h-64 overflow-y-auto px-3.5 py-3 text-[15px] leading-relaxed outline-none empty:before:pointer-events-none empty:before:text-zinc-400 empty:before:content-[attr(data-placeholder)] [&_a]:text-indigo-500 [&_a]:underline [&_blockquote]:my-2 [&_blockquote]:border-l-2 [&_blockquote]:border-indigo-400 [&_blockquote]:pl-3 [&_h2]:my-2 [&_h2]:text-lg [&_h2]:font-semibold [&_li]:ml-5 [&_ol]:list-decimal [&_p]:my-1 [&_ul]:list-disc ${
          isDark ? "text-zinc-300" : "text-zinc-700"
        }`}
      />
    </div>
  );
}
