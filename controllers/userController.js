const { User } = require("../models");
const { logActivity } = require("../services/activityLogService");

const getAllUser = async (req, res) => {
  try {
    const users = await User.findAll({ attributes: { exclude: ["password"] } });
    res.status(200).json(users);
  } catch (error) {
    res
      .status(500)
      .json({ error: "Failed to fetch users.", error: error.message });
  }
};

const getUserById = async (req, res) => {
  const { id } = req.params;
  try {
    const userById = await User.findByPk(id, {
      attributes: { exclude: ["password"] },
    });
    if (!userById) return res.status(404).json({ message: "User not found" });
    res.status(200).json(userById);
  } catch (error) {
    res
      .status(500)
      .json({ error: "Failed to fetch user.", error: error.message });
  }
};

const updateUser = async (req, res) => {
  const { id } = req.params;
  if (req.user.role !== "admin" && req.user.id !== Number(id)) {
    return res.status(403).json({ message: "Unauthorized" });
  }
  const { username, email } = req.body;
  try {
    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (username) user.username = username;
    if (email) user.email = email;

    await user.save();

    await logActivity({
      userId: req.user.id,
      action: "user_updated",
      entityType: "user",
      entityId: user.id,
    });

    res.status(200).json({ message: "User updated successfully", user: user });
  } catch (error) {
    res
      .status(500)
      .json({ error: "Failed to update user.", error: error.message });
  }
};

const deleteUserById = async (req, res) => {
  const { id } = req.params;

  if (req.user.role !== "admin" && req.user.id !== Number(id)) {
    return res.status(403).json({ message: "Unauthorized" });
  }
  try {
    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ message: "User not found" });

    await user.destroy();

    await logActivity({
      userId: req.user.id,
      action: "user_deleted",
      entityType: "user",
      entityId: user.id,
    });

    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ error: "Failed to delete user.", error: error.message });
  }
};

module.exports = {
  getAllUser,
  getUserById,
  updateUser,
  deleteUserById,
};
