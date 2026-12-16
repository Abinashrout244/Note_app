const express = require("express");
const folderRouter = express.Router();
const {
  createFolder,
  getAllFolders,
  editFolder,
  deleteFolder,
} = require("../controllers/folder.controller");
const { authMiddleware } = require("../middlewares/auth.middleware");

folderRouter.post("/create-folder", authMiddleware, createFolder);
folderRouter.get("/get-folders", authMiddleware, getAllFolders);
folderRouter.patch("/edit-folder/:folderid", authMiddleware, editFolder);
folderRouter.delete("/delete-folder/:folderid", authMiddleware, deleteFolder);

module.exports = folderRouter;
