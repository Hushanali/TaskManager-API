const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/verifyToken");
const validate = require("../middleware/validate");
const { register, logIn, profile } = require("../controllers/authController");

router.post("/register", validate.register, register);
router.post("/login", validate.login, logIn);
router.get("/profile", verifyToken, profile);

module.exports = router;
