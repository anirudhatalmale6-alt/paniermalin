const { Op } = require("sequelize");
const Comparison = require("../models/Comparison");
const Store = require("../models/Store");
const Price = require("../models/Price");
const Product = require("../models/Product");
const { ShoppingList, ShoppingListItem } = require("../models/ShoppingList");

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

exports.compare = async (req, res) => {
  try {
    const { lat, lng, radius = 10, listId, mode = "single" } = req.body;
    if (!lat || !lng || !listId) return res.status(400).json({ error: "Coordonnees et liste requises" });

    if (mode === "multi" && !req.user.isPremium) {
      return res.status(403).json({ error: "Le mode multi-magasins est reserve aux utilisateurs Premium" });
    }

    const maxRadius = req.user.isPremium ? 50 : 10;
    const effectiveRadius = Math.min(Number(radius), maxRadius);
    const userLat = Number(lat);
    const userLng = Number(lng);

    const list = await ShoppingList.findOne({
      where: { id: listId, userId: req.user.id },
      include: [{ model: ShoppingListItem, as: "items", include: [{ model: Product, as: "product" }] }],
    });
    if (!list || list.items.length === 0) return res.status(400).json({ error: "Liste vide ou introuvable" });

    const allStores = await Store.findAll({ where: { isActive: true } });
    const stores = allStores
      .map((store) => ({
        ...store.toJSON(),
        distance: haversineDistance(userLat, userLng, Number(store.lat), Number(store.lng)),
      }))
      .filter((s) => s.distance <= effectiveRadius)
      .sort((a, b) => a.distance - b.distance);

    const productIds = list.items.map((i) => i.productId);

    const prices = await Price.findAll({
      where: { productId: { [Op.in]: productIds }, storeId: { [Op.in]: stores.map((s) => s.id) } },
      include: [{ model: Product, as: "product" }],
    });

    const priceMap = {};
    for (const p of prices) {
      priceMap[`${p.storeId}_${p.productId}`] = p;
    }

    const storeResults = stores.map((store) => {
      let total = 0;
      let availableCount = 0;
      let missingCount = 0;
      const items = [];

      for (const listItem of list.items) {
        const priceData = priceMap[`${store.id}_${listItem.productId}`];
        const available = priceData?.isAvailable ?? false;
        const price = available ? Number(priceData.price) : null;
        const promoPrice = available && priceData.promoPrice ? Number(priceData.promoPrice) : null;
        const effectivePrice = promoPrice || price;

        if (available && effectivePrice) {
          total += effectivePrice * listItem.quantity;
          availableCount++;
        } else {
          missingCount++;
        }

        items.push({
          productId: listItem.productId,
          productName: listItem.product.name,
          quantity: listItem.quantity,
          price: effectivePrice,
          available,
          isPromo: !!promoPrice,
        });
      }

      return {
        storeId: store.id,
        storeName: store.name,
        chain: store.chain,
        address: store.address,
        distance: store.distance.toFixed(1),
        total: Math.round(total * 100) / 100,
        availableCount,
        missingCount,
        items,
      };
    });

    storeResults.sort((a, b) => {
      if (a.missingCount !== b.missingCount) return a.missingCount - b.missingCount;
      return a.total - b.total;
    });

    let multiStoreResult = null;
    if (mode === "multi" && stores.length > 1) {
      const optimized = [];
      let multiTotal = 0;

      for (const listItem of list.items) {
        let bestPrice = Infinity;
        let bestStore = null;

        for (const store of stores) {
          const priceData = priceMap[`${store.id}_${listItem.productId}`];
          if (priceData?.isAvailable) {
            const effective = Number(priceData.promoPrice || priceData.price);
            if (effective < bestPrice) {
              bestPrice = effective;
              bestStore = store;
            }
          }
        }

        if (bestStore) {
          multiTotal += bestPrice * listItem.quantity;
          optimized.push({
            productId: listItem.productId,
            productName: listItem.product.name,
            quantity: listItem.quantity,
            price: bestPrice,
            storeId: bestStore.id,
            storeName: bestStore.name,
            chain: bestStore.chain,
          });
        }
      }

      multiStoreResult = { total: Math.round(multiTotal * 100) / 100, items: optimized };
    }

    const bestTotal = storeResults[0]?.total || 0;
    const worstTotal = storeResults[storeResults.length - 1]?.total || 0;
    const savings = Math.round((worstTotal - bestTotal) * 100) / 100;

    const comparison = await Comparison.create({
      userId: req.user.id,
      listId,
      lat: userLat,
      lng: userLng,
      radius: effectiveRadius,
      mode,
      results: { stores: storeResults, multiStore: multiStoreResult },
      bestStoreId: stores[0]?.id || null,
      bestTotal,
      worstTotal,
      savings,
      itemCount: list.items.length,
    });

    req.user.comparisonsUsedThisMonth += 1;
    req.user.totalSavings = Number(req.user.totalSavings) + savings;
    await req.user.save();

    const remaining = req.user.isPremium ? null : 10 - req.user.comparisonsUsedThisMonth;

    res.json({
      comparison,
      stores: storeResults,
      multiStore: multiStoreResult,
      savings,
      totalSavings: req.user.totalSavings,
      remaining,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur serveur" });
  }
};

exports.getHistory = async (req, res) => {
  try {
    const limit = req.user.isPremium ? 100 : 5;
    const comparisons = await Comparison.findAll({
      where: { userId: req.user.id },
      include: [{ model: Store, as: "bestStore", attributes: ["name", "chain"], required: false }],
      order: [["createdAt", "DESC"]],
      limit,
    });
    res.json({ comparisons, limit });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur serveur" });
  }
};

exports.getComparison = async (req, res) => {
  try {
    const comparison = await Comparison.findOne({
      where: { id: req.params.id, userId: req.user.id },
      include: [
        { model: Store, as: "bestStore", required: false },
        { model: ShoppingList, as: "shoppingList", required: false },
      ],
    });
    if (!comparison) return res.status(404).json({ error: "Comparaison introuvable" });
    res.json({ comparison });
  } catch (err) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};
