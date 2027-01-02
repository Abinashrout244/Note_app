import React, { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { QRCodeCanvas } from "qrcode.react";
import {
  X,
  Download,
  ImagePlus,
  Trash2,
  Palette,
  Maximize2,
  Copy,
  Check,
} from "lucide-react";

const PRESET_COLORS = [
  { name: "Indigo", fg: "#4f46e5", bg: "#ffffff" },
  { name: "Violet", fg: "#7c3aed", bg: "#f5f3ff" },
  { name: "Midnight", fg: "#0f172a", bg: "#ffffff" },
  { name: "Emerald", fg: "#059669", bg: "#ecfdf5" },
  { name: "Rose", fg: "#e11d48", bg: "#fff1f2" },
];

export default function QRCodeModal({ isOpen, onClose, urlData }) {
  const canvasWrapperRef = useRef(null);

  const [size, setSize] = useState(220);
  const [fgColor, setFgColor] = useState("#4f46e5");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [includeMargin, setIncludeMargin] = useState(true);
  const [errorLevel, setErrorLevel] = useState("H");

  const [logoSrc, setLogoSrc] = useState(null);
  const [logoSize, setLogoSize] = useState(44);
  const [excavate, setExcavate] = useState(true);
  const [copied, setCopied] = useState(false);

  const shortUrl = urlData
    ? `https://note-app-tobq.onrender.com/s/${urlData.shortCode}`
    : "";

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setLogoSrc(reader.result);
      setErrorLevel("H");
    };
    reader.readAsDataURL(file);
  };

  const handleDownload = () => {
    const canvas = canvasWrapperRef.current?.querySelector("canvas");
    if (!canvas) return;
    const pngUrl = canvas
      .toDataURL("image/png")
      .replace("image/png", "image/octet-stream");
    const link = document.createElement("a");
    link.href = pngUrl;
    link.download = `qr-${urlData.shortCode}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(shortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <AnimatePresence>
      {isOpen && urlData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6">
          {/* Slow Fade Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: "easeInOut" }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/45 backdrop-blur-sm"
          />

          {/* Responsive Slow Fade + Gentle Zoom Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-3xl max-h-[90vh] flex flex-col bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-indigo-100 overflow-hidden"
          >
            {/* Pinned Header */}
            <div className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-6 sm:py-4 border-b border-slate-100 bg-gradient-to-r from-[#f8f7ff] to-white shrink-0">
              <div className="min-w-0">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                  QR Code Designer
                </h2>
                <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 truncate">
                  {urlData.title} • {shortUrl}
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer shrink-0"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 items-start">
                {/* Left: Live QR Preview */}
                <div className="flex flex-col items-center justify-center bg-[#f4f5fc] rounded-2xl p-4 sm:p-6 border border-indigo-50">
                  <div
                    ref={canvasWrapperRef}
                    className="p-3 sm:p-4 bg-white rounded-2xl shadow-lg shadow-indigo-100/70 border border-indigo-50 flex items-center justify-center max-w-full overflow-hidden [&>canvas]:max-w-full [&>canvas]:h-auto"
                  >
                    <QRCodeCanvas
                      value={shortUrl}
                      size={size}
                      fgColor={fgColor}
                      bgColor={bgColor}
                      level={errorLevel}
                      includeMargin={includeMargin}
                      imageSettings={
                        logoSrc
                          ? {
                              src: logoSrc,
                              height: logoSize,
                              width: logoSize,
                              excavate: excavate,
                            }
                          : undefined
                      }
                    />
                  </div>

                  <div className="mt-4 sm:mt-5 flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-sm max-w-full">
                    <span className="text-[11px] sm:text-xs font-medium text-indigo-600 truncate">
                      {shortUrl}
                    </span>
                    <button
                      onClick={handleCopy}
                      className="p-1 text-slate-400 hover:text-indigo-600 transition cursor-pointer shrink-0"
                      title="Copy Short URL"
                    >
                      {copied ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  <button
                    onClick={handleDownload}
                    className="mt-3.5 sm:mt-4 w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs sm:text-sm font-semibold shadow-md shadow-indigo-200 hover:opacity-95 transition cursor-pointer"
                  >
                    <Download className="w-4 h-4 shrink-0" />
                    <span>
                      Download PNG ({size}×{size})
                    </span>
                  </button>
                </div>

                {/* Right: Controls */}
                <div className="space-y-4 sm:space-y-5 md:max-h-[420px] md:overflow-y-auto md:pr-1">
                  {/* Size */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                        <Maximize2 className="w-3.5 h-3.5 text-indigo-500" />
                        QR Code Size
                      </label>
                      <span className="text-xs font-mono text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                        {size}px
                      </span>
                    </div>
                    <input
                      type="range"
                      min={140}
                      max={320}
                      step={10}
                      value={size}
                      onChange={(e) => setSize(Number(e.target.value))}
                      className="w-full accent-indigo-600 cursor-pointer"
                    />
                  </div>

                  {/* Colors */}
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-2">
                      <Palette className="w-3.5 h-3.5 text-indigo-500" />
                      Colors
                    </label>
                    <div className="flex items-center gap-1.5 sm:gap-2 mb-3 flex-wrap">
                      {PRESET_COLORS.map((p) => (
                        <button
                          key={p.name}
                          onClick={() => {
                            setFgColor(p.fg);
                            setBgColor(p.bg);
                          }}
                          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 hover:border-indigo-300 bg-white text-[11px] font-medium text-slate-700 transition cursor-pointer"
                        >
                          <span
                            className="w-3 h-3 rounded-full border border-slate-200 shrink-0"
                            style={{ backgroundColor: p.fg }}
                          />
                          {p.name}
                        </button>
                      ))}
                    </div>
                    <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                      <div className="flex items-center justify-between p-2 rounded-xl border border-slate-200 bg-slate-50">
                        <span className="text-xs text-slate-600">Dots</span>
                        <input
                          type="color"
                          value={fgColor}
                          onChange={(e) => setFgColor(e.target.value)}
                          className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent"
                        />
                      </div>
                      <div className="flex items-center justify-between p-2 rounded-xl border border-slate-200 bg-slate-50">
                        <span className="text-xs text-slate-600">
                          Background
                        </span>
                        <input
                          type="color"
                          value={bgColor}
                          onChange={(e) => setBgColor(e.target.value)}
                          className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Center Logo */}
                  <div className="p-3 sm:p-3.5 rounded-2xl border border-indigo-100 bg-indigo-50/40 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                        <ImagePlus className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                        Center Logo / Image
                      </label>
                      {logoSrc && (
                        <button
                          onClick={() => setLogoSrc(null)}
                          className="flex items-center gap-1 text-[11px] font-medium text-rose-500 hover:text-rose-600 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3 h-3" />
                          Remove
                        </button>
                      )}
                    </div>

                    <label className="flex items-center justify-center gap-2 w-full py-2 px-3 rounded-xl border border-dashed border-indigo-300 bg-white text-xs font-medium text-indigo-600 hover:bg-indigo-50 cursor-pointer transition text-center">
                      <ImagePlus className="w-4 h-4 shrink-0" />
                      <span>
                        {logoSrc
                          ? "Change Image"
                          : "Upload Logo (PNG / JPG / SVG)"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>

                    {logoSrc && (
                      <>
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[11px] text-slate-600">
                              Logo Size
                            </span>
                            <span className="text-[11px] font-mono text-indigo-600">
                              {logoSize}px
                            </span>
                          </div>
                          <input
                            type="range"
                            min={24}
                            max={Math.floor(size * 0.3)}
                            step={2}
                            value={logoSize}
                            onChange={(e) =>
                              setLogoSize(Number(e.target.value))
                            }
                            className="w-full accent-indigo-600 cursor-pointer"
                          />
                        </div>
                        <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={excavate}
                            onChange={(e) => setExcavate(e.target.checked)}
                            className="rounded accent-indigo-600 shrink-0"
                          />
                          Clear QR dots behind logo (recommended)
                        </label>
                      </>
                    )}
                  </div>

                  {/* Extra Options */}
                  <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                    <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includeMargin}
                        onChange={(e) => setIncludeMargin(e.target.checked)}
                        className="rounded accent-indigo-600 shrink-0"
                      />
                      Include outer quiet margin
                    </label>
                    <select
                      value={errorLevel}
                      onChange={(e) => setErrorLevel(e.target.value)}
                      className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    >
                      <option value="L">Correction: Low</option>
                      <option value="M">Correction: Medium</option>
                      <option value="Q">Correction: Quartile</option>
                      <option value="H">Correction: High</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
