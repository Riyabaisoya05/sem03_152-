const mongoose = require("mongoose");
const Event = require("../models/Event");
const Subject = require("../models/Subject");

const getEvents = async (req, res, next) => {
  try {
    const { month, year, type } = req.query;
    const filter = { user: req.user._id };

    if (type && type !== "All") filter.type = type;

    if (month !== undefined && year !== undefined) {
      const m = Number(month); // 0-indexed (0 = Jan)
      const y = Number(year);
      if (!Number.isNaN(m) && !Number.isNaN(y)) {
        const start = new Date(y, m, 1, 0, 0, 0, 0);
        const end = new Date(y, m + 1, 0, 23, 59, 59, 999);
        filter.date = { $gte: start, $lte: end };
      }
    }

    const events = await Event.find(filter)
      .populate("subject", "name code color")
      .sort({ date: 1, time: 1 });

    res.status(200).json({ events });
  } catch (error) {
    next(error);
  }
};

const createEvent = async (req, res, next) => {
  try {
    const { title, description, type, subject, date, time } = req.body;
    if (!title?.trim() || !date) {
      return res.status(400).json({ message: "Event title and date are required." });
    }

    let validSubject = null;
    if (subject && mongoose.Types.ObjectId.isValid(subject)) {
      const found = await Subject.findOne({ _id: subject, user: req.user._id });
      if (!found) return res.status(404).json({ message: "Selected subject not found." });
      validSubject = found._id;
    }

    const event = await Event.create({
      user: req.user._id,
      title: title.trim(),
      description: description?.trim() || "",
      type: type || "Event",
      subject: validSubject,
      date: new Date(date),
      time: time || "09:00",
    });

    const populated = await Event.findById(event._id).populate("subject", "name code color");
    res.status(201).json({ message: "Event added to calendar.", event: populated });
  } catch (error) {
    next(error);
  }
};

const updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findOne({ _id: req.params.id, user: req.user._id });
    if (!event) {
      return res.status(404).json({ message: "Event not found." });
    }

    const { title, description, type, subject, date, time, isCompleted } = req.body;
    if (title !== undefined) event.title = title.trim();
    if (description !== undefined) event.description = description.trim();
    if (type !== undefined) event.type = type;
    if (date !== undefined) event.date = new Date(date);
    if (time !== undefined) event.time = time;
    if (isCompleted !== undefined) event.isCompleted = Boolean(isCompleted);
    if (subject !== undefined) {
      if (!subject) {
        event.subject = null;
      } else if (mongoose.Types.ObjectId.isValid(subject)) {
        const found = await Subject.findOne({ _id: subject, user: req.user._id });
        if (!found) return res.status(404).json({ message: "Selected subject not found." });
        event.subject = found._id;
      }
    }

    await event.save();
    const populated = await Event.findById(event._id).populate("subject", "name code color");

    res.status(200).json({ message: "Event updated successfully.", event: populated });
  } catch (error) {
    next(error);
  }
};

const deleteEvent = async (req, res, next) => {
  try {
    const deleted = await Event.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!deleted) {
      return res.status(404).json({ message: "Event not found." });
    }
    res.status(200).json({ message: "Event deleted successfully." });
  } catch (error) {
    next(error);
  }
};

module.exports = { getEvents, createEvent, updateEvent, deleteEvent };
