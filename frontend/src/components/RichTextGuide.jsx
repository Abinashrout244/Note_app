import { useContext } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Bold,
  Check,
  FileDown,
  Heading2,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  ShieldCheck,
  Underline,
} from "lucide-react";
import { ThemeContext } from "../utils/ThemeContext";

const FEATURES = [
  { title: "Emphasis", description: "Highlight important words with bold, italic, or underline formatting.", icon: Bold },
  { title: "Headings", description: "Give longer notes a clear structure with section headings.", icon: Heading2 },
  { title: "Lists", description: "Organize steps and ideas with bulleted or numbered lists.", icon: List },
  { title: "Quotes", description: "Set apart a quote or an important passage from the rest of your note.", icon: Quote },
  { title: "Links", description: "Add a safe, clickable web link directly in your note.", icon: Link2 },
  { title: "Flexible exports", description: "Export to PDF, Word, plain text, or Markdown from a note card.", icon: FileDown },
];

export default function RichTextGuide() {
  const { theme } = useContext(ThemeContext);
  const isDark = theme === "Dark";

  const cardClass = isDark
    ? "border-white/[0.08] bg-[#151823]"
    : "border-indigo-100/80 bg-white shadow-[0_12px_35px_rgba(99,102,241,0.06)]";
  const headingClass = isDark ? "text-zinc-100" : "text-zinc-900";
  const bodyClass = isDark ? "text-zinc-400" : "text-zinc-600";

  return (
    <div className={`min-h-full px-4 py-8 sm:px-7 sm:py-10 ${isDark ? "bg-[#0b0d14]" : "bg-[#f8f7fc]"}`}>
      <main className="mx-auto max-w-5xl">
        <section className={`relative overflow-hidden rounded-[2rem] border p-6 sm:p-10 ${cardClass}`}>
          <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-violet-500/10 blur-3xl" />
          <div className="relative max-w-2xl">
            <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${isDark ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300" : "border-emerald-200 bg-emerald-50 text-emerald-700"}`}>
              <Check size={14} /> Available in Notes
            </span>
            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-500">A clearer way to write</p>
            <h1 className={`mt-2 text-3xl font-bold tracking-tight sm:text-5xl ${headingClass}`}>Rich text notes</h1>
            <p className={`mt-4 max-w-xl text-sm leading-6 sm:text-base ${bodyClass}`}>
              Make notes easier to scan with simple formatting, structured lists, and links. Your existing notes still work, and the editor keeps everything in the same note content field.
            </p>
            <Link
              to="/note"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:bg-indigo-500"
            >
              Open Notes <ArrowRight size={16} />
            </Link>
          </div>
          <div className={`relative mt-9 flex flex-wrap items-center gap-2 rounded-2xl border p-3 sm:max-w-fit ${isDark ? "border-white/10 bg-black/20" : "border-indigo-100 bg-indigo-50/70"}`} aria-label="Formatting tools preview">
            {[Bold, Italic, Underline, Heading2, List, ListOrdered, Quote, Link2].map((Icon, index) => (
              <span key={index} className={`grid h-9 w-9 place-items-center rounded-xl ${isDark ? "bg-white/[0.05] text-indigo-300" : "bg-white text-indigo-600 shadow-sm"}`}>
                <Icon size={17} />
              </span>
            ))}
            <span className={`ml-1 hidden text-xs sm:inline ${bodyClass}`}>Formatting toolbar preview</span>
          </div>
        </section>

        <section className="mt-10">
          <div className="mb-4">
            <h2 className={`text-xl font-bold tracking-tight ${headingClass}`}>What you can do</h2>
            <p className={`mt-1 text-sm ${bodyClass}`}>The tools are available right above the note writing area.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ title, description, icon: Icon }) => (
              <article key={title} className={`rounded-2xl border p-5 transition duration-200 hover:-translate-y-0.5 hover:border-indigo-300 ${cardClass}`}>
                <span className={`grid h-10 w-10 place-items-center rounded-xl ${isDark ? "bg-indigo-400/10 text-indigo-300" : "bg-indigo-50 text-indigo-600"}`}>
                  <Icon size={18} />
                </span>
                <h3 className={`mt-4 text-sm font-semibold ${headingClass}`}>{title}</h3>
                <p className={`mt-1.5 text-sm leading-5 ${bodyClass}`}>{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className={`mt-8 grid gap-5 rounded-3xl border p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-7 ${cardClass}`}>
          <div className="flex items-start gap-3">
            <span className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl ${isDark ? "bg-emerald-400/10 text-emerald-300" : "bg-emerald-50 text-emerald-600"}`}>
              <ShieldCheck size={18} />
            </span>
            <div>
              <h2 className={`text-sm font-semibold ${headingClass}`}>Your note content stays protected</h2>
              <p className={`mt-1 max-w-2xl text-sm leading-5 ${bodyClass}`}>
                Formatting is saved with your note. Displayed content is cleaned before rendering, and old plain text notes continue to display and export.
              </p>
            </div>
          </div>
          <Link to="/note" className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition hover:border-indigo-300 hover:text-indigo-600 ${isDark ? "border-white/10 text-zinc-200" : "border-zinc-200 text-zinc-700"}`}>
            Try the editor <ArrowRight size={15} />
          </Link>
        </section>
      </main>
    </div>
  );
}
