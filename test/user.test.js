const request = require("supertest");
const app = require("../app");
const { User } = require("../models");
const { logActivity } = require("../services/activityLogService");

jest.mock("../middleware/verifyToken", () => (req, res, next) => {
  req.user = { id: 1, role: "admin" };
  next();
});
jest.mock("../middleware/isAdmin", () => (req, res, next) => next());

jest.mock("../models", () => ({
  User: {
    findAll: jest.fn(),
    findByPk: jest.fn(),
  },
}));

jest.mock("../services/activityLogService", () => ({
  logActivity: jest.fn(),
}));

const token = "mockToken123";

describe("User API Tests", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should get all User", async () => {
    const mockUsers = [
      { id: 1, username: "John", email: "john@example.com" },
      { id: 2, username: "Jane", email: "Jane@example.com" },
    ];

    User.findAll.mockResolvedValue(mockUsers);

    const res = await request(app)
      .get("/user")
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(mockUsers);
    expect(User.findAll).toHaveBeenCalledWith({
      attributes: { exclude: ["password"] },
    });
  });

  it("should return user by ID", async () => {
    const mockUser = { id: 1, username: "John", email: "john@example.com" };

    User.findByPk.mockResolvedValue(mockUser);

    const res = await request(app)
      .get("/user/1")
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(mockUser);
    expect(User.findByPk).toHaveBeenCalledWith("1", {
      attributes: { exclude: ["password"] },
    });
  });

  it("should return 404 if user not found", async () => {
    User.findByPk.mockResolvedValue(null);

    const res = await request(app).get("/user/99");

    expect(res.statusCode).toBe(404);
    expect(res.body.message).toBe("User not found");
  });

  it("should update a user", async () => {
    const mockUser = {
      id: 1,
      username: "OldName",
      email: "old@example.com",
      save: jest.fn().mockResolvedValue(true),
    };

    User.findByPk.mockResolvedValue(mockUser);

    const res = await request(app)
      .put("/user/1")
      .send({
        username: "NewName",
        email: "new@example.com",
      })
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(mockUser.username).toBe("NewName");
    expect(mockUser.email).toBe("new@example.com");
    expect(mockUser.save).toHaveBeenCalled();
    expect(logActivity).toHaveBeenCalled();
  });

  it("should return 404 if user to update is not found", async () => {
    User.findByPk.mockResolvedValue(null);

    const res = await request(app)
      .put("/user/99")
      .send({
        username: "Test",
      })
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty("message", "User not found");
  });

  it("should delete a user", async () => {
    const mockUser = {
      id: 1,
      destroy: jest.fn().mockResolvedValue(true),
    };
    User.findByPk.mockResolvedValue(mockUser);

    const res = await request(app)
      .delete("/user/1")
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("message", "User deleted successfully");
    expect(mockUser.destroy).toHaveBeenCalled();
    expect(logActivity).toHaveBeenCalled();
  });

  it("should return 404 if trying to delete non-existent user", async () => {
    User.findByPk.mockResolvedValue(null);

    const res = await request(app)
      .delete("/user/99")
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty("message", "User not found");
  });
});
