import { createSlice } from "@reduxjs/toolkit";

const FolderSlice = createSlice({
  name: "folder",

  initialState: {
    data: [],
    selectedFolder: "ALL",
  },

  reducers: {
    // Store all folders
    setFolders: (state, action) => {
      state.data = action.payload || [];
    },

    // Add a new folder
    addFolder: (state, action) => {
      state.data.push(action.payload);
    },

    // Update existing folder
    updateFolder: (state, action) => {
      const updated = action.payload;

      const index = state.data.findIndex(
        (folder) => String(folder._id) === String(updated._id),
      );

      if (index !== -1) {
        state.data[index] = {
          ...state.data[index],
          ...updated,
        };
      }
    },

    // Delete selected folder and its descendants
    removeFoldersByIds: (state, action) => {
      const idsToRemove = new Set(action.payload);

      state.data = state.data.filter((folder) => !idsToRemove.has(folder._id));

      // Reset selection if the selected folder was deleted
      if (idsToRemove.has(state.selectedFolder)) {
        state.selectedFolder = "ALL";
      }
    },

    // Select a folder, ALL, or UNCATEGORIZED
    setSelectedFolder: (state, action) => {
      state.selectedFolder = action.payload;
    },
  },
});

export const {
  setFolders,
  addFolder,
  updateFolder,
  removeFoldersByIds,
  setSelectedFolder,
} = FolderSlice.actions;

export default FolderSlice.reducer;
