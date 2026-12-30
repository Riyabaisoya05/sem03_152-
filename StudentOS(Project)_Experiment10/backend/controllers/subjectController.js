const Subject = require("../models/Subject");
const Unit = require("../models/Unit");
const Topic = require("../models/Topic");
const Task = require("../models/Task");
const Event = require("../models/Event");
const Revision = require("../models/Revision");
const QuizQuestion = require("../models/QuizQuestion");

const getSubjects = async (req, res, next) => {
  try {
    const [subjects, units, topics] = await Promise.all([
      Subject.find({ user: req.user._id }).sort({ createdAt: -1 }),
      Unit.find({ user: req.user._id }).select("subject"),
      Topic.find({ user: req.user._id }).select("subject isCompleted"),
    ]);

    const unitCounts = {};
    for (const u of units) {
      const key = String(u.subject);
      unitCounts[key] = (unitCounts[key] || 0) + 1;
    }

    const topicStats = {};
    for (const t of topics) {
      const key = String(t.subject);
      if (!topicStats[key]) topicStats[key] = { total: 0, completed: 0 };
      topicStats[key].total += 1;
      if (t.isCompleted) topicStats[key].completed += 1;
    }

    const enriched = subjects.map((sub) => {
      const key = String(sub._id);
      const tStat = topicStats[key] || { total: 0, completed: 0 };
      const completionPercentage =
        tStat.total > 0 ? Math.round((tStat.completed / tStat.total) * 100) : 0;

      return {
        ...sub.toObject(),
        totalUnits: unitCounts[key] || 0,
        totalTopics: tStat.total,
        completedTopics: tStat.completed,
        completionPercentage,
      };
    });

    res.status(200).json({ subjects: enriched });
  } catch (error) {
    next(error);
  }
};

const getSubjectById = async (req, res, next) => {
  try {
    const subject = await Subject.findOne({ _id: req.params.id, user: req.user._id });
    if (!subject) {
      return res.status(404).json({ message: "Subject not found." });
    }

    const [units, topics] = await Promise.all([
      Unit.find({ subject: subject._id, user: req.user._id }).sort({ order: 1, createdAt: 1 }),
      Topic.find({ subject: subject._id, user: req.user._id }).sort({ order: 1, createdAt: 1 }),
    ]);

    const totalTopics = topics.length;
    const completedTopics = topics.filter((t) => t.isCompleted).length;
    const completionPercentage =
      totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

    const unitsWithTopics = units.map((unit) => {
      const unitTopics = topics.filter((t) => String(t.unit) === String(unit._id));
      const unitCompleted = unitTopics.filter((t) => t.isCompleted).length;
      const unitProgress =
        unitTopics.length > 0 ? Math.round((unitCompleted / unitTopics.length) * 100) : 0;

      return {
        ...unit.toObject(),
        totalTopics: unitTopics.length,
        completedTopics: unitCompleted,
        completionPercentage: unitProgress,
        topics: unitTopics,
      };
    });

    res.status(200).json({
      subject: {
        ...subject.toObject(),
        totalUnits: units.length,
        totalTopics,
        completedTopics,
        completionPercentage,
      },
      units: unitsWithTopics,
    });
  } catch (error) {
    next(error);
  }
};

const createSubject = async (req, res, next) => {
  try {
    const { name, code, description, semester, teacherName, totalUnits, color } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Subject name is required." });
    }

    const subject = await Subject.create({
      user: req.user._id,
      name: name.trim(),
      code: code?.trim().toUpperCase() || "",
      description: description?.trim() || "",
      semester: semester?.trim() || req.user.semester || "Semester 3",
      teacherName: teacherName?.trim() || "",
      totalUnits: Number(totalUnits) || 0,
      color: color || "#A78BFA",
      completionPercentage: 0,
    });

    res.status(201).json({
      message: "Subject added successfully.",
      subject: { ...subject.toObject(), totalTopics: 0, completedTopics: 0 },
    });
  } catch (error) {
    next(error);
  }
};

const updateSubject = async (req, res, next) => {
  try {
    const { name, code, description, semester, teacherName, color } = req.body;
    const updates = {};
    if (name !== undefined) {
      if (!name.trim()) return res.status(400).json({ message: "Subject name cannot be empty." });
      updates.name = name.trim();
    }
    if (code !== undefined) updates.code = code.trim().toUpperCase();
    if (description !== undefined) updates.description = description.trim();
    if (semester !== undefined) updates.semester = semester.trim();
    if (teacherName !== undefined) updates.teacherName = teacherName.trim();
    if (color !== undefined) updates.color = color;

    const subject = await Subject.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      updates,
      { returnDocument: "after", runValidators: true }
    );

    if (!subject) {
      return res.status(404).json({ message: "Subject not found." });
    }

    res.status(200).json({ message: "Subject updated successfully.", subject });
  } catch (error) {
    next(error);
  }
};

const deleteSubject = async (req, res, next) => {
  try {
    const subject = await Subject.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!subject) {
      return res.status(404).json({ message: "Subject not found." });
    }

    await Promise.all([
      Unit.deleteMany({ subject: subject._id, user: req.user._id }),
      Topic.deleteMany({ subject: subject._id, user: req.user._id }),
      Revision.deleteMany({ subject: subject._id, user: req.user._id }),
      Task.updateMany({ subject: subject._id, user: req.user._id }, { $set: { subject: null } }),
      Event.updateMany({ subject: subject._id, user: req.user._id }, { $set: { subject: null } }),
      QuizQuestion.updateMany({ subject: subject._id, user: req.user._id }, { $set: { subject: null } }),
    ]);

    res.status(200).json({ message: "Subject and its syllabus deleted successfully." });
  } catch (error) {
    next(error);
  }
};

module.exports = { getSubjects, getSubjectById, createSubject, updateSubject, deleteSubject };
