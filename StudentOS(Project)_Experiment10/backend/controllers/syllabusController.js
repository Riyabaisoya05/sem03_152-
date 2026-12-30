const Subject = require("../models/Subject");
const Unit = require("../models/Unit");
const Topic = require("../models/Topic");
const { recalculateSubjectProgress } = require("../utils/progress");

// --- UNITS ---
const createUnit = async (req, res, next) => {
  try {
    const { subjectId, title, description, order } = req.body;
    if (!subjectId || !title?.trim()) {
      return res.status(400).json({ message: "Subject and unit title are required." });
    }

    const subject = await Subject.findOne({ _id: subjectId, user: req.user._id });
    if (!subject) {
      return res.status(404).json({ message: "Subject not found." });
    }

    const count = await Unit.countDocuments({ subject: subject._id, user: req.user._id });
    const unit = await Unit.create({
      user: req.user._id,
      subject: subject._id,
      title: title.trim(),
      description: description?.trim() || "",
      order: order ? Number(order) : count + 1,
    });

    await recalculateSubjectProgress(subject._id, req.user._id);

    res.status(201).json({
      message: "Unit added successfully.",
      unit: { ...unit.toObject(), topics: [], totalTopics: 0, completedTopics: 0, completionPercentage: 0 },
    });
  } catch (error) {
    next(error);
  }
};

const updateUnit = async (req, res, next) => {
  try {
    const { title, description, order } = req.body;
    const updates = {};
    if (title !== undefined) updates.title = title.trim();
    if (description !== undefined) updates.description = description.trim();
    if (order !== undefined) updates.order = Number(order);

    const unit = await Unit.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      updates,
      { returnDocument: "after", runValidators: true }
    );
    if (!unit) {
      return res.status(404).json({ message: "Unit not found." });
    }

    res.status(200).json({ message: "Unit updated successfully.", unit });
  } catch (error) {
    next(error);
  }
};

const deleteUnit = async (req, res, next) => {
  try {
    const unit = await Unit.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!unit) {
      return res.status(404).json({ message: "Unit not found." });
    }

    await Topic.deleteMany({ unit: unit._id, user: req.user._id });
    const completionPercentage = await recalculateSubjectProgress(unit.subject, req.user._id);

    res.status(200).json({
      message: "Unit and its topics deleted successfully.",
      completionPercentage,
    });
  } catch (error) {
    next(error);
  }
};

// --- TOPICS ---
const getTopicsBySubject = async (req, res, next) => {
  try {
    const { subjectId } = req.params;
    const { completed } = req.query;
    const filter = { subject: subjectId, user: req.user._id };
    if (completed === "true") filter.isCompleted = true;
    if (completed === "false") filter.isCompleted = false;

    const topics = await Topic.find(filter)
      .populate("unit", "title order")
      .sort({ order: 1, createdAt: 1 });

    res.status(200).json({ topics });
  } catch (error) {
    next(error);
  }
};

const createTopic = async (req, res, next) => {
  try {
    const { subjectId, unitId, title, notes, subtopics } = req.body;
    if (!subjectId || !unitId || !title?.trim()) {
      return res.status(400).json({ message: "Subject, unit, and topic title are required." });
    }

    const unit = await Unit.findOne({ _id: unitId, subject: subjectId, user: req.user._id });
    if (!unit) {
      return res.status(404).json({ message: "Unit not found in this subject." });
    }

    const count = await Topic.countDocuments({ unit: unit._id, user: req.user._id });
    const formattedSubtopics = Array.isArray(subtopics)
      ? subtopics
          .map((s) => (typeof s === "string" ? { title: s.trim(), isCompleted: false } : { title: s.title?.trim(), isCompleted: Boolean(s.isCompleted) }))
          .filter((s) => s.title)
      : [];

    const topic = await Topic.create({
      user: req.user._id,
      subject: unit.subject,
      unit: unit._id,
      title: title.trim(),
      notes: notes?.trim() || "",
      subtopics: formattedSubtopics,
      order: count + 1,
    });

    const completionPercentage = await recalculateSubjectProgress(unit.subject, req.user._id);

    res.status(201).json({
      message: "Topic added successfully.",
      topic,
      completionPercentage,
    });
  } catch (error) {
    next(error);
  }
};

