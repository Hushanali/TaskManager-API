const { User } = require("../models");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET;

const register = async (req, res) => {
  const { username, email, password, role } = req.body;

  try {
    const existingEmail = await User.findOne({ where: { email } });
    if (existingEmail)
      return res
        .status(400)
        .json({ message: "Email already exist. Please login" });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      username,
      email,
      password: hashedPassword,
      role,
    });

    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: "4h" });

    res.status(201).json({
      message: "User registered Successfully",
      token,
      email,
      username,
      role,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const logIn = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ where: { email } });
    if (!user)
      return res
        .status(400)
        .json({ message: "User does not exist. Please register." });

    const isPasswordMatch = await user.comparePassword(password);
    if (!isPasswordMatch)
      return res.status(400).json({ message: "Invalid Credentials" });

    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: "4h" });

    res.status(200).json({
      message: "User logged in successfully",
      token,
      userId: user.id,
      username: user.username,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const profile = async (req, res) => {
  try {
    const user = req.user;
    res.json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
  }
};

module.exports = { register, logIn, profile };
