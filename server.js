const app = require("./app");
const sequelize = require("./config/db");

const PORT = process.env.PORT || 5001;

sequelize
  .authenticate()
  .then(() => {
    console.log("Database Connected.");
    return sequelize.sync({ alter: true });
  })
  .then(() => {
    console.log("All models synchronized successfully.");

    app.listen(PORT, () => {
      console.log(`Server is running on port:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Unable to connect to Database:", error);
  });
