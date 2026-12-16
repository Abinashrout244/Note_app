export const dummyFolders = [
  {
    _id: "folder1",
    name: "Java",
    parentFolderId: null,
    color: "#8B5CF6",
  },
  {
    _id: "folder2",
    name: "JDBC",
    parentFolderId: "folder1",
    color: "#3B82F6",
  },
  {
    _id: "folder3",
    name: "Connection",
    parentFolderId: "folder2",
    color: "#10B981",
  },
  {
    _id: "folder4",
    name: "Python",
    parentFolderId: null,
    color: "#E5A000",
  },
];

export const dummyNotes = [
  {
    _id: "note1",
    title: "Java Introduction",
    content: "Learning Java fundamentals.",
    tags: ["Java", "Programming"],
    folderId: "folder1",
    createdAt: "2026-12-15T10:00:00Z",
  },
  {
    _id: "note2",
    title: "JDBC Connection",
    content: "Understanding JDBC connections.",
    tags: ["JDBC", "Database"],
    folderId: "folder3",
    createdAt: "2026-12-14T10:00:00Z",
  },
  {
    _id: "note3",
    title: "Python Basics",
    content: "Learning Python basics.",
    tags: ["Python"],
    folderId: "folder4",
    createdAt: "2026-12-13T10:00:00Z",
  },
  {
    _id: "note4",
    title: "My Personal Notes",
    content: "Some notes without a folder.",
    tags: ["Personal"],
    folderId: null,
    createdAt: "2026-12-12T10:00:00Z",
  },
];

export const buildFolderTree = (folders) => {
  const folderMap = {};

  folders.forEach((folder) => {
    folderMap[folder._id] = {
      ...folder,
      children: [],
    };
  });

  const rootFolders = [];

  folders.forEach((folder) => {
    if (folder.parentFolderId) {
      const parent = folderMap[folder.parentFolderId];
      if (parent) {
        parent.children.push(folderMap[folder._id]);
      }
    } else {
      rootFolders.push(folderMap[folder._id]);
    }
  });

  return rootFolders;
};

// Helper to collect a folder ID and all descendant IDs when deleting locally in Phase 1
export const getDescendantFolderIds = (folders, rootId) => {
  const ids = new Set([rootId]);
  let added = true;
  while (added) {
    added = false;
    folders.forEach((f) => {
      if (f.parentFolderId && ids.has(f.parentFolderId) && !ids.has(f._id)) {
        ids.add(f._id);
        added = true;
      }
    });
  }
  return ids;
};
