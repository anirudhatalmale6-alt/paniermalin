const { ShoppingList, ShoppingListItem } = require("../models/ShoppingList");
const Product = require("../models/Product");

exports.getLists = async (req, res) => {
  try {
    const maxLists = req.user.isPremium ? 999 : 1;
    const lists = await ShoppingList.findAll({
      where: { userId: req.user.id },
      include: [{ model: ShoppingListItem, as: "items", include: [{ model: Product, as: "product" }] }],
      order: [["updatedAt", "DESC"]],
    });
    res.json({ lists, maxLists });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};

exports.createList = async (req, res) => {
  try {
    if (!req.user.isPremium) {
      const count = await ShoppingList.count({ where: { userId: req.user.id } });
      if (count >= 1) return res.status(403).json({ error: "Limite d'une liste en version gratuite. Passez Premium pour des listes illimitees." });
    }

    const { name = "Ma liste" } = req.body;
    const list = await ShoppingList.create({ userId: req.user.id, name });
    res.status(201).json({ list });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};

exports.getList = async (req, res) => {
  try {
    const list = await ShoppingList.findOne({
      where: { id: req.params.id, userId: req.user.id },
      include: [{ model: ShoppingListItem, as: "items", include: [{ model: Product, as: "product" }] }],
    });
    if (!list) return res.status(404).json({ error: "Liste introuvable" });
    res.json({ list });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};

exports.updateList = async (req, res) => {
  try {
    const list = await ShoppingList.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!list) return res.status(404).json({ error: "Liste introuvable" });

    if (req.body.name) list.name = req.body.name;
    await list.save();
    res.json({ list });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};

exports.deleteList = async (req, res) => {
  try {
    const list = await ShoppingList.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!list) return res.status(404).json({ error: "Liste introuvable" });
    await list.destroy();
    res.json({ message: "Liste supprimee" });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};

exports.addItem = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const list = await ShoppingList.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!list) return res.status(404).json({ error: "Liste introuvable" });

    const [item, created] = await ShoppingListItem.findOrCreate({
      where: { listId: list.id, productId },
      defaults: { quantity },
    });

    if (!created) {
      item.quantity = quantity;
      await item.save();
    }

    const fullItem = await ShoppingListItem.findByPk(item.id, { include: [{ model: Product, as: "product" }] });
    res.status(created ? 201 : 200).json({ item: fullItem });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};

exports.removeItem = async (req, res) => {
  try {
    const list = await ShoppingList.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!list) return res.status(404).json({ error: "Liste introuvable" });

    const item = await ShoppingListItem.findOne({ where: { id: req.params.itemId, listId: list.id } });
    if (!item) return res.status(404).json({ error: "Produit introuvable dans la liste" });

    await item.destroy();
    res.json({ message: "Produit retire" });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};

exports.duplicateList = async (req, res) => {
  try {
    const original = await ShoppingList.findOne({
      where: { id: req.params.id, userId: req.user.id },
      include: [{ model: ShoppingListItem, as: "items" }],
    });
    if (!original) return res.status(404).json({ error: "Liste introuvable" });

    if (!req.user.isPremium) {
      const count = await ShoppingList.count({ where: { userId: req.user.id } });
      if (count >= 1) return res.status(403).json({ error: "Limite d'une liste en version gratuite" });
    }

    const copy = await ShoppingList.create({ userId: req.user.id, name: `${original.name} (copie)` });
    for (const item of original.items) {
      await ShoppingListItem.create({ listId: copy.id, productId: item.productId, quantity: item.quantity });
    }

    const fullCopy = await ShoppingList.findByPk(copy.id, {
      include: [{ model: ShoppingListItem, as: "items", include: [{ model: Product, as: "product" }] }],
    });
    res.status(201).json({ list: fullCopy });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};
