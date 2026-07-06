const router = require("express").Router();
const ctrl = require("../controllers/shoppingListController");
const { authenticate } = require("../middleware/auth");

router.get("/", authenticate, ctrl.getLists);
router.post("/", authenticate, ctrl.createList);
router.get("/:id", authenticate, ctrl.getList);
router.put("/:id", authenticate, ctrl.updateList);
router.delete("/:id", authenticate, ctrl.deleteList);
router.post("/:id/items", authenticate, ctrl.addItem);
router.delete("/:id/items/:itemId", authenticate, ctrl.removeItem);
router.post("/:id/duplicate", authenticate, ctrl.duplicateList);

module.exports = router;
