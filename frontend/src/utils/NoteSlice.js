import { createSlice } from "@reduxjs/toolkit";

const NoteSlice = createSlice({
  name: "note",

  initialState: {
    data: [],
  },

  reducers: {
    // Store all notes
    setNotes: (state, action) => {
      state.data = action.payload || [];
    },

    // Add a new note
    addNote: (state, action) => {
      state.data.push(action.payload);
    },

    // Update an existing note
    updateNote: (state, action) => {
      const updated = action.payload;

      const index = state.data.findIndex((note) => note._id === updated._id);

      if (index !== -1) {
        state.data[index] = {
          ...state.data[index],
          ...updated,
        };
      }
    },

    // Delete a note
    deleteNote: (state, action) => {
      state.data = state.data.filter((note) => note._id !== action.payload);
    },
  },
});

export const { setNotes, addNote, updateNote, deleteNote } = NoteSlice.actions;

export default NoteSlice.reducer;
