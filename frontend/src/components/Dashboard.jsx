import React, { useContext, useEffect, useMemo, useState } from "react";
import axios from "axios";
import NoteCard from "./NoteCard";
import NoteModal from "./NoteModal";
import { Link } from "react-router-dom";

import {
  Plus,
  FileText,
  Menu,
  X,
  Users,
  MessageCircle,
  Sunrise,
  Sun,
  Sunset,
  Moon,
  Folder,
  FolderOpen,
  FolderPlus,
  ChevronRight,
  ChevronDown,
  LayoutGrid,
  Inbox,
  Pencil,
  Trash2,
  Lightbulb,
  List,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

import { useDispatch, useSelector } from "react-redux";

import { setNotes } from "../utils/NoteSlice";
import {
  addFolder,
  updateFolder,
  removeFoldersByIds,
  setSelectedFolder,
  setFolders,
} from "../utils/FolderSlice";

import { ThemeContext } from "../utils/ThemeContext";

import { buildFolderTree, getDescendantFolderIds } from "../utils/folderData";
import toast from "react-hot-toast";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

// ==========================================
// FOLDER COLORS
// ==========================================

const FOLDER_COLORS = [
  "#8B5CF6",
  "#3B82F6",
  "#10B981",
  "#E5A000",
  "#EC4899",
  "#6366F1",
];

// ==========================================
// GREETING
// ==========================================

const getGreeting = () => {
  const hour = new Date().getHours();

  if (hour < 12) {
    return {
      text: "Good morning",
      Icon: Sunrise,
      tint: "bg-amber-500/10 text-amber-500 ring-1 ring-amber-500/20",
    };
  }

  if (hour < 17) {
    return {
      text: "Good afternoon",
      Icon: Sun,
      tint: "bg-orange-500/10 text-orange-500 ring-1 ring-orange-500/20",
    };
  }

  if (hour < 21) {
    return {
      text: "Good evening",
      Icon: Sunset,
      tint: "bg-indigo-500/10 text-indigo-500 ring-1 ring-indigo-500/20",
    };
  }

  return {
    text: "Good night",
    Icon: Moon,
    tint: "bg-violet-500/10 text-violet-400 ring-1 ring-violet-500/20",
  };
};

// ==========================================
// RECURSIVE FOLDER TREE ITEM
// ==========================================

function FolderTreeNode({
  node,
  depth = 0,
  selectedFilter,
  onSelectFolder,
  expandedIds,
  onToggleExpand,
  noteCountsByFolder,
  onAddSubfolder,
  onEditFolder,
  onDeleteFolder,
  isDark,
}) {
  const isSelected = selectedFilter === node._id;
  const isExpanded = expandedIds.has(node._id);
  const hasChildren = node.children && node.children.length > 0;
  const directCount = noteCountsByFolder[node._id] || 0;

  return (
    <div>
      <div
        onClick={() => onSelectFolder(node._id)}
        style={{ paddingLeft: `${depth * 14 + 10}px` }}
        className={`group relative flex cursor-pointer items-center justify-between rounded-xl py-2 pr-2.5 text-sm font-medium transition-colors ${
          isSelected
            ? isDark
              ? "bg-indigo-600/20 text-indigo-300 ring-1 ring-indigo-500/30"
              : "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200"
            : isDark
              ? "text-zinc-300 hover:bg-white/[0.04] hover:text-zinc-100"
              : "text-zinc-700 hover:bg-zinc-100/80 hover:text-zinc-900"
        }`}
      >
        {/* Vertical hierarchy guide line */}
        {depth > 0 && (
          <span
            style={{ left: `${depth * 14}px` }}
            className={`absolute bottom-0 top-0 w-px ${
              isDark ? "bg-white/10" : "bg-zinc-200"
            }`}
          />
        )}

        <div className="flex min-w-0 items-center gap-1.5">
          {/* Caret toggle */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleExpand(node._id);
            }}
            className={`grid h-5 w-5 shrink-0 place-items-center rounded transition ${
              hasChildren
                ? isDark
                  ? "text-zinc-400 hover:bg-white/10 hover:text-zinc-200"
                  : "text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-800"
                : "invisible"
            }`}
            aria-label={isExpanded ? "Collapse folder" : "Expand folder"}
          >
            {isExpanded ? (
              <ChevronDown size={14} />
            ) : (
              <ChevronRight size={14} />
            )}
          </button>

          {/* Folder icon */}
          {isExpanded && hasChildren ? (
            <FolderOpen
              size={16}
              style={{ color: node.color || "#6366F1" }}
              className="shrink-0"
            />
          ) : (
            <Folder
              size={16}
              style={{
                color: node.color || "#6366F1",
                fill: `${node.color || "#6366F1"}25`,
              }}
              className="shrink-0"
            />
          )}

          <span className="truncate">{node.name}</span>
        </div>

        {/* Folder actions and note count */}
        <div className="flex shrink-0 items-center gap-1">
          <div className="flex items-center gap-0.5 md:hidden md:group-hover:flex">
            <button
              type="button"
              title="New subfolder"
              onClick={(e) => {
                e.stopPropagation();
                onAddSubfolder(node._id);
              }}
              className={`rounded p-1 transition ${
                isDark
                  ? "text-zinc-400 hover:bg-white/10 hover:text-indigo-300"
                  : "text-zinc-500 hover:bg-zinc-200 hover:text-indigo-600"
              }`}
            >
              <FolderPlus size={13} />
            </button>

            <button
              type="button"
              title="Edit folder"
              onClick={(e) => {
                e.stopPropagation();
                onEditFolder(node);
              }}
              className={`rounded p-1 transition ${
                isDark
                  ? "text-zinc-400 hover:bg-white/10 hover:text-zinc-200"
                  : "text-zinc-500 hover:bg-zinc-200 hover:text-zinc-800"
              }`}
            >
              <Pencil size={13} />
            </button>

            <button
              type="button"
              title="Delete folder"
              onClick={(e) => {
                e.stopPropagation();
                onDeleteFolder(node);
              }}
              className={`rounded p-1 transition ${
                isDark
                  ? "text-zinc-400 hover:bg-rose-500/20 hover:text-rose-400"
                  : "text-zinc-500 hover:bg-rose-100 hover:text-rose-600"
              }`}
            >
              <Trash2 size={13} />
            </button>
          </div>

          <span
            className={`ml-1 rounded-md px-1.5 py-0.5 text-xs tabular-nums ${
              isSelected
                ? isDark
                  ? "bg-indigo-500/30 text-indigo-200"
                  : "bg-indigo-200/70 text-indigo-800"
                : isDark
                  ? "text-zinc-500"
                  : "text-zinc-400"
            }`}
          >
            {directCount}
          </span>
        </div>
      </div>

      {/* Recursive children */}
      {hasChildren && isExpanded && (
        <div className="mt-0.5 space-y-0.5">
          {node.children.map((child) => (
            <FolderTreeNode
              key={child._id}
              node={child}
              depth={depth + 1}
              selectedFilter={selectedFilter}
              onSelectFolder={onSelectFolder}
              expandedIds={expandedIds}
              onToggleExpand={onToggleExpand}
              noteCountsByFolder={noteCountsByFolder}
              onAddSubfolder={onAddSubfolder}
              onEditFolder={onEditFolder}
              onDeleteFolder={onDeleteFolder}
              isDark={isDark}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ==========================================
// DASHBOARD COMPONENT
// ==========================================

export default function Dashboard() {
  // ==========================================
  // LOCAL UI STATES
  // ==========================================

  const [openModal, setOpenModal] = useState(false);
  const [editNote, setEditNote] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [folderPanelOpen, setFolderPanelOpen] = useState(true);
  const [dashTitle, setDashTitle] = useState("Add Notes");

  // ==========================================
  // REDUX STATES
  // ==========================================

  const dispatch = useDispatch();

  const folders = useSelector((state) => state.folder.data) || [];

  const selectedFilter = useSelector((state) => state.folder.selectedFolder);

  const notes = useSelector((state) => state.note.data) || [];

  const user = useSelector((state) => state.user);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const loadData = async () => {
      try {
        const [noteResponse, folderResponse] = await Promise.all([
          axios.get(`${BASE_URL}/api/note/all-note`, { withCredentials: true }),
          axios.get(`${BASE_URL}/api/folder/get-folders`, {
            withCredentials: true,
          }),
        ]);
        if (cancelled) return;
        dispatch(setNotes(noteResponse.data?.data || []));
        dispatch(setFolders(folderResponse.data?.data || []));
      } catch (error) {
        if (!cancelled)
          toast.error(
            error.response?.data?.message ||
              "Unable to load notes and folders.",
          );
      }
    };
    loadData();
    return () => {
      cancelled = true;
    };
  }, [dispatch, user?._id]);

  // ==========================================
  // LOCAL VIEW STATES
  // ==========================================

  const [expandedIds, setExpandedIds] = useState(
    () => new Set(["folder1", "folder2"]),
  );

  const [viewMode, setViewMode] = useState("grid");
  const [sortOrder, setSortOrder] = useState("newest");

  // ==========================================
  // FOLDER CREATE / EDIT MODAL STATE
  // ==========================================

  const [folderModal, setFolderModal] = useState({
    open: false,
    mode: "create",
    parentFolderId: null,
    targetFolder: null,
    name: "",
    color: "#8B5CF6",
    error: "",
  });

  // ==========================================
  // THEME CONTEXT
  // ==========================================

  const { filteredNotes, theme } = useContext(ThemeContext);

  const isDark = theme === "Dark";

  // ==========================================
  // GREETING
  // ==========================================

  const { text: greeting, Icon: GreetingIcon, tint } = getGreeting();

  const today = new Date().toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

  // ==========================================
  // BUILD FOLDER TREE
  // ==========================================

  const folderTree = useMemo(() => buildFolderTree(folders), [folders]);

  // ==========================================
  // NOTE COUNTS BY FOLDER
  // ==========================================

  const { noteCountsByFolder, uncategorizedCount } = useMemo(() => {
    const counts = {};
    let uncategorized = 0;

    notes.forEach((n) => {
      if (!n.folderId) {
        uncategorized += 1;
      } else {
        counts[n.folderId] = (counts[n.folderId] || 0) + 1;
      }
    });

    return {
      noteCountsByFolder: counts,
      uncategorizedCount: uncategorized,
    };
  }, [notes]);

  // ==========================================
  // FILTER AND SORT NOTES
  // ==========================================

  // 1. State
  const [isSortOpen, setIsSortOpen] = useState(false);

  // 2. Sorting & Filtering Logic
  const displayedNotes = useMemo(() => {
    const sourceList = filteredNotes || notes || [];

    const folderFiltered = sourceList.filter((note) => {
      if (selectedFilter === "ALL") return true;

      if (selectedFilter === "UNCATEGORIZED") {
        return !note.folderId;
      }

      return note.folderId === selectedFilter;
    });

    return [...folderFiltered].sort((a, b) => {
      if (sortOrder === "title") {
        return (a.title || "").localeCompare(b.title || "");
      }

      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();

      return sortOrder === "newest" ? dateB - dateA : dateA - dateB;
    });
  }, [filteredNotes, notes, selectedFilter, sortOrder]);

  // ==========================================
  // ACTIVE HEADER TITLE
  // ==========================================

  const activeHeaderTitle = useMemo(() => {
    if (selectedFilter === "ALL") return "All Notes";

    if (selectedFilter === "UNCATEGORIZED") {
      return "Uncategorized";
    }

    const found = folders.find((f) => f._id === selectedFilter);

    return found ? found.name : "Notes";
  }, [selectedFilter, folders]);

  // ==========================================
  // TOGGLE FOLDER EXPANSION
  // ==========================================

  const toggleExpandFolder = (folderId) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);

      if (next.has(folderId)) {
        next.delete(folderId);
      } else {
        next.add(folderId);
      }

      return next;
    });
  };

  // ==========================================
  // TOGGLE FOLDER EXPLORER
  // ==========================================

  const handleToggleFolderExplorer = () => {
    if (window.innerWidth < 768) {
      setFolderPanelOpen(true);
      setSidebarOpen((prev) => !prev);
    } else {
      setFolderPanelOpen((prev) => !prev);
    }
  };

  // ==========================================
  // OPEN CREATE FOLDER MODAL
  // ==========================================

  const openCreateFolderModal = (parentFolderId = null) => {
    setFolderModal({
      open: true,
      mode: "create",
      parentFolderId,
      targetFolder: null,
      name: "",
      color: FOLDER_COLORS[folders.length % FOLDER_COLORS.length],
      error: "",
    });
  };

  // ==========================================
  // OPEN EDIT FOLDER MODAL
  // ==========================================

  const openEditFolderModal = (folder) => {
    setFolderModal({
      open: true,
      mode: "edit",
      parentFolderId: folder.parentFolderId,
      targetFolder: folder,
      name: folder.name,
      color: folder.color || "#8B5CF6",
      error: "",
    });
  };

  // ==========================================
  // CREATE / UPDATE FOLDER
  // ==========================================

  const handleSaveFolder = async (e) => {
    e.preventDefault();

    const trimmed = folderModal.name.trim();

    if (trimmed.length < 2 || trimmed.length > 50) {
      setFolderModal((prev) => ({
        ...prev,
        error: "Folder name must be between 2 and 50 characters.",
      }));
      return;
    }

    try {
      if (folderModal.mode === "create") {
        const response = await axios.post(
          `${BASE_URL}/api/folder/create-folder`,
          { name: trimmed, parentFolderId: folderModal.parentFolderId || null },
          { withCredentials: true },
        );
        const newFolder = { ...response.data.data, color: folderModal.color };
        dispatch(addFolder(newFolder));

        // Expand parent folder
        if (folderModal.parentFolderId) {
          setExpandedIds((prev) =>
            new Set(prev).add(folderModal.parentFolderId),
          );
        }

        // Select newly created folder
        dispatch(setSelectedFolder(newFolder._id));
      } else if (folderModal.mode === "edit" && folderModal.targetFolder) {
        const response = await axios.patch(
          `${BASE_URL}/api/folder/edit-folder/${folderModal.targetFolder._id}`,
          { name: trimmed, color: folderModal.color },
          { withCredentials: true },
        );
        const updatedFolder = {
          ...folderModal.targetFolder,
          ...(response.data?.data || {}),
          _id: folderModal.targetFolder._id,
          name: trimmed,
          color: folderModal.color,
        };

        // Update folder in Redux
        dispatch(updateFolder(updatedFolder));
      }

      setFolderModal((prev) => ({ ...prev, open: false }));
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Unable to save folder. Check your connection and try again.";
      setFolderModal((prev) => ({ ...prev, error: message }));
    }
  };

  // ==========================================
  // DELETE FOLDER AND ITS DESCENDANTS
  // ==========================================

  const handleDeleteFolder = async (folder) => {
    const confirmed = window.confirm(
      `Delete "${folder.name}" along with all subfolders and notes inside them?`,
    );

    if (!confirmed) return;

    // Get selected folder and all nested folder IDs
    const idsToDelete = getDescendantFolderIds(folders, folder._id);

    try {
      await axios.delete(`${BASE_URL}/api/folder/delete-folder/${folder._id}`, {
        withCredentials: true,
      });
      dispatch(removeFoldersByIds([...idsToDelete]));
      dispatch(
        setNotes(notes.filter((note) => !idsToDelete.has(note.folderId))),
      );
      if (idsToDelete.has(selectedFilter)) dispatch(setSelectedFolder("ALL"));
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to delete folder.");
    }
  };

  // ==========================================
  // NOTE MODAL HANDLERS
  // ==========================================

  const openAddModal = () => {
    setEditNote(
      selectedFilter !== "ALL" && selectedFilter !== "UNCATEGORIZED"
        ? { folderId: selectedFilter }
        : null,
    );

    setDashTitle("Add Note");
    setOpenModal(true);
  };

  const openEditModal = (note) => {
    setEditNote(note);
    setDashTitle("Edit Note");
    setOpenModal(true);
  };

  const closeModal = () => {
    setOpenModal(false);
    setEditNote(null);
  };

  // ==========================================
  // JSX
  // ==========================================

  return (
    <div
      className={`min-h-screen ${
        isDark ? "bg-slate-950 text-zinc-100" : "bg-zinc-50 text-zinc-900"
      }`}
    >
      {/* Mobile backdrop */}
      <div
        onClick={() => setSidebarOpen(false)}
        className={`fixed inset-0 z-30 bg-black/50 backdrop-blur-[1px] transition-opacity duration-300 md:hidden ${
          sidebarOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* TWO-PANE SIDEBAR */}
      <aside
        className={`fixed left-0 top-16 z-40 flex h-[calc(100vh-4rem)] border-r backdrop-blur-xl transition-all duration-300 md:translate-x-0 ${
          folderPanelOpen ? "w-[86vw] max-w-80 md:w-80" : "w-16"
        } ${
          isDark
            ? "border-white/5 bg-slate-900/85"
            : "border-zinc-200/80 bg-white/90"
        } ${
          sidebarOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        } md:shadow-none`}
      >
        {/* LEFT NAVIGATION ICON RAIL */}
        <div
          className={`flex w-16 shrink-0 flex-col items-center gap-3 py-4 ${
            folderPanelOpen
              ? isDark
                ? "border-r border-white/5 bg-slate-950/50"
                : "border-r border-zinc-200/70 bg-zinc-100/60"
              : ""
          }`}
        >
          <button
            type="button"
            onClick={handleToggleFolderExplorer}
            title={
              folderPanelOpen
                ? "Collapse folder explorer"
                : "Expand folder explorer"
            }
            aria-expanded={folderPanelOpen}
            aria-label="Toggle folder explorer"
            className={`flex flex-col items-center gap-1 rounded-xl p-2.5 transition active:scale-95 ${
              folderPanelOpen
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/25"
                : isDark
                  ? "bg-white/[0.05] text-indigo-300 hover:bg-indigo-600 hover:text-white"
                  : "bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white"
            }`}
          >
            {folderPanelOpen ? (
              <PanelLeftClose size={18} />
            ) : (
              <PanelLeftOpen size={18} />
            )}
          </button>

          {/* COMMUNITY */}
          <Link
            to="/community"
            onClick={() => setSidebarOpen(false)}
            title="Community"
            className={`group flex flex-col items-center gap-1 rounded-xl p-1.5 text-[10px] font-medium transition ${
              isDark
                ? "text-zinc-400 hover:bg-white/5 hover:text-emerald-300"
                : "text-zinc-600 hover:bg-white hover:text-emerald-600"
            }`}
          >
            <span
              className={`grid h-9 w-9 place-items-center rounded-xl transition ${
                isDark
                  ? "bg-white/[0.03] group-hover:bg-emerald-500/15"
                  : "bg-white group-hover:bg-emerald-50"
              }`}
            >
              <Users size={17} />
            </span>
            <span>Community</span>
          </Link>

          {/* CHATBOT */}
          <Link
            to="/chat"
            onClick={() => setSidebarOpen(false)}
            title="Chatbot"
            className={`group flex flex-col items-center gap-1 rounded-xl p-1.5 text-[10px] font-medium transition ${
              isDark
                ? "text-zinc-400 hover:bg-white/5 hover:text-amber-300"
                : "text-zinc-600 hover:bg-white hover:text-amber-600"
            }`}
          >
            <span
              className={`grid h-9 w-9 place-items-center rounded-xl transition ${
                isDark
                  ? "bg-white/[0.03] group-hover:bg-amber-500/15"
                  : "bg-white group-hover:bg-amber-50"
              }`}
            >
              <MessageCircle size={17} />
            </span>
            <span>Chatbot</span>
          </Link>
        </div>

        {/* RIGHT FOLDER EXPLORER PANE */}
        {folderPanelOpen && (
          <div className="flex min-w-0 flex-1 flex-col justify-between overflow-y-auto p-4">
            <div>
              {/* MOBILE CLOSE HEADER */}
              <div className="mb-3 flex items-center justify-between md:hidden">
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Explorer
                </span>

                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Close sidebar"
                  className={`rounded-lg p-1.5 transition ${
                    isDark ? "hover:bg-white/5" : "hover:bg-zinc-100"
                  }`}
                >
                  <X size={18} />
                </button>
              </div>

              {/* GREETING */}
              <div
                className={`mb-4 flex items-center gap-2.5 rounded-xl border p-2.5 ${
                  isDark
                    ? "border-white/5 bg-white/[0.02]"
                    : "border-zinc-200/70 bg-zinc-50/70"
                }`}
              >
                <span
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${tint}`}
                >
                  <GreetingIcon size={15} />
                </span>

                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold">
                    {greeting}

                    {user?.firstName && (
                      <span className="bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 bg-clip-text text-transparent">
                        , {user.firstName}
                      </span>
                    )}
                  </p>

                  <p
                    className={`truncate text-[11px] ${
                      isDark ? "text-zinc-400" : "text-zinc-500"
                    }`}
                  >
                    {today}
                  </p>
                </div>
              </div>

              {/* FOLDERS HEADER */}
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Folder size={16} className="text-amber-500" />
                  <span className="text-sm font-semibold tracking-tight">
                    Folders
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => openCreateFolderModal(null)}
                  className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1.5 text-xs font-medium text-white shadow-sm shadow-indigo-600/25 transition hover:bg-indigo-500 active:scale-95"
                >
                  <Plus size={13} />
                  <span>New Folder</span>
                </button>
              </div>

              {/* ALL NOTES AND UNCATEGORIZED */}
              <div className="space-y-1">
                {/* ALL NOTES */}
                <button
                  type="button"
                  onClick={() => {
                    dispatch(setSelectedFolder("ALL"));
                    setSidebarOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition ${
                    selectedFilter === "ALL"
                      ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/25"
                      : isDark
                        ? "text-zinc-300 hover:bg-white/[0.04]"
                        : "text-zinc-700 hover:bg-zinc-100"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <LayoutGrid size={16} />
                    <span>All Notes</span>
                  </span>

                  <span
                    className={`text-xs tabular-nums ${
                      selectedFilter === "ALL"
                        ? "text-indigo-100"
                        : isDark
                          ? "text-zinc-400"
                          : "text-zinc-500"
                    }`}
                  >
                    {notes.length}
                  </span>
                </button>

                {/* UNCATEGORIZED */}
                <button
                  type="button"
                  onClick={() => {
                    dispatch(setSelectedFolder("UNCATEGORIZED"));
                    setSidebarOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition ${
                    selectedFilter === "UNCATEGORIZED"
                      ? isDark
                        ? "bg-indigo-600/20 text-indigo-300 ring-1 ring-indigo-500/30"
                        : "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200"
                      : isDark
                        ? "text-zinc-300 hover:bg-white/[0.04]"
                        : "text-zinc-700 hover:bg-zinc-100"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Inbox size={16} className="text-zinc-400" />
                    <span>Uncategorized</span>
                  </span>

                  <span
                    className={`text-xs tabular-nums ${
                      isDark ? "text-zinc-500" : "text-zinc-400"
                    }`}
                  >
                    {uncategorizedCount}
                  </span>
                </button>
              </div>

              {/* DIVIDER */}
              <div
                className={`my-3 h-px ${
                  isDark ? "bg-white/5" : "bg-zinc-200/80"
                }`}
              />

              {/* RECURSIVE FOLDER TREE */}
              <div className="space-y-0.5">
                {folderTree.map((rootNode) => (
                  <FolderTreeNode
                    key={rootNode._id}
                    node={rootNode}
                    depth={0}
                    selectedFilter={selectedFilter}
                    onSelectFolder={(id) => {
                      dispatch(setSelectedFolder(id));
                      setSidebarOpen(false);
                    }}
                    expandedIds={expandedIds}
                    onToggleExpand={toggleExpandFolder}
                    noteCountsByFolder={noteCountsByFolder}
                    onAddSubfolder={openCreateFolderModal}
                    onEditFolder={openEditFolderModal}
                    onDeleteFolder={handleDeleteFolder}
                    isDark={isDark}
                  />
                ))}
              </div>
            </div>

            {/* BOTTOM HELPER TIP */}
            <div
              className={`mt-6 rounded-2xl border p-3.5 ${
                isDark
                  ? "border-white/10 bg-gradient-to-br from-indigo-500/10 via-white/[0.02] to-violet-500/10"
                  : "border-indigo-100 bg-gradient-to-br from-indigo-50/80 to-white"
              }`}
            >
              <div className="flex items-start gap-2.5">
                <span
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${
                    isDark
                      ? "bg-amber-400/15 text-amber-300"
                      : "bg-amber-100 text-amber-600"
                  }`}
                >
                  <Lightbulb size={16} />
                </span>

                <div>
                  <p className="text-xs font-semibold leading-snug">
                    Organize your notes with folders!
                  </p>

                  <p
                    className={`mt-1 text-[11px] leading-relaxed ${
                      isDark ? "text-zinc-400" : "text-zinc-500"
                    }`}
                  >
                    Nest unlimited sub-folders to keep every topic tidy.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* MAIN NOTES WORKSPACE */}
      <main
        className={`px-4 pb-28 pt-20 transition-all duration-300 sm:px-6 md:pt-24 ${
          folderPanelOpen ? "md:ml-80" : "md:ml-16"
        } md:px-8`}
      >
        {/* MOBILE TOP EXPLORER TRIGGER */}
        <div className="mb-4 flex items-center justify-between md:hidden">
          <button
            type="button"
            onClick={() => {
              setFolderPanelOpen(true);
              setSidebarOpen(true);
            }}
            className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition active:scale-95 ${
              isDark
                ? "border-white/10 bg-slate-900 text-zinc-200"
                : "border-zinc-200 bg-white text-zinc-700 shadow-sm"
            }`}
          >
            <Menu size={16} />
            <span>Folders</span>
          </button>
        </div>

        {/* SECTION HEADER */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-2">
              <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                {activeHeaderTitle}
              </h1>

              <span
                className={`text-base font-medium tabular-nums sm:text-lg ${
                  isDark ? "text-zinc-400" : "text-zinc-500"
                }`}
              >
                ({displayedNotes.length})
              </span>
            </div>

            <div className="mt-1.5 h-1 w-12 rounded-full bg-indigo-600" />
          </div>

          {/* SORT AND VIEW CONTROLS */}
          <div className="flex items-center gap-2">
            {/* 3. Sort Dropdown UI */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsSortOpen(!isSortOpen)}
                aria-label="Sort notes"
                className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-xs font-medium outline-none transition sm:px-3 ${
                  isDark
                    ? "border-white/10 bg-slate-900 text-zinc-200 hover:border-white/20"
                    : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300"
                }`}
              >
                <span>
                  {sortOrder === "newest" && "Sort: Newest"}
                  {sortOrder === "oldest" && "Sort: Oldest"}
                  {sortOrder === "title" && "Sort: A–Z"}
                </span>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className={`h-3.5 w-3.5 transition-transform ${
                    isSortOpen ? "rotate-180" : ""
                  }`}
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>

              {isSortOpen && (
                <div
                  className={`absolute right-0 z-30 mt-1.5 min-w-[130px] rounded-xl border p-1 shadow-lg ${
                    isDark
                      ? "border-white/10 bg-[#0d111a] text-zinc-200"
                      : "border-zinc-200 bg-white text-zinc-700"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSortOrder("newest");
                      setIsSortOpen(false);
                    }}
                    className={`block w-full rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                      sortOrder === "newest"
                        ? isDark
                          ? "bg-indigo-500/15 font-semibold text-indigo-300"
                          : "bg-indigo-50 font-semibold text-indigo-600"
                        : isDark
                          ? "hover:bg-white/[0.06]"
                          : "hover:bg-zinc-100"
                    }`}
                  >
                    Sort: Newest
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSortOrder("oldest");
                      setIsSortOpen(false);
                    }}
                    className={`block w-full rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                      sortOrder === "oldest"
                        ? isDark
                          ? "bg-indigo-500/15 font-semibold text-indigo-300"
                          : "bg-indigo-50 font-semibold text-indigo-600"
                        : isDark
                          ? "hover:bg-white/[0.06]"
                          : "hover:bg-zinc-100"
                    }`}
                  >
                    Sort: Oldest
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSortOrder("title");
                      setIsSortOpen(false);
                    }}
                    className={`block w-full rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                      sortOrder === "title"
                        ? isDark
                          ? "bg-indigo-500/15 font-semibold text-indigo-300"
                          : "bg-indigo-50 font-semibold text-indigo-600"
                        : isDark
                          ? "hover:bg-white/[0.06]"
                          : "hover:bg-zinc-100"
                    }`}
                  >
                    Sort: A–Z
                  </button>
                </div>
              )}
            </div>

            <div
              className={`flex items-center rounded-xl border p-1 ${
                isDark
                  ? "border-white/10 bg-slate-900"
                  : "border-zinc-200 bg-white"
              }`}
            >
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-label="Grid view"
                className={`rounded-lg p-1.5 transition ${
                  viewMode === "grid"
                    ? "bg-indigo-600 text-white"
                    : isDark
                      ? "text-zinc-400 hover:text-zinc-200"
                      : "text-zinc-500 hover:text-zinc-800"
                }`}
              >
                <LayoutGrid size={15} />
              </button>

              <button
                type="button"
                onClick={() => setViewMode("list")}
                aria-label="List view"
                className={`rounded-lg p-1.5 transition ${
                  viewMode === "list"
                    ? "bg-indigo-600 text-white"
                    : isDark
                      ? "text-zinc-400 hover:text-zinc-200"
                      : "text-zinc-500 hover:text-zinc-800"
                }`}
              >
                <List size={15} />
              </button>
            </div>
          </div>
        </div>

        {/* NOTES GRID / EMPTY STATE */}
        {displayedNotes.length === 0 ? (
          <div className="mx-auto flex max-w-md flex-col items-center justify-center px-4 py-20 text-center">
            <div
              className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border transition-colors ${
                isDark
                  ? "border-white/10 bg-white/[0.03] text-indigo-400"
                  : "border-zinc-200/80 bg-zinc-50 text-indigo-600"
              }`}
            >
              <FileText size={20} strokeWidth={1.75} />
            </div>

            <h3
              className={`text-base font-semibold tracking-tight ${
                isDark ? "text-zinc-100" : "text-zinc-900"
              }`}
            >
              No notes in {activeHeaderTitle}
            </h3>

            <p
              className={`mt-1.5 max-w-xs text-xs leading-relaxed ${
                isDark ? "text-zinc-500" : "text-zinc-400"
              }`}
            >
              Create a note using the <span className="font-medium">+</span>{" "}
              button below, or select another folder from the sidebar.
            </p>
          </div>
        ) : (
          <div
            className={
              viewMode === "grid"
                ? "grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4"
                : "flex flex-col gap-3 sm:gap-4"
            }
          >
            {displayedNotes.map((note) => (
              <NoteCard
                key={note._id}
                note={note}
                folders={folders}
                modal={() => openEditModal(note)}
              />
            ))}
          </div>
        )}
      </main>

      {/* FLOATING ADD NOTE BUTTON */}
      <button
        onClick={openAddModal}
        aria-label="Add note"
        className="fixed bottom-6 right-6 z-30 grid h-13 w-13 place-items-center rounded-full bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 transition hover:-translate-y-0.5 hover:bg-indigo-500 active:scale-95 sm:bottom-8 sm:right-8 sm:h-14 sm:w-14"
      >
        <Plus size={24} />
      </button>

      {/* EXISTING NOTE MODAL */}
      {openModal && (
        <NoteModal
          close={closeModal}
          dashTitle={dashTitle}
          editNote={editNote}
          folders={folders}
        />
      )}

      {/* CREATE / EDIT FOLDER MODAL */}
      {folderModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div
            className={`w-full max-w-sm rounded-2xl border p-5 shadow-2xl ${
              isDark
                ? "border-white/10 bg-slate-900 text-zinc-100"
                : "border-zinc-200 bg-white text-zinc-900"
            }`}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-semibold">
                {folderModal.mode === "create"
                  ? folderModal.parentFolderId
                    ? "Create Subfolder"
                    : "New Folder"
                  : "Edit Folder"}
              </h3>

              <button
                type="button"
                onClick={() =>
                  setFolderModal((prev) => ({
                    ...prev,
                    open: false,
                  }))
                }
                className={`rounded-lg p-1 ${
                  isDark ? "hover:bg-white/10" : "hover:bg-zinc-100"
                }`}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveFolder} className="space-y-4">
              {/* FOLDER NAME */}
              <div>
                <label
                  className={`mb-1.5 block text-xs font-medium ${
                    isDark ? "text-zinc-400" : "text-zinc-600"
                  }`}
                >
                  Folder Name
                </label>

                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="e.g., Spring Boot"
                  value={folderModal.name}
                  onChange={(e) =>
                    setFolderModal((prev) => ({
                      ...prev,
                      name: e.target.value,
                      error: "",
                    }))
                  }
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition ${
                    isDark
                      ? "border-white/10 bg-slate-950 text-zinc-100 focus:border-indigo-500"
                      : "border-zinc-200 bg-zinc-50 text-zinc-900 focus:border-indigo-500"
                  }`}
                />
                {folderModal.error && (
                  <p role="alert" className="mt-2 text-xs text-rose-500">
                    {folderModal.error}
                  </p>
                )}
              </div>

              {/* FOLDER COLOR */}
              <div>
                <label
                  className={`mb-1.5 block text-xs font-medium ${
                    isDark ? "text-zinc-400" : "text-zinc-600"
                  }`}
                >
                  Folder Color
                </label>

                <div className="flex flex-wrap items-center gap-2.5">
                  {FOLDER_COLORS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() =>
                        setFolderModal((prev) => ({
                          ...prev,
                          color: hex,
                        }))
                      }
                      style={{ backgroundColor: hex }}
                      className={`h-7 w-7 rounded-full transition ${
                        folderModal.color === hex
                          ? "scale-110 ring-2 ring-indigo-500 ring-offset-2 ring-offset-slate-900"
                          : "opacity-80 hover:opacity-100"
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* MODAL BUTTONS */}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    setFolderModal((prev) => ({
                      ...prev,
                      open: false,
                    }))
                  }
                  className={`rounded-xl px-4 py-2 text-xs font-medium transition ${
                    isDark
                      ? "bg-white/5 text-zinc-300 hover:bg-white/10"
                      : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
                  }`}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-medium text-white shadow-sm shadow-indigo-600/25 transition hover:bg-indigo-500"
                >
                  {folderModal.mode === "create" ? "Create" : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
