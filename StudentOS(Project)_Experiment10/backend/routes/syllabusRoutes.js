const express = require("express");
const {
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
} = require("../controllers/syllabusController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);

// Units
router.post("/units", createUnit);
router.route("/units/:id").put(updateUnit).delete(deleteUnit);

// Topics
router.get("/topics/subject/:subjectId", getTopicsBySubject);
router.post("/topics", createTopic);
router.route("/topics/:id").put(updateTopic).delete(deleteTopic);
router.patch("/topics/:id/toggle", toggleTopicCompletion);

// Subtopics
router.post("/topics/:id/subtopics", addSubtopic);
router.patch("/topics/:id/subtopics/:subId/toggle", toggleSubtopic);
router.delete("/topics/:id/subtopics/:subId", deleteSubtopic);

module.exports = router;
