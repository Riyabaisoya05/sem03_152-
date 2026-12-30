const mongoose = require("mongoose");
const QuizQuestion = require("../models/QuizQuestion");
const Subject = require("../models/Subject");

const getQuizQuestions = async (req, res, next) => {
  try {
    const { subject } = req.query;
    const filter = { user: req.user._id };
    if (subject && subject !== "All" && mongoose.Types.ObjectId.isValid(subject)) {
      filter.subject = subject;
    }

    const questions = await QuizQuestion.find(filter)
      .populate("subject", "name code color")
      .sort({ createdAt: -1 });

    res.status(200).json({ questions });
  } catch (error) {
    next(error);
  }
};

const createQuizQuestion = async (req, res, next) => {
  try {
    const { subject, question, options, correctAnswer, explanation, difficulty } = req.body;

    if (!question?.trim()) {
      return res.status(400).json({ message: "Question text is required." });
    }
    if (!Array.isArray(options) || options.length !== 4 || options.some((o) => !String(o).trim())) {
      return res.status(400).json({ message: "Please provide all 4 answer options." });
    }

    const answerIndex = Number(correctAnswer);
    if (Number.isNaN(answerIndex) || answerIndex < 0 || answerIndex > 3) {
      return res.status(400).json({ message: "Correct answer must be between option 1 and 4." });
    }

    let validSubject = null;
    if (subject && mongoose.Types.ObjectId.isValid(subject)) {
      const found = await Subject.findOne({ _id: subject, user: req.user._id });
      if (!found) return res.status(404).json({ message: "Selected subject not found." });
      validSubject = found._id;
    }

    const created = await QuizQuestion.create({
      user: req.user._id,
      subject: validSubject,
      question: question.trim(),
      options: options.map((o) => String(o).trim()),
      correctAnswer: answerIndex,
      explanation: explanation?.trim() || "",
      difficulty: difficulty || "Medium",
    });

    const populated = await QuizQuestion.findById(created._id).populate("subject", "name code color");
    res.status(201).json({ message: "Quiz question added!", question: populated });
  } catch (error) {
    next(error);
  }
};

const deleteQuizQuestion = async (req, res, next) => {
  try {
    const deleted = await QuizQuestion.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!deleted) {
      return res.status(404).json({ message: "Quiz question not found." });
    }
    res.status(200).json({ message: "Quiz question deleted." });
  } catch (error) {
    next(error);
  }
};

const submitQuiz = async (req, res, next) => {
  try {
    const { answers } = req.body; // [{ questionId, selectedOption }]
    if (!Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({ message: "Please answer at least one question." });
    }

    const ids = answers
      .map((a) => a.questionId)
      .filter((id) => mongoose.Types.ObjectId.isValid(id));

    const questions = await QuizQuestion.find({ _id: { $in: ids }, user: req.user._id });
    const qMap = new Map(questions.map((q) => [String(q._id), q]));

    let score = 0;
    const results = answers
      .map((a) => {
        const q = qMap.get(String(a.questionId));
        if (!q) return null;
        const selectedOption = Number(a.selectedOption);
        const isCorrect = selectedOption === q.correctAnswer;
        if (isCorrect) score += 1;

        return {
          questionId: q._id,
          question: q.question,
          options: q.options,
          selectedOption,
          correctAnswer: q.correctAnswer,
          isCorrect,
          explanation: q.explanation,
        };
      })
      .filter(Boolean);

    const total = results.length;
    const percentage = total > 0 ? Math.round((score / total) * 100) : 0;

    res.status(200).json({
      score,
      total,
      percentage,
      results,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getQuizQuestions, createQuizQuestion, deleteQuizQuestion, submitQuiz };
