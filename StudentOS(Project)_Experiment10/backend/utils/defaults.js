const Habit = require("../models/Habit");

const DEFAULT_HABITS = [
  {
    name: "Daily Study",
    description: "Focused study session for core subjects",
    category: "Study",
    color: "#A78BFA",
    targetMinutes: 120,
    isDefault: true,
  },
  {
    name: "Reading",
    description: "Read textbooks, articles, or a book chapter",
    category: "Mindset",
    color: "#F472B6",
    targetMinutes: 25,
    isDefault: true,
  },
  {
    name: "Coding Practice",
    description: "Solve programming problems or work on projects",
    category: "Skill",
    color: "#34D399",
    targetMinutes: 45,
    isDefault: true,
  },
  {
    name: "Exercise",
    description: "Physical workout, walk, or stretching",
    category: "Health",
    color: "#FB923C",
    targetMinutes: 30,
    isDefault: true,
  },
  {
    name: "Revision",
    description: "Revise yesterday's completed syllabus topics",
    category: "Study",
    color: "#60A5FA",
    targetMinutes: 30,
    isDefault: true,
  },
];

const ensureDefaultHabitsForUser = async (userId) => {
  const existingCount = await Habit.countDocuments({ user: userId });
  if (existingCount > 0) return;

  await Habit.insertMany(
    DEFAULT_HABITS.map((habit) => ({
      ...habit,
      user: userId,
    }))
  );
};

module.exports = { DEFAULT_HABITS, ensureDefaultHabitsForUser };
