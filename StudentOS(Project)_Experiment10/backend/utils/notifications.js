const Notification = require("../models/Notification");
const Task = require("../models/Task");
const Event = require("../models/Event");
const Goal = require("../models/Goal");
const { formatDateKey } = require("./progress");

const upsertNotification = async ({ userId, title, message, type, relatedId, dedupeKey }) => {
  try {
    await Notification.findOneAndUpdate(
      { user: userId, dedupeKey },
      {
        $setOnInsert: {
          user: userId,
          title,
          message,
          type,
          relatedId,
          dedupeKey,
          isRead: false,
        },
      },
      { upsert: true, returnDocument: "after" }
    );
  } catch (error) {
    // Ignore duplicate key race conditions cleanly
    if (error.code !== 11000) {
      throw error;
    }
  }
};

const syncUserNotifications = async (userId) => {
  const now = new Date();
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);

  const threeDaysLater = new Date(startOfToday);
  threeDaysLater.setDate(startOfToday.getDate() + 3);

  const sevenDaysLater = new Date(startOfToday);
  sevenDaysLater.setDate(startOfToday.getDate() + 7);

  const todayKey = formatDateKey(startOfToday);

  const [pendingTasks, upcomingEvents, activeGoals] = await Promise.all([
    Task.find({ user: userId, status: { $ne: "Completed" } }).select("title dueDate priority"),
    Event.find({
      user: userId,
      isCompleted: false,
      date: { $gte: startOfToday, $lte: sevenDaysLater },
    }).select("title type date"),
    Goal.find({
      user: userId,
      status: { $ne: "Completed" },
      targetDate: { $gte: startOfToday, $lte: sevenDaysLater },
    }).select("title targetDate progress"),
  ]);

  const ops = [];

  for (const task of pendingTasks) {
    const due = new Date(task.dueDate);
    if (due < startOfToday) {
      ops.push(
        upsertNotification({
          userId,
          title: "Overdue Task",
          message: `"${task.title}" is past its deadline. Mark it done or reschedule it.`,
          type: "overdue",
          relatedId: task._id,
          dedupeKey: `overdue_task_${task._id}_${todayKey}`,
        })
      );
    } else if (due <= threeDaysLater) {
      const daysLeft = Math.ceil((due - startOfToday) / (1000 * 60 * 60 * 24));
      ops.push(
        upsertNotification({
          userId,
          title: "Upcoming Task Deadline",
          message: `"${task.title}" is due ${daysLeft <= 0 ? "today" : `in ${daysLeft} day${daysLeft === 1 ? "" : "s"}`}.`,
          type: "deadline",
          relatedId: task._id,
          dedupeKey: `deadline_task_${task._id}_${todayKey}`,
        })
      );
    }
  }

  for (const event of upcomingEvents) {
    const eventDate = new Date(event.date);
    const daysLeft = Math.max(0, Math.ceil((eventDate - startOfToday) / (1000 * 60 * 60 * 24)));
    if (event.type === "Exam") {
      ops.push(
        upsertNotification({
          userId,
          title: "Upcoming Examination",
          message: `${event.title} is ${daysLeft === 0 ? "today" : `in ${daysLeft} day${daysLeft === 1 ? "" : "s"}`}. Stay focused on revision!`,
          type: "exam",
          relatedId: event._id,
          dedupeKey: `exam_${event._id}_${todayKey}`,
        })
      );
    } else if (event.type === "Deadline" && daysLeft <= 2) {
      ops.push(
        upsertNotification({
          userId,
          title: "Urgent Deadline",
          message: `${event.title} is due ${daysLeft === 0 ? "today" : `in ${daysLeft} day${daysLeft === 1 ? "" : "s"}`}.`,
          type: "deadline",
          relatedId: event._id,
          dedupeKey: `deadline_event_${event._id}_${todayKey}`,
        })
      );
    }
  }

  for (const goal of activeGoals) {
    const daysLeft = Math.max(0, Math.ceil((new Date(goal.targetDate) - startOfToday) / (1000 * 60 * 60 * 24)));
    ops.push(
      upsertNotification({
        userId,
        title: "Goal Deadline Approaching",
        message: `"${goal.title}" (${goal.progress}% done) target is ${daysLeft === 0 ? "today" : `in ${daysLeft} day${daysLeft === 1 ? "" : "s"}`}.`,
        type: "goal",
        relatedId: goal._id,
        dedupeKey: `goal_${goal._id}_${todayKey}`,
      })
    );
  }

  await Promise.all(ops);
};

module.exports = { syncUserNotifications };
