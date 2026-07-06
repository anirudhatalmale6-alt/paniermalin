require("dotenv").config();
const { sequelize, User, Store, Product, Price } = require("../models");

const stores = [
  { name: "Carrefour City Bastille", chain: "Carrefour", address: "6 Rue de la Roquette", city: "Paris 11e", postalCode: "75011", lat: 48.8534, lng: 2.3706 },
  { name: "Carrefour Market Nation", chain: "Carrefour", address: "30 Rue de Montreuil", city: "Paris 11e", postalCode: "75011", lat: 48.8495, lng: 2.3891 },
  { name: "Carrefour Express Chatelet", chain: "Carrefour", address: "12 Rue de Rivoli", city: "Paris 4e", postalCode: "75004", lat: 48.8566, lng: 2.3477 },
  { name: "E.Leclerc Porte d'Auteuil", chain: "E.Leclerc", address: "1 Rue d'Auteuil", city: "Paris 16e", postalCode: "75016", lat: 48.8477, lng: 2.2576 },
  { name: "E.Leclerc Levallois", chain: "E.Leclerc", address: "106 Rue du President Wilson", city: "Levallois-Perret", postalCode: "92300", lat: 48.8946, lng: 2.2873 },
  { name: "E.Leclerc Ivry", chain: "E.Leclerc", address: "3 Quai Marcel Boyer", city: "Ivry-sur-Seine", postalCode: "94200", lat: 48.8152, lng: 2.3875 },
  { name: "Lidl Voltaire", chain: "Lidl", address: "155 Boulevard Voltaire", city: "Paris 11e", postalCode: "75011", lat: 48.8597, lng: 2.3818 },
  { name: "Lidl Belleville", chain: "Lidl", address: "70 Boulevard de Belleville", city: "Paris 20e", postalCode: "75020", lat: 48.8695, lng: 2.3824 },
  { name: "Aldi La Chapelle", chain: "Aldi", address: "52 Rue Marx Dormoy", city: "Paris 18e", postalCode: "75018", lat: 48.8903, lng: 2.3596 },
  { name: "Monoprix Opera", chain: "Monoprix", address: "52 Avenue de l'Opera", city: "Paris 2e", postalCode: "75002", lat: 48.8706, lng: 2.3325 },
  { name: "Monoprix Republique", chain: "Monoprix", address: "31 Place de la Republique", city: "Paris 3e", postalCode: "75003", lat: 48.8674, lng: 2.3637 },
  { name: "Franprix Bastille", chain: "Franprix", address: "22 Rue du Faubourg Saint-Antoine", city: "Paris 12e", postalCode: "75012", lat: 48.8529, lng: 2.3719 },
  { name: "Intermarche Charonne", chain: "Intermarche", address: "88 Rue de Charonne", city: "Paris 11e", postalCode: "75011", lat: 48.8556, lng: 2.3835 },
  { name: "Casino Daumesnil", chain: "Casino", address: "200 Avenue Daumesnil", city: "Paris 12e", postalCode: "75012", lat: 48.8401, lng: 2.3902 },
];

