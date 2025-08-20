const express = require("express");
const router = express.Router();
const {
  getAllUser,
  getUserById,
  updateUser,
  deleteUserById,
} = require("../controllers/userController");
const verifyToken = require("../middleware/verifyToken");
const isAdmin = require("../middleware/isAdmin");

router.use(verifyToken);

router.get("/", isAdmin, getAllUser);
router.get("/:id", getUserById);
router.put("/:id", updateUser);
router.delete("/:id", deleteUserById);

module.exports = router;
