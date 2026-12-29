import { configureStore } from "@reduxjs/toolkit";
import UserSlice from "./UserSlice";
import NoteSlice from "./NoteSlice";
import ChatSlice from "./ChatSlice";
import FolderSlice from "./FolderSlice";
import TaskSlice from "./TaskSlice";

const Store = configureStore({
  reducer: {
    user: UserSlice,
    note: NoteSlice,
    chat: ChatSlice,
    folder: FolderSlice,
    task: TaskSlice,
  },
});

export default Store;
