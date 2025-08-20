const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/verifyToken");
const isProjectCreator = require("../middleware/isProjectCreator");
const {
  createProject,
  getProjects,
  updateProject,
  deleteProject,
} = require("../controllers/projectController");

router.use(verifyToken);

router.post("/", createProject);
router.get("/", getProjects);
router.put("/:id", isProjectCreator, updateProject);
router.delete("/:id", isProjectCreator, deleteProject);

module.exports = router;
