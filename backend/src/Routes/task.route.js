const express = require("express");
const taskRouter = express.Router();
const {
  createTask,
  removeTask,
  getAllTask,
  editTask,
  getTaskById,
  toogleTask,
  updateTaskPriority,
  toogleMyday,
  updateDuedate,
  notesUpdate,
  createSteps,
  updateTaskSteps,
  removeSteps,
} = require("../controllers/task.controller");
const { authMiddleware } = require("../middlewares/auth.middleware");
const { auth } = require("google-auth-library");

taskRouter.post("/add-task", authMiddleware, createTask);
taskRouter.delete("/delete-task/:taskid", authMiddleware, removeTask);
taskRouter.get("/get-all-tasks", authMiddleware, getAllTask);
taskRouter.patch("/edit-task/:taskid", authMiddleware, editTask);
taskRouter.get("/:taskid", authMiddleware, getTaskById);
taskRouter.patch("/toogle/:taskid", authMiddleware, toogleTask);
taskRouter.patch("/my-day/:taskid", authMiddleware, toogleMyday);
taskRouter.patch("/priority/:taskid", authMiddleware, updateTaskPriority);
taskRouter.patch("/due-date/:taskid", authMiddleware, updateDuedate);
taskRouter.patch("/notes/:taskid", authMiddleware, notesUpdate);
taskRouter.post("/:taskid/steps", authMiddleware, createSteps);
taskRouter.patch("/:taskid/steps/:stepid", authMiddleware, updateTaskSteps);
taskRouter.delete("/:taskid/steps/:stepid", authMiddleware, removeSteps);

module.exports = taskRouter;
