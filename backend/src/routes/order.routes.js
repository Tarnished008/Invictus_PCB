const router = require("express").Router();
const { createOrder, getOrders, getOrder } = require("../controllers/order.controller");
const { protect }    = require("../middleware/auth.middleware");
const { handleUpload } = require("../middleware/upload.middleware");

router.use(protect);

router.post("/", handleUpload, createOrder);
router.get ("/", getOrders);
router.get ("/:id", getOrder);

module.exports = router;
