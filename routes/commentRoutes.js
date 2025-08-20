const express = require("express");
const router = express.Router();
const pagination = require("../middleware/pagination");
const {
  createComment,
  getCommentsByTask,
  deleteComment,
} = require("../controllers/commentController");
const verifyToken = require("../middleware/verifyToken");
const canComment = require("../middleware/canComment");

router.use(verifyToken);

router.post("/task/:taskId", canComment, createComment);
router.get("/task/:taskId", pagination(), canComment, getCommentsByTask);
router.delete("/:id", canComment, deleteComment);

module.exports = router;
