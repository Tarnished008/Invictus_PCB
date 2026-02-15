const router = require("express").Router();
const ctrl   = require("../controllers/report.controller");
const { protect } = require("../middleware/auth.middleware");

router.use(protect);

router.get("/transactions",          ctrl.getTransactions);
router.get("/export/inventory",      ctrl.exportInventory);
router.get("/export/transactions",   ctrl.exportTransactions);

module.exports = router;
