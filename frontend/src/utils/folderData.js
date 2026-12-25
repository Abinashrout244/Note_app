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
