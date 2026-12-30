const mongoose = require("mongoose");

const subjectSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, "Subject name is required"],
      trim: true,
      maxlength: [100, "Subject name cannot exceed 100 characters"],
    },
    code: {
      type: String,
      trim: true,
      uppercase: true,
      default: "",
      maxlength: [20, "Subject code cannot exceed 20 characters"],
    },
    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: [500, "Description cannot exceed 500 characters"],
    },
    semester: {
      type: String,
      trim: true,
      default: "Semester 3",
    },
    teacherName: {
      type: String,
      trim: true,
      default: "",
    },
    totalUnits: {
      type: Number,
      default: 0,
      min: 0,
    },
    completionPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    color: {
      type: String,
      default: "#A78BFA",
    },
  },
  { timestamps: true }
);

subjectSchema.index({ user: 1, name: 1 });

module.exports = mongoose.model("Subject", subjectSchema);
