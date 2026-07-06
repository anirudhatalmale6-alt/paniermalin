const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const ShoppingList = sequelize.define("ShoppingList", {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  userId: { type: DataTypes.UUID, allowNull: false, references: { model: "Users", key: "id" } },
  name: { type: DataTypes.STRING, allowNull: false, defaultValue: "Ma liste" },
  isDefault: { type: DataTypes.BOOLEAN, defaultValue: false },
}, { timestamps: true });

const ShoppingListItem = sequelize.define("ShoppingListItem", {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  listId: { type: DataTypes.UUID, allowNull: false, references: { model: "ShoppingLists", key: "id" } },
  productId: { type: DataTypes.UUID, allowNull: false, references: { model: "Products", key: "id" } },
  quantity: { type: DataTypes.INTEGER, defaultValue: 1 },
}, {
  timestamps: true,
  indexes: [{ unique: true, fields: ["listId", "productId"] }],
});

module.exports = { ShoppingList, ShoppingListItem };
