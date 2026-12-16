import { configureStore } from "@reduxjs/toolkit";
import UserSlice from "./UserSlice";
import NoteSlice from "./NoteSlice";
import ChatSlice from "./ChatSlice";
import FolderSlice from "./FolderSlice";

const Store = configureStore({
  reducer: {
    user: UserSlice,
    note: NoteSlice,
    chat: ChatSlice,
    folder: FolderSlice,
  },
});

export default Store;
