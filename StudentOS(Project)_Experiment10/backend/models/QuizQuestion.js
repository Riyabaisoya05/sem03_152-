const mongoose = require("mongoose");

const quizQuestionSchema = new mongoose.Schema(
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
      default: null,
      index: true,
    },
    question: {
      type: String,
      required: [true, "Question text is required"],
      trim: true,
      maxlength: [400, "Question cannot exceed 400 characters"],
    },
    options: {
      type: [String],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length === 4 && arr.every((o) => typeof o === "string" && o.trim().length > 0),
        message: "Quiz question must have exactly 4 non-empty options",
      },
    },
    correctAnswer: {
      type: Number,
      required: [true, "Correct answer index is required"],
      min: 0,
      max: 3,
    },
    explanation: {
      type: String,
      trim: true,
      default: "",
      maxlength: [400, "Explanation cannot exceed 400 characters"],
    },
    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard"],
      default: "Medium",
    },
  },
  { timestamps: true }
);

quizQuestionSchema.index({ user: 1, subject: 1 });

module.exports = mongoose.model("QuizQuestion", quizQuestionSchema);
