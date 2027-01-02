const express = require("express");
const urlRouter = express.Router();
const { authMiddleware } = require("../middlewares/auth.middleware");
const {
  createShortUrl,
  getAllShortUrls,
  editShortUrl,
  deleteShortUrl,
  getUrlAnalytics,
} = require("../controllers/url.controller");

urlRouter.post("/short-url", authMiddleware, createShortUrl);
urlRouter.get("/all-url", authMiddleware, getAllShortUrls);
urlRouter.patch("/edit-url/:id", authMiddleware, editShortUrl);
urlRouter.delete("/delete-url/:id", authMiddleware, deleteShortUrl);
urlRouter.get("/analytics", authMiddleware, getUrlAnalytics);

module.exports = urlRouter;
