const { default: mongoose } = require("mongoose");
const { noteModel } = require("../models/notes.model");
const { Folder } = require("../models/folder.model");

const addNotes = async (req, res) => {
  try {
    const logedinUser = req.getUser;
    const { title, content, tags, folderId } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: "Feild Cant't be Empty" });
    }

    if (folderId && !mongoose.Types.ObjectId.isValid(folderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid folder ID",
      });
    }

    if (folderId) {
      const folder = await Folder.findOne({
        _id: folderId,
        userId: req.getUser._id,
      });
      if (!folder) {
        return res.status(404).json({
          success: false,
          message: "Folder not found",
        });
      }
    }

    const data = await noteModel.create({
      title,
      content,
      tags,
      userId: logedinUser._id,
      folderId: folderId || null,
    });

    res.json({ sucess: true, message: "Adding Note Successfully", data });
  } catch (err) {
    res.status(500).json({ sucess: false, message: err.message });
  }
};

const editNote = async (req, res) => {
  try {
    const noteId = req.params.noteId;

    if (!mongoose.Types.ObjectId.isValid(noteId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Note ID",
      });
    }

    const { title, content, tags, folderId } = req.body;

    const updateData = {};

    // Update title
    if (title !== undefined) {
      updateData.title = title;
    }

    // Update content
    if (content !== undefined) {
      updateData.content = content;
    }

    // Update tags
    if (tags !== undefined) {
      updateData.tags = tags;
    }

    // Update folder
    if (folderId !== undefined) {
      if (folderId !== null && !mongoose.Types.ObjectId.isValid(folderId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid Folder ID",
        });
      }

      if (folderId !== null) {
        const folder = await Folder.findOne({
          _id: folderId,
          userId: req.getUser._id,
        });

        if (!folder) {
          return res.status(404).json({
            success: false,
            message: "Folder not found",
          });
        }
      }

      updateData.folderId = folderId;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Nothing to update",
      });
    }

    const updatedNote = await noteModel.findOneAndUpdate(
      {
        _id: noteId,
        userId: req.getUser._id,
      },
      updateData,
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    if (!updatedNote) {
      return res.status(404).json({
        success: false,
        message: "Note not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Note updated successfully",
      data: updatedNote,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

const deleteNote = async (req, res) => {
  try {
    const noteId = req.params.noteId;
    const logedinUser = req.getUser;
    if (!mongoose.Types.ObjectId.isValid(noteId)) {
      return res.status(400).json({ message: "invalid NoteId" });
    }
    const data = await noteModel.findOneAndDelete({
      _id: noteId,
      userId: logedinUser._id,
    });
    res.json({ message: "Delete sucessfully", data });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
const getAllNotes = async (req, res) => {
  try {
    const logedinUser = req.getUser;

    const data = await noteModel.find({ userId: logedinUser._id });

    res.status(200).json({ success: true, data });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getUncategorizedNotes = async (req, res) => {
  try {
    const logedinUser = req.getUser;

    const data = await noteModel.find({
      userId: logedinUser._id,
      folderId: null,
    });

    return res.status(200).json({
      success: true,
      message: "Uncategorized notes fetched successfully",
      data,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

const getNotesByFolder = async (req, res) => {
  try {
    const { folderId } = req.params;

    // Validate folder ID
    if (!mongoose.Types.ObjectId.isValid(folderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid folder ID",
      });
    }

    // Check folder ownership
    const folder = await Folder.findOne({
      _id: folderId,
      userId: req.getUser._id,
    });

    if (!folder) {
      return res.status(404).json({
        success: false,
        message: "Folder not found",
      });
    }

    // Get notes inside this folder
    const notes = await noteModel
      .find({
        folderId: folderId,
        userId: req.getUser._id,
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Notes fetched successfully",
      data: notes,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  addNotes,
  editNote,
  deleteNote,
  getAllNotes,
  getNotesByFolder,
  getUncategorizedNotes,
};
