const mongoose = require("mongoose");

const folderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    name: {
      type: String,
      required: [true, "Folder Name is Required."],
      trim: true,
      minlength: [2, "Folder name must contain at least 2 characters"],
      maxlength: [50, "Folder name cannot exceed 50 characters"],
    },
    parentFolderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "folder",
      default: null,
    },
    color: {
      type: String,
      default: "#8B5CF6",
    },
  },
  {
    timestamps: true,
  },
);

const Folder = mongoose.model("folder", folderSchema);
module.exports = { Folder };
