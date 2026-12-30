const express = require("express");
const {
  getRevisions,
  generateRevisionSession,
  updateRevisionProgress,
  deleteRevision,
} = require("../controllers/revisionController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);
router.route("/").get(getRevisions);
router.post("/generate", generateRevisionSession);
router.route("/:id").put(updateRevisionProgress).delete(deleteRevision);

module.exports = router;
