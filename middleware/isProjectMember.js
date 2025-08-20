const { Project, ProjectMember, Task } = require("../models");

const isProjectMember = async (req, res, next) => {
  try {
    const userId = req.user.id;
    let projectId;

    if (req.params?.taskId || req.body?.taskId) {
      const taskId = Number(req.params?.taskId || req.body?.taskId);
      const task = await Task.findByPk(taskId);
      if (!task) return res.status(404).json({ message: "Task not found" });
      projectId = task.projectId;
    } else if (req.params?.projectId) {
      projectId = Number(req.params.projectId);
    } else if (req.body?.projectId) {
      projectId = Number(req.body.projectId);
    } else if (req.query?.projectId) {
      projectId = Number(req.query.projectId);
    }

    if (!projectId) {
      return next();
    }

    const project = await Project.findByPk(projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const isCreator = project.userId === userId;
    const isMember = await ProjectMember.findOne({
      where: { projectId, userId },
    });

    if (!isCreator && !isMember) {
      return res
        .status(403)
        .json({ message: "Access denied: Not a project member" });
    }

    next();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = isProjectMember;
