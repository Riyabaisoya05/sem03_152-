const Task = require("../models/Task");
const Subject = require("../models/Subject");
const Topic = require("../models/Topic");
const Event = require("../models/Event");
const Habit = require("../models/Habit");
const HabitLog = require("../models/HabitLog");
const Goal = require("../models/Goal");
const Revision = require("../models/Revision");
const { formatDateKey, getLastNDates, calculateHabitStreak } = require("../utils/progress");
const { syncUserNotifications } = require("../utils/notifications");

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const MOTIVATIONAL_QUOTES = [
  { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
  { text: "Small daily improvements over time lead to stunning results.", author: "Robin Sharma" },
  { text: "Success is the sum of small efforts, repeated day in and day out.", author: "Robert Collier" },
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "Focus on being productive instead of busy.", author: "Tim Ferriss" },
  { text: "Discipline is choosing between what you want now and what you want most.", author: "Abraham Lincoln" },
  { text: "Your future is created by what you do today, not tomorrow.", author: "Robert Kiyosaki" },
];

const getDashboardData = async (req, res, next) => {
  try {
    const userId = req.user._id;
    await syncUserNotifications(userId);

    const last7Dates = getLastNDates(7);
    const last7Keys = last7Dates.map((d) => formatDateKey(d));
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [tasks, subjects, topics, events, habitLogs, revisions, goals] = await Promise.all([
      Task.find({ user: userId }).populate("subject", "name code color").sort({ dueDate: 1 }),
      Subject.find({ user: userId }).sort({ createdAt: 1 }),
      Topic.find({ user: userId }).select("subject isCompleted"),
      Event.find({ user: userId, date: { $gte: startOfToday } })
        .populate("subject", "name code color")
        .sort({ date: 1, time: 1 })
        .limit(5),
      HabitLog.find({ user: userId, completed: true }),
      Revision.find({ user: userId, status: "Completed" }).select("completedAt durationMinutes"),
      Goal.find({ user: userId }).select("status progress"),
    ]);

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === "Completed").length;
    const pendingTasks = totalTasks - completedTasks;

    // Subject progress computed dynamically from Topics
    const topicMap = {};
    for (const topic of topics) {
      const key = String(topic.subject);
      if (!topicMap[key]) topicMap[key] = { total: 0, completed: 0 };
      topicMap[key].total += 1;
      if (topic.isCompleted) topicMap[key].completed += 1;
    }

    const totalTopicsAll = topics.length;
    const completedTopicsAll = topics.filter((t) => t.isCompleted).length;
    const overallSyllabusProgress =
      totalTopicsAll > 0 ? Math.round((completedTopicsAll / totalTopicsAll) * 100) : 0;

    const subjectProgress = subjects.map((sub) => {
      const stat = topicMap[String(sub._id)] || { total: 0, completed: 0 };
      const progress = stat.total > 0 ? Math.round((stat.completed / stat.total) * 100) : 0;
      return {
        _id: sub._id,
        name: sub.name,
        code: sub.code,
        color: sub.color,
        progress,
        completedTopics: stat.completed,
        totalTopics: stat.total,
      };
    });

    // Weekly study activity (minutes -> hours) from HabitLog + completed Revisions
    const minutesByDate = {};
    for (const key of last7Keys) minutesByDate[key] = 0;

    const allHabitDates = new Set();
    for (const log of habitLogs) {
      allHabitDates.add(log.date);
      if (minutesByDate[log.date] !== undefined) {
        minutesByDate[log.date] += log.studyMinutes || 0;
      }
    }

    for (const rev of revisions) {
      if (rev.completedAt) {
        const revKey = formatDateKey(rev.completedAt);
        if (minutesByDate[revKey] !== undefined) {
          minutesByDate[revKey] += rev.durationMinutes || 0;
        }
      }
    }

    const weeklyStudyActivity = last7Dates.map((d) => {
      const key = formatDateKey(d);
      return {
        date: key,
        day: DAY_LABELS[d.getDay()],
        hours: Number((minutesByDate[key] / 60).toFixed(1)),
      };
    });

    const todayKey = formatDateKey(new Date());
    const todayStudyHours = Number(((minutesByDate[todayKey] || 0) / 60).toFixed(1));
    const currentStreak = calculateHabitStreak(allHabitDates);

    // Prioritize incomplete tasks, then recently completed for Today's Tasks panel
    const todaysTasks = [
      ...tasks.filter((t) => t.status !== "Completed"),
      ...tasks.filter((t) => t.status === "Completed"),
    ].slice(0, 6);

    const quoteIndex = new Date().getDate() % MOTIVATIONAL_QUOTES.length;
    const dailyQuote = MOTIVATIONAL_QUOTES[quoteIndex];

    const weekStrip = last7Dates.map((d) => ({
      day: DAY_LABELS[d.getDay()].slice(0, 1),
      date: formatDateKey(d),
      active: allHabitDates.has(formatDateKey(d)),
      isToday: formatDateKey(d) === todayKey,
    }));

    res.status(200).json({
      stats: {
        totalTasks,
        completedTasks,
        pendingTasks,
        totalSubjects: subjects.length,
        overallSyllabusProgress,
        currentStreak,
        todayStudyHours,
        activeGoals: goals.filter((g) => g.status !== "Completed").length,
      },
      todaysTasks,
      subjectProgress,
      weeklyStudyActivity,
      upcomingDeadlines: events,
      weekStrip,
      dailyQuote,
    });
  } catch (error) {
    next(error);
  }
};

