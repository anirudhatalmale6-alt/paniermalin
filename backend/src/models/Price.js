const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Price = sequelize.define("Price", {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  productId: { type: DataTypes.UUID, allowNull: false, references: { model: "Products", key: "id" } },
  storeId: { type: DataTypes.UUID, allowNull: false, references: { model: "Stores", key: "id" } },
  price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  promoPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
  isAvailable: { type: DataTypes.BOOLEAN, defaultValue: true },
  lastUpdated: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, {
  timestamps: true,
  indexes: [
    { unique: true, fields: ["productId", "storeId"] },
    { fields: ["storeId"] },
    { fields: ["productId"] },
  ],
});

module.exports = Price;
