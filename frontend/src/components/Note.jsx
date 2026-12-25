import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import axios from "axios";
import NoteCard from "./NoteCard";
import FolderTreeNode from "./dashboard/FolderTreeNode";
import NoteModal from "./NoteModal";
import NoteDetailsDrawer from "./NoteDetailsDrawer";

import {
  FileText,
  X,
  Folder,
  LayoutGrid,
  Inbox,
  Lightbulb,
  List,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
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
import { useSearchParams } from "react-router-dom";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const FOLDER_COLORS = [
  "#8B5CF6",
  "#3B82F6",
  "#10B981",
  "#E5A000",
  "#EC4899",
  "#6366F1",
];

export default function Note() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [openModal, setOpenModal] = useState(false);
  const [editNote, setEditNote] = useState(null);
  const [detailNote, setDetailNote] = useState(null);
  const [folderDrawerOpen, setFolderDrawerOpen] = useState(false); // mobile
  const [folderPanelOpen, setFolderPanelOpen] = useState(true); // desktop
  const [dashTitle, setDashTitle] = useState("Add Notes");

  const dispatch = useDispatch();
  const folders = useSelector((state) => state.folder.data) || [];
  const selectedFilter = useSelector((state) => state.folder.selectedFolder);
  const notes = useSelector((state) => state.note.data) || [];
  const user = useSelector((state) => state.user);

  const [expandedIds, setExpandedIds] = useState(
    () => new Set(["folder1", "folder2"]),
  );
  const [viewMode, setViewMode] = useState("grid");
  const [sortOrder, setSortOrder] = useState("newest");
  const [isSortOpen, setIsSortOpen] = useState(false);

  const [folderModal, setFolderModal] = useState({
    open: false,
    mode: "create",
    parentFolderId: null,
    targetFolder: null,
    name: "",
    color: "#8B5CF6",
    error: "",
  });

  const { filteredNotes, theme } = useContext(ThemeContext);
  const isDark = theme === "Dark";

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
        if (!cancelled) {
          toast.error(
            error.response?.data?.message ||
              "Unable to load notes and folders.",
          );
        }
      }
    };
    loadData();
    return () => {
      cancelled = true;
    };
  }, [dispatch, user?._id]);

  const folderTree = useMemo(() => buildFolderTree(folders), [folders]);

  const { noteCountsByFolder, uncategorizedCount } = useMemo(() => {
    const counts = {};
    let uncategorized = 0;
    notes.forEach((n) => {
      if (!n.folderId) uncategorized += 1;
      else counts[n.folderId] = (counts[n.folderId] || 0) + 1;
    });
    return { noteCountsByFolder: counts, uncategorizedCount: uncategorized };
  }, [notes]);

  const displayedNotes = useMemo(() => {
    const sourceList = filteredNotes || notes || [];
    const folderFiltered = sourceList.filter((note) => {
      if (selectedFilter === "ALL") return true;
      if (selectedFilter === "UNCATEGORIZED") return !note.folderId;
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

  const activeHeaderTitle = useMemo(() => {
    if (selectedFilter === "ALL") return "All Notes";
    if (selectedFilter === "UNCATEGORIZED") return "Uncategorized";
    const found = folders.find((f) => f._id === selectedFilter);
    return found ? found.name : "Notes";
  }, [selectedFilter, folders]);

  const toggleExpandFolder = (folderId) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      next.has(folderId) ? next.delete(folderId) : next.add(folderId);
      return next;
    });
  };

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
          {
            name: trimmed,
            parentFolderId: folderModal.parentFolderId || null,
            color: folderModal.color,
          },
          { withCredentials: true },
        );
        const newFolder = response.data.data;
        dispatch(addFolder(newFolder));
        if (folderModal.parentFolderId) {
          setExpandedIds((prev) =>
            new Set(prev).add(folderModal.parentFolderId),
          );
        }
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

  const handleDeleteFolder = async (folder) => {
    const confirmed = window.confirm(
      `Delete "${folder.name}" along with all subfolders and notes inside them?`,
    );
    if (!confirmed) return;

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

  const openAddModal = useCallback(() => {
    setEditNote(
      selectedFilter !== "ALL" && selectedFilter !== "UNCATEGORIZED"
        ? { folderId: selectedFilter }
        : null,
    );
    setDashTitle("Add Note");
    setOpenModal(true);
  }, [selectedFilter]);

  const openEditModal = (note) => {
    setDetailNote(null);
    setEditNote(note);
    setDashTitle("Edit Note");
    setOpenModal(true);
  };

  const closeModal = () => {
    setOpenModal(false);
    setEditNote(null);
  };

  const closeNoteDetails = useCallback(() => setDetailNote(null), []);

  const createAction = searchParams.get("create");
  useEffect(() => {
    if (createAction !== "note") return;
    openAddModal();
    setSearchParams(new URLSearchParams(), { replace: true });
  }, [createAction, openAddModal, setSearchParams]);

  const folderPanelContent = (
    <div className="flex h-full flex-col justify-between overflow-y-auto p-4">
      <div>
        {/* Panel Header */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Folder size={16} className="text-amber-500" />
            <span className="text-sm font-semibold tracking-tight">
              Folders
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => openCreateFolderModal(null)}
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1.5 text-xs font-medium text-white shadow-sm shadow-indigo-600/25 transition hover:bg-indigo-500 active:scale-95"
            >
              <Plus size={13} />
              <span>New</span>
            </button>

            {/* Close on mobile */}
            <button
              type="button"
              onClick={() => setFolderDrawerOpen(false)}
              aria-label="Close folders"
              className={`rounded-lg p-1.5 lg:hidden ${
                isDark ? "hover:bg-white/10" : "hover:bg-zinc-100"
              }`}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* All Notes & Uncategorized */}
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              dispatch(setSelectedFolder("ALL"));
              setFolderDrawerOpen(false);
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

          <button
            type="button"
            onClick={() => {
              dispatch(setSelectedFolder("UNCATEGORIZED"));
              setFolderDrawerOpen(false);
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

        <div
          className={`my-3 h-px ${isDark ? "bg-white/5" : "bg-zinc-200/80"}`}
        />

        {/* Recursive Folder Tree */}
        <div className="space-y-0.5">
          {folderTree.map((rootNode) => (
            <FolderTreeNode
              key={rootNode._id}
              node={rootNode}
              depth={0}
              selectedFilter={selectedFilter}
              onSelectFolder={(id) => {
                dispatch(setSelectedFolder(id));
                setFolderDrawerOpen(false);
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

      {/* Bottom Tip */}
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
  );

  return (
    <div
      className={`relative flex min-h-[calc(100vh-4rem)] w-full ${
        isDark ? "bg-[#0B0B0B] text-zinc-100" : "bg-[#F8F7FC] text-zinc-900"
      }`}
    >
      {/* Mobile Folder Drawer */}
      {folderDrawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={() => setFolderDrawerOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
          />
          <aside
            className={`relative z-10 h-full w-72 border-r shadow-2xl ${
              isDark
                ? "border-white/10 bg-slate-900"
                : "border-zinc-200 bg-white"
            }`}
          >
            {folderPanelContent}
          </aside>
        </div>
      )}

      {/* Desktop Sub-Panel (Folders) */}
      {folderPanelOpen && (
        <aside
          className={`hidden w-64 shrink-0 border-r lg:block ${
            isDark
              ? "border-white/[0.07] bg-white/[0.02]"
              : "border-zinc-200/80 bg-white"
          }`}
        >
          {folderPanelContent}
        </aside>
      )}

      {/* Main Notes Workspace */}
      <div className="min-w-0 flex-1 px-4 py-6 pb-28 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {/* Desktop toggle folder panel */}
            <button
              type="button"
              onClick={() => setFolderPanelOpen((prev) => !prev)}
              aria-label="Toggle folders panel"
              className={`hidden h-9 w-9 place-items-center rounded-xl border transition lg:grid ${
                isDark
                  ? "border-white/10 bg-white/[0.03] text-zinc-300 hover:bg-white/[0.07]"
                  : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50"
              }`}
            >
              {folderPanelOpen ? (
                <PanelLeftClose size={16} />
              ) : (
                <PanelLeftOpen size={16} />
              )}
            </button>

            {/* Mobile open folders drawer */}
            <button
              type="button"
              onClick={() => setFolderDrawerOpen(true)}
              className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-medium lg:hidden ${
                isDark
                  ? "border-white/10 bg-white/[0.03] text-zinc-200"
                  : "border-zinc-200 bg-white text-zinc-700"
              }`}
            >
              <Folder size={15} className="text-amber-500" />
              <span>Folders</span>
            </button>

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
              <div className="mt-1 h-1 w-12 rounded-full bg-indigo-600" />
            </div>
          </div>

          {/* Sort & View Controls */}
          <div className="flex items-center gap-2">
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
                  {[
                    ["newest", "Sort: Newest"],
                    ["oldest", "Sort: Oldest"],
                    ["title", "Sort: A–Z"],
                  ].map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => {
                        setSortOrder(val);
                        setIsSortOpen(false);
                      }}
                      className={`block w-full rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                        sortOrder === val
                          ? isDark
                            ? "bg-indigo-500/15 font-semibold text-indigo-300"
                            : "bg-indigo-50 font-semibold text-indigo-600"
                          : isDark
                            ? "hover:bg-white/[0.06]"
                            : "hover:bg-zinc-100"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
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

        {/* Notes Grid / Empty State */}
        {displayedNotes.length === 0 ? (
          <div className="mx-auto flex max-w-md flex-col items-center justify-center px-4 py-20 text-center">
            <div
              className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border ${
                isDark
                  ? "border-white/10 bg-white/[0.03] text-indigo-400"
                  : "border-zinc-200/80 bg-white text-indigo-600"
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
              button below, or select another folder.
            </p>
          </div>
        ) : (
          <div
            className={
              viewMode === "grid"
                ? "grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-3"
                : "flex max-w-xs flex-col gap-3"
            }
          >
            {displayedNotes.map((note) => (
              <NoteCard
                key={note._id}
                note={note}
                folders={folders}
                onOpen={() => setDetailNote(note)}
                modal={() => openEditModal(note)}
              />
            ))}
          </div>
        )}
      </div>

      {openModal && (
        <NoteModal
          close={closeModal}
          dashTitle={dashTitle}
          editNote={editNote}
          folders={folders}
        />
      )}

      <NoteDetailsDrawer
        note={detailNote}
        folders={folders}
        onClose={closeNoteDetails}
        onEdit={openEditModal}
      />

      {/* Folder Create/Edit Modal */}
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
                  setFolderModal((prev) => ({ ...prev, open: false }))
                }
                className={`rounded-lg p-1 ${
                  isDark ? "hover:bg-white/10" : "hover:bg-zinc-100"
                }`}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveFolder} className="space-y-4">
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
                        setFolderModal((prev) => ({ ...prev, color: hex }))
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

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    setFolderModal((prev) => ({ ...prev, open: false }))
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
