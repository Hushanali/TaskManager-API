const { Project } = require("../models");

const isProjectCreator = async (req, res, next) => {
  const userId = req.user.id;
  const projectId = req.params.id;

  try {
    const project = await Project.findByPk(projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });

    if (project.userId !== userId)
      return res
        .status(403)
        .json({ message: "Only project creator can perform this action" });

    next();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = isProjectCreator;
