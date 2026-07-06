const { Op } = require("sequelize");
const Product = require("../models/Product");
const Price = require("../models/Price");

exports.searchProducts = async (req, res) => {
  try {
    const { q, category, page = 1, limit = 20 } = req.query;
    const where = { isActive: true };

    if (q) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${q}%` } },
        { brand: { [Op.iLike]: `%${q}%` } },
        { ean: q },
      ];
    }
    if (category) where.category = category;

    const offset = (Number(page) - 1) * Number(limit);
    const { rows, count } = await Product.findAndCountAll({
      where,
      limit: Number(limit),
      offset,
      order: [["name", "ASC"]],
    });

    res.json({
      products: rows,
      pagination: { page: Number(page), limit: Number(limit), total: count, pages: Math.ceil(count / Number(limit)) },
    });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};

exports.getProduct = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [{ model: Price, as: "prices", include: ["store"] }],
    });
    if (!product) return res.status(404).json({ error: "Produit introuvable" });
    res.json({ product });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};

exports.getCategories = async (req, res) => {
  try {
    const categories = await Product.findAll({
      attributes: ["category"],
      where: { isActive: true },
      group: ["category"],
      order: [["category", "ASC"]],
    });
    res.json({ categories: categories.map((c) => c.category) });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};
