const { Project, Task, User } = require("../models");
const { logActivity } = require("../services/activityLogService");

const createProject = async (req, res) => {
  const { name, description, memberIds } = req.body;
  const userId = req.user.id;
  try {
    const project = await Project.create({ name, description, userId });

    const membersToAdd =
      memberIds && memberIds.length > 0 ? [...memberIds, userId] : [userId];

    await project.addMembers(membersToAdd);

    await logActivity({
      userId,
      action: "project_created",
      entityType: "project",
      entityId: project.id,
      meta: { userId },
    });

    res
      .status(201)
      .json({ message: "Project created successfully", project: project });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to create project", error: error.message });
  }
};

const getProjects = async (req, res) => {
  const userId = req.user.id;
  try {
    const projects = await Project.findAll({
      where: { userId },
      include: [
        {
          model: Task,
          attributes: ["id", "title", "status", "priority", "dueDate"],
        },
        {
          model: User,
          as: "members",
          through: { attributes: [] },
          attributes: ["id", "username", "email"],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    res.status(200).json(projects);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to fetch projects", error: error.message });
  }
};

const updateProject = async (req, res) => {
  const { id } = req.params;
  const { name, description } = req.body;
  const userId = req.user.id;
  try {
    const project = await Project.findOne({ where: { id, userId } });
    if (!project) return res.status(404).json({ message: "Project not found" });

    if (name) project.name = name;
    if (description) project.description = description;

    await project.save();

    await logActivity({
      userId,
      action: "project_updated",
      entityType: "project",
      entityId: project.id,
      meta: { updates: { name, description } },
    });

    res.status(200).json({ message: "Project updated successfully", project });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to update project", error: error.message });
  }
};

const deleteProject = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  try {
    const project = await Project.findOne({ where: { id, userId } });
    if (!project) return res.status(404).json({ message: "Project not found" });

    await project.destroy();

    await logActivity({
      userId,
      action: "project_deleted",
      entityType: "project",
      entityId: project.id,
    });

    res.status(200).json({ message: "Project deleted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to delete project", error: error.message });
  }
};

module.exports = {
  createProject,
  getProjects,
  updateProject,
  deleteProject,
};
