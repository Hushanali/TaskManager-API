module.exports = (sequelize, DataTypes) => {
  const ProjectMember = sequelize.define(
    "ProjectMember",
    {
      projectId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "Projects",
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
      tableName: "ProjectMembers",
    }
  );

  ProjectMember.associate = (models) => {
    ProjectMember.belongsTo(models.Project, { foreignKey: "projectId" });
    ProjectMember.belongsTo(models.User, { foreignKey: "userId" });
  };

  return ProjectMember;
};
