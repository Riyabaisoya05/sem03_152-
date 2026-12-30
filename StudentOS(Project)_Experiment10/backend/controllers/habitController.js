const Habit = require("../models/Habit");
const HabitLog = require("../models/HabitLog");
const { ensureDefaultHabitsForUser } = require("../utils/defaults");
const { formatDateKey, getStartOfWeek, calculateHabitStreak } = require("../utils/progress");

const getWeekDateKeys = (startDate) => {
  const keys = [];
  for (let i = 0; i < 7; i += 1) {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);
    keys.push(formatDateKey(d));
  }
  return keys;
};

const getHabits = async (req, res, next) => {
  try {
    await ensureDefaultHabitsForUser(req.user._id);

    const startOfWeek = getStartOfWeek(new Date());
    const weekKeys = getWeekDateKeys(startOfWeek);

    const [habits, logs] = await Promise.all([
      Habit.find({ user: req.user._id, isActive: true }).sort({ createdAt: 1 }),
      HabitLog.find({ user: req.user._id, completed: true }),
    ]);

    const logsByHabit = {};
    for (const log of logs) {
      const hKey = String(log.habit);
      if (!logsByHabit[hKey]) logsByHabit[hKey] = new Set();
      logsByHabit[hKey].add(log.date);
    }

    const enriched = habits.map((habit) => {
      const hKey = String(habit._id);
      const completedSet = logsByHabit[hKey] || new Set();
      const weekProgress = weekKeys.map((dateKey) => ({
        date: dateKey,
        completed: completedSet.has(dateKey),
      }));
      const completedThisWeek = weekProgress.filter((d) => d.completed).length;

      return {
        ...habit.toObject(),
        streak: calculateHabitStreak(completedSet),
        completedThisWeek,
        consistency: Math.round((completedThisWeek / 7) * 100),
        weekProgress,
        todayCompleted: completedSet.has(formatDateKey(new Date())),
      };
    });

    const totalPossible = habits.length * 7;
    const totalCompleted = enriched.reduce((sum, h) => sum + h.completedThisWeek, 0);

    // Overall daily study streak (any habit logged on a day counts)
    const allCompletedDates = new Set(logs.map((l) => l.date));
    const overallStreak = calculateHabitStreak(allCompletedDates);

    res.status(200).json({
      habits: enriched,
      weekDates: weekKeys,
      summary: {
        totalHabits: habits.length,
        completedThisWeek: totalCompleted,
        totalPossible,
        weeklyConsistency: totalPossible > 0 ? Math.round((totalCompleted / totalPossible) * 100) : 0,
        overallStreak,
      },
    });
  } catch (error) {
    next(error);
  }
};

const createHabit = async (req, res, next) => {
  try {
    const { name, description, category, color, targetMinutes } = req.body;
    if (!name?.trim()) {
      return res.status(400).json({ message: "Habit name is required." });
    }

    const habit = await Habit.create({
      user: req.user._id,
      name: name.trim(),
      description: description?.trim() || "",
      category: category || "Study",
      color: color || "#A78BFA",
      targetMinutes: Number(targetMinutes) >= 0 ? Number(targetMinutes) : 30,
      isDefault: false,
    });

    res.status(201).json({ message: "Habit created successfully.", habit });
  } catch (error) {
    next(error);
  }
};

const updateHabit = async (req, res, next) => {
  try {
    const { name, description, category, color, targetMinutes } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = name.trim();
    if (description !== undefined) updates.description = description.trim();
    if (category !== undefined) updates.category = category;
    if (color !== undefined) updates.color = color;
    if (targetMinutes !== undefined) updates.targetMinutes = Math.max(0, Number(targetMinutes) || 0);

    const habit = await Habit.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      updates,
      { returnDocument: "after", runValidators: true }
    );

    if (!habit) {
      return res.status(404).json({ message: "Habit not found." });
    }

    res.status(200).json({ message: "Habit updated successfully.", habit });
  } catch (error) {
    next(error);
  }
};

const deleteHabit = async (req, res, next) => {
  try {
    const habit = await Habit.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!habit) {
      return res.status(404).json({ message: "Habit not found." });
    }

    await HabitLog.deleteMany({ habit: habit._id, user: req.user._id });
    res.status(200).json({ message: "Habit deleted successfully." });
  } catch (error) {
    next(error);
  }
};

const toggleHabitLog = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { date, studyMinutes } = req.body;
    const dateKey = date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : formatDateKey(new Date());

    const habit = await Habit.findOne({ _id: id, user: req.user._id });
    if (!habit) {
      return res.status(404).json({ message: "Habit not found." });
    }

    const existing = await HabitLog.findOne({
      user: req.user._id,
      habit: habit._id,
      date: dateKey,
    });

    let log;
    if (existing) {
      existing.completed = !existing.completed;
      existing.studyMinutes = existing.completed
        ? Number(studyMinutes ?? habit.targetMinutes ?? 0)
        : 0;
      log = await existing.save();
    } else {
      log = await HabitLog.create({
        user: req.user._id,
        habit: habit._id,
        date: dateKey,
        completed: true,
        studyMinutes: Number(studyMinutes ?? habit.targetMinutes ?? 0),
      });
    }

    res.status(200).json({
      message: log.completed ? "Habit checked off!" : "Habit unchecked.",
      log,
    });
  } catch (error) {
    next(error);
  }
};

const getHabitLogs = async (req, res, next) => {
  try {
    const { from, to } = req.query;
    const filter = { user: req.user._id };
    if (from || to) {
      filter.date = {};
      if (from) filter.date.$gte = from;
      if (to) filter.date.$lte = to;
    }

    const logs = await HabitLog.find(filter)
      .populate("habit", "name color category targetMinutes")
      .sort({ date: -1 });

    res.status(200).json({ logs });
  } catch (error) {
    next(error);
  }
};

const logStudyHours = async (req, res, next) => {
  try {
    const { date, hours } = req.body;
    const parsedHours = Number(hours);
    if (Number.isNaN(parsedHours) || parsedHours < 0 || parsedHours > 18) {
      return res.status(400).json({ message: "Study hours must be between 0 and 18." });
    }

    const dateKey = date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : formatDateKey(new Date());
    await ensureDefaultHabitsForUser(req.user._id);

    let studyHabit = await Habit.findOne({ user: req.user._id, name: /study/i });
    if (!studyHabit) {
      studyHabit = await Habit.create({
        user: req.user._id,
        name: "Daily Study",
        description: "Focused study session for core subjects",
        category: "Study",
        color: "#A78BFA",
        targetMinutes: 120,
        isDefault: true,
      });
    }

    const minutes = Math.round(parsedHours * 60);
    const log = await HabitLog.findOneAndUpdate(
      { user: req.user._id, habit: studyHabit._id, date: dateKey },
      { completed: minutes > 0, studyMinutes: minutes },
      { upsert: true, returnDocument: "after" }
    );

    res.status(200).json({ message: "Study hours logged!", log });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getHabits,
  createHabit,
  updateHabit,
  deleteHabit,
  toggleHabitLog,
  getHabitLogs,
  logStudyHours,
};
