const express = require("express");
const redirectRouter = express.Router();

const { redirectShortUrl } = require("../controllers/url.controller");

redirectRouter.get("/:shortCode", redirectShortUrl);

module.exports = redirectRouter;
