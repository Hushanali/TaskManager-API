require("dotenv").config();
// require("dotenv").config({
//   path: process.env.NODE_ENV === "test" ? ".env.test" : ".env",
// });
const { Sequelize } = require("sequelize");

const sequelize = new Sequelize(process.env.DB_URL, {
  dialect: "postgres",
  logging: false,
});

module.exports = sequelize;
