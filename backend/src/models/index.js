const sequelize = require("../config/database");
const User = require("./User");
const Store = require("./Store");
const Product = require("./Product");
const Price = require("./Price");
const { ShoppingList, ShoppingListItem } = require("./ShoppingList");
const Comparison = require("./Comparison");
const Subscription = require("./Subscription");
const PriceAlert = require("./PriceAlert");

// User associations
User.hasMany(ShoppingList, { foreignKey: "userId", as: "shoppingLists" });
User.hasMany(Comparison, { foreignKey: "userId", as: "comparisons" });
User.hasMany(Subscription, { foreignKey: "userId", as: "subscriptions" });
User.hasMany(PriceAlert, { foreignKey: "userId", as: "priceAlerts" });

// ShoppingList associations
ShoppingList.belongsTo(User, { foreignKey: "userId" });
ShoppingList.hasMany(ShoppingListItem, { foreignKey: "listId", as: "items", onDelete: "CASCADE" });

ShoppingListItem.belongsTo(ShoppingList, { foreignKey: "listId" });
ShoppingListItem.belongsTo(Product, { foreignKey: "productId", as: "product" });

// Price associations
Price.belongsTo(Product, { foreignKey: "productId", as: "product" });
Price.belongsTo(Store, { foreignKey: "storeId", as: "store" });
Product.hasMany(Price, { foreignKey: "productId", as: "prices" });
Store.hasMany(Price, { foreignKey: "storeId", as: "prices" });

// Comparison associations
Comparison.belongsTo(User, { foreignKey: "userId" });
Comparison.belongsTo(ShoppingList, { foreignKey: "listId", as: "shoppingList" });
Comparison.belongsTo(Store, { foreignKey: "bestStoreId", as: "bestStore" });

// Subscription
Subscription.belongsTo(User, { foreignKey: "userId" });

// PriceAlert
PriceAlert.belongsTo(User, { foreignKey: "userId" });
PriceAlert.belongsTo(Product, { foreignKey: "productId", as: "product" });

module.exports = {
  sequelize,
  User,
  Store,
  Product,
  Price,
  ShoppingList,
  ShoppingListItem,
  Comparison,
  Subscription,
  PriceAlert,
};
