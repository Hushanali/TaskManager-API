module.exports = (sequelize, DataTypes) => {
  const TaskAssignee = sequelize.define(
    "TaskAssignee",
    {
      taskId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "Tasks",
          key: "id",
        },
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "Users",
          key: "id",
        },
      },
    },
    {
      timestamps: true,
      tableName: "TaskAssignees",
    }
  );

  TaskAssignee.associate = (models) => {
    TaskAssignee.belongsTo(models.Task, { foreignKey: "taskId" });
    TaskAssignee.belongsTo(models.User, { foreignKey: "userId" });
  };

  return TaskAssignee;
};
