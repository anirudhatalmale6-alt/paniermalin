const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const PriceAlert = sequelize.define("PriceAlert", {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  userId: { type: DataTypes.UUID, allowNull: false, references: { model: "Users", key: "id" } },
  productId: { type: DataTypes.UUID, allowNull: false, references: { model: "Products", key: "id" } },
  targetPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
  lastTriggered: { type: DataTypes.DATE, allowNull: true },
}, { timestamps: true });

module.exports = PriceAlert;
