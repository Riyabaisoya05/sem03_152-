const mongoose = require("mongoose");
const Revision = require("../models/Revision");
const Subject = require("../models/Subject");
const Topic = require("../models/Topic");

const shuffleArray = (arr) => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const getRevisions = async (req, res, next) => {
  try {
    const revisions = await Revision.find({ user: req.user._id })
      .populate("subject", "name code color")
      .sort({ createdAt: -1 })
      .limit(30);

    const totalSessions = revisions.length;
    const completedSessions = revisions.filter((r) => r.status === "Completed").length;
    const totalTopicsReviewed = revisions.reduce((sum, r) => sum + (r.reviewedCount || 0), 0);
    const totalMinutes = revisions
      .filter((r) => r.status === "Completed")
      .reduce((sum, r) => sum + (r.durationMinutes || 0), 0);

    res.status(200).json({
      revisions,
      stats: {
        totalSessions,
        completedSessions,
        totalTopicsReviewed,
        totalMinutes,
      },
    });
  } catch (error) {
    next(error);
  }
};

const generateRevisionSession = async (req, res, next) => {
  try {
    const { subjectId, count = 5, durationMinutes = 20 } = req.body;
    if (!subjectId || !mongoose.Types.ObjectId.isValid(subjectId)) {
      return res.status(400).json({ message: "Please select a valid subject." });
    }

    const subject = await Subject.findOne({ _id: subjectId, user: req.user._id });
    if (!subject) {
      return res.status(404).json({ message: "Subject not found." });
    }

    const completedTopics = await Topic.find({
      user: req.user._id,
      subject: subject._id,
      isCompleted: true,
    }).populate("unit", "title");

    if (completedTopics.length === 0) {
      return res.status(400).json({
        message: "No completed topics found for this subject yet. Complete some topics in the Syllabus Tracker first!",
      });
    }

    const desiredCount = Math.min(completedTopics.length, Math.max(1, Number(count) || 5));
    const selected = shuffleArray(completedTopics).slice(0, desiredCount);

    const revision = await Revision.create({
      user: req.user._id,
      subject: subject._id,
      topics: selected.map((topic) => ({
        topic: topic._id,
        title: topic.title,
        unitTitle: topic.unit?.title || "General",
        reviewed: false,
        reviewedAt: null,
      })),
      totalTopics: selected.length,
      reviewedCount: 0,
      status: "In Progress",
      durationMinutes: Number(durationMinutes) || 20,
    });

    const populated = await Revision.findById(revision._id).populate("subject", "name code color");
    res.status(201).json({ message: "Smart revision session created!", revision: populated });
  } catch (error) {
    next(error);
  }
};

const updateRevisionProgress = async (req, res, next) => {
  try {
    const revision = await Revision.findOne({ _id: req.params.id, user: req.user._id });
    if (!revision) {
      return res.status(404).json({ message: "Revision session not found." });
    }

    const { topicId, reviewed, completeAll, notes, durationMinutes } = req.body;

    if (completeAll) {
      const now = new Date();
      revision.topics = revision.topics.map((t) => ({
        ...t.toObject(),
        reviewed: true,
        reviewedAt: t.reviewedAt || now,
      }));
      revision.reviewedCount = revision.topics.length;
      revision.status = "Completed";
      revision.completedAt = now;
    } else if (topicId) {
      const target = revision.topics.find((t) => String(t.topic) === String(topicId));
      if (target) {
        target.reviewed = reviewed !== undefined ? Boolean(reviewed) : !target.reviewed;
        target.reviewedAt = target.reviewed ? new Date() : null;
      }
      revision.reviewedCount = revision.topics.filter((t) => t.reviewed).length;
      if (revision.reviewedCount === revision.totalTopics && revision.totalTopics > 0) {
        revision.status = "Completed";
        revision.completedAt = revision.completedAt || new Date();
      } else {
        revision.status = "In Progress";
        revision.completedAt = null;
      }
    }

    if (notes !== undefined) revision.notes = notes.trim();
    if (durationMinutes !== undefined) revision.durationMinutes = Math.max(0, Number(durationMinutes) || 0);

    await revision.save();
    const populated = await Revision.findById(revision._id).populate("subject", "name code color");

    res.status(200).json({
      message: revision.status === "Completed" ? "Revision session completed! Great work!" : "Revision progress saved.",
      revision: populated,
    });
  } catch (error) {
    next(error);
  }
};

const deleteRevision = async (req, res, next) => {
  try {
    const deleted = await Revision.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!deleted) {
      return res.status(404).json({ message: "Revision session not found." });
    }
    res.status(200).json({ message: "Revision session deleted." });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getRevisions,
  generateRevisionSession,
  updateRevisionProgress,
  deleteRevision,
};
