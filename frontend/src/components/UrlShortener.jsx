import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Link2,
  Search,
  Copy,
  Check,
  QrCode,
  Pencil,
  Trash2,
  Power,
  ExternalLink,
  MousePointerClick,
  CheckCircle2,
  PauseCircle,
  ClockAlert,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  X,
  Calendar,
  Sparkles,
  ArrowRight,
  Globe,
  SlidersHorizontal,
} from "lucide-react";
import QRCodeModal from "../components/QRCodeModal";

const BASE_SHORT_URL = "https://note-app-tobq.onrender.com/s";
const PAGE_LIMIT = 5;

const INITIAL_URLS = [
  {
    _id: "67761a1b2c3d4e5f6a7b8c01",
    userId: "677610000000000000000001",
    title: "Developer Portfolio",
    originalUrl: "https://my-portfolio-omega-navy-76.vercel.app",
    shortCode: "abinash",
    clicks: 1482,
    isActive: true,
    expiresAt: null,
    createdAt: "2026-12-10T09:15:00.000Z",
    updatedAt: "2027-01-01T14:22:00.000Z",
  },
  {
    _id: "67761a1b2c3d4e5f6a7b8c02",
    userId: "677610000000000000000001",
    title: "NoteFlow Live Workspace",
    originalUrl: "https://note-app-lilac-two.vercel.app/dashboard",
    shortCode: "noteflow",
    clicks: 964,
    isActive: true,
    expiresAt: "2027-06-30T23:59:59.000Z",
    createdAt: "2026-12-14T11:30:00.000Z",
    updatedAt: "2027-01-02T08:10:00.000Z",
  },
  {
    _id: "67761a1b2c3d4e5f6a7b8c03",
    userId: "677610000000000000000001",
    title: "GitHub Profile README",
    originalUrl: "https://github.com/Abinashrout244",
    shortCode: "gh-avi",
    clicks: 715,
    isActive: true,
    expiresAt: null,
    createdAt: "2026-12-18T16:45:00.000Z",
    updatedAt: "2026-12-30T19:05:00.000Z",
  },
  {
    _id: "67761a1b2c3d4e5f6a7b8c04",
    userId: "677610000000000000000001",
    title: "AVI Store E-Commerce",
    originalUrl: "https://avi-ec-vmhw.vercel.app",
    shortCode: "avistore",
    clicks: 523,
    isActive: true,
    expiresAt: null,
    createdAt: "2026-12-20T10:00:00.000Z",
    updatedAt: "2026-12-29T12:40:00.000Z",
  },
  {
    _id: "67761a1b2c3d4e5f6a7b8c05",
    userId: "677610000000000000000001",
    title: "Holiday Promo Campaign",
    originalUrl: "https://example.com/promotions/winter-2026",
    shortCode: "winter26",
    clicks: 389,
    isActive: false,
    expiresAt: null,
    createdAt: "2026-12-01T08:00:00.000Z",
    updatedAt: "2026-12-26T00:00:00.000Z",
  },
  {
    _id: "67761a1b2c3d4e5f6a7b8c06",
    userId: "677610000000000000000001",
    title: "Hackathon Registration",
    originalUrl: "https://example.com/hackathons/register",
    shortCode: "hack26",
    clicks: 241,
    isActive: true,
    expiresAt: "2026-12-25T23:59:59.000Z",
    createdAt: "2026-11-28T10:00:00.000Z",
    updatedAt: "2026-12-26T01:00:00.000Z",
  },
  {
    _id: "67761a1b2c3d4e5f6a7b8c07",
    userId: "677610000000000000000001",
    title: "Oracle SQL Notes PDF",
    originalUrl: "https://drive.google.com/file/d/example-sql-notes",
    shortCode: "sqlnotes",
    clicks: 178,
    isActive: true,
    expiresAt: null,
    createdAt: "2026-12-22T14:20:00.000Z",
    updatedAt: "2026-12-28T09:15:00.000Z",
  },
];

const isUrlExpired = (url) =>
  Boolean(url.expiresAt && new Date(url.expiresAt).getTime() < Date.now());

const getStatus = (url) => {
  if (isUrlExpired(url)) return "expired";
  if (!url.isActive) return "inactive";
  return "active";
};

