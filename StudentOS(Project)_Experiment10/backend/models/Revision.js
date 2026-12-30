const mongoose = require("mongoose");

const revisionTopicSchema = new mongoose.Schema(
  {
    topic: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Topic",
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    unitTitle: {
      type: String,
      default: "",
    },
    reviewed: {
      type: Boolean,
      default: false,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  { _id: false }
);

const revisionSchema = new mongoose.Schema(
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
    topics: {
      type: [revisionTopicSchema],
      default: [],
    },
    totalTopics: {
      type: Number,
      default: 0,
      min: 0,
    },
    reviewedCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: ["In Progress", "Completed"],
      default: "In Progress",
    },
    durationMinutes: {
      type: Number,
      default: 20,
      min: 0,
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

revisionSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("Revision", revisionSchema);
