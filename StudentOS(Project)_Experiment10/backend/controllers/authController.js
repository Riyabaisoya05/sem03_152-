const User = require("../models/User");
const { generateToken } = require("../utils/jwt");
const { ensureDefaultHabitsForUser } = require("../utils/defaults");

const formatUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  course: user.course,
  semester: user.semester,
  college: user.college,
  bio: user.bio,
  dailyStudyGoal: user.dailyStudyGoal,
  avatarColor: user.avatarColor,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const register = async (req, res, next) => {
  try {
    const { name, email, password, confirmPassword, course, semester, college } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Full name, email, and password are required." });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long." });
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({ message: "Passwords do not match." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      course: course?.trim() || "B.Tech Computer Science",
      semester: semester?.trim() || "Semester 3",
      college: college?.trim() || "",
    });

    await ensureDefaultHabitsForUser(user._id);

    res.status(201).json({
      message: "Account created successfully!",
      token: generateToken(user._id),
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    await ensureDefaultHabitsForUser(user._id);

    res.status(200).json({
      message: "Welcome back!",
      token: generateToken(user._id),
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res) => {
  res.status(200).json({ user: formatUser(req.user) });
};

const updateProfile = async (req, res, next) => {
  try {
    const { name, course, semester, college, bio, dailyStudyGoal, avatarColor } = req.body;

    const updates = {};
    if (name !== undefined) {
      if (!name.trim() || name.trim().length < 2) {
        return res.status(400).json({ message: "Name must be at least 2 characters." });
      }
      updates.name = name.trim();
    }
    if (course !== undefined) updates.course = course.trim();
    if (semester !== undefined) updates.semester = semester.trim();
    if (college !== undefined) updates.college = college.trim();
    if (bio !== undefined) updates.bio = bio.trim();
    if (dailyStudyGoal !== undefined) {
      const parsed = Number(dailyStudyGoal);
      if (Number.isNaN(parsed) || parsed < 0.5 || parsed > 18) {
        return res.status(400).json({ message: "Daily study goal must be between 0.5 and 18 hours." });
      }
      updates.dailyStudyGoal = parsed;
    }
    if (avatarColor !== undefined) updates.avatarColor = avatarColor;

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      returnDocument: "after",
      runValidators: true,
    }).select("-password");

    res.status(200).json({
      message: "Profile updated successfully.",
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Current password and new password are required." });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters." });
    }

    if (confirmPassword !== undefined && newPassword !== confirmPassword) {
      return res.status(400).json({ message: "New passwords do not match." });
    }

    const user = await User.findById(req.user._id).select("+password");
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ message: "Current password is incorrect." });
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({ message: "Password changed successfully." });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getMe, updateProfile, changePassword };
