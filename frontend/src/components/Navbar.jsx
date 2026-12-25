import { useContext, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Menu,
  SearchIcon,
  Bell,
  User,
  Key,
  LogIn,
  LogOut,
  Sun,
  Moon,
  ChevronDown,
  HelpCircle,
  Settings,
  Loader2,
} from "lucide-react";
import useLogout from "../hooks/useLogout";
import { ThemeContext } from "../utils/ThemeContext";

export default function Navbar({ onMenu }) {
  const [open, setOpen] = useState(null); // "create" | "bell" | "user"
  const menus = useRef(null);
  const input = useRef(null);
  const { pathname } = useLocation();
  const user = useSelector((s) => s.user);
  const { search, setSearch, theme, handleTheme } = useContext(ThemeContext);
  const { logout, loggingOut } = useLogout();

  const isDark = theme === "Dark";

  useEffect(() => {
    setSearch("");
    setOpen(null);
  }, [pathname, setSearch]);

  useEffect(() => {
    const key = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        input.current?.focus();
      }
      if (e.key === "Escape") setOpen(null);
    };
    const click = (e) => {
      if (!loggingOut && !menus.current?.contains(e.target)) {
        setOpen(null);
      }
    };
    window.addEventListener("keydown", key);
    document.addEventListener("mousedown", click);
    return () => {
      window.removeEventListener("keydown", key);
      document.removeEventListener("mousedown", click);
    };
  }, [loggingOut]);

  const toggle = (name) => setOpen((prev) => (prev === name ? null : name));

  const iconBtn = `relative grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-all active:scale-95 ${
    isDark
      ? "border-white/[0.08] bg-[#161923] text-zinc-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] hover:border-indigo-400/40 hover:text-white"
      : "border-white bg-white text-zinc-600 shadow-[0_4px_12px_rgba(99,102,241,0.08),inset_0_1px_0_#fff] hover:border-indigo-200 hover:text-indigo-600"
  }`;

  const menuItem = `flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm transition-colors ${
    isDark
      ? "text-zinc-300 hover:bg-white/[0.06] hover:text-white"
      : "text-zinc-600 hover:bg-indigo-50/80 hover:text-indigo-600"
  }`;

  const panel = `absolute right-0 top-12 z-40 rounded-2xl border p-1.5 backdrop-blur-xl ${
    isDark
      ? "border-white/10 bg-[#121521]/95 shadow-[0_18px_40px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.08)]"
      : "border-white bg-white/95 shadow-[0_18px_40px_rgba(99,102,241,0.16),inset_0_1px_0_#fff]"
  }`;

  const divider = `my-1 h-px ${isDark ? "bg-white/[0.06]" : "bg-indigo-100/80"}`;

  return (
    <header
      className={`sticky top-0 z-30 flex h-16 w-full items-center justify-between gap-3 border-b px-4 backdrop-blur-xl sm:gap-4 sm:px-6 ${
        isDark
          ? "border-white/[0.08] bg-gradient-to-b from-[#131620]/95 to-[#0b0d14]/90"
          : "border-white/80 bg-gradient-to-b from-white/95 to-[#f6f4fc]/90 shadow-[0_4px_20px_rgba(99,102,241,0.05)]"
      }`}
    >
      {/* Left: Mobile Sidebar Toggle */}
      <div className="flex shrink-0 items-center md:w-12 lg:w-20">
        <button
          type="button"
          aria-label="Open menu"
          onClick={onMenu}
          className={`${iconBtn} md:hidden`}
        >
          <Menu size={18} />
        </button>
      </div>

      {/* Center: Recessed Capsule Search */}
      <label
        className={`flex h-9 w-full max-w-md flex-1 items-center gap-2.5 rounded-full border px-3.5 transition-all focus-within:ring-4 focus-within:ring-indigo-500/10 ${
          isDark
            ? "border-black/40 bg-[#0d0f16] shadow-[inset_0_2px_6px_rgba(0,0,0,0.6),0_1px_0_rgba(255,255,255,0.04)] focus-within:border-indigo-400/50"
            : "border-indigo-100/80 bg-[#f1effa] shadow-[inset_0_2px_5px_rgba(79,70,229,0.08),0_1px_0_#fff] focus-within:border-indigo-400 focus-within:bg-white"
        }`}
      >
        <SearchIcon size={15} className="shrink-0 text-zinc-400" />
        <input
          ref={input}
          type="search"
          aria-label="Search NoteFlow"
          placeholder="Search notes, tasks, bookmarks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`w-full min-w-0 bg-transparent text-[13px] outline-none placeholder:text-zinc-400 ${
            isDark ? "text-zinc-100" : "text-zinc-800"
          }`}
        />
        <kbd
          className={`hidden shrink-0 rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium sm:inline-block ${
            isDark
              ? "border-white/10 bg-white/[0.04] text-zinc-400"
              : "border-indigo-100 bg-white text-zinc-400"
          }`}
        >
          ⌘K
        </kbd>
      </label>

      {/* Right Actions */}
      <div ref={menus} className="flex shrink-0 items-center gap-2">
        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            aria-label="Notifications"
            aria-expanded={open === "bell"}
            onClick={() => toggle("bell")}
            className={iconBtn}
          >
            <Bell size={16} />
          </button>

          {open === "bell" && (
            <div
              className={`${panel} w-72 overflow-hidden p-0 max-sm:-right-12`}
            >
              <div
                className={`flex items-center justify-between border-b px-4 py-2.5 ${
                  isDark ? "border-white/[0.06]" : "border-indigo-100/80"
                }`}
              >
                <span
                  className={`text-sm font-semibold ${
                    isDark ? "text-white" : "text-zinc-900"
                  }`}
                >
                  Notifications
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                    isDark
                      ? "bg-indigo-500/15 text-indigo-300"
                      : "bg-indigo-50 text-indigo-600"
                  }`}
                >
                  0 new
                </span>
              </div>
              <div className="flex flex-col items-center justify-center px-4 py-8 text-center">
                <Bell
                  size={20}
                  className={`mb-2 ${isDark ? "text-zinc-600" : "text-zinc-300"}`}
                />
                <p
                  className={`text-sm font-medium ${
                    isDark ? "text-zinc-300" : "text-zinc-600"
                  }`}
                >
                  All caught up
                </p>
                <p className="mt-0.5 text-xs text-zinc-400">
                  No new notifications right now.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Vertical Divider */}
        <span
          className={`hidden h-5 w-px sm:block ${
            isDark ? "bg-white/10" : "bg-indigo-200/70"
          }`}
        />

        {/* Capsule Profile Trigger */}
        <div className="relative">
          <button
            type="button"
            onClick={() => toggle("user")}
            aria-haspopup="menu"
            aria-expanded={open === "user"}
            className={`group flex h-9 items-center gap-2.5 rounded-full border pl-1 pr-1 transition-all duration-200 active:scale-[0.97] md:pr-3 ${
              isDark
                ? `border-white/[0.08] bg-[#161923] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] hover:border-indigo-400/40 ${
                    open === "user"
                      ? "border-indigo-400/50 ring-2 ring-indigo-500/20"
                      : ""
                  }`
                : `border-white bg-white shadow-[0_4px_12px_rgba(99,102,241,0.08),inset_0_1px_0_#fff] hover:border-indigo-200 ${
                    open === "user"
                      ? "border-indigo-400 ring-2 ring-indigo-500/15"
                      : ""
                  }`
            }`}
          >
            <span className="relative grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gradient-to-tr from-indigo-600 via-violet-600 to-fuchsia-500 p-[1.5px]">
              <span className="grid h-full w-full place-items-center overflow-hidden rounded-full bg-indigo-600 text-white">
                {user?.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt="avatar"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User size={14} />
                )}
              </span>
              <span
                className={`absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-400 ring-2 ${
                  isDark ? "ring-[#161923]" : "ring-white"
                }`}
              />
            </span>

            <span
              className={`hidden font-mono text-xs font-semibold tracking-tight md:block ${
                isDark
                  ? "text-zinc-200 group-hover:text-white"
                  : "text-zinc-700 group-hover:text-zinc-950"
              }`}
            >
              {user?.firstName || "Account"}
            </span>

            <ChevronDown
              size={13}
              className={`hidden transition-transform duration-200 md:block ${
                open === "user" ? "rotate-180 text-indigo-500" : "text-zinc-400"
              }`}
            />
          </button>

          {/* Profile Dropdown */}
          {open === "user" && (
            <div role="menu" className={`${panel} w-60`}>
              <div className="flex items-center justify-between gap-3 px-3 py-2.5">
                <div className="min-w-0">
                  <p className="text-xs text-zinc-500">Signed in as</p>
                  <p
                    className={`truncate font-mono text-sm font-semibold ${
                      isDark ? "text-white" : "text-zinc-900"
                    }`}
                  >
                    {user?.firstName || "Guest"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleTheme}
                  aria-label="Toggle theme"
                  className={`rounded-full p-2 transition active:scale-90 ${
                    isDark
                      ? "bg-white/5 text-amber-300 hover:bg-white/10"
                      : "bg-indigo-50 text-indigo-600 hover:bg-indigo-100"
                  }`}
                >
                  {isDark ? <Sun size={16} /> : <Moon size={16} />}
                </button>
              </div>

              <div className={divider} />

              {!user && (
                <Link
                  to="/login"
                  onClick={() => setOpen(null)}
                  className={menuItem}
                >
                  <LogIn size={16} /> Log in
                </Link>
              )}
              <Link
                to="/profile"
                onClick={() => setOpen(null)}
                className={menuItem}
              >
                <User size={16} /> Profile
              </Link>
              <Link
                to="/settings"
                onClick={() => setOpen(null)}
                className={menuItem}
              >
                <Settings size={16} /> Settings
              </Link>
              <Link
                to="/change-password"
                onClick={() => setOpen(null)}
                className={menuItem}
              >
                <Key size={16} /> Change password
              </Link>
              <Link
                to="/help"
                onClick={() => setOpen(null)}
                className={menuItem}
              >
                <HelpCircle size={16} /> Help & Support
              </Link>

              {user && (
                <>
                  <div className={divider} />
                  <button
                    type="button"
                    onClick={logout}
                    disabled={loggingOut}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-rose-500 transition-colors hover:bg-rose-500/10 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {loggingOut ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        <span>Logging out...</span>
                      </>
                    ) : (
                      <>
                        <LogOut size={16} />
                        <span>Log out</span>
                      </>
                    )}
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
