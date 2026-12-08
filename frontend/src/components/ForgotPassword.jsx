import React, { useState, useContext } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ChevronLeft } from "lucide-react";
const BASE_URL = import.meta.env.VITE_API_BASE_URL;
import { ThemeContext } from "../utils/ThemeContext";
const ForgotPassword = () => {
  const [emailId, setEmailId] = useState("");
  const [message, setMessage] = useState("");
  const [hasError, setHasError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage("");
    setHasError(false);

    try {
      const res = await axios.post(
        BASE_URL + "/api/auth/forgot-password",
        { emailId: emailId.trim().toLowerCase() },
        { withCredentials: true },
      );

      setMessage(res.data.message);

      navigate("/reset-password", { state: { emailId: emailId.trim().toLowerCase() } });
    } catch (error) {
      setHasError(true);
      setMessage(error.response?.data?.message || "Unable to send the reset code. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const { theme } = useContext(ThemeContext);
  const isDark = theme === "Dark";

  return (
    <div
      className={`relative flex min-h-screen flex-col justify-center px-4 py-12 transition-colors duration-200 ${
        isDark ? "bg-[#0b0f17] text-zinc-100" : "bg-white text-zinc-900"
      }`}
    >
      {/* Minimal Top-Left Back Pill */}
      <button
        type="button"
        onClick={() => (window.location.href = "/login")}
        className={`group absolute top-6 left-6 flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all active:scale-95 ${
          isDark
            ? "border-white/10 bg-white/[0.03] text-zinc-300 hover:bg-white/10 hover:text-white"
            : "border-zinc-200/80 bg-zinc-50/80 text-zinc-600 hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-900"
        }`}
      >
        <ChevronLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
        <span>Back to Login</span>
      </button>

      {/* Centered Form Container */}
      <div className="mx-auto w-full max-w-sm">
        {/* Header */}
        <div className="mb-8 text-center">
          <div
            className={`mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-2xl border ${
              isDark
                ? "border-white/10 bg-white/[0.03] text-indigo-400"
                : "border-zinc-200/80 bg-zinc-50 text-indigo-600"
            }`}
          >
            {/* Crisp Mail / Recovery SVG */}
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <rect width="20" height="16" x="2" y="4" rx="2" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </svg>
          </div>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Forgot password?
          </h1>
          <p
            className={`mt-1.5 text-sm ${
              isDark ? "text-zinc-400" : "text-zinc-500"
            }`}
          >
            Enter your registered email and we’ll send you a one-time
            verification code.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="emailId"
              className={`mb-1.5 block text-xs font-medium ${
                isDark ? "text-zinc-400" : "text-zinc-500"
              }`}
            >
              Email Address
            </label>
            <input
              id="emailId"
              type="email"
              placeholder="you@example.com"
              value={emailId}
              onChange={(e) => setEmailId(e.target.value)}
              required
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition focus:ring-4 focus:ring-indigo-500/10 ${
                isDark
                  ? "border-white/10 bg-white/[0.03] text-zinc-100 placeholder:text-zinc-600 focus:border-indigo-400/60"
                  : "border-zinc-200/90 bg-zinc-50/70 text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-400 focus:bg-white"
              }`}
            />
          </div>

          <button
            type="submit"
            disabled={!emailId.trim() || isSubmitting}
            className={`mt-2 w-full rounded-xl py-2.5 text-sm font-semibold transition-all active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40 ${
              isDark
                ? "bg-white text-zinc-950 shadow-sm hover:bg-zinc-200"
                : "bg-zinc-900 text-white shadow-sm hover:bg-indigo-600"
            }`}
          >
            {isSubmitting ? "Sending…" : "Send OTP"}
          </button>

          {message && (
            <div
              className={`rounded-xl border px-3.5 py-2.5 text-center text-xs font-medium ${
                !hasError && isDark
                  ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                  : hasError
                    ? "border-red-200 bg-red-50 text-red-700"
                    : "border-emerald-200 bg-emerald-50 text-emerald-700"
              }`}
            >
              {message}
            </div>
          )}
        </form>

        {/* Footer Note */}
        <p
          className={`mt-7 text-center text-xs ${
            isDark ? "text-zinc-500" : "text-zinc-400"
          }`}
        >
          Remembered your password?{" "}
          <a
            href="/login"
            className={`font-semibold transition-colors ${
              isDark
                ? "text-zinc-200 hover:text-indigo-400"
                : "text-zinc-900 hover:text-indigo-600"
            }`}
          >
            Sign in
          </a>
        </p>
      </div>
    </div>
  );
};

export default ForgotPassword;
