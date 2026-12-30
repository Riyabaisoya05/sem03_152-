const mongoose = require("mongoose");

const habitSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, "Habit name is required"],
      trim: true,
      maxlength: [80, "Habit name cannot exceed 80 characters"],
    },
    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: [250, "Description cannot exceed 250 characters"],
    },
    category: {
      type: String,
      enum: ["Study", "Health", "Skill", "Mindset", "Personal"],
      default: "Study",
    },
    color: {
      type: String,
      default: "#A78BFA",
    },
    targetMinutes: {
      type: Number,
      default: 30,
      min: [0, "Target minutes cannot be negative"],
      max: [720, "Target minutes cannot exceed 720"],
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

habitSchema.index({ user: 1, name: 1 });

module.exports = mongoose.model("Habit", habitSchema);
