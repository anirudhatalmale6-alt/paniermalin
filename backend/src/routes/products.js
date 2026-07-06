const router = require("express").Router();
const ctrl = require("../controllers/productController");
const { authenticate } = require("../middleware/auth");

router.get("/search", authenticate, ctrl.searchProducts);
router.get("/categories", authenticate, ctrl.getCategories);
router.get("/:id", authenticate, ctrl.getProduct);

module.exports = router;
