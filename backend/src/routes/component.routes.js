const router = require("express").Router();
const ctrl   = require("../controllers/component.controller");
const { protect } = require("../middleware/auth.middleware");

router.use(protect);

router.get  ("/",              ctrl.getAll);
router.get  ("/stats",         ctrl.getStats);
router.get  ("/:id",           ctrl.getOne);
router.post ("/",              ctrl.create);
router.patch("/:id/restock",   ctrl.restock);
router.post ("/:id/rescore",   ctrl.rescore);

module.exports = router;
