import React, { useState, useContext } from "react";
import axios from "axios";
import { useNavigate } from "react-router";
import toast from "react-hot-toast";
import { ChevronLeft } from "lucide-react";
import { ThemeContext } from "../utils/ThemeContext";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;
const ChangePassword = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.newPassword !== formData.confirmPassword) {
      return setMessage("New passwords do not match");
    }

    try {
      const res = await axios.put(
        BASE_URL + "/api/auth/change-password",
        {
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword,
        },
        {
          withCredentials: true,
        },
      );

      navigate("/");
      toast.success("Password Change Sucessfully.");

      setMessage(res.data.message);
      setFormData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      setMessage(error.response?.data?.message || "Error occurred");
    }
  };

  const { theme } = useContext(ThemeContext);

  const isDark = theme === "Dark";
  const [showPass, setShowPass] = useState({
    current: false,
    next: false,
    confirm: false,
  });

  return (
    // Add `useContext` + `ThemeContext`, and local `showPass` state in your component:
    // const { theme } = useContext(ThemeContext);
    // const isDark = theme === "Dark";
    // const [showPass, setShowPass] = useState({ current: false, next: false, confirm: false });

    <div
      className={`relative flex min-h-screen flex-col justify-center px-4 py-12 transition-colors duration-200 ${
        isDark ? "bg-[#0b0f17] text-zinc-100" : "bg-white text-zinc-900"
      }`}
    >
      {/* Minimal Top-Left Back Pill */}
      <button
        type="button"
        onClick={() => (window.location.href = "/")}
        className={`group absolute top-6 left-6 flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all active:scale-95 ${
          isDark
            ? "border-white/10 bg-white/[0.03] text-zinc-300 hover:bg-white/10 hover:text-white"
            : "border-zinc-200/80 bg-zinc-50/80 text-zinc-600 hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-900"
        }`}
      >
        <ChevronLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
        <span>Back</span>
      </button>

      {/* Centered Form Container */}
      <div className="mx-auto w-full max-w-md">
        {/* Header */}
        <div className="mb-8 text-center">
          <div
            className={`mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-2xl border ${
              isDark
                ? "border-white/10 bg-white/[0.03] text-indigo-400"
                : "border-zinc-200/80 bg-zinc-50 text-indigo-600"
            }`}
          >
            {/* Crisp Lock SVG */}
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Change Password
          </h1>
          <p
            className={`mt-1.5 text-sm ${
              isDark ? "text-zinc-400" : "text-zinc-500"
            }`}
          >
            Choose a strong password to keep your account secure.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Current Password */}
          <div>
            <label
              htmlFor="currentPassword"
              className={`mb-1.5 block text-xs font-medium ${
                isDark ? "text-zinc-400" : "text-zinc-500"
              }`}
            >
              Current Password
            </label>
            <div className="relative">
              <input
                id="currentPassword"
                type={showPass.current ? "text" : "password"}
                name="currentPassword"
                placeholder="Enter current password"
                value={formData.currentPassword}
                onChange={handleChange}
                required
                className={`w-full rounded-xl border px-3.5 py-2.5 pr-10 text-sm outline-none transition focus:ring-4 focus:ring-indigo-500/10 ${
                  isDark
                    ? "border-white/10 bg-white/[0.03] text-zinc-100 placeholder:text-zinc-600 focus:border-indigo-400/60"
                    : "border-zinc-200/90 bg-zinc-50/70 text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-400 focus:bg-white"
                }`}
              />
              <button
                type="button"
                onClick={() =>
                  setShowPass((prev) => ({ ...prev, current: !prev.current }))
                }
                aria-label={
                  showPass.current ? "Hide password" : "Show password"
                }
                className={`absolute inset-y-0 right-0 flex items-center px-3 text-xs transition ${
                  isDark
                    ? "text-zinc-500 hover:text-zinc-300"
                    : "text-zinc-400 hover:text-zinc-700"
                }`}
              >
                {showPass.current ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div
            className={`h-px w-full ${
              isDark ? "bg-white/[0.07]" : "bg-zinc-200/80"
            }`}
          />

          {/* New Password */}
          <div>
            <label
              htmlFor="newPassword"
              className={`mb-1.5 block text-xs font-medium ${
                isDark ? "text-zinc-400" : "text-zinc-500"
              }`}
            >
              New Password
            </label>
            <div className="relative">
              <input
                id="newPassword"
                type={showPass.next ? "text" : "password"}
                name="newPassword"
                placeholder="Enter new password"
                value={formData.newPassword}
                onChange={handleChange}
                required
                className={`w-full rounded-xl border px-3.5 py-2.5 pr-10 text-sm outline-none transition focus:ring-4 focus:ring-indigo-500/10 ${
                  isDark
                    ? "border-white/10 bg-white/[0.03] text-zinc-100 placeholder:text-zinc-600 focus:border-indigo-400/60"
                    : "border-zinc-200/90 bg-zinc-50/70 text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-400 focus:bg-white"
                }`}
              />
              <button
                type="button"
                onClick={() =>
                  setShowPass((prev) => ({ ...prev, next: !prev.next }))
                }
                aria-label={showPass.next ? "Hide password" : "Show password"}
                className={`absolute inset-y-0 right-0 flex items-center px-3 text-xs transition ${
                  isDark
                    ? "text-zinc-500 hover:text-zinc-300"
                    : "text-zinc-400 hover:text-zinc-700"
                }`}
              >
                {showPass.next ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {/* Confirm New Password */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="confirmPassword"
                className={`text-xs font-medium ${
                  isDark ? "text-zinc-400" : "text-zinc-500"
                }`}
              >
                Confirm New Password
              </label>
              {formData.confirmPassword && (
                <span
                  className={`text-[11px] font-medium ${
                    formData.newPassword === formData.confirmPassword
                      ? "text-emerald-500"
                      : "text-red-500"
                  }`}
                >
                  {formData.newPassword === formData.confirmPassword
                    ? "Passwords match"
                    : "Passwords do not match"}
                </span>
              )}
            </div>
            <div className="relative">
              <input
                id="confirmPassword"
                type={showPass.confirm ? "text" : "password"}
                name="confirmPassword"
                placeholder="Re-enter new password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                className={`w-full rounded-xl border px-3.5 py-2.5 pr-10 text-sm outline-none transition focus:ring-4 focus:ring-indigo-500/10 ${
                  isDark
                    ? "border-white/10 bg-white/[0.03] text-zinc-100 placeholder:text-zinc-600 focus:border-indigo-400/60"
                    : "border-zinc-200/90 bg-zinc-50/70 text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-400 focus:bg-white"
                }`}
              />
              <button
                type="button"
                onClick={() =>
                  setShowPass((prev) => ({ ...prev, confirm: !prev.confirm }))
                }
                aria-label={
                  showPass.confirm ? "Hide password" : "Show password"
                }
                className={`absolute inset-y-0 right-0 flex items-center px-3 text-xs transition ${
                  isDark
                    ? "text-zinc-500 hover:text-zinc-300"
                    : "text-zinc-400 hover:text-zinc-700"
                }`}
              >
                {showPass.confirm ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {/* Error / Status Message */}
          {message && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-2.5 text-center text-xs font-medium text-red-500">
              {message}
            </div>
          )}

          {/* Submit CTA */}
          <button
            type="submit"
            disabled={
              !formData.currentPassword ||
              !formData.newPassword ||
              formData.newPassword !== formData.confirmPassword
            }
            className={`mt-2 w-full rounded-xl py-2.5 text-sm font-semibold transition-all active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40 ${
              isDark
                ? "bg-white text-zinc-950 shadow-sm hover:bg-zinc-200"
                : "bg-zinc-900 text-white shadow-sm hover:bg-indigo-600"
            }`}
          >
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChangePassword;