const getAnalyticsData = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const last7Dates = getLastNDates(7);
    const last7Keys = last7Dates.map((d) => formatDateKey(d));
    const last14Dates = getLastNDates(14);

    const [tasks, subjects, topics, habits, habitLogs, revisions] = await Promise.all([
      Task.find({ user: userId }).select("status completedAt createdAt priority category dueDate"),
      Subject.find({ user: userId }).select("name code color"),
      Topic.find({ user: userId }).select("subject isCompleted"),
      Habit.find({ user: userId, isActive: true }).select("name color targetMinutes"),
      HabitLog.find({ user: userId, completed: true }).select("habit date studyMinutes"),
      Revision.find({ user: userId, status: "Completed" }).select("completedAt durationMinutes"),
    ]);

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === "Completed").length;
    const pendingTasks = tasks.filter((t) => t.status === "Pending").length;
    const inProgressTasks = tasks.filter((t) => t.status === "In Progress").length;
    const taskCompletionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    // 1. Weekly Productivity (tasks completed + study hours per day for last 7 days)
    const tasksDoneByDate = {};
    const studyMinByDate = {};
    for (const d of last14Dates) {
      const key = formatDateKey(d);
      tasksDoneByDate[key] = 0;
      studyMinByDate[key] = 0;
    }

    for (const task of tasks) {
      if (task.status === "Completed" && task.completedAt) {
        const key = formatDateKey(task.completedAt);
        if (tasksDoneByDate[key] !== undefined) tasksDoneByDate[key] += 1;
      }
    }

    for (const log of habitLogs) {
      if (studyMinByDate[log.date] !== undefined) {
        studyMinByDate[log.date] += log.studyMinutes || 0;
      }
    }

    for (const rev of revisions) {
      if (rev.completedAt) {
        const key = formatDateKey(rev.completedAt);
        if (studyMinByDate[key] !== undefined) {
          studyMinByDate[key] += rev.durationMinutes || 0;
        }
      }
    }

    const weeklyProductivity = last7Dates.map((d) => {
      const key = formatDateKey(d);
      return {
        date: key,
        day: DAY_LABELS[d.getDay()],
        tasksCompleted: tasksDoneByDate[key] || 0,
        hours: Number(((studyMinByDate[key] || 0) / 60).toFixed(1)),
      };
    });

    const studyHoursTrend = last14Dates.map((d) => {
      const key = formatDateKey(d);
      return {
        date: key.slice(5),
        hours: Number(((studyMinByDate[key] || 0) / 60).toFixed(1)),
      };
    });

    const totalWeeklyHours = weeklyProductivity.reduce((sum, item) => sum + item.hours, 0);
    const averageStudyHours = Number((totalWeeklyHours / 7).toFixed(1));

    let mostProductiveDay = "No data yet";
    let bestScore = 0;
    for (const item of weeklyProductivity) {
      const score = item.hours + item.tasksCompleted * 0.75;
      if (score > bestScore) {
        bestScore = score;
        mostProductiveDay = item.day;
      }
    }

    // 2. Task status pie chart
    const taskStatusDistribution = [
      { name: "Completed", value: completedTasks, color: "#6EE7B7" },
      { name: "In Progress", value: inProgressTasks, color: "#A78BFA" },
      { name: "Pending", value: pendingTasks, color: "#FBCFE8" },
    ].filter((item) => item.value > 0);

    // 3. Subject-wise progress chart
    const topicMap = {};
    for (const topic of topics) {
      const key = String(topic.subject);
      if (!topicMap[key]) topicMap[key] = { total: 0, completed: 0 };
      topicMap[key].total += 1;
      if (topic.isCompleted) topicMap[key].completed += 1;
    }

    const totalTopics = topics.length;
    const completedTopics = topics.filter((t) => t.isCompleted).length;
    const overallSyllabusProgress = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

    const subjectWiseProgress = subjects.map((sub) => {
      const stat = topicMap[String(sub._id)] || { total: 0, completed: 0 };
      return {
        name: sub.name.length > 18 ? `${sub.name.slice(0, 16)}…` : sub.name,
        fullName: sub.name,
        progress: stat.total > 0 ? Math.round((stat.completed / stat.total) * 100) : 0,
        completed: stat.completed,
        total: stat.total,
        color: sub.color || "#A78BFA",
      };
    });

    // 4. Habit consistency chart (last 7 days per habit)
    const last7Set = new Set(last7Keys);
    const habitLogCount = {};
    for (const log of habitLogs) {
      if (last7Set.has(log.date)) {
        const key = String(log.habit);
        habitLogCount[key] = (habitLogCount[key] || 0) + 1;
      }
    }

    const habitConsistency = habits.map((habit) => {
      const count = habitLogCount[String(habit._id)] || 0;
      return {
        name: habit.name.length > 16 ? `${habit.name.slice(0, 14)}…` : habit.name,
        fullName: habit.name,
        consistency: Math.round((count / 7) * 100),
        daysCompleted: count,
        color: habit.color || "#A78BFA",
      };
    });

    res.status(200).json({
      summary: {
        totalTasks,
        completedTasks,
        pendingTasks: pendingTasks + inProgressTasks,
        taskCompletionRate,
        averageStudyHours,
        totalWeeklyHours: Number(totalWeeklyHours.toFixed(1)),
        mostProductiveDay,
        overallSyllabusProgress,
      },
      weeklyProductivity,
      taskStatusDistribution,
      subjectWiseProgress,
      habitConsistency,
      studyHoursTrend,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardData, getAnalyticsData };
