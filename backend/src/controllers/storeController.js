const Store = require("../models/Store");
const sequelize = require("../config/database");

function haversineDistance(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

exports.getNearbyStores = async (req, res) => {
  try {
    const { lat, lng, radius = 10 } = req.query;
    if (!lat || !lng) return res.status(400).json({ error: "Coordonnees requises" });

    const maxRadius = req.user.isPremium ? 50 : 10;
    const effectiveRadius = Math.min(Number(radius), maxRadius);
    const userLat = Number(lat);
    const userLng = Number(lng);

    const allStores = await Store.findAll({ where: { isActive: true } });

    const stores = allStores
      .map((store) => {
        const dist = haversineDistance(userLat, userLng, Number(store.lat), Number(store.lng));
        return { ...store.toJSON(), distance: Math.round(dist * 10) / 10 };
      })
      .filter((s) => s.distance <= effectiveRadius)
      .sort((a, b) => a.distance - b.distance);

    res.json({
      stores,
      maxRadius,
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
