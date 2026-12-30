const express = require("express");
const {
  getQuizQuestions,
  createQuizQuestion,
  deleteQuizQuestion,
  submitQuiz,
} = require("../controllers/quizController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);
router.route("/").get(getQuizQuestions).post(createQuizQuestion);
router.post("/submit", submitQuiz);
router.delete("/:id", deleteQuizQuestion);

module.exports = router;
