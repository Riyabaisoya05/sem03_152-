const express = require("express");
const {
  getHabits,
  createHabit,
  updateHabit,
  deleteHabit,
  toggleHabitLog,
  getHabitLogs,
  logStudyHours,
} = require("../controllers/habitController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);
router.get("/logs", getHabitLogs);
router.post("/study-log", logStudyHours);
router.route("/").get(getHabits).post(createHabit);
router.route("/:id").put(updateHabit).delete(deleteHabit);
router.post("/:id/toggle", toggleHabitLog);

module.exports = router;
