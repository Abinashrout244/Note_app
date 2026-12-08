import axios from "axios";
import { useState, useEffect, useContext } from "react";
import { useSelector, useDispatch } from "react-redux";
const BASE_URL = import.meta.env.VITE_API_BASE_URL;
import { addUser } from "../utils/UserSlice";
import toast from "react-hot-toast";
import { ThemeContext } from "../utils/ThemeContext";

const ProfileEdit = () => {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user);
  const { theme } = useContext(ThemeContext);
  const isDark = theme === "Dark";

  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [imgError, setImgError] = useState(false);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    emailId: "",
    about: "",
    photoURL: "",
  });

  useEffect(() => {
    if (user) {
      setForm({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        emailId: user.emailId || "",
        about: user.about || "",
        photoURL: user.photoURL || "",
      });
      setImgError(false);
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "photoURL") setImgError(false);
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleReset = () => {
    if (!user) return;
    setForm({
      firstName: user.firstName || "",
      lastName: user.lastName || "",
      emailId: user.emailId || "",
      about: user.about || "",
      photoURL: user.photoURL || "",
    });
    setErr("");
    setImgError(false);
  };

  const isEdited =
    form.firstName !== (user?.firstName || "") ||
    form.lastName !== (user?.lastName || "") ||
    form.emailId !== (user?.emailId || "") ||
    form.about !== (user?.about || "") ||
    form.photoURL !== (user?.photoURL || "");

  const handleEdit = async (e) => {
    e.preventDefault();
    if (!isEdited || loading) return;

    try {
      setLoading(true);
      setErr("");

      const res = await axios.put(BASE_URL + "/api/auth/profile-edit", form, {
        withCredentials: true,
      });

      const updatedUser = res?.data?.user || res?.data?.updateData;
      if (updatedUser) {
        dispatch(addUser(updatedUser));
      }

      toast.success("Profile Updated Successfully");
    } catch (error) {
      setErr(error?.response?.data || { message: "Failed to update profile." });
    } finally {
      setLoading(false);
    }
  };

  const fullName = `${form.firstName} ${form.lastName}`.trim() || "Your Name";
  const fallbackAvatar = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
    fullName,
  )}`;
  const activeAvatar =
    !imgError && form.photoURL.trim() ? form.photoURL.trim() : fallbackAvatar;

  const inputClass = `w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition focus:ring-4 focus:ring-indigo-500/10 ${
    isDark
      ? "border-white/10 bg-white/[0.03] text-zinc-100 placeholder:text-zinc-600 focus:border-indigo-400/60"
      : "border-zinc-200/90 bg-zinc-50/70 text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-400 focus:bg-white"
  }`;

  const labelClass = `block text-xs font-medium mb-1.5 ${
    isDark ? "text-zinc-400" : "text-zinc-500"
  }`;

  return (
    <div
      className={`min-h-[calc(100vh-64px)] w-full pt-24 pb-16 transition-colors duration-200 ${
        isDark ? "bg-[#0b0f17] text-zinc-100" : "bg-white text-zinc-900"
      }`}
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Top Page Header */}
        <div
          className={`flex flex-col justify-between gap-2 border-b pb-6 sm:flex-row sm:items-end ${
            isDark ? "border-white/[0.08]" : "border-zinc-200/80"
          }`}
        >
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Account Settings
            </h1>
            <p
              className={`mt-1 text-sm ${
                isDark ? "text-zinc-400" : "text-zinc-500"
              }`}
            >
              Manage your personal details and public workspace profile.
            </p>
          </div>

          {isEdited && (
            <span
              className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                isDark
                  ? "bg-amber-500/10 text-amber-300"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
              Unsaved changes
            </span>
          )}
        </div>

        {/* Main Content Grid */}
        <div className="mt-10 grid items-start gap-10 lg:grid-cols-12">
          {/* ================= LIVE PROFILE PREVIEW (Left / Sticky) ================= */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <div
              className={`rounded-2xl border p-6 transition-colors ${
                isDark
                  ? "border-white/[0.08] bg-white/[0.02]"
                  : "border-zinc-200/80 bg-zinc-50/50"
              }`}
            >
              <div className="flex flex-col items-center text-center">
                <div className="relative">
                  <img
                    src={activeAvatar}
                    alt={fullName}
                    onError={() => setImgError(true)}
                    className={`h-24 w-24 rounded-full border-2 object-cover shadow-sm ${
                      isDark ? "border-white/15" : "border-white"
                    }`}
                  />
                  <span
                    className={`absolute bottom-1 right-1 h-3.5 w-3.5 rounded-full border-2 bg-emerald-500 ${
                      isDark ? "border-[#0b0f17]" : "border-white"
                    }`}
                  />
                </div>

                <h2 className="mt-4 text-lg font-semibold tracking-tight">
                  {fullName}
                </h2>

                <p
                  className={`mt-0.5 text-xs ${
                    isDark ? "text-zinc-400" : "text-zinc-500"
                  }`}
                >
                  {form.emailId || "email@example.com"}
                </p>

                <div
                  className={`my-5 h-px w-full ${
                    isDark ? "bg-white/[0.07]" : "bg-zinc-200/80"
                  }`}
                />

                <p
                  className={`text-xs leading-relaxed ${
                    form.about
                      ? isDark
                        ? "text-zinc-300"
                        : "text-zinc-600"
                      : isDark
                        ? "text-zinc-600 italic"
                        : "text-zinc-400 italic"
                  }`}
                >
                  {form.about || "Add a short bio to introduce yourself..."}
                </p>
              </div>
            </div>
          </aside>

          {/* ================= CLEAN SETTINGS FORM (Right) ================= */}
          <form onSubmit={handleEdit} className="space-y-6 lg:col-span-8">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="firstName" className={labelClass}>
                  First Name
                </label>
                <input
                  id="firstName"
                  type="text"
                  name="firstName"
                  value={form.firstName}
                  onChange={handleChange}
                  placeholder="Enter first name"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="lastName" className={labelClass}>
                  Last Name
                </label>
                <input
                  id="lastName"
                  type="text"
                  name="lastName"
                  value={form.lastName}
                  onChange={handleChange}
                  placeholder="Enter last name"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor="emailId" className={labelClass}>
                Email Address
              </label>
              <input
                id="emailId"
                type="email"
                name="emailId"
                value={form.emailId}
                onChange={handleChange}
                placeholder="you@example.com"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="photoURL" className={labelClass}>
                Avatar Image URL
              </label>
              <input
                id="photoURL"
                type="text"
                name="photoURL"
                value={form.photoURL}
                onChange={handleChange}
                placeholder="https://example.com/avatar.jpg"
                className={inputClass}
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="about"
                  className="text-xs font-medium text-zinc-500 dark:text-zinc-400"
                >
                  Bio
                </label>
                <span
                  className={`text-[11px] ${
                    isDark ? "text-zinc-600" : "text-zinc-400"
                  }`}
                >
                  {form.about.length}/200
                </span>
              </div>
              <textarea
                id="about"
                name="about"
                maxLength={200}
                value={form.about}
                onChange={handleChange}
                rows="4"
                placeholder="Write a short bio about yourself..."
                className={`${inputClass} resize-none leading-relaxed`}
              />
            </div>

            {err?.message && (
              <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-2.5 text-xs font-medium text-red-500">
                {err.message}
              </div>
            )}

            {/* Footer Actions */}
            <div
              className={`flex items-center justify-end gap-3 border-t pt-6 ${
                isDark ? "border-white/[0.08]" : "border-zinc-200/80"
              }`}
            >
              {isEdited && (
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={loading}
                  className={`rounded-xl px-4 py-2.5 text-xs font-medium transition active:scale-95 ${
                    isDark
                      ? "text-zinc-400 hover:bg-white/5 hover:text-zinc-200"
                      : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
                  }`}
                >
                  Discard
                </button>
              )}

              <button
                type="submit"
                disabled={!isEdited || loading}
                className={`rounded-xl px-6 py-2.5 text-xs font-semibold transition-all active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 ${
                  isDark
                    ? "bg-white text-zinc-950 shadow-sm hover:bg-zinc-200"
                    : "bg-zinc-900 text-white shadow-sm hover:bg-indigo-600"
                }`}
              >
                {loading ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfileEdit;
