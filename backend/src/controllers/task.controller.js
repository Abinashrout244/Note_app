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

// very important
const editTask = async (req, res) => {
  try {
    const taskid = req.params.taskid;

    if (!mongoose.Types.ObjectId.isValid(taskid)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Task ID",
      });
    }

    const allowedFields = [
      "text",
      "priority",
      "due",
      "myDay",
      "notes",
      "steps",
      "done",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
    }

    const updatedTask = await Task.findOneAndUpdate(
      {
        _id: taskid,
        userId: req.getUser._id,
      },
      { $set: updates },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedTask) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task updated successfully",
      data: updatedTask,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getTaskById = async (req, res) => {
  try {
    const taskId = req.params.taskid;

    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return res.status(400).json({ sucess: false, message: "Invalid TaskId" });
    }

    const task = await Task.findById({
      _id: taskId,
      userId: req.getUser._id,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    res.status(200).json({ sucess: true, data: task });
  } catch (e) {
    res.status(500).json({ sucess: false, message: e.message });
  }
};

const toogleTask = async (req, res) => {
  try {
    const taskId = req.params.taskid;

    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return res.status(400).json({ sucess: false, message: "Invalid TaskId" });
    }

    const task = await Task.findOne({
      _id: taskId,
      userId: req.getUser._id,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    task.done = !task.done;
    await task.save();

    res.status(200).json({ success: true, data: task });
  } catch (e) {
    res.status(500).json({ sucess: false, message: e.message });
  }
};
const toogleMyday = async (req, res) => {
  try {
    const taskId = req.params.taskid;

    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return res.status(400).json({ sucess: false, message: "Invalid TaskId" });
    }

    const task = await Task.findOne({
      _id: taskId,
      userId: req.getUser._id,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    task.myDay = !task.myDay;
    await task.save();

    res.status(200).json({ success: true, data: task });
  } catch (e) {
    res.status(500).json({ sucess: false, message: e.message });
  }
};

// const updateTaskPriority = async (req, res) => {
//   try {
//     const { priority } = req.body;
//     const taskId = req.params.taskid;

//     if (!mongoose.Types.ObjectId.isValid(taskId)) {
//       return res.status(400).json({ sucess: false, message: "Invalid TaskId" });
//     }

//     const task = await Task.findOne({
//       _id: taskId,
//       userId: req.getUser._id,
//     });

//     if (!task) {
//       return res.status(404).json({
//         success: false,
//         message: "Task not found",
//       });
//     }

//     task.priority = priority;
//     await task.save();

//     res.status(200).json({ sucess: true, data: task });
//   } catch (e) {
//     res.status(500).json({ sucess: false, message: e.message });
//   }
// };

// const updateDuedate = async (req, res) => {
//   try {
//     const { due } = req.body;
//     const taskId = req.params.taskid;

//     if (!mongoose.Types.ObjectId.isValid(taskId)) {
//       return res.status(400).json({ sucess: false, message: "Invalid TaskId" });
//     }

//     const task = await Task.findOne({
//       _id: taskId,
//       userId: req.getUser._id,
//     });

//     if (!task) {
//       return res.status(404).json({
//         success: false,
//         message: "Task not found",
//       });
//     }

//     task.due = due;
//     await task.save();

//     res.status(200).json({ sucess: true, data: task });
//   } catch (e) {
//     res.status(500).json({ sucess: false, message: e.message });
//   }
// };

// const notesUpdate = async (req, res) => {
//   try {
//     const { notes } = req.body;
//     const taskId = req.params.taskid;

//     if (!mongoose.Types.ObjectId.isValid(taskId)) {
//       return res.status(400).json({ sucess: false, message: "Invalid TaskId" });
//     }

//     const task = await Task.findOne({
//       _id: taskId,
//       userId: req.getUser._id,
//     });

//     if (!task) {
//       return res.status(404).json({
//         success: false,
//         message: "Task not found",
//       });
//     }

//     task.notes = notes;
//     await task.save();

//     res.status(200).json({ sucess: true, data: task });
//   } catch (e) {
//     res.status(500).json({ sucess: false, message: e.message });
//   }
// };

// const createSteps = async (req, res) => {
//   try {
//     const taskId = req.params.taskid;
//     const { text } = req.body;
//     if (!mongoose.Types.ObjectId.isValid(taskId)) {
//       return res.status(400).json({ sucess: false, message: "Invalid TaskId" });
//     }

//     const task = await Task.findById({
//       _id: taskId,
//       userId: req.getUser._id,
//     });

//     if (!task) {
//       return res.status(404).json({
//         success: false,
//         message: "Task not found",
//       });
//     }

//     task.steps.push({ text });
//     await task.save();

//     res.status(200).json({ sucess: true, data: task });
//   } catch (e) {
//     res.status(500).json({ sucess: false, message: e.message });
//   }
// };

// const updateTaskSteps = async (req, res) => {
//   try {
//     const { taskid, stepid } = req.params;
//     const { text, done } = req.body;
//     if (
//       !mongoose.Types.ObjectId.isValid(taskid) ||
//       !mongoose.Types.ObjectId.isValid(stepid)
//     ) {
//       return res.status(400).json({ sucess: false, message: "Invalid Id's" });
//     }

//     const task = await Task.findOne({
//       _id: taskid,
//       userId: req.getUser._id,
//     });

//     if (!task) {
//       return res.status(404).json({
//         success: false,
//         message: "Task not found",
//       });
//     }

//     const step = task.steps.id(stepid);

//     if (!step) {
//       return res.status(404).json({
//         success: false,
//         message: "Step not found",
//       });
//     }

//     if (text !== undefined) {
//       step.text = text;
//     }

//     if (done !== undefined) {
//       step.done = done;
//     }

//     await task.save();

//     return res.status(200).json({
//       success: true,
//       message: "Step updated successfully",
//       data: task,
//     });
//   } catch (e) {
//     res.status(500).json({ sucess: false, message: e.message });
//   }
// };

// const removeSteps = async (req, res) => {
//   try {
//     const { taskid, stepid } = req.params;

//     if (
//       !mongoose.Types.ObjectId.isValid(taskid) ||
//       !mongoose.Types.ObjectId.isValid(stepid)
//     ) {
//       return res.status(400).json({ sucess: false, message: "Invalid Id's" });
//     }

//     const task = await Task.findOne({
//       _id: taskid,
//       userId: req.getUser._id,
//     });

//     if (!task) {
//       return res.status(404).json({
//         success: false,
//         message: "Task not found",
//       });
//     }

//     const step = task.steps.id(stepid);

//     if (!step) {
//       return res.status(404).json({
//         success: false,
//         message: "Step not found",
//       });
//     }

//     task.steps.pull(stepid);

//     await task.save();

//     return res.status(200).json({
//       success: true,
//       message: "Step deleted successfully",
//       data: task,
//     });
//   } catch (e) {
//     res.status(500).json({ sucess: false, message: e.message });
//   }
// };

module.exports = {
  createTask,
  removeTask,
  getAllTask,
  editTask,
  getTaskById,
  toogleTask,
  toogleMyday,
  // updateTaskPriority,
  // updateDuedate,
  // notesUpdate,
  // createSteps,
  // updateTaskSteps,
  // removeSteps,
};
