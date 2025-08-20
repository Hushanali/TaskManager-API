const request = require("supertest");
const app = require("../app");
const { Comment, Task } = require("../models");
const { logActivity } = require("../services/activityLogService");

jest.mock("../middleware/verifyToken", () => (req, res, next) => {
  req.user = { id: 1 };
  req.pagination = { limit: 10, offset: 0 };
  next();
});

jest.mock("../middleware/canComment", () => (req, res, next) => next());

jest.mock("../models", () => ({
  ...jest.requireActual("../models"),
  Task: {
    findByPk: jest.fn(),
  },
  Comment: {
    create: jest.fn(),
    findAll: jest.fn(),
    findByPk: jest.fn(),
  },
}));

jest.mock("../services/activityLogService", () => ({
  logActivity: jest.fn(),
}));

const token = "mockToken123";

describe("Comment Controller", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should create a comment", async () => {
    const mockTask = { id: 1, name: "Task 1" };
    Task.findByPk.mockResolvedValue(mockTask);

    const mockComment = { id: 1, text: "Test comment", taskId: 1, userId: 1 };
    Comment.create.mockResolvedValue(mockComment);

    const res = await request(app)
      .post("/comment/task/1")
      .send({ text: "Test comment" })
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.comment).toEqual(mockComment);
    expect(Task.findByPk).toHaveBeenCalledWith("1");
    expect(Comment.create).toHaveBeenCalled();
    expect(logActivity).toHaveBeenCalled();
  });

  it("should return 404 if task not found", async () => {
    Task.findByPk.mockResolvedValue(null);

    const res = await request(app)
      .post("/comment/task/999")
      .send({ text: "Test comment" })
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty("message", "Task not found");
  });

  it("should fetch comments for a task", async () => {
    const mockComments = [
      {
        id: 1,
        text: "Test Comment",
        userId: 1,
        taskId: 1,
      },
      {
        id: 2,
        text: "Test Comment 2",
        userId: 1,
        taskId: 1,
      },
    ];
    Comment.findAll.mockResolvedValue(mockComments);

    const res = await request(app)
      .get("/comment/task/1")
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(mockComments);
    expect(Comment.findAll).toHaveBeenCalled();
  });

  it("should delete comment if owned by user", async () => {
    const mockComment = {
      id: 1,
      userId: 1,
      destroy: jest.fn().mockResolvedValue(true),
    };
    Comment.findByPk.mockResolvedValue(mockComment);

    const res = await request(app)
      .delete("/comment/1")
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("message", "Comment deleted successfully");
    expect(Comment.findByPk).toHaveBeenCalledWith("1");
    expect(mockComment.destroy).toHaveBeenCalled();
    expect(logActivity).toHaveBeenCalled();
  });

  it("should return 404 if comment not found", async () => {
    Comment.findByPk.mockResolvedValue(null);

    const res = await request(app)
      .delete("/comment/999")
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty("message", "Comment not found");
  });

  it("should return 403 if user is not the owner", async () => {
    const mockComment = { id: 1, userId: 2 };
    Comment.findByPk.mockResolvedValue(mockComment);

    const res = await request(app)
      .delete("/comment/1")
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(403);
    expect(res.body).toHaveProperty(
      "message",
      "Not authorized to delete this comment"
    );
  });
});
