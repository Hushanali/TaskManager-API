const { Op } = require("sequelize");
const { Comment, Task, TaskAssignee, User, Project } = require("../models");
const { logActivity } = require("../services/activityLogService");

const createTask = async (req, res) => {
  const {
    title,
    description,
    status,
    priority,
    dueDate,
    assignedToIds,
    projectId,
  } = req.body;

  try {
    const task = await Task.create({
      title,
      description,
      status,
      priority,
      dueDate,
      projectId,
    });

    if (assignedToIds && assignedToIds.length > 0) {
      await task.addAssignedTo(assignedToIds);
    }

    const createdTask = await Task.findByPk(task.id, {
      include: [
        {
          model: User,
          as: "AssignedTo",
          attributes: ["id", "username", "email"],
        },
      ],
    });

    await logActivity({
      userId: req.user.id,
      action: "task_created",
      entityType: "task",
      entityId: task.id,
      meta: { projectId },
    });

    res
      .status(201)
      .json({ message: "Task created successfully", task: createdTask });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to create task", error: error.message });
  }
};

const getTasks = async (req, res) => {
  const { status, priority, dueFrom, dueTo, projectId } = req.query;
  const { limit, offset } = req.pagination;

  const where = {};
  if (status) where.status = status;
  if (priority) where.priority = priority;
  if (projectId) where.projectId = Number(projectId);
  if (dueFrom || dueTo) {
    where.dueDate = {};
    if (dueFrom) where.dueDate[Op.gte] = new Date(dueFrom);
    if (dueTo) where.dueDate[Op.lte] = new Date(dueTo);
  }

  try {
    const tasks = await Task.findAll({
      where,
      include: [
        {
          model: User,
          as: "AssignedTo",
          attributes: ["id", "username", "email"],
        },
        {
          model: Comment,
          attributes: ["id", "text", "createdAt"],
          include: { model: User, attributes: ["id", "username"] },
        },
      ],
      order: [["dueDate", "ASC"]],
      limit,
      offset,
    });

    res.status(200).json(tasks);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to fetch tasks", error: error.message });
  }
};

const getTaskByProjectId = async (req, res) => {
  const { projectId } = req.params;
  const { limit, offset } = req.pagination;

  try {
    const project = await Project.findByPk(projectId);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    const tasks = await Task.findAll({
      where: { projectId },
      include: [
        {
          model: User,
          as: "AssignedTo",
          attributes: ["id", "username", "email"],
        },
        {
          model: Comment,
          attributes: ["id", "text", "createdAt"],
          include: { model: User, attributes: ["id", "username"] },
        },
      ],
      order: [["dueDate", "ASC"]],
      limit,
      offset,
    });

    if (!tasks.length) {
      return res.status(200).json({
        message: "No tasks found for this project",
        tasks: [],
      });
    }

    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch task by projectId",
      error: error.message,
    });
  }
};

const updateTask = async (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  try {
    const task = await Task.findByPk(id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    Object.assign(task, updates);

    await task.save();

    await logActivity({
      userId: req.user.id,
      action: "task_updated",
      entityType: "task",
      entityId: task.id,
      meta: { updates },
    });

    res.status(200).json({ message: "Task updated successfully", task });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update task",
      error: error.message,
    });
  }
};

const deleteTask = async (req, res) => {
  const { id } = req.params;
  try {
    const task = await Task.findByPk(id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    await task.destroy();

    await logActivity({
      userId: req.user.id,
      action: "task_deleted",
      entityType: "task",
      entityId: task.id,
    });
    res.status(200).json({ message: "Task deleted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to delete task", error: error.message });
  }
};

const assignUsersToTask = async (taskId, userIds) => {
  try {
    await TaskAssignee.destroy({ where: { taskId } });

    const assignments = userIds.map((userId) => ({
      taskId,
      userId,
    }));

    await TaskAssignee.bulkCreate(assignments);
  } catch (error) {
    throw new Error(`Failed to assign task: ${error.message}`);
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskByProjectId,
  updateTask,
  deleteTask,
  assignUsersToTask,
};
