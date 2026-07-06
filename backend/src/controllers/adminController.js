const User = require("../models/User");
const Store = require("../models/Store");
const Product = require("../models/Product");
const Price = require("../models/Price");
const Comparison = require("../models/Comparison");
const Subscription = require("../models/Subscription");

exports.getStats = async (req, res) => {
  try {
    const [users, stores, products, comparisons, premiumUsers] = await Promise.all([
      User.count(),
      Store.count(),
      Product.count(),
      Comparison.count(),
      User.count({ where: { isPremium: true } }),
    ]);
    res.json({ stats: { users, stores, products, comparisons, premiumUsers } });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const { rows, count } = await User.findAndCountAll({
      limit: Number(limit),
      offset: (Number(page) - 1) * Number(limit),
      order: [["createdAt", "DESC"]],
    });
    res.json({ users: rows, total: count });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};

exports.manageStores = async (req, res) => {
  try {
    if (req.method === "GET") {
      const stores = await Store.findAll({ order: [["name", "ASC"]] });
      return res.json({ stores });
    }

    if (req.method === "POST") {
      const store = await Store.create(req.body);
      return res.status(201).json({ store });
    }
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};

exports.updateStore = async (req, res) => {
  try {
    const store = await Store.findByPk(req.params.id);
    if (!store) return res.status(404).json({ error: "Magasin introuvable" });
    await store.update(req.body);
    res.json({ store });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};

exports.deleteStore = async (req, res) => {
  try {
    const store = await Store.findByPk(req.params.id);
    if (!store) return res.status(404).json({ error: "Magasin introuvable" });
    await store.destroy();
    res.json({ message: "Magasin supprime" });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};

exports.manageProducts = async (req, res) => {
  try {
    if (req.method === "GET") {
      const { page = 1, limit = 50 } = req.query;
      const { rows, count } = await Product.findAndCountAll({
        limit: Number(limit),
        offset: (Number(page) - 1) * Number(limit),
        order: [["name", "ASC"]],
      });
      return res.json({ products: rows, total: count });
    }

    if (req.method === "POST") {
      const product = await Product.create(req.body);
      return res.status(201).json({ product });
    }
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ error: "Produit introuvable" });
    await product.update(req.body);
    res.json({ product });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};

exports.managePrices = async (req, res) => {
  try {
    if (req.method === "POST") {
      const { productId, storeId, price, promoPrice, isAvailable = true } = req.body;
      const [priceRecord, created] = await Price.findOrCreate({
        where: { productId, storeId },
        defaults: { price, promoPrice, isAvailable },
      });
      if (!created) {
        await priceRecord.update({ price, promoPrice, isAvailable, lastUpdated: new Date() });
      }
      return res.status(created ? 201 : 200).json({ price: priceRecord });
    }
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};

exports.importData = async (req, res) => {
  try {
    const { type, data } = req.body;
    if (!type || !data || !Array.isArray(data)) {
      return res.status(400).json({ error: "Format invalide. Attendu: { type: 'stores|products|prices', data: [...] }" });
    }

    let imported = 0;
    const Model = type === "stores" ? Store : type === "products" ? Product : type === "prices" ? Price : null;
    if (!Model) return res.status(400).json({ error: "Type invalide" });

    for (const item of data) {
      await Model.upsert(item);
      imported++;
    }

    res.json({ message: `${imported} ${type} importes`, imported });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur import" });
  }
};
