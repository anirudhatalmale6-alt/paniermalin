const { Sequelize } = require("sequelize");
const path = require("path");

let sequelize;

if (process.env.DB_DIALECT === "sqlite" || !process.env.DB_HOST) {
  sequelize = new Sequelize({
    dialect: "sqlite",
    storage: path.join(__dirname, "../../data/paniermalin.db"),
    logging: process.env.NODE_ENV === "development" ? console.log : false,
  });
} else {
  sequelize = new Sequelize(
    process.env.DB_NAME || "paniermalin",
    process.env.DB_USER || "postgres",
    process.env.DB_PASSWORD || "",
    {
      host: process.env.DB_HOST || "localhost",
      port: process.env.DB_PORT || 5432,
      dialect: "postgres",
      logging: process.env.NODE_ENV === "development" ? console.log : false,
      pool: { max: 10, min: 0, acquire: 30000, idle: 10000 },
    }
  );
}

module.exports = sequelize;
