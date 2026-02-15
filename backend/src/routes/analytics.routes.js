const router = require("express").Router();
const ctrl   = require("../controllers/analytics.controller");
const { protect } = require("../middleware/auth.middleware");

router.use(protect);

router.get("/dashboard",        ctrl.getDashboard);
router.get("/consumption",      ctrl.getConsumption);
router.get("/top-components",   ctrl.getTopComponents);
router.get("/scores",           ctrl.getScores);
router.get("/monthly-summary",  ctrl.getMonthlySummary);

module.exports = router;
