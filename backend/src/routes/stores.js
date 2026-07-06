const router = require("express").Router();
const ctrl = require("../controllers/storeController");
const { authenticate } = require("../middleware/auth");

router.get("/nearby", authenticate, ctrl.getNearbyStores);
router.get("/:id", authenticate, ctrl.getStore);

module.exports = router;
