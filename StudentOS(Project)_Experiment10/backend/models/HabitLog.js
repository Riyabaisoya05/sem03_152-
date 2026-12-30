const mongoose = require("mongoose");

const habitLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    habit: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Habit",
      required: [true, "Habit is required"],
      index: true,
    },
    date: {
      type: String,
      required: [true, "Date key (YYYY-MM-DD) is required"],
      match: [/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"],
    },
    completed: {
      type: Boolean,
      default: true,
    },
    studyMinutes: {
      type: Number,
      default: 0,
      min: [0, "Study minutes cannot be negative"],
      max: [1440, "Study minutes cannot exceed 1440"],
    },
  },
  { timestamps: true }
);

habitLogSchema.index({ user: 1, habit: 1, date: 1 }, { unique: true });
habitLogSchema.index({ user: 1, date: 1 });

module.exports = mongoose.model("HabitLog", habitLogSchema);
