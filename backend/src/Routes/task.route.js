const express = require("express");
const taskRouter = express.Router();
const {
  createTask,
  removeTask,
  getAllTask,
  editTask,
} = require("../controllers/task.controller");
const { authMiddleware } = require("../middlewares/auth.middleware");
const { auth } = require("google-auth-library");

taskRouter.post("/add-task", authMiddleware, createTask);
taskRouter.delete("/delete-task/:taskid", authMiddleware, removeTask);
taskRouter.get("/get-all-tasks", authMiddleware, getAllTask);
taskRouter.patch("/edit-task/:taskid", authMiddleware, editTask);
module.exports = taskRouter;
