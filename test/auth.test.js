const request = require("supertest");
const app = require("../app");
const { User } = require("../models");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

jest.mock("bcrypt");
jest.mock("jsonwebtoken");

jest.mock("../models", () => ({
  User: {
    findOne: jest.fn(),
    create: jest.fn(),
  },
}));

jest.mock("../middleware/verifyToken", () => (req, res, next) => {
  req.user = {
    id: 1,
    username: "John",
    email: "john@example.com",
    role: "admin",
  };
  next();
});

const token = "mockToken123";

describe("Auth Controller Tests", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("Register Auth Routes", () => {
    it("should register a user", async () => {
      User.findOne.mockResolvedValue(null);
      bcrypt.genSalt.mockResolvedValue("salt");
      bcrypt.hash.mockResolvedValue("hashedPassword");
      User.create.mockResolvedValue({ id: 1 });
      jwt.sign.mockReturnValue(token);

      const res = await request(app).post("/auth/register").send({
        username: "John",
        email: "john@example.com",
        password: "John@123",
        role: "member",
      });

      expect(res.statusCode).toBe(201);
      expect(res.body).toHaveProperty("token");
      expect(res.body).toMatchObject({
        message: "User registered Successfully",
        token,
        email: "john@example.com",
        username: "John",
        role: "member",
      });
    });

    it("should return 400 if email already exist", async () => {
      User.findOne.mockResolvedValue({ id: 1 });

      const res = await request(app).post("/auth/register").send({
        username: "John",
        email: "john@example.com",
        password: "John@123",
      });

      expect(res.statusCode).toBe(400);
      expect(res.body).toHaveProperty(
        "message",
        "Email already exist. Please login"
      );
    });
  });

  describe("Login Auth Routes", () => {
    it("should login a user", async () => {
      const mockUser = {
        id: 1,
        username: "John",
        comparePassword: jest.fn().mockResolvedValue(true),
      };

      User.findOne.mockResolvedValue(mockUser);
      jwt.sign.mockReturnValue(token);

      const res = await request(app).post("/auth/login").send({
        email: "john@example.com",
        password: "John@123",
      });

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty("token");
      expect(res.body).toMatchObject({
        message: "User logged in successfully",
        token,
        userId: 1,
        username: "John",
      });
      expect(mockUser.comparePassword).toHaveBeenCalledWith("John@123");
    });

    it("should return 400 if non-existent user", async () => {
      User.findOne.mockResolvedValue(null);

      const res = await request(app).post("/auth/login").send({
        email: "john@example.com",
        password: "John@123",
      });

      expect(res.statusCode).toBe(400);
      expect(res.body).toHaveProperty(
        "message",
        "User does not exist. Please register."
      );
    });

    it("should return 400 if wrong password", async () => {
      const mockUser = {
        comparePassword: jest.fn().mockResolvedValue(false),
      };

      User.findOne.mockResolvedValue(mockUser);

      const res = await request(app).post("/auth/login").send({
        email: "john@example.com",
        password: "Jane@123",
      });

      expect(res.statusCode).toBe(400);
      expect(res.body).toHaveProperty("message", "Invalid Credentials");
    });
  });

  describe("Profile Route", () => {
    it("should return the logged-in user profile", async () => {
      const res = await request(app)
        .get("/auth/profile")
        .set("Authorization", `Bearer ${token}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.user).toMatchObject({
        id: 1,
        username: "John",
        email: "john@example.com",
        role: "admin",
      });
    });

    it("should return 401 if no token is provided", async () => {
      jest.resetModules();
      jest.unmock("../middleware/verifyToken");
      const app = require("../app");

      const res = await request(app).get("/auth/profile");

      expect(res.statusCode).toBe(401);
      expect(res.body).toHaveProperty(
        "message",
        "Access denied: No token provided"
      );
    });
  });
});
