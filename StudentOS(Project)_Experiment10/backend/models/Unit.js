const mongoose = require("mongoose");

const unitSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      required: [true, "Subject is required"],
      index: true,
    },
    title: {
      type: String,
      required: [true, "Unit title is required"],
      trim: true,
      maxlength: [150, "Unit title cannot exceed 150 characters"],
    },
    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: [400, "Description cannot exceed 400 characters"],
    },
    order: {
      type: Number,
      default: 1,
      min: 1,
    },
  },
  { timestamps: true }
);

unitSchema.index({ user: 1, subject: 1, order: 1 });

module.exports = mongoose.model("Unit", unitSchema);
