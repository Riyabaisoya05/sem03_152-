const Subject = require("../models/Subject");
const Unit = require("../models/Unit");
const Topic = require("../models/Topic");

const recalculateSubjectProgress = async (subjectId, userId) => {
  if (!subjectId) return 0;

  const [unitCount, totalTopics, completedTopics] = await Promise.all([
    Unit.countDocuments({ subject: subjectId, user: userId }),
    Topic.countDocuments({ subject: subjectId, user: userId }),
    Topic.countDocuments({ subject: subjectId, user: userId, isCompleted: true }),
  ]);

  const completionPercentage =
    totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

  await Subject.findOneAndUpdate(
    { _id: subjectId, user: userId },
    {
      completionPercentage,
      ...(unitCount >= 0 ? { totalUnits: unitCount } : {}),
    },
    { returnDocument: "after" }
  );

  return completionPercentage;
};

const formatDateKey = (date = new Date()) => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getStartOfWeek = (date = new Date()) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day; // Monday as start of week
  d.setDate(d.getDate() + diff);
  return d;
};

const getLastNDates = (n = 7, endDate = new Date()) => {
  const dates = [];
  const end = new Date(endDate);
  end.setHours(0, 0, 0, 0);
  for (let i = n - 1; i >= 0; i -= 1) {
    const d = new Date(end);
    d.setDate(end.getDate() - i);
    dates.push(d);
  }
  return dates;
};

const calculateHabitStreak = (dateKeysSet) => {
  let streak = 0;
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);

  // Allow streak to continue if today isn't logged yet but yesterday is
  if (!dateKeysSet.has(formatDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  while (dateKeysSet.has(formatDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
};

module.exports = {
  recalculateSubjectProgress,
  formatDateKey,
  getStartOfWeek,
  getLastNDates,
  calculateHabitStreak,
};
