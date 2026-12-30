const express = require("express");
const { getDashboardData, getAnalyticsData } = require("../controllers/dashboardController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);
router.get("/dashboard", getDashboardData);
router.get("/analytics", getAnalyticsData);

module.exports = router;
