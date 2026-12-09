const mongoose = require("mongoose");

const stepSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: [true, "This filled must be Required"],
      trim: true,
    },
    done: {
      type: Boolean,
      default: false,
    },
  },
  {
    _id: true,
  },
);

const taskSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
    },
    done: {
      type: Boolean,
      default: false,
    },
    priority: {
      type: String,
      enum: ["high", "medium", "low"],
      default: "medium",
    },
    due: {
      type: Date,
      default: null,
    },
    myDay: {
      type: Boolean,
      default: false,
    },
    notes: {
      type: String,
      default: "",
    },
    steps: [stepSchema],
  },
  {
    timestamps: true,
  },
);

const Task = mongoose.model("task", taskSchema);
module.exports = { Task };
