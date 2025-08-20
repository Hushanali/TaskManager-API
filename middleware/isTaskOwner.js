const { Task, User } = require("../models");

const isTaskOwner = async (req, res, next) => {
  const userId = req.user.id;
  const taskId = req.params.id;

  try {
    const task = await Task.findByPk(taskId, {
      include: [{ model: User, as: "AssignedTo", attributes: ["id"] }],
    });
    if (!task) return res.status(404).json({ message: "Task not found" });

    const isAssignee = task.AssignedTo.find((user) => user.id === userId);

    if (!isAssignee)
      return res
        .status(403)
        .json({ message: "Access denied: Only task assignee allowed" });

    next();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = isTaskOwner;
