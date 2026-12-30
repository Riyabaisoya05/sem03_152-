const mongoose = require("mongoose");
const Task = require("../models/Task");
const Subject = require("../models/Subject");

const PRIORITY_WEIGHT = { High: 1, Medium: 2, Low: 3 };

const getTasks = async (req, res, next) => {
  try {
    const { status, priority, category, subject, search, sortBy } = req.query;
    const filter = { user: req.user._id };

    if (status && status !== "All") filter.status = status;
    if (priority && priority !== "All") filter.priority = priority;
    if (category && category !== "All") filter.category = category;
    if (subject && subject !== "All" && mongoose.Types.ObjectId.isValid(subject)) {
      filter.subject = subject;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [{ title: regex }, { description: regex }, { category: regex }];
    }

    let tasks = await Task.find(filter)
      .populate("subject", "name code color")
      .sort({ dueDate: 1, createdAt: -1 });

    if (sortBy === "priority") {
      tasks.sort((a, b) => {
        const diff = (PRIORITY_WEIGHT[a.priority] || 4) - (PRIORITY_WEIGHT[b.priority] || 4);
        return diff !== 0 ? diff : new Date(a.dueDate) - new Date(b.dueDate);
      });
    } else if (sortBy === "newest") {
      tasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sortBy === "deadlineDesc") {
      tasks.sort((a, b) => new Date(b.dueDate) - new Date(a.dueDate));
    }

    res.status(200).json({ tasks });
  } catch (error) {
    next(error);
  }
};

const createTask = async (req, res, next) => {
  try {
    const { title, description, category, customCategory, subject, priority, dueDate, status } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Task title is required." });
    }
    if (!dueDate) {
      return res.status(400).json({ message: "Due date is required." });
    }

    let validSubject = null;
    if (subject && mongoose.Types.ObjectId.isValid(subject)) {
      const found = await Subject.findOne({ _id: subject, user: req.user._id });
      if (!found) {
        return res.status(404).json({ message: "Selected subject not found." });
      }
      validSubject = found._id;
    }

    const taskStatus = status || "Pending";
    const task = await Task.create({
      user: req.user._id,
      title: title.trim(),
      description: description?.trim() || "",
      category: category || "Assignment",
      customCategory: customCategory?.trim() || "",
      subject: validSubject,
      priority: priority || "Medium",
      dueDate: new Date(dueDate),
      status: taskStatus,
      completedAt: taskStatus === "Completed" ? new Date() : null,
    });

    const populated = await Task.findById(task._id).populate("subject", "name code color");
    res.status(201).json({ message: "Task created successfully.", task: populated });
  } catch (error) {
    next(error);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const task = await Task.findOne({ _id: id, user: req.user._id });
    if (!task) {
      return res.status(404).json({ message: "Task not found." });
    }

    const { title, description, category, customCategory, subject, priority, dueDate, status } = req.body;

    if (title !== undefined) task.title = title.trim();
    if (description !== undefined) task.description = description.trim();
    if (category !== undefined) task.category = category;
    if (customCategory !== undefined) task.customCategory = customCategory.trim();
    if (priority !== undefined) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = new Date(dueDate);

    if (subject !== undefined) {
      if (!subject) {
        task.subject = null;
      } else if (mongoose.Types.ObjectId.isValid(subject)) {
        const found = await Subject.findOne({ _id: subject, user: req.user._id });
        if (!found) {
          return res.status(404).json({ message: "Selected subject not found." });
        }
        task.subject = found._id;
      }
    }

    if (status !== undefined) {
      const wasCompleted = task.status === "Completed";
      task.status = status;
      if (status === "Completed" && !wasCompleted) {
        task.completedAt = new Date();
      } else if (status !== "Completed") {
        task.completedAt = null;
      }
    }

    await task.save();
    const populated = await Task.findById(task._id).populate("subject", "name code color");

    res.status(200).json({ message: "Task updated successfully.", task: populated });
  } catch (error) {
    next(error);
  }
};

const toggleTaskStatus = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({ message: "Task not found." });
    }

    if (task.status === "Completed") {
      task.status = "Pending";
      task.completedAt = null;
    } else {
      task.status = "Completed";
      task.completedAt = new Date();
    }

    await task.save();
    const populated = await Task.findById(task._id).populate("subject", "name code color");

    res.status(200).json({
      message: task.status === "Completed" ? "Task marked as completed!" : "Task reopened.",
      task: populated,
    });
  } catch (error) {
    next(error);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    const deleted = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!deleted) {
      return res.status(404).json({ message: "Task not found." });
    }
    res.status(200).json({ message: "Task deleted successfully." });
  } catch (error) {
    next(error);
  }
};

module.exports = { getTasks, createTask, updateTask, toggleTaskStatus, deleteTask };
