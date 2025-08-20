const { Task, TaskAssignee, ProjectMember } = require("../models");

const canComment = async (req, res, next) => {
  try {
    const { taskId } = req.params;
    const userId = req.user.id;

    if (!taskId) {
      return res.status(400).json({ message: "Task ID is required" });
    }

    const task = await Task.findByPk(taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const isMember = await ProjectMember.findOne({
      where: { projectId: task.projectId, userId },
    });

    const isAssignee = await TaskAssignee.findOne({
      where: { taskId: task.id, userId },
    });

    if (!isMember && !isAssignee) {
      return res.status(403).json({
        message:
          "Access denied: Must be project member or task assignee to comment",
      });
    }

    next();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = canComment;
