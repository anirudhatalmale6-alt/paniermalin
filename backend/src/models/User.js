const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");
const bcrypt = require("bcryptjs");

const User = sequelize.define("User", {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  email: { type: DataTypes.STRING, allowNull: false, unique: true, validate: { isEmail: true } },
  password: { type: DataTypes.STRING, allowNull: true },
  firstName: { type: DataTypes.STRING, allowNull: true },
  lastName: { type: DataTypes.STRING, allowNull: true },
  avatar: { type: DataTypes.STRING, allowNull: true },
  role: { type: DataTypes.ENUM("user", "admin"), defaultValue: "user" },
  googleId: { type: DataTypes.STRING, allowNull: true, unique: true },
  isPremium: { type: DataTypes.BOOLEAN, defaultValue: false },
  premiumExpiresAt: { type: DataTypes.DATE, allowNull: true },
  stripeCustomerId: { type: DataTypes.STRING, allowNull: true },
  comparisonsUsedThisMonth: { type: DataTypes.INTEGER, defaultValue: 0 },
  comparisonsResetAt: { type: DataTypes.DATE, allowNull: true },
  totalSavings: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  defaultLat: { type: DataTypes.DECIMAL(10, 7), allowNull: true },
  defaultLng: { type: DataTypes.DECIMAL(10, 7), allowNull: true },
  defaultRadius: { type: DataTypes.INTEGER, defaultValue: 10 },
  resetToken: { type: DataTypes.STRING, allowNull: true },
  resetTokenExpires: { type: DataTypes.DATE, allowNull: true },
}, {
  timestamps: true,
  hooks: {
    beforeCreate: async (user) => {
      if (user.password) {
        user.password = await bcrypt.hash(user.password, 12);
      }
    },
    beforeUpdate: async (user) => {
      if (user.changed("password") && user.password) {
        user.password = await bcrypt.hash(user.password, 12);
      }
    },
  },
});

User.prototype.comparePassword = async function (candidatePassword) {
  if (!this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

User.prototype.toJSON = function () {
  const values = { ...this.get() };
  delete values.password;
  delete values.resetToken;
  delete values.resetTokenExpires;
  return values;
};

module.exports = User;
