import React, { useState, useContext } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import toast from "react-hot-toast";
const BASE_URL = import.meta.env.VITE_API_BASE_URL;
import { ThemeContext } from "../utils/ThemeContext";

const ResetPassword = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const emailFromForgot = location.state?.emailId || "";

  const [formData, setFormData] = useState({
    emailId: emailFromForgot,
    otp: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.newPassword !== formData.confirmPassword) {
      return setMessage("Passwords do not match");
    }
    if (!/^\d{6}$/.test(formData.otp.trim())) {
      return setMessage("Enter the 6-digit code from your email");
    }

    setIsSubmitting(true);
    setMessage("");

    try {
      const res = await axios.post(BASE_URL + "/api/auth/reset-password", {
        emailId: formData.emailId,
        otp: formData.otp,
        newPassword: formData.newPassword,
      });

      setMessage(res.data.message);

      navigate("/login");
      toast.success("Password reset successfully");
    } catch (error) {
      setMessage(error.response?.data?.message || "Invalid or expired OTP");
    } finally {
      setIsSubmitting(false);
    }
  };

  const { theme } = useContext(ThemeContext);
  const isDark = theme === "Dark";
  const [showPass, setShowPass] = useState({ next: false, confirm: false });

  const inputClass = `w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition focus:ring-4 focus:ring-indigo-500/10 ${
    isDark
      ? "border-white/10 bg-white/[0.03] text-zinc-100 placeholder:text-zinc-600 focus:border-indigo-400/60"
      : "border-zinc-200/90 bg-zinc-50/70 text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-400 focus:bg-white"
  }`;

  const labelClass = `mb-1.5 block text-xs font-medium ${
    isDark ? "text-zinc-400" : "text-zinc-500"
  }`;

  const passwordsMatch =
    formData.confirmPassword.length > 0 &&
    formData.newPassword === formData.confirmPassword;

  return (
    <div
      className={`relative flex min-h-screen flex-col justify-center px-4 py-12 transition-colors duration-200 ${
        isDark ? "bg-[#0b0f17] text-zinc-100" : "bg-white text-zinc-900"
      }`}
    >
      {/* Minimal Top-Left Back Pill */}
      <button
        type="button"
        onClick={() => (window.location.href = "/forgot-password")}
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
            {/* Crisp Shield / Keyhole SVG */}
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
          </div>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Reset password
          </h1>
          <p
            className={`mt-1.5 text-sm ${
              isDark ? "text-zinc-400" : "text-zinc-500"
            }`}
          >
            Enter the 6-digit code sent to your email and set a new password.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email */}
          <div>
            <label htmlFor="emailId" className={labelClass}>
              Email Address
            </label>
            <input
              id="emailId"
              type="email"
              name="emailId"
              placeholder="you@example.com"
              value={formData.emailId}
              onChange={handleChange}
              required
              className={inputClass}
            />
          </div>

          {/* 6-Digit OTP Input */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="otp"
                className={`text-xs font-medium ${
                  isDark ? "text-zinc-400" : "text-zinc-500"
                }`}
              >
                Verification Code
              </label>
              <span
                className={`text-[11px] ${
                  isDark ? "text-zinc-600" : "text-zinc-400"
                }`}
              >
                6 digits
              </span>
            </div>
            <input
              id="otp"
              type="text"
              name="otp"
              placeholder="000000"
              value={formData.otp}
              onChange={handleChange}
              required
              maxLength={6}
              inputMode="numeric"
              autoComplete="one-time-code"
              className={`w-full rounded-xl border px-3.5 py-2.5 text-center font-mono text-lg font-semibold tracking-[0.4em] outline-none transition focus:ring-4 focus:ring-indigo-500/10 ${
                isDark
                  ? "border-indigo-500/30 bg-indigo-500/[0.06] text-zinc-100 placeholder:text-zinc-700 focus:border-indigo-400"
                  : "border-indigo-200 bg-indigo-50/40 text-zinc-900 placeholder:text-zinc-300 focus:border-indigo-500 focus:bg-white"
              }`}
            />
          </div>

          <div
            className={`my-1 h-px w-full ${
              isDark ? "bg-white/[0.07]" : "bg-zinc-200/80"
            }`}
          />

          {/* New Password */}
          <div>
            <label htmlFor="newPassword" className={labelClass}>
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
                className={`${inputClass} pr-12`}
              />
              <button
                type="button"
                onClick={() =>
                  setShowPass((prev) => ({ ...prev, next: !prev.next }))
                }
                aria-label={showPass.next ? "Hide password" : "Show password"}
                className={`absolute inset-y-0 right-0 flex items-center px-3 text-xs font-medium transition ${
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
                    passwordsMatch ? "text-emerald-500" : "text-red-500"
                  }`}
                >
                  {passwordsMatch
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
                className={`${inputClass} pr-12`}
              />
              <button
                type="button"
                onClick={() =>
                  setShowPass((prev) => ({ ...prev, confirm: !prev.confirm }))
                }
                aria-label={
                  showPass.confirm ? "Hide password" : "Show password"
                }
                className={`absolute inset-y-0 right-0 flex items-center px-3 text-xs font-medium transition ${
                  isDark
                    ? "text-zinc-500 hover:text-zinc-300"
                    : "text-zinc-400 hover:text-zinc-700"
                }`}
              >
                {showPass.confirm ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {/* Submit CTA */}
          <button
            type="submit"
            disabled={
              isSubmitting ||
              !formData.emailId ||
              formData.otp.length < 6 ||
              !formData.newPassword ||
              formData.newPassword !== formData.confirmPassword
            }
            className={`mt-2 w-full rounded-xl py-2.5 text-sm font-semibold transition-all active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40 ${
              isDark
                ? "bg-white text-zinc-950 shadow-sm hover:bg-zinc-200"
                : "bg-zinc-900 text-white shadow-sm hover:bg-indigo-600"
            }`}
          >
            {isSubmitting ? "Resetting..." : "Reset Password"}
          </button>

          {message && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-3.5 py-2.5 text-center text-xs font-medium text-red-500">
              {message}
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;
