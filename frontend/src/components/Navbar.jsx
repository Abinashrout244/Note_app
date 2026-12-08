import React, { useState, useRef, useEffect, useContext } from "react";
import { User, LogOut, SearchIcon, Sun, Moon, Key, LogIn } from "lucide-react";
import axios from "axios";
const BASE_URL = import.meta.env.VITE_API_BASE_URL;
import { useDispatch, useSelector } from "react-redux";
import { removeUser } from "../utils/UserSlice";
import { Link, useNavigate } from "react-router";
import { ThemeContext } from "../utils/ThemeContext";
import toast from "react-hot-toast";

// Keep your existing imports above this line. No new imports needed.

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.user);

  const { search, setSearch, theme, handleTheme } = useContext(ThemeContext);

  const isDark = theme === "Dark";

  const handleLogout = async () => {
    try {
      await axios.post(
        `${BASE_URL}/api/auth/logout`,
        {},
        { withCredentials: true },
      );

      localStorage.removeItem("user");
      dispatch(removeUser());
      toast.success("Logout Successfully ");
      navigate("/login");
    } catch (err) {
      console.log(err.response);
    }
  };

  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const item = `flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors ${
    isDark
      ? "text-zinc-300 hover:bg-white/5 hover:text-white"
      : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
  }`;

  return (
    <nav
      className={`fixed inset-x-0 top-0 z-50 h-16 border-b backdrop-blur-xl ${
        isDark
          ? "border-white/5 bg-slate-900/80"
          : "border-zinc-200/70 bg-white/80"
      }`}
    >
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 md:px-6">
        {/* Brand */}
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-600 text-[15px] font-bold text-white shadow-sm shadow-indigo-600/30">
            N
          </span>
          <span
            className={`hidden text-lg font-semibold tracking-tight sm:block ${
              isDark ? "text-white" : "text-zinc-900"
            }`}
          >
            NoteFlow
          </span>
        </Link>

        {/* Search */}
        <label
          className={`flex h-10 w-full max-w-md items-center gap-2.5 rounded-xl border px-3 transition focus-within:ring-4 focus-within:ring-indigo-500/10 ${
            isDark
              ? "border-white/10 bg-white/5 focus-within:border-indigo-400/60 focus-within:bg-white/10"
              : "border-zinc-200 bg-zinc-50 focus-within:border-indigo-400 focus-within:bg-white"
          }`}
        >
          <SearchIcon size={17} className="shrink-0 text-zinc-400" />
          <input
            type="search"
            placeholder="Search notes"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`w-full bg-transparent text-sm outline-none placeholder:text-zinc-400 ${
              isDark ? "text-zinc-100" : "text-zinc-800"
            }`}
          />
        </label>

        {/* Account */}
        <div className="relative shrink-0" ref={dropdownRef}>
          <button
            onClick={() => setOpen(!open)}
            aria-haspopup="menu"
            aria-expanded={open}
            className={`flex items-center gap-2.5 rounded-full p-1 transition-colors md:pr-3.5 ${
              isDark ? "hover:bg-white/5" : "hover:bg-zinc-100"
            }`}
          >
            <span className="grid h-9 w-9 place-items-center overflow-hidden rounded-full bg-indigo-600 text-white ring-1 ring-black/10">
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt="avatar"
                  className="h-full w-full object-cover"
                />
              ) : (
                <User size={16} />
              )}
            </span>
            <span
              className={`hidden text-sm font-medium md:block ${
                isDark ? "text-zinc-200" : "text-zinc-700"
              }`}
            >
              {user?.firstName}
            </span>
          </button>

          {/* Dropdown: always mounted so it can animate in and out */}
          <div
            role="menu"
            aria-hidden={!open}
            className={`absolute right-0 mt-2 w-60 origin-top-right rounded-xl border p-1.5 shadow-xl shadow-black/10 transition duration-150 ${
              isDark
                ? "border-white/10 bg-slate-800"
                : "border-zinc-200 bg-white"
            } ${open ? "scale-100 opacity-100" : "pointer-events-none scale-95 opacity-0"}`}
          >
            <div className="flex items-center justify-between gap-3 px-3 py-2.5">
              <div className="min-w-0">
                <p className="text-xs text-zinc-500">Signed in as</p>
                <p
                  className={`truncate text-sm font-semibold ${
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
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-500 transition-colors hover:bg-red-500/10"
            >
              <LogOut size={16} /> Log out
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
