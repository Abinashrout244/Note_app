import { useContext } from "react";
import { NavLink, Link } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  LayoutDashboard,
  StickyNote,
  ListChecks,
  Link2,
  Bookmark,
  Calendar,
  Sparkles,
  Users,
  User,
  Settings,
  HelpCircle,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  Loader2,
  BookOpenText,
} from "lucide-react";
import useLogout from "../hooks/useLogout";
import { ThemeContext } from "../utils/ThemeContext";

const SECTIONS = [
  {
    title: "WORKSPACE",
    items: [
      { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
      { to: "/note", label: "All Notes", icon: StickyNote },
      { to: "/todos", label: "Tasks", icon: ListChecks },
      { to: "/community", label: "Community", icon: Users },
    ],
  },
  {
    title: "PRODUCTIVITY",
    items: [
      { to: "/shortener", label: "URL Shortener", icon: Link2 },
      { to: "/bookmarks", label: "Bookmarks", icon: Bookmark },
      { to: "/calendar", label: "Calendar", icon: Calendar },
    ],
  },
  {
    title: "TOOLS",
    items: [
      { to: "/chat", label: "AI Assistant", icon: Sparkles },
      { to: "/writing", label: "Rich Text Guide", icon: BookOpenText },
    ],
  },
  {
    title: "ACCOUNT",
    items: [
      { to: "/profile", label: "Profile", icon: User },
      { to: "/settings", label: "Settings", icon: Settings },
      { to: "/help", label: "Help & Support", icon: HelpCircle },
    ],
  },
];

export default function Sidebar({
  collapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
}) {
  const { theme } = useContext(ThemeContext);
  const { logout, loggingOut } = useLogout();
  const user = useSelector((s) => s.user);
  const isDark = theme === "Dark";

  /* Matches Dashboard soft-purple / skeuomorphic surface */
  const surface = isDark
    ? "border-white/[0.08] bg-gradient-to-b from-[#131620] to-[#0b0d14] shadow-[inset_-1px_0_0_rgba(255,255,255,0.04)]"
    : "border-white bg-gradient-to-b from-[#ffffff] to-[#f4f2fc] shadow-[inset_-1px_0_0_rgba(255,255,255,0.9),6px_0_24px_rgba(99,102,241,0.06)]";

  /* Raised active pill + smooth hover well */
  const linkClass = ({ isActive }) =>
    `group relative flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition-all duration-200 active:scale-[0.98] ${
      collapsed ? "md:justify-center md:px-0" : ""
    } ${
      isActive
        ? isDark
          ? "border border-indigo-500/35 bg-gradient-to-b from-indigo-500/25 to-indigo-600/15 text-indigo-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_6px_16px_rgba(79,70,229,0.22)]"
          : "border border-indigo-200/80 bg-gradient-to-b from-white to-[#eeebfa] text-indigo-600 shadow-[inset_0_1px_0_#fff,0_6px_16px_rgba(99,102,241,0.12)]"
        : isDark
          ? "border border-transparent text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100"
          : "border border-transparent text-zinc-600 hover:bg-white/70 hover:text-indigo-600"
    }`;

  /* Custom sleek scrollbar styles */
  const scrollbarClass = isDark
    ? "sidebar-scroll-dark"
    : "sidebar-scroll-light";

  const content = (
    <aside
      className={`flex h-full flex-col border-r transition-all duration-200 ${surface} ${
        collapsed ? "w-64 md:w-[76px]" : "w-64"
      }`}
    >
      {/* Inline slim scrollbar CSS */}
      <style>{`
        .sidebar-scroll-light,
        .sidebar-scroll-dark {
          scrollbar-width: thin;
        }
        .sidebar-scroll-light {
          scrollbar-color: rgba(99, 102, 241, 0.25) transparent;
        }
        .sidebar-scroll-dark {
          scrollbar-color: rgba(129, 140, 248, 0.25) transparent;
        }
        .sidebar-scroll-light::-webkit-scrollbar,
        .sidebar-scroll-dark::-webkit-scrollbar {
          width: 5px;
        }
        .sidebar-scroll-light::-webkit-scrollbar-track,
        .sidebar-scroll-dark::-webkit-scrollbar-track {
          background: transparent;
          margin: 8px 0;
        }
        .sidebar-scroll-light::-webkit-scrollbar-thumb {
          background: rgba(99, 102, 241, 0.2);
          border-radius: 9999px;
        }
        .sidebar-scroll-light:hover::-webkit-scrollbar-thumb {
          background: rgba(99, 102, 241, 0.45);
        }
        .sidebar-scroll-dark::-webkit-scrollbar-thumb {
          background: rgba(129, 140, 248, 0.2);
          border-radius: 9999px;
        }
        .sidebar-scroll-dark:hover::-webkit-scrollbar-thumb {
          background: rgba(129, 140, 248, 0.45);
        }
      `}</style>

      {/* Brand Header */}
      <div
        className={`flex h-16 shrink-0 items-center border-b px-4 ${
          collapsed ? "md:justify-center md:px-2" : "justify-between"
        } ${isDark ? "border-white/[0.07]" : "border-indigo-100/80"}`}
      >
        <Link
          to="/"
          onClick={onCloseMobile}
          className="flex items-center gap-2.5"
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-[15px] font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_6px_16px_rgba(79,70,229,0.35)]">
            N
          </span>
          <span
            className={`text-[17px] font-bold tracking-tight ${
              collapsed ? "md:hidden" : ""
            } ${isDark ? "text-zinc-100" : "text-zinc-900"}`}
          >
            NoteFlow
          </span>
        </Link>

        {/* Desktop Collapse Toggle */}
        {!collapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            className={`hidden rounded-xl p-1.5 transition-all active:scale-95 md:grid md:place-items-center ${
              isDark
                ? "text-zinc-400 hover:bg-white/[0.06] hover:text-white"
                : "text-zinc-500 hover:bg-indigo-50 hover:text-indigo-600"
            }`}
          >
            <PanelLeftClose size={17} />
          </button>
        )}

        {/* Mobile Close */}
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close sidebar"
          className={`grid place-items-center rounded-xl p-1.5 md:hidden ${
            isDark
              ? "text-zinc-400 hover:bg-white/[0.06] hover:text-white"
              : "text-zinc-500 hover:bg-indigo-50 hover:text-indigo-600"
          }`}
        >
          <X size={18} />
        </button>
      </div>

      {/* Expand Button (when collapsed on desktop) */}
      {collapsed && (
        <div className="hidden justify-center pt-3 md:flex">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            className={`grid h-9 w-9 place-items-center rounded-xl border transition-all active:scale-95 ${
              isDark
                ? "border-white/[0.08] bg-white/[0.03] text-zinc-400 hover:border-indigo-400/40 hover:text-white"
                : "border-indigo-100 bg-white text-zinc-500 shadow-[0_4px_12px_rgba(99,102,241,0.08)] hover:text-indigo-600"
            }`}
          >
            <PanelLeftOpen size={17} />
          </button>
        </div>
      )}

      {/* Navigation Sections with Sleek Custom Scrollbar */}
      <nav
        className={`flex-1 space-y-5 overflow-y-auto px-3 py-4 ${scrollbarClass}`}
      >
        {SECTIONS.map((section) => (
          <div key={section.title}>
            <p
              className={`mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-widest ${
                isDark ? "text-zinc-500" : "text-indigo-400/90"
              } ${collapsed ? "md:hidden" : ""}`}
            >
              {section.title}
            </p>
            <div className="space-y-1">
              {section.items.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={onCloseMobile}
                  title={collapsed ? label : undefined}
                  className={linkClass}
                >
                  <Icon size={18} className="shrink-0" />
                  <span className={collapsed ? "md:hidden" : ""}>{label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Logout */}
      {user && (
        <div
          className={`border-t p-3 ${
            isDark ? "border-white/[0.07]" : "border-indigo-100/80"
          }`}
        >
          <button
            type="button"
            onClick={logout}
            disabled={loggingOut}
            title={collapsed ? "Logout" : undefined}
            className={`flex w-full items-center gap-3 rounded-2xl border border-transparent px-3 py-2.5 text-sm font-medium text-rose-500 transition-all hover:border-rose-500/20 hover:bg-rose-500/10 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 ${
              collapsed ? "md:justify-center md:px-0" : ""
            }`}
          >
            {loggingOut ? (
              <Loader2 size={18} className="shrink-0 animate-spin" />
            ) : (
              <LogOut size={18} className="shrink-0" />
            )}
            <span className={collapsed ? "md:hidden" : ""}>
              {loggingOut ? "Logging out..." : "Logout"}
            </span>
          </button>
        </div>
      )}
    </aside>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <div className="sticky top-0 hidden h-screen shrink-0 md:block">
        {content}
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          />
          <div className="relative z-10 h-full">{content}</div>
        </div>
      )}
    </>
  );
}
