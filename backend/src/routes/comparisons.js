const router = require("express").Router();
const ctrl = require("../controllers/comparisonController");
const { authenticate, checkPremiumOrLimit } = require("../middleware/auth");

router.post("/", authenticate, checkPremiumOrLimit, ctrl.compare);
router.get("/history", authenticate, ctrl.getHistory);
router.get("/:id", authenticate, ctrl.getComparison);

module.exports = router;
