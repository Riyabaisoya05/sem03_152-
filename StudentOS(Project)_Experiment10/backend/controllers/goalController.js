const Goal = require("../models/Goal");

const getGoals = async (req, res, next) => {
  try {
    const { category, status } = req.query;
    const filter = { user: req.user._id };
    if (category && category !== "All") filter.category = category;
    if (status && status !== "All") filter.status = status;

    const goals = await Goal.find(filter).sort({ status: 1, targetDate: 1 });
    res.status(200).json({ goals });
  } catch (error) {
    next(error);
  }
};

const createGoal = async (req, res, next) => {
  try {
    const { title, description, category, startDate, targetDate, progress, status } = req.body;
    if (!title?.trim() || !targetDate) {
      return res.status(400).json({ message: "Goal title and target date are required." });
    }

    const numericProgress = Math.min(100, Math.max(0, Number(progress) || 0));
    let resolvedStatus = status || "Not Started";
    if (numericProgress === 100) resolvedStatus = "Completed";
    else if (numericProgress > 0 && resolvedStatus === "Not Started") resolvedStatus = "In Progress";

    const goal = await Goal.create({
      user: req.user._id,
      title: title.trim(),
      description: description?.trim() || "",
      category: category || "Academic Goals",
      startDate: startDate ? new Date(startDate) : new Date(),
      targetDate: new Date(targetDate),
      progress: resolvedStatus === "Completed" ? 100 : numericProgress,
      status: resolvedStatus,
      completedAt: resolvedStatus === "Completed" ? new Date() : null,
    });

    res.status(201).json({ message: "Goal created successfully.", goal });
  } catch (error) {
    next(error);
  }
};

const updateGoal = async (req, res, next) => {
  try {
    const goal = await Goal.findOne({ _id: req.params.id, user: req.user._id });
    if (!goal) {
      return res.status(404).json({ message: "Goal not found." });
    }

    const { title, description, category, startDate, targetDate, progress, status } = req.body;
    if (title !== undefined) goal.title = title.trim();
    if (description !== undefined) goal.description = description.trim();
    if (category !== undefined) goal.category = category;
    if (startDate !== undefined) goal.startDate = new Date(startDate);
    if (targetDate !== undefined) goal.targetDate = new Date(targetDate);

    if (progress !== undefined) {
      const p = Math.min(100, Math.max(0, Number(progress) || 0));
      goal.progress = p;
      if (p === 100) {
        goal.status = "Completed";
        goal.completedAt = goal.completedAt || new Date();
      } else if (p > 0) {
        goal.status = status === "Completed" ? "Completed" : "In Progress";
        if (goal.status !== "Completed") goal.completedAt = null;
      } else {
        goal.status = status || "Not Started";
        goal.completedAt = null;
      }
    }

    if (status !== undefined) {
      goal.status = status;
      if (status === "Completed") {
        goal.progress = 100;
        goal.completedAt = goal.completedAt || new Date();
      } else {
        goal.completedAt = null;
        if (goal.progress === 100 && status !== "Completed") {
          goal.progress = 50;
        }
      }
    }

    await goal.save();
    res.status(200).json({ message: "Goal updated successfully.", goal });
  } catch (error) {
    next(error);
  }
};

const deleteGoal = async (req, res, next) => {
  try {
    const deleted = await Goal.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!deleted) {
      return res.status(404).json({ message: "Goal not found." });
    }
    res.status(200).json({ message: "Goal deleted successfully." });
  } catch (error) {
    next(error);
  }
};

module.exports = { getGoals, createGoal, updateGoal, deleteGoal };
