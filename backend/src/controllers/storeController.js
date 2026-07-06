const { Op, literal } = require("sequelize");
const Store = require("../models/Store");

exports.getNearbyStores = async (req, res) => {
  try {
    const { lat, lng, radius = 10 } = req.query;
    if (!lat || !lng) return res.status(400).json({ error: "Coordonnees requises" });

    const maxRadius = req.user.isPremium ? 50 : 10;
    const effectiveRadius = Math.min(Number(radius), maxRadius);

    const stores = await Store.findAll({
      where: {
        isActive: true,
        [Op.and]: literal(
          `(6371 * acos(cos(radians(${Number(lat)})) * cos(radians("lat")) * cos(radians("lng") - radians(${Number(lng)})) + sin(radians(${Number(lat)})) * sin(radians("lat")))) <= ${effectiveRadius}`
        ),
      },
      attributes: {
        include: [
          [
            literal(
              `(6371 * acos(cos(radians(${Number(lat)})) * cos(radians("lat")) * cos(radians("lng") - radians(${Number(lng)})) + sin(radians(${Number(lat)})) * sin(radians("lat"))))`
            ),
            "distance",
          ],
        ],
      },
      order: [[literal("distance"), "ASC"]],
    });

    res.json({
      stores,
      maxRadius: maxRadius,
      message: !req.user.isPremium ? `Rayon limite a ${maxRadius} km en version gratuite` : undefined,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur serveur" });
  }
};

exports.getStore = async (req, res) => {
  try {
    const store = await Store.findByPk(req.params.id);
    if (!store) return res.status(404).json({ error: "Magasin introuvable" });
    res.json({ store });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};
