const router = require("express").Router();
const ctrl = require("../controllers/adminController");
const { authenticate, requireAdmin } = require("../middleware/auth");

router.use(authenticate, requireAdmin);

router.get("/stats", ctrl.getStats);
router.get("/users", ctrl.getUsers);
router.get("/stores", ctrl.manageStores);
router.post("/stores", ctrl.manageStores);
router.put("/stores/:id", ctrl.updateStore);
router.delete("/stores/:id", ctrl.deleteStore);
router.get("/products", ctrl.manageProducts);
router.post("/products", ctrl.manageProducts);
router.put("/products/:id", ctrl.updateProduct);
router.post("/prices", ctrl.managePrices);
router.post("/import", ctrl.importData);

module.exports = router;
