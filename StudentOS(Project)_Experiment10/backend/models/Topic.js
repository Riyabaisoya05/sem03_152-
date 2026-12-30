const mongoose = require("mongoose");

const subtopicSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Subtopic title is required"],
      trim: true,
      maxlength: [150, "Subtopic title cannot exceed 150 characters"],
    },
    isCompleted: {
      type: Boolean,
      default: false,
    },
  },
  { _id: true }
);

const topicSchema = new mongoose.Schema(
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
    unit: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Unit",
      required: [true, "Unit is required"],
      index: true,
    },
    title: {
      type: String,
      required: [true, "Topic title is required"],
      trim: true,
      maxlength: [150, "Topic title cannot exceed 150 characters"],
    },
    notes: {
      type: String,
      trim: true,
      default: "",
      maxlength: [1000, "Notes cannot exceed 1000 characters"],
    },
    isCompleted: {
      type: Boolean,
      default: false,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    subtopics: {
      type: [subtopicSchema],
      default: [],
    },
    order: {
      type: Number,
      default: 1,
      min: 1,
    },
  },
  { timestamps: true }
);

topicSchema.index({ user: 1, subject: 1, unit: 1 });
topicSchema.index({ user: 1, subject: 1, isCompleted: 1 });

module.exports = mongoose.model("Topic", topicSchema);
