import { createSlice } from "@reduxjs/toolkit";

const TaskSlice = createSlice({
  name: "task",
  initialState: {
    data: [],
  },

  reducers: {
    setTasks: (state, action) => {
      console.log("Payload received:", action.payload);
      state.data = action.payload || [];
    },
    addTask: (state, action) => {
      state.data.push(action.payload);
    },
    removeTask: (state, action) => {
      state.data = state.data.filter((task) => task._id !== action.payload);
    },
    updateTask: (state, action) => {
      const updated = action.payload;
      const index = state.data.findIndex((task) => task._id === updated._id);
      if (index !== -1) {
        state.data[index] = {
          ...state.data[index],
          ...updated,
        };
      }
    },
  },
});

export const { setTasks, addTask, removeTask, updateTask } = TaskSlice.actions;
export default TaskSlice.reducer;
