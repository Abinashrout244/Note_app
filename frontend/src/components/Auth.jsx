import axios from "axios";
import React, { useState, useContext } from "react";

import { Link, useNavigate } from "react-router";
import { useDispatch } from "react-redux";
import { addUser } from "../utils/UserSlice";
import toast from "react-hot-toast";
import { GoogleLogin } from "@react-oauth/google";
const BASE_URL = import.meta.env.VITE_API_BASE_URL;
import { ThemeContext } from "../utils/ThemeContext";

export default function Auth() {
  const [isSignup, setIsSignup] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setlastName] = useState("");
  const [emailId, setEmailId] = useState("abinash.test@gmail.com");
  const [password, setPassword] = useState("Abhi@123456");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      setLoading(true);
      const res = await axios.post(
        `${BASE_URL}/api/auth/google-login`,
        {
          credential: credentialResponse.credential, // ✅ ID TOKEN
        },
        { withCredentials: true },
      );

      dispatch(addUser(res.data.user));
      localStorage.setItem("user", JSON.stringify(res?.data?.user));
      toast.success("Login Successfully 🚀");
      navigate("/");
    } catch (err) {
      console.log(err);
      toast.error("Google Login Failed");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    try {
      setLoading(true);
      setErr("");
      // e.preventDefault();
      const res = await axios.post(
        `${BASE_URL}/api/auth/login`,
        {
          emailId,
          password,
        },
        {
          withCredentials: true,
        },
      );

      dispatch(addUser(res?.data?.findUser));
      localStorage.setItem("user", JSON.stringify(res?.data?.findUser));
      toast.success("Login Successfully ");
      //console.log(res?.data?.findUser);
      navigate("/");
    } catch (err) {
      console.log(err.response);
      setErr(err?.response?.data);
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async () => {
    try {
      setLoading(true);
      setErr("");
      const res = await axios.post(
        BASE_URL + "/api/auth/signup",
        { firstName, lastName, emailId, password },
        { withCredentials: true },
      );
      //console.log(res);
      dispatch(addUser(res?.data?.data));
      localStorage.setItem("user", JSON.stringify(res?.data?.findUser));
      toast.success("User Register Successfully ");
      navigate("/");
    } catch (err) {
      console.log(err.response);
      setErr(err?.response?.data);
    } finally {
      setLoading(false);
    }
  };

  const { theme } = useContext(ThemeContext);
  const isDark = theme === "Dark";
  const [showPassword, setShowPassword] = useState(false);

  const inputClass = `w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition focus:ring-4 focus:ring-indigo-500/10 ${
    isDark
      ? "border-white/10 bg-white/[0.03] text-zinc-100 placeholder:text-zinc-600 focus:border-indigo-400/60"
      : "border-zinc-200/90 bg-zinc-50/70 text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-400 focus:bg-white"
  }`;

  const labelClass = `mb-1.5 block text-xs font-medium ${
    isDark ? "text-zinc-400" : "text-zinc-500"
  }`;

  return (
    <div
      className={`flex min-h-screen flex-col justify-center px-4 py-12 transition-colors duration-200 ${
        isDark ? "bg-[#0b0f17] text-zinc-100" : "bg-white text-zinc-900"
      }`}
    >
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
            {/* Crisp Workspace Note SVG */}
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <path d="M12 20h9" />
              <path d="M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z" />
            </svg>
          </div>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {isSignup ? "Create an account" : "Welcome back"}
          </h1>
          <p
            className={`mt-1.5 text-sm ${
              isDark ? "text-zinc-400" : "text-zinc-500"
            }`}
          >
            {isSignup
              ? "Start organizing your notes and ideas."
              : "Enter your credentials to access your workspace."}
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (loading) return;
            isSignup ? handleSignup() : handleLogin();
          }}
          className="space-y-4"
        >
          {isSignup && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="firstName" className={labelClass}>
                  First Name
                </label>
                <input
                  id="firstName"
                  type="text"
                  placeholder="Abinash"
                  className={inputClass}
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="lastName" className={labelClass}>
                  Last Name
                </label>
                <input
                  id="lastName"
                  type="text"
                  placeholder="Rout"
                  className={inputClass}
                  required
                  value={lastName}
                  onChange={(e) => setlastName(e.target.value)}
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="emailId" className={labelClass}>
              Email Address
            </label>
            <input
              id="emailId"
              type="email"
              placeholder="you@example.com"
              className={inputClass}
              required
              value={emailId}
              onChange={(e) => setEmailId(e.target.value)}
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="password"
                className={`text-xs font-medium ${
                  isDark ? "text-zinc-400" : "text-zinc-500"
                }`}
              >
                Password
              </label>
              {!isSignup && (
                <Link
                  to="/forgot-password"
                  className={`text-xs font-medium transition-colors ${
                    isDark
                      ? "text-indigo-400 hover:text-indigo-300"
                      : "text-indigo-600 hover:text-indigo-700"
                  }`}
                >
                  Forgot password?
                </Link>
              )}
            </div>

            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                className={`${inputClass} pr-12`}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className={`absolute inset-y-0 right-0 flex items-center px-3 text-xs font-medium transition ${
                  isDark
                    ? "text-zinc-500 hover:text-zinc-300"
                    : "text-zinc-400 hover:text-zinc-700"
                }`}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {err?.message && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-3.5 py-2.5 text-center text-xs font-medium text-red-500">
              {err.message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`mt-2 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-all active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70 ${
              isDark
                ? "bg-white text-zinc-950 shadow-sm hover:bg-zinc-200"
                : "bg-zinc-900 text-white shadow-sm hover:bg-indigo-600"
            }`}
          >
            {loading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                <span>
                  {isSignup ? "Creating account..." : "Signing in..."}
                </span>
              </>
            ) : isSignup ? (
              "Create Account"
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        {/* Hairline Divider */}
        <div className="relative my-6 flex items-center justify-center">
          <div
            className={`h-px w-full ${
              isDark ? "bg-white/[0.08]" : "bg-zinc-200/80"
            }`}
          />
          <span
            className={`px-3 text-[11px] uppercase tracking-wider ${
              isDark ? "bg-[#0b0f17] text-zinc-500" : "bg-white text-zinc-400"
            }`}
          >
            or
          </span>
          <div
            className={`h-px w-full ${
              isDark ? "bg-white/[0.08]" : "bg-zinc-200/80"
            }`}
          />
        </div>

        {/* Google OAuth Button */}
        <div className="flex justify-center">
          <GoogleLogin
            theme={isDark ? "filled_black" : "outline"}
            shape="pill"
            onSuccess={handleGoogleSuccess}
            onError={() => {
              toast.error("Google Login Failed");
            }}
            useOneTap={false}
          />
        </div>

        {/* Mode Switcher */}
        <p
          className={`mt-7 text-center text-xs ${
            isDark ? "text-zinc-400" : "text-zinc-500"
          }`}
        >
          {isSignup ? "Already have an account?" : "Don't have an account?"}
          <button
            type="button"
            disabled={loading}
            onClick={() => setIsSignup((prev) => !prev)}
            className={`ml-1.5 font-semibold transition-colors disabled:opacity-50 ${
              isDark
                ? "text-zinc-100 hover:text-indigo-400"
                : "text-zinc-900 hover:text-indigo-600"
            }`}
          >
            {isSignup ? "Sign in" : "Sign up"}
          </button>
        </p>
      </div>
    </div>
  );
}
