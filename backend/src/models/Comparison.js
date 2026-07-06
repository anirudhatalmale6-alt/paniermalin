const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Comparison = sequelize.define("Comparison", {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  userId: { type: DataTypes.UUID, allowNull: false, references: { model: "Users", key: "id" } },
  listId: { type: DataTypes.UUID, allowNull: true, references: { model: "ShoppingLists", key: "id" } },
  lat: { type: DataTypes.DECIMAL(10, 7), allowNull: false },
  lng: { type: DataTypes.DECIMAL(10, 7), allowNull: false },
  radius: { type: DataTypes.INTEGER, allowNull: false },
  mode: { type: DataTypes.ENUM("single", "multi"), defaultValue: "single" },
  results: { type: DataTypes.JSONB, allowNull: true },
  bestStoreId: { type: DataTypes.UUID, allowNull: true },
  bestTotal: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
  worstTotal: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
  savings: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  itemCount: { type: DataTypes.INTEGER, defaultValue: 0 },
}, { timestamps: true });

module.exports = Comparison;
