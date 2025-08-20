const { Task, Comment, User } = require("../models");
const { logActivity } = require("../services/activityLogService");

const createComment = async (req, res) => {
  const { taskId } = req.params;
  const { text } = req.body;
  try {
    const task = await Task.findByPk(taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const comment = await Comment.create({
      text,
      taskId,
      userId: req.user.id,
    });

    await logActivity({
      userId: req.user.id,
      action: "comment_created",
      entityType: "comment",
      entityId: comment.id,
      meta: { taskId },
    });

    res
      .status(200)
      .json({ message: "Comment created successfully", comment: comment });
  } catch (error) {
    console.error("Error creating comment:", error);
    res
      .status(500)
      .json({ message: "Error creating comment", error: error.message });
  }
};

const getCommentsByTask = async (req, res) => {
  const { taskId } = req.params;
  const { limit, offset } = req.pagination;

  try {
    const comments = await Comment.findAll({
      where: { taskId },
      include: { model: User, attributes: ["id", "username", "email"] },
      order: [["createdAt", "ASC"]],
      limit,
      offset,
    });

    res.status(200).json(comments);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching comments", error: error.message });
  }
};

const deleteComment = async (req, res) => {
  const { id } = req.params;
  try {
    const comment = await Comment.findByPk(id);
    if (!comment) return res.status(404).json({ message: "Comment not found" });

    if (comment.userId !== req.user.id)
      return res
        .status(403)
        .json({ message: "Not authorized to delete this comment" });

    await comment.destroy();

    await logActivity({
      userId: req.user.id,
      action: "comment_deleted",
      entityType: "comment",
      entityId: comment.id,
    });

    res.status(200).json({ message: "Comment deleted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error deleting comment", error: error.message });
  }
};

module.exports = {
  createComment,
  getCommentsByTask,
  deleteComment,
};