const productData = [
  { name: "Pepsi 33cl", brand: "Pepsi", category: "Boissons", unit: "33cl", basePrice: 0.89 },
  { name: "Coca-Cola Original 1.5L", brand: "Coca-Cola", category: "Boissons", unit: "1.5L", basePrice: 1.99 },
  { name: "Eau Evian 1.5L", brand: "Evian", category: "Boissons", unit: "1.5L", basePrice: 0.79 },
  { name: "Orangina 1.5L", brand: "Orangina", category: "Boissons", unit: "1.5L", basePrice: 1.79 },
  { name: "Red Bull 25cl", brand: "Red Bull", category: "Boissons", unit: "25cl", basePrice: 2.49 },
  { name: "Lait Lactel 1L", brand: "Lactel", category: "Produits laitiers", unit: "1L", basePrice: 1.09 },
  { name: "Yaourt Danone x4", brand: "Danone", category: "Produits laitiers", unit: "4x125g", basePrice: 1.49 },
  { name: "Beurre President 250g", brand: "President", category: "Produits laitiers", unit: "250g", basePrice: 2.39 },
  { name: "Emmental rape 200g", brand: "President", category: "Produits laitiers", unit: "200g", basePrice: 1.89 },
  { name: "Camembert 250g", brand: "President", category: "Produits laitiers", unit: "250g", basePrice: 1.99 },
  { name: "Pates Penne Barilla 500g", brand: "Barilla", category: "Epicerie", unit: "500g", basePrice: 1.39 },
  { name: "Riz Basmati 500g", brand: "Uncle Ben's", category: "Epicerie", unit: "500g", basePrice: 1.89 },
  { name: "Huile d'olive Puget 75cl", brand: "Puget", category: "Epicerie", unit: "75cl", basePrice: 5.49 },
  { name: "Farine Francine 1kg", brand: "Francine", category: "Epicerie", unit: "1kg", basePrice: 0.99 },
  { name: "Nutella 400g", brand: "Ferrero", category: "Snacks", unit: "400g", basePrice: 3.99 },
  { name: "Chips Lay's 150g", brand: "Lay's", category: "Snacks", unit: "150g", basePrice: 2.19 },
  { name: "Thon Petit Navire 200g", brand: "Petit Navire", category: "Conserves", unit: "200g", basePrice: 3.49 },
  { name: "Mais Geant Vert 285g", brand: "Geant Vert", category: "Conserves", unit: "285g", basePrice: 1.49 },
  { name: "Gel douche Dove 250ml", brand: "Dove", category: "Hygiene", unit: "250ml", basePrice: 2.99 },
  { name: "Shampooing Head & Shoulders 280ml", brand: "H&S", category: "Hygiene", unit: "280ml", basePrice: 3.89 },
  { name: "Frites McCain 1kg", brand: "McCain", category: "Surgeles", unit: "1kg", basePrice: 2.49 },
  { name: "Pizza 4 Fromages 400g", brand: "Marie", category: "Surgeles", unit: "400g", basePrice: 3.29 },
  { name: "Bananes 1kg", brand: "Origine", category: "Fruits & Legumes", unit: "1kg", basePrice: 1.69 },
  { name: "Tomates 1kg", brand: "Origine", category: "Fruits & Legumes", unit: "1kg", basePrice: 2.49 },
  { name: "Pommes Golden 1kg", brand: "Origine", category: "Fruits & Legumes", unit: "1kg", basePrice: 2.29 },
  { name: "Steak hache x4", brand: "Charal", category: "Viandes", unit: "4x100g", basePrice: 5.99 },
  { name: "Jambon Herta x4", brand: "Herta", category: "Viandes", unit: "4 tranches", basePrice: 2.49 },
  { name: "Pain de mie Harry's 500g", brand: "Harry's", category: "Boulangerie", unit: "500g", basePrice: 1.79 },
  { name: "Cereales Chocapic 430g", brand: "Nestle", category: "Petit-dejeuner", unit: "430g", basePrice: 3.49 },
  { name: "Confiture Bonne Maman 370g", brand: "Bonne Maman", category: "Petit-dejeuner", unit: "370g", basePrice: 2.29 },
];

const chainMultipliers = {
  "Carrefour": 1.0, "E.Leclerc": 0.95, "Lidl": 0.88, "Aldi": 0.87,
  "Monoprix": 1.12, "Franprix": 1.08, "Intermarche": 0.97, "Casino": 1.05,
};

async function seed() {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ force: true });
    console.log("Database reset");

    const admin = await User.create({
      email: "admin@paniermalin.fr",
      password: "admin123",
      firstName: "Admin",
      lastName: "PanierMalin",
      role: "admin",
    });
    console.log("Admin created: admin@paniermalin.fr / admin123");

    const demo = await User.create({
      email: "demo@paniermalin.fr",
      password: "demo123",
      firstName: "Demo",
      lastName: "User",
    });
    console.log("Demo user created: demo@paniermalin.fr / demo123");

    const createdStores = await Store.bulkCreate(stores);
    console.log(`${createdStores.length} stores created`);

    const createdProducts = [];
    for (const p of productData) {
      const product = await Product.create({ name: p.name, brand: p.brand, category: p.category, unit: p.unit });
      createdProducts.push({ ...product.toJSON(), basePrice: p.basePrice });
    }
    console.log(`${createdProducts.length} products created`);

    let priceCount = 0;
    let s = 42;
    function seededRandom() {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    }

    for (const product of createdProducts) {
      for (const store of createdStores) {
        const mult = chainMultipliers[store.chain] || 1.0;
        const variation = seededRandom() * 0.12 - 0.06;
        const price = Math.round(product.basePrice * mult * (1 + variation) * 100) / 100;
        const available = seededRandom() > (store.chain === "Lidl" || store.chain === "Aldi" ? 0.15 : 0.05);

        if (available) {
          await Price.create({ productId: product.id, storeId: store.id, price, isAvailable: true });
          priceCount++;
        }
      }
    }
    console.log(`${priceCount} prices created`);
    console.log("Seed complete!");
    process.exit(0);
  } catch (err) {
    console.error("Seed failed:", err);
    process.exit(1);
  }
}

seed();
