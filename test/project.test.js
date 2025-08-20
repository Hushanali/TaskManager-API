const request = require("supertest");
const app = require("../app");
const { Project, Task, User, ProjectMember } = require("../models");
const { logActivity } = require("../services/activityLogService");

jest.mock("../middleware/verifyToken", () => (req, res, next) => {
  req.user = { id: 1 };
  next();
});
jest.mock("../middleware/isProjectCreator", () => (req, res, next) => next());

jest.mock("../models", () => ({
  Project: {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
  },
  Task: {},
  User: {},
  ProjectMember: {},
}));

jest.mock("../services/activityLogService", () => ({
  logActivity: jest.fn(),
}));

const token = "mockToken123";

describe("Project Controller API Tests", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should create a project", async () => {
    const mockProject = {
      id: 1,
      name: "Backend Project",
      description: "Test description of Backend Project",
      userId: 1,
      addMembers: jest.fn().mockResolvedValue(true),
    };
    Project.create.mockResolvedValue(mockProject);

    const res = await request(app)
      .post("/project")
      .send({
        name: "Backend Project",
        description: "Test description of Backend Project",
        memberIds: [2, 3],
      })
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(201);
    expect(res.body.project).toEqual({
      id: 1,
      name: "Backend Project",
      description: "Test description of Backend Project",
      userId: 1,
    });
    expect(Project.create).toHaveBeenCalled();
    expect(logActivity).toHaveBeenCalled();
  });

  it("should get all projects for logged-in user", async () => {
    const mockProjects = [
      { id: 1, name: "Proj1" },
      { id: 2, name: "Proj2" },
    ];
    Project.findAll.mockResolvedValue(mockProjects);

    const res = await request(app)
      .get("/project")
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(mockProjects);
    expect(Project.findAll).toHaveBeenCalled();
  });

  it("should update a project", async () => {
    const mockProject = {
      id: 1,
      name: "Old Project",
      description: "Old Project Description",
      save: jest.fn().mockResolvedValue(true),
    };
    Project.findOne.mockResolvedValue(mockProject);

    const res = await request(app)
      .put("/project/1")
      .send({ name: "New Project", description: "New Project Description" })
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(mockProject.name).toBe("New Project");
    expect(mockProject.description).toBe("New Project Description");
    expect(mockProject.save).toHaveBeenCalled();
    expect(logActivity).toHaveBeenCalled();
  });

  it("should return 404 if project not found on update", async () => {
    Project.findOne.mockResolvedValue(null);

    const res = await request(app)
      .put("/project/99")
      .send({ name: "Test" })
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty("message", "Project not found");
  });

  it("should delete a project", async () => {
    const mockProject = {
      id: 1,
      destroy: jest.fn().mockResolvedValue(true),
    };
    Project.findOne.mockResolvedValue(mockProject);

    const res = await request(app)
      .delete("/project/1")
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("message", "Project deleted successfully");
    expect(mockProject.destroy).toHaveBeenCalled();
    expect(logActivity).toHaveBeenCalled();
  });

  it("should return 404 if project not found on delete", async () => {
    Project.findOne.mockResolvedValue(null);

    const res = await request(app)
      .delete("/project/99")
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty("message", "Project not found");
  });
});
