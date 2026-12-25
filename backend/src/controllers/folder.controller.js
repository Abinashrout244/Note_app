const mongoose = require("mongoose");
const { Folder } = require("../models/folder.model");
const { noteModel } = require("../models/notes.model");

const createFolder = async (req, res) => {
  try {
    const { name, parentFolderId, color } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: "Name Required" });
    }

    if (parentFolderId) {
      if (!mongoose.Types.ObjectId.isValid(parentFolderId)) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid Parent Folder Id" });
      }

      const parentFolder = await Folder.findOne({
        _id: parentFolderId,
        userId: req.getUser._id,
      });
      if (!parentFolder) {
        return res.status(404).json({
          success: false,
          message: "Parent folder not found",
        });
      }
    }

    const folder = await Folder.create({
      name: name.trim(),
      userId: req.getUser._id,
      parentFolderId: parentFolderId || null,
      ...(color !== undefined && { color }),
    });

    return res.status(201).json({
      success: true,
      message: "Folder created successfully",
      data: folder,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getAllFolders = async (req, res) => {
  try {
    const folders = await Folder.find({
      userId: req.getUser._id,
    }).sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      message: "Folders fetched successfully",
      data: folders,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const editFolder = async (req, res) => {
  try {
    const { folderid } = req.params;
    const { name, color } = req.body;

    const updatedData = {};

    if (name !== undefined) {
      if (!name.trim()) {
        return res
          .status(400)
          .json({ success: false, message: "Folder Name can not be Empty." });
      }
      updatedData.name = name;
    }

    if (color !== undefined) {
      updatedData.color = color;
    }

    if (Object.keys(updatedData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Nothing to update",
      });
    }

    const updateFolder = await Folder.findOneAndUpdate(
      {
        _id: folderid,
        userId: req.getUser._id,
      },
      updatedData,
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    if (!updateFolder) {
      return res.status(404).json({
        success: false,
        message: "Folder not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Folder updated successfully",
      data: updateFolder,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const deleteFolder = async (req, res) => {
  try {
    const { folderid } = req.params;

    const folder = await Folder.findOne({
      _id: folderid,
      userId: req.getUser._id,
    });

    if (!folder) {
      return res.status(404).json({
        success: false,
        message: "Folder not found",
      });
    }

    // Find all nested folders
    const allFolderIds = [folder._id];
    let currentParentIds = [folder._id];

    while (currentParentIds.length > 0) {
      const children = await Folder.find({
        parentFolderId: { $in: currentParentIds },
        userId: req.getUser._id,
      }).select("_id");

      currentParentIds = children.map((item) => item._id);

      allFolderIds.push(...currentParentIds);
    }

    // Delete notes belonging to these folders
    await noteModel.deleteMany({
      folderId: { $in: allFolderIds },
      userId: req.getUser._id,
    });

    // Delete selected folder and all its descendants
    await Folder.deleteMany({
      _id: { $in: allFolderIds },
      userId: req.getUser._id,
    });

    return res.status(200).json({
      success: true,
      message: "Folder, nested folders and their notes deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = { createFolder, getAllFolders, editFolder, deleteFolder };
