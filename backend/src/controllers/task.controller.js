const { Task } = require("../models/task.model");
const mongoose = require("mongoose");

const createTask = async (req, res) => {
  try {
    const { text, priority, due, myDay, notes, steps } = req.body;
    if (!text || !text.trim()) {
      res.status(400).json({ sucess: false, message: "Title is required" });
    }

    const task = await Task.create({
      userId: req.getUser,
      text,
      priority,
      due,
      myDay,
      notes,
      steps,
    });
    res
      .status(200)
      .json({ sucess: true, message: "Task Created Sucessfully", task });
  } catch (err) {
    res.status(500).json({ sucess: false, message: err.message });
  }
};

const removeTask = async (req, res) => {
  try {
    const taskId = req.params.taskid;
    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return res.status(400).json({ sucess: false, message: "Invalid TaskId" });
    }

    const data = await Task.findByIdAndDelete({
      _id: taskId,
      userId: req.getUser._id,
    });

    res.status(200).json({ message: "Deleted Sucessfully", data });
  } catch (e) {
    res.status(500).json({ sucess: false, message: e.message });
  }
};

const getAllTask = async (req, res) => {
  try {
    const user = req.getUser._id;

    const data = await Task.find({ userId: user });
    res.status(200).json({ success: true, data, totalNotes: data.length });
  } catch (e) {
    res.status(500).json({ sucess: false, message: e.message });
  }
};

const editTask = async (req, res) => {
  try {
    const taskid = req.params.taskid;
    if (!mongoose.Types.ObjectId.isValid(taskid)) {
      return res.status(400).json({ sucess: false, message: "Invalid TaskId" });
    }

    const updatedTask = await Task.findByIdAndUpdate(
      {
        _id: taskid,
        userId: req.getUser._id,
      },
      req.body,
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    if (!updatedTask) {
      return res.status(400).json({ message: "Note Not Found" });
    }

    res.status(200).json({ success: true, data: updatedTask });
  } catch (e) {
    res.status(500).json({ sucess: false, message: e.message });
  }
};

module.exports = { createTask, removeTask, getAllTask, editTask };
