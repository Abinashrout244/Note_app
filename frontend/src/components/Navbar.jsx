import React, { useState, useRef, useEffect, useContext } from "react";
import {
  User,
  LogOut,
  SearchIcon,
  Sun,
  Moon,
  Key,
  LogIn,
  StickyNote,
  ListChecks,
  ChevronDown,
  Loader2,
} from "lucide-react";
import { motion } from "framer-motion";
import axios from "axios";
const BASE_URL = import.meta.env.VITE_API_BASE_URL;
import { useDispatch, useSelector } from "react-redux";
import { removeUser } from "../utils/UserSlice";
import { Link, useNavigate, useLocation } from "react-router";
import { ThemeContext } from "../utils/ThemeContext";
import toast from "react-hot-toast";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const dropdownRef = useRef();
  const searchInputRef = useRef();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const user = useSelector((state) => state.user);

  const { search, setSearch, theme, handleTheme } = useContext(ThemeContext);

  const isDark = theme === "Dark";
  const isTodoPage = pathname.toLowerCase().includes("todo");

  useEffect(() => {
    setSearch("");
  }, [pathname, setSearch]);

  // Press "/" or Cmd/Ctrl + K to focus search
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleLogout = async () => {
    if (loggingOut) return;
    try {
      setLoggingOut(true);
      await axios.post(
        `${BASE_URL}/api/auth/logout`,
        {},
        { withCredentials: true },
      );

      localStorage.removeItem("user");
      dispatch(removeUser());
      setOpen(false);
      toast.success("Logout Successfully ");
      navigate("/login");
    } catch (err) {
      console.log(err.response);
      toast.error("Failed to log out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  useEffect(() => {
    const handler = (e) => {
      if (
        !loggingOut &&
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [loggingOut]);

  const item = `flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors ${
    isDark
      ? "text-zinc-300 hover:bg-white/5 hover:text-white"
      : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
  }`;

  return (
    <nav
      className={`fixed inset-x-0 top-0 z-50 h-16 border-b backdrop-blur-xl ${
        isDark
          ? "border-white/[0.07] bg-[#0B0B0B]/85"
          : "border-zinc-200/75 bg-white/85"
      }`}
    >
      <div className="flex h-full w-full items-center justify-between gap-3 px-4 sm:gap-5 sm:px-6">
        {/* Brand + Divider + Capsule Switcher */}
        <div className="flex shrink-0 items-center gap-3.5 sm:gap-4">
          <Link to="/" className="group flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-[15px] font-bold text-white shadow-md shadow-indigo-500/25 transition-transform duration-200 group-hover:scale-105">
              N
            </span>
            <span
              className={`hidden text-[17px] font-semibold tracking-tight md:block ${
                isDark ? "text-zinc-100" : "text-zinc-900"
              }`}
            >
              NoteFlow
            </span>
          </Link>

          {/* Subtle Vertical Divider */}
          <span
            className={`hidden h-5 w-px sm:block ${
              isDark ? "bg-white/10" : "bg-zinc-200"
            }`}
          />

          {/* True Capsule Switcher with Sliding Active Pill */}
          <div
            className={`relative flex items-center rounded-full border p-1 ${
              isDark
                ? "border-white/[0.08] bg-white/[0.03]"
                : "border-zinc-200/80 bg-zinc-100/70"
            }`}
          >
            {[
              {
                to: "/",
                label: "Notes",
                icon: StickyNote,
                active: !isTodoPage,
              },
              {
                to: "/todos",
                label: "Tasks",
                icon: ListChecks,
                active: isTodoPage,
              },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <Link
                  key={tab.to}
                  to={tab.to}
                  className={`relative z-10 flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors duration-200 ${
                    tab.active
                      ? isDark
                        ? "text-white"
                        : "text-indigo-600"
                      : isDark
                        ? "text-zinc-400 hover:text-zinc-200"
                        : "text-zinc-500 hover:text-zinc-900"
                  }`}
                >
                  {tab.active && (
                    <motion.span
                      layoutId="nav-workspace-pill"
                      transition={{
                        type: "spring",
                        stiffness: 450,
                        damping: 32,
                      }}
                      className={`absolute inset-0 -z-10 rounded-full ${
                        isDark
                          ? "bg-indigo-600 shadow-sm shadow-indigo-500/30"
                          : "bg-white shadow-sm ring-1 ring-black/[0.04]"
                      }`}
                    />
                  )}
                  <Icon size={13} />
                  <span>{tab.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Matching Capsule Search */}
        <label
          className={`flex h-9 min-w-0 max-w-md flex-1 items-center gap-2.5 rounded-full border px-3.5 transition-all focus-within:ring-4 focus-within:ring-indigo-500/10 ${
            isDark
              ? "border-white/[0.08] bg-white/[0.03] focus-within:border-indigo-400/50 focus-within:bg-white/[0.06]"
              : "border-zinc-200/90 bg-zinc-100/60 focus-within:border-indigo-400 focus-within:bg-white focus-within:shadow-sm"
          }`}
        >
          <SearchIcon size={15} className="shrink-0 text-zinc-400" />
          <input
            ref={searchInputRef}
            type="search"
            placeholder={isTodoPage ? "Search tasks..." : "Search notes..."}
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
                : "border-zinc-200 bg-white text-zinc-400"
            }`}
          >
            ⌘K
          </kbd>
        </label>

        {/* Matching Capsule Profile Trigger */}
        <div className="relative shrink-0" ref={dropdownRef}>
          <button
            onClick={() => setOpen(!open)}
            aria-haspopup="menu"
            aria-expanded={open}
            className={`group flex h-9 items-center gap-2.5 rounded-full border pl-1 pr-1 transition-all duration-200 active:scale-[0.97] md:pr-3 ${
              isDark
                ? `border-white/[0.09] bg-white/[0.03] hover:border-indigo-400/40 hover:bg-white/[0.07] ${
                    open ? "border-indigo-400/50 ring-2 ring-indigo-500/20" : ""
                  }`
                : `border-zinc-200/90 bg-zinc-100/60 hover:border-indigo-300 hover:bg-white hover:shadow-sm ${
                    open
                      ? "border-indigo-400 bg-white ring-2 ring-indigo-500/15"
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
                  isDark ? "ring-[#0B0B0B]" : "ring-white"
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
                open ? "rotate-180 text-indigo-500" : "text-zinc-400"
              }`}
            />
          </button>

          {/* Dropdown */}
          <div
            role="menu"
            aria-hidden={!open}
            className={`absolute right-0 mt-2.5 w-60 origin-top-right rounded-2xl border p-1.5 shadow-xl shadow-black/10 transition duration-150 ${
              isDark
                ? "border-white/10 bg-slate-900"
                : "border-zinc-200 bg-white"
            } ${open ? "scale-100 opacity-100" : "pointer-events-none scale-95 opacity-0"}`}
          >
            <div className="flex items-center justify-between gap-3 px-3 py-2.5">
              <div className="min-w-0">
                <p className="text-xs text-zinc-500">Signed in as</p>
                <p
                  className={`truncate font-mono text-sm font-semibold ${
                    isDark ? "text-white" : "text-zinc-900"
                  }`}
                >
                  {user?.firstName}
                </p>
              </div>
              <button
                onClick={handleTheme}
                aria-label="Toggle theme"
                className={`rounded-full p-2 transition active:scale-90 ${
                  isDark
                    ? "bg-white/5 text-amber-300 hover:bg-white/10"
                    : "bg-zinc-100 text-indigo-600 hover:bg-zinc-200"
                }`}
              >
                {isDark ? <Sun size={16} /> : <Moon size={16} />}
              </button>
            </div>

            <div
              className={`my-1 h-px ${isDark ? "bg-white/5" : "bg-zinc-100"}`}
            />

            {!user && (
              <Link to="/login" onClick={() => setOpen(false)} className={item}>
                <LogIn size={16} /> Log in
              </Link>
            )}
            <Link to="/profile" onClick={() => setOpen(false)} className={item}>
              <User size={16} /> Profile
            </Link>
            <Link
              to="/change-password"
              onClick={() => setOpen(false)}
              className={item}
            >
              <Key size={16} /> Change password
            </Link>

            <div
              className={`my-1 h-px ${isDark ? "bg-white/5" : "bg-zinc-100"}`}
            />

            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-500 transition-colors hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-70"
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
          </div>
        </div>
      </div>
    </nav>
  );
}
