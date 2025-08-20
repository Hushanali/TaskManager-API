const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/verifyToken");
const isProjectMember = require("../middleware/isProjectMember");
const isTaskOwner = require("../middleware/isTaskOwner");
const pagination = require("../middleware/pagination");
const {
  createTask,
  getTasks,
  getTaskByProjectId,
  updateTask,
  deleteTask,
} = require("../controllers/taskController");

router.use(verifyToken);

router.post("/", isProjectMember, createTask);
router.get("/", pagination(), isProjectMember, getTasks);
router.get(
  "/project/:projectId",
  pagination(),
  isProjectMember,
  getTaskByProjectId
);
router.put("/:id", isTaskOwner, updateTask);
router.delete("/:id", isTaskOwner, deleteTask);

module.exports = router;
