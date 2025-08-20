const request = require("supertest");
const app = require("../app");
const { Task, TaskAssignee, Project } = require("../models");
const { logActivity } = require("../services/activityLogService");

jest.mock("../middleware/verifyToken", () => (req, res, next) => {
  req.user = { id: 1 };
  req.pagination = { limit: 10, offset: 0 };
  next();
});

jest.mock("../middleware/isProjectMember", () => (req, res, next) => next());

jest.mock("../middleware/isTaskOwner", () => (req, res, next) => next());

jest.mock("../models", () => ({
  Task: {
    create: jest.fn(),
    findAll: jest.fn(),
    findByPk: jest.fn(),
  },
  Project: { findByPk: jest.fn() },
  TaskAssignee: {
    destroy: jest.fn(),
    bulkCreate: jest.fn(),
  },
}));

jest.mock("../services/activityLogService", () => ({
  logActivity: jest.fn(),
}));

const token = "mockToken123";

describe("Task Controller", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should create a task", async () => {
    const mockTask = {
      id: 1,
      title: "Test task",
      description: "Test task description",
      addAssignedTo: jest.fn().mockResolvedValue(true),
    };
    Task.create.mockResolvedValue(mockTask);

    const mockTaskFromFind = {
      id: 1,
      title: "Test task",
      description: "Test task description",
      AssignedTo: [],
    };
    Task.findByPk.mockResolvedValue(mockTaskFromFind);

    const res = await request(app)
      .post("/task")
      .send({
        title: "Test task",
        description: "Test task description",
        status: "todo",
        priority: "high",
        projectId: 1,
      })
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(201);
    expect(res.body.task).toEqual(mockTaskFromFind);
    expect(Task.create).toHaveBeenCalled();
    expect(logActivity).toHaveBeenCalled();
  });

  it("should get all tasks list", async () => {
    const mockTasks = [
      { id: 1, title: "Task1" },
      { id: 2, title: "Task2" },
    ];
    Task.findAll.mockResolvedValue(mockTasks);

    const res = await request(app)
      .get("/task")
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(mockTasks);
    expect(Task.findAll).toHaveBeenCalled();
  });

  it("should get tasks by projectId", async () => {
    const mockProject = { id: 1, name: "Project 1" };
    Project.findByPk.mockResolvedValue(mockProject);

    const mockTasks = [
      { id: 1, title: "Task1", projectId: 1, AssignedTo: [], Comments: [] },
    ];
    Task.findAll.mockResolvedValue(mockTasks);

    const res = await request(app)
      .get("/task/project/1")
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(mockTasks);
  });

  it("should update task", async () => {
    const mockTask = {
      id: 1,
      title: "Updated Task",
      save: jest.fn().mockResolvedValue(true),
    };
    Task.findByPk.mockResolvedValue(mockTask);

    const res = await request(app)
      .put("/task/1")
      .send({ title: "Updated Task" })
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(mockTask.title).toBe("Updated Task");
    expect(mockTask.save).toHaveBeenCalled();
    expect(logActivity).toHaveBeenCalled();
  });

  it("should return 404 if task not found to update", async () => {
    Task.findByPk.mockResolvedValue(null);

    const res = await request(app)
      .put("/task/99")
      .send({ title: "Updated Task" })
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty("message", "Task not found");
  });

  it("should delete task if found", async () => {
    const mockTask = { id: 1, destroy: jest.fn().mockResolvedValue(true) };
    Task.findByPk.mockResolvedValue(mockTask);

    const res = await request(app)
      .delete("/task/1")
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("message", "Task deleted successfully");
    expect(mockTask.destroy).toHaveBeenCalled();
    expect(logActivity).toHaveBeenCalled();
  });

  it("should return 404 if task not found to delete", async () => {
    Task.findByPk.mockResolvedValue(null);

    const res = await request(app)
      .delete("/task/99")
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty("message", "Task not found");
  });

  it("should assign users to a task", async () => {
    TaskAssignee.destroy.mockResolvedValue(true);
    TaskAssignee.bulkCreate.mockResolvedValue(true);

    await require("../controllers/taskController").assignUsersToTask(1, [1, 2]);

    expect(TaskAssignee.destroy).toHaveBeenCalledWith({ where: { taskId: 1 } });
    expect(TaskAssignee.bulkCreate).toHaveBeenCalledWith([
      { taskId: 1, userId: 1 },
      { taskId: 1, userId: 2 },
    ]);
  });
});
