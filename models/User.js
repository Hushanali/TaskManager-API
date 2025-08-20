const bcrypt = require("bcrypt");

module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define(
    "User",
    {
      username: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: { isEmail: true },
      },
      password: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      role: {
        type: DataTypes.ENUM("admin", "manager", "member"),
        defaultValue: "member",
      },
    },
    {
      timestamps: true,
    }
  );

  User.prototype.comparePassword = async function (password) {
    return await bcrypt.compare(password, this.password);
  };

  User.associate = (models) => {
    User.hasMany(models.Project, {
      foreignKey: "userId",
      as: "createdProjects",
      onDelete: "CASCADE",
    });
    User.hasMany(models.Comment, { foreignKey: "userId", onDelete: "CASCADE" });
    User.hasMany(models.ActivityLog, {
      foreignKey: "userId",
      onDelete: "CASCADE",
    });
    User.belongsToMany(models.Project, {
      through: "ProjectMembers",
      as: "memberProjects",
      foreignKey: "userId",
      otherKey: "projectId",
    });
    User.belongsToMany(models.Task, {
      through: "TaskAssignees",
      foreignKey: "userId",
      otherKey: "taskId",
      as: "Tasks",
    });
  };
  return User;
};