const getDomain = (rawUrl) => {
  try {
    return new URL(rawUrl).hostname.replace("www.", "");
  } catch {
    return "link";
  }
};

const formatDate = (iso) => {
  if (!iso) return "No expiry";
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export default function UrlShortener() {
  const [urls, setUrls] = useState(INITIAL_URLS);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  // Quick command bar state
  const [quickUrl, setQuickUrl] = useState("");
  const [quickAlias, setQuickAlias] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [quickTitle, setQuickTitle] = useState("");
  const [quickExpiry, setQuickExpiry] = useState("");

  // Interactive modals & feedback
  const [copiedId, setCopiedId] = useState(null);
  const [qrUrl, setQrUrl] = useState(null);
  const [editingUrl, setEditingUrl] = useState(null);
  const [toast, setToast] = useState(null);

  const [editForm, setEditForm] = useState({
    title: "",
    originalUrl: "",
    isActive: true,
  });

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2400);
  };

  // Analytics
  const analytics = useMemo(() => {
    const totalURLs = urls.length;
    const totalClicks = urls.reduce((acc, u) => acc + u.clicks, 0);
    const activeURLs = urls.filter((u) => getStatus(u) === "active").length;
    const inactiveURLs = urls.filter((u) => getStatus(u) === "inactive").length;
    const expiredURLs = urls.filter((u) => getStatus(u) === "expired").length;
    const topFive = [...urls].sort((a, b) => b.clicks - a.clicks).slice(0, 5);
    return {
      totalURLs,
      totalClicks,
      activeURLs,
      inactiveURLs,
      expiredURLs,
      topFive,
    };
  }, [urls]);

  const filteredUrls = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return urls.filter((u) => {
      const matchesSearch =
        u.title.toLowerCase().includes(q) ||
        u.shortCode.toLowerCase().includes(q) ||
        u.originalUrl.toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === "all" || getStatus(u) === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [urls, searchQuery, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredUrls.length / PAGE_LIMIT));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedUrls = filteredUrls.slice(
    (safePage - 1) * PAGE_LIMIT,
    safePage * PAGE_LIMIT,
  );

  // Instant shorten from command bar
  const handleQuickCreate = (e) => {
    e.preventDefault();
    if (!quickUrl.trim()) return;

    const normalizedUrl = quickUrl.startsWith("http")
      ? quickUrl.trim()
      : `https://${quickUrl.trim()}`;

    const domain = getDomain(normalizedUrl);
    const generatedCode =
      quickAlias.trim().replace(/\s+/g, "-") ||
      Math.random().toString(36).substring(2, 8);

    const newEntry = {
      _id: `mock-${Date.now()}`,
      userId: "677610000000000000000001",
      title: quickTitle.trim() || domain,
      originalUrl: normalizedUrl,
      shortCode: generatedCode,
      clicks: 0,
      isActive: true,
      expiresAt: quickExpiry ? new Date(quickExpiry).toISOString() : null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setUrls((prev) => [newEntry, ...prev]);
    setQuickUrl("");
    setQuickAlias("");
    setQuickTitle("");
    setQuickExpiry("");
    setShowAdvanced(false);
    setCurrentPage(1);
    showToast(`Created /s/${generatedCode}`);
  };

  const handleCopy = (item) => {
    navigator.clipboard.writeText(`${BASE_SHORT_URL}/${item.shortCode}`);
    setCopiedId(item._id);
    showToast(`Copied /s/${item.shortCode}`);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const openEditDrawer = (item) => {
    setEditingUrl(item);
    setEditForm({
      title: item.title,
      originalUrl: item.originalUrl,
      isActive: item.isActive,
    });
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (!editingUrl) return;
    setUrls((prev) =>
      prev.map((u) =>
        u._id === editingUrl._id
          ? {
              ...u,
              title: editForm.title.trim(),
              originalUrl: editForm.originalUrl.trim(),
              isActive: editForm.isActive,
              updatedAt: new Date().toISOString(),
            }
          : u,
      ),
    );
    setEditingUrl(null);
    showToast("Link updated");
  };

  const handleToggleActive = (id) => {
    setUrls((prev) =>
      prev.map((u) =>
        u._id === id
          ? { ...u, isActive: !u.isActive, updatedAt: new Date().toISOString() }
          : u,
      ),
    );
    showToast("Status toggled");
  };

  const handleDelete = (id) => {
    setUrls((prev) => prev.filter((u) => u._id !== id));
    showToast("Link removed", "info");
  };

  const maxTopClicks = analytics.topFive[0]?.clicks || 1;

  return (
    <div className="min-h-full bg-[#f4f5fc] p-5 md:p-7 space-y-6">
      {/* Animated Floating Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-slate-900/95 backdrop-blur-md text-white text-xs font-medium px-4 py-2.5 rounded-xl shadow-xl border border-slate-700/60"
          >
            <CheckCircle2
              className={`w-4 h-4 ${
                toast.type === "info" ? "text-amber-400" : "text-emerald-400"
              }`}
            />
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Title Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            URL <span className="text-indigo-600">Shortener</span>
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Instant link creation, live analytics & custom QR studio.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-medium text-indigo-700 bg-indigo-50/90 border border-indigo-100 px-3 py-1.5 rounded-full w-fit">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{analytics.totalClicks.toLocaleString()} total redirects</span>
        </div>
      </div>

      {/* Innovative Inline Quick-Shorten Command Bar */}
      <motion.form
        onSubmit={handleQuickCreate}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl p-2.5 border border-indigo-100/90 shadow-lg shadow-indigo-100/50 transition-all focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-500/10"
      >
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2">
          <div className="flex items-center gap-2.5 flex-1 px-3 py-2 bg-[#f7f8fd] rounded-xl border border-slate-100">
            <Link2 className="w-4 h-4 text-indigo-500 shrink-0" />
            <input
              required
              type="text"
              value={quickUrl}
              onChange={(e) => setQuickUrl(e.target.value)}
              placeholder="Paste a long URL here to shorten instantly..."
              className="w-full bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1 px-3 py-2 bg-[#f7f8fd] rounded-xl border border-slate-100 md:w-48">
            <span className="text-xs font-mono text-slate-400">/s/</span>
            <input
              type="text"
              value={quickAlias}
              onChange={(e) => setQuickAlias(e.target.value)}
              placeholder="custom-alias"
              className="w-full bg-transparent text-sm font-mono text-indigo-600 placeholder:text-slate-400 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowAdvanced((s) => !s)}
              className={`p-2.5 rounded-xl border transition cursor-pointer ${
                showAdvanced
                  ? "bg-indigo-50 border-indigo-200 text-indigo-600"
                  : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
              }`}
              title="More options (Title & Expiry)"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>

            <button
              type="submit"
              className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold shadow-md shadow-indigo-200 hover:shadow-lg hover:shadow-indigo-300/60 active:scale-[0.98] transition cursor-pointer"
            >
              <span>Shorten</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Expandable Title & Expiration Drawer */}
        <AnimatePresence>
          {showAdvanced && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 px-1 pb-1 border-t border-slate-100 mt-2.5">
                <input
                  type="text"
                  value={quickTitle}
                  onChange={(e) => setQuickTitle(e.target.value)}
                  placeholder="Optional title (e.g., Launch Deck)"
                  className="px-3.5 py-2 text-xs bg-[#f7f8fd] border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-400"
                />
                <div className="flex items-center gap-2 px-3 py-2 bg-[#f7f8fd] border border-slate-200 rounded-xl">
                  <Calendar className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                  <input
                    type="date"
                    value={quickExpiry}
                    onChange={(e) => setQuickExpiry(e.target.value)}
                    className="w-full bg-transparent text-xs text-slate-600 focus:outline-none"
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.form>

      {/* Bento KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        {[
          {
            label: "Total Links",
            value: analytics.totalURLs,
            icon: Link2,
            tone: "text-indigo-600 bg-indigo-50",
          },
          {
            label: "Total Clicks",
            value: analytics.totalClicks.toLocaleString(),
            icon: MousePointerClick,
            tone: "text-violet-600 bg-violet-50",
          },
          {
            label: "Active",
            value: analytics.activeURLs,
            icon: CheckCircle2,
            tone: "text-emerald-600 bg-emerald-50",
          },
          {
            label: "Inactive",
            value: analytics.inactiveURLs,
            icon: PauseCircle,
            tone: "text-amber-600 bg-amber-50",
          },
          {
            label: "Expired",
            value: analytics.expiredURLs,
            icon: ClockAlert,
            tone: "text-rose-600 bg-rose-50",
          },
        ].map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              className="bg-white rounded-2xl p-4 border border-slate-100/90 shadow-sm hover:shadow-md hover:border-indigo-100 transition flex items-center gap-3"
            >
              <div className={`p-2.5 rounded-xl ${stat.tone}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[11px] font-medium text-slate-500">
                  {stat.label}
                </p>
                <p className="text-lg font-bold text-slate-900 leading-tight">
                  {stat.value}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Main Workspace Split */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left: Modern Link Feed */}
        <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col overflow-hidden">
          {/* Search + Animated Filter Pills */}
          <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-xs">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Filter links..."
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#f4f5fc] border border-slate-200/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/15 focus:border-indigo-400"
              />
            </div>

            <div className="flex items-center gap-1 bg-[#f4f5fc] p-1 rounded-xl w-fit">
              {["all", "active", "inactive", "expired"].map((tab) => {
                const active = statusFilter === tab;
                return (
                  <button
                    key={tab}
                    onClick={() => {
                      setStatusFilter(tab);
                      setCurrentPage(1);
                    }}
                    className={`relative px-3 py-1 text-xs font-medium capitalize rounded-lg transition cursor-pointer ${
                      active
                        ? "text-indigo-700"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="statusPill"
                        transition={{
                          type: "spring",
                          stiffness: 450,
                          damping: 32,
                        }}
                        className="absolute inset-0 bg-white rounded-lg shadow-sm"
                      />
                    )}
                    <span className="relative z-10">{tab}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Animated Link Rows with Smooth Tab Fade */}
          <div className="divide-y divide-slate-100 min-h-[300px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${statusFilter}-${safePage}-${searchQuery}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.35, ease: "easeInOut" }}
                className="divide-y divide-slate-100"
              >
                {paginatedUrls.length === 0 ? (
                  <div className="py-14 text-center text-sm text-slate-400">
                    No links found for this filter.
                  </div>
                ) : (
                  paginatedUrls.map((item) => {
                    const status = getStatus(item);
                    const domain = getDomain(item.originalUrl);
                    return (
                      <div
                        key={item._id}
                        className="group p-4 hover:bg-indigo-50/25 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        {/* Keep the exact same row content inside here */}
                        <div className="flex items-start gap-3.5 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-50 to-violet-50 border border-indigo-100/80 flex items-center justify-center shrink-0">
                            <Globe className="w-4 h-4 text-indigo-600" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-semibold text-sm text-slate-900 truncate">
                                {item.title}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-semibold capitalize ${
                                  status === "active"
                                    ? "bg-emerald-50 text-emerald-700"
                                    : status === "inactive"
                                      ? "bg-amber-50 text-amber-700"
                                      : "bg-rose-50 text-rose-700"
                                }`}
                              >
                                {status}
                              </span>
                            </div>

                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                              <button
                                onClick={() => handleCopy(item)}
                                className="inline-flex items-center gap-1.5 text-xs font-mono font-medium text-indigo-600 bg-indigo-50/80 hover:bg-indigo-100/80 px-2 py-0.5 rounded-md transition cursor-pointer"
                              >
                                <span>/s/{item.shortCode}</span>
                                {copiedId === item._id ? (
                                  <Check className="w-3 h-3 text-emerald-600" />
                                ) : (
                                  <Copy className="w-3 h-3" />
                                )}
                              </button>
                              <a
                                href={item.originalUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-indigo-600 truncate max-w-[210px] transition"
                              >
                                <span className="truncate">{domain}</span>
                                <ExternalLink className="w-3 h-3 shrink-0" />
                              </a>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                          <div className="text-right">
                            <p className="text-xs font-bold text-slate-800 flex items-center gap-1 justify-end">
                              <MousePointerClick className="w-3.5 h-3.5 text-indigo-500" />
                              {item.clicks}
                            </p>
                            <p className="text-[10px] text-slate-400">
                              {formatDate(item.expiresAt)}
                            </p>
                          </div>

                          <div className="flex items-center gap-0.5 bg-slate-50 border border-slate-100 p-1 rounded-xl">
                            <button
                              onClick={() => setQrUrl(item)}
                              className="p-1.5 rounded-lg text-indigo-600 hover:bg-white hover:shadow-sm transition cursor-pointer"
                              title="QR Studio"
                            >
                              <QrCode className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => openEditDrawer(item)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-white hover:shadow-sm transition cursor-pointer"
                              title="Edit Link"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleToggleActive(item._id)}
                              className={`p-1.5 rounded-lg hover:bg-white hover:shadow-sm transition cursor-pointer ${
                                item.isActive
                                  ? "text-emerald-600"
                                  : "text-amber-600"
                              }`}
                              title={
                                item.isActive ? "Pause Link" : "Activate Link"
                              }
                            >
                              <Power className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(item._id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-white hover:shadow-sm transition cursor-pointer"
                              title="Delete Link"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Pagination */}
          <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/40 flex items-center justify-between text-xs text-slate-500 mt-auto">
            <span>
              Page <strong className="text-slate-800">{safePage}</strong> of{" "}
              <strong className="text-slate-800">{totalPages}</strong> •{" "}
              {filteredUrls.length} links
            </span>
            <div className="flex items-center gap-1.5">
              <button
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-40 transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={safePage >= totalPages}
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-40 transition cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Right: Top 5 Leaderboard */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-600" />
              Top Performing
            </h2>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
              Top 5
            </span>
          </div>

          <div className="space-y-4">
            {analytics.topFive.map((item, idx) => {
              const pct = Math.max(10, (item.clicks / maxTopClicks) * 100);
              return (
                <div key={item._id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-5 h-5 rounded-md bg-indigo-50 text-indigo-600 font-bold text-[11px] flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span className="font-semibold text-slate-800 truncate">
                        {item.title}
                      </span>
                    </div>
                    <span className="font-mono font-semibold text-slate-600 ml-2">
                      {item.clicks}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{
                        duration: 0.6,
                        ease: "easeOut",
                        delay: idx * 0.06,
                      }}
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Slow Top-Down Edit Modal */}
      <AnimatePresence>
        {editingUrl && (
          <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 p-4">
            {/* Slow Fade Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: "easeInOut" }}
              onClick={() => setEditingUrl(null)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />

            {/* Slides slowly down from top & back up on close */}
            <motion.div
              initial={{ y: -90, opacity: 0, scale: 0.97 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: -90, opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-indigo-100 overflow-hidden"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-[#f8f7ff] to-white">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Edit Link
                  </h3>
                  <p className="text-xs font-mono text-indigo-600 mt-0.5">
                    /s/{editingUrl.shortCode}
                  </p>
                </div>
                <button
                  onClick={() => setEditingUrl(null)}
                  className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Link Title
                  </label>
                  <input
                    required
                    type="text"
                    value={editForm.title}
                    onChange={(e) =>
                      setEditForm({ ...editForm, title: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Destination URL
                  </label>
                  <input
                    required
                    type="url"
                    value={editForm.originalUrl}
                    onChange={(e) =>
                      setEditForm({ ...editForm, originalUrl: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>

                <label className="flex items-center justify-between p-4 rounded-2xl bg-[#f7f8fd] border border-indigo-100/70 cursor-pointer">
                  <div>
                    <p className="text-xs font-semibold text-slate-800">
                      Active Status
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Turn off to pause redirects temporarily
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={editForm.isActive}
                    onChange={(e) =>
                      setEditForm({ ...editForm, isActive: e.target.checked })
                    }
                    className="w-4 h-4 accent-indigo-600"
                  />
                </label>

                <div className="pt-2 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setEditingUrl(null)}
                    className="flex-1 py-2.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200/70 rounded-xl transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 rounded-xl shadow-md shadow-indigo-200 hover:opacity-95 transition cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Custom QR Code Studio Modal */}
      <QRCodeModal
        isOpen={Boolean(qrUrl)}
        onClose={() => setQrUrl(null)}
        urlData={qrUrl}
      />
    </div>
  );
}
