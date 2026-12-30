const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [80, "Name cannot exceed 80 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false,
    },
    course: {
      type: String,
      trim: true,
      default: "B.Tech Computer Science",
    },
    semester: {
      type: String,
      trim: true,
      default: "Semester 3",
    },
    college: {
      type: String,
      trim: true,
      default: "",
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [280, "Bio cannot exceed 280 characters"],
      default: "Focused on building consistency one study session at a time.",
    },
    dailyStudyGoal: {
      type: Number,
      default: 6,
      min: [0.5, "Daily study goal must be at least 0.5 hours"],
      max: [18, "Daily study goal cannot exceed 18 hours"],
    },
    avatarColor: {
      type: String,
      default: "#FBCFE8",
    },
  },
  { timestamps: true }
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
