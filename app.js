const express = require("express");
const cors = require("cors");
const authRoute = require("./routes/authRoutes");
const userRoute = require("./routes/userRoutes");
const projectRoute = require("./routes/projectRoutes");
const taskRoute = require("./routes/taskRoutes");
const commentRoute = require("./routes/commentRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/auth", authRoute);
app.use("/user", userRoute);
app.use("/project", projectRoute);
app.use("/task", taskRoute);
app.use("/comment", commentRoute);

module.exports = app;
