const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Subscription = sequelize.define("Subscription", {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  userId: { type: DataTypes.UUID, allowNull: false, references: { model: "Users", key: "id" } },
  stripeSubscriptionId: { type: DataTypes.STRING, allowNull: true },
  plan: { type: DataTypes.ENUM("monthly", "yearly"), allowNull: false },
  status: { type: DataTypes.ENUM("active", "canceled", "past_due", "trialing"), defaultValue: "active" },
  startDate: { type: DataTypes.DATE, allowNull: false },
  endDate: { type: DataTypes.DATE, allowNull: true },
  canceledAt: { type: DataTypes.DATE, allowNull: true },
}, { timestamps: true });

module.exports = Subscription;