const updateTopic = async (req, res, next) => {
  try {
    const topic = await Topic.findOne({ _id: req.params.id, user: req.user._id });
    if (!topic) {
      return res.status(404).json({ message: "Topic not found." });
    }

    const { title, notes, isCompleted, subtopics } = req.body;
    if (title !== undefined) topic.title = title.trim();
    if (notes !== undefined) topic.notes = notes.trim();
    if (isCompleted !== undefined) {
      topic.isCompleted = Boolean(isCompleted);
      topic.completedAt = topic.isCompleted ? new Date() : null;
    }
    if (Array.isArray(subtopics)) {
      topic.subtopics = subtopics
        .map((s) => ({ title: s.title?.trim(), isCompleted: Boolean(s.isCompleted) }))
        .filter((s) => s.title);
    }

    await topic.save();
    const completionPercentage = await recalculateSubjectProgress(topic.subject, req.user._id);

    res.status(200).json({ message: "Topic updated successfully.", topic, completionPercentage });
  } catch (error) {
    next(error);
  }
};

const toggleTopicCompletion = async (req, res, next) => {
  try {
    const topic = await Topic.findOne({ _id: req.params.id, user: req.user._id });
    if (!topic) {
      return res.status(404).json({ message: "Topic not found." });
    }

    topic.isCompleted = !topic.isCompleted;
    topic.completedAt = topic.isCompleted ? new Date() : null;
    await topic.save();

    const completionPercentage = await recalculateSubjectProgress(topic.subject, req.user._id);

    res.status(200).json({
      message: topic.isCompleted ? "Topic marked completed!" : "Topic marked incomplete.",
      topic,
      completionPercentage,
    });
  } catch (error) {
    next(error);
  }
};

const deleteTopic = async (req, res, next) => {
  try {
    const topic = await Topic.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!topic) {
      return res.status(404).json({ message: "Topic not found." });
    }

    const completionPercentage = await recalculateSubjectProgress(topic.subject, req.user._id);

    res.status(200).json({ message: "Topic deleted successfully.", completionPercentage });
  } catch (error) {
    next(error);
  }
};

// --- SUBTOPICS ---
const addSubtopic = async (req, res, next) => {
  try {
    const { title } = req.body;
    if (!title?.trim()) {
      return res.status(400).json({ message: "Subtopic title is required." });
    }

    const topic = await Topic.findOne({ _id: req.params.id, user: req.user._id });
    if (!topic) {
      return res.status(404).json({ message: "Topic not found." });
    }

    topic.subtopics.push({ title: title.trim(), isCompleted: false });
    await topic.save();

    res.status(201).json({ message: "Subtopic added.", topic });
  } catch (error) {
    next(error);
  }
};

const toggleSubtopic = async (req, res, next) => {
  try {
    const { id, subId } = req.params;
    const topic = await Topic.findOne({ _id: id, user: req.user._id });
    if (!topic) {
      return res.status(404).json({ message: "Topic not found." });
    }

    const subtopic = topic.subtopics.id(subId);
    if (!subtopic) {
      return res.status(404).json({ message: "Subtopic not found." });
    }

    subtopic.isCompleted = !subtopic.isCompleted;
    await topic.save();

    res.status(200).json({ message: "Subtopic updated.", topic });
  } catch (error) {
    next(error);
  }
};

const deleteSubtopic = async (req, res, next) => {
  try {
    const { id, subId } = req.params;
    const topic = await Topic.findOne({ _id: id, user: req.user._id });
    if (!topic) {
      return res.status(404).json({ message: "Topic not found." });
    }

    const subtopic = topic.subtopics.id(subId);
    if (!subtopic) {
      return res.status(404).json({ message: "Subtopic not found." });
    }

    subtopic.deleteOne();
    await topic.save();

    res.status(200).json({ message: "Subtopic deleted.", topic });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createUnit,
  updateUnit,
  deleteUnit,
  getTopicsBySubject,
  createTopic,
  updateTopic,
  toggleTopicCompletion,
  deleteTopic,
  addSubtopic,
  toggleSubtopic,
  deleteSubtopic,
};
