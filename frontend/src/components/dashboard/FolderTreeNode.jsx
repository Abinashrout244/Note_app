import React from "react";
import {
  ChevronDown,
  ChevronRight,
  Folder,
  FolderOpen,
  FolderPlus,
  Pencil,
  Trash2,
} from "lucide-react";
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

export default React.memo(FolderTreeNode);