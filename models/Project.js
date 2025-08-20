module.exports = (sequelize, DataTypes) => {
  const Project = sequelize.define(
    "Project",
    {
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      description: {
        type: DataTypes.STRING,
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      timestamps: true,
    }
  );

  Project.associate = (models) => {
    Project.belongsTo(models.User, {
      foreignKey: "userId",
      onDelete: "CASCADE",
    });
    Project.hasMany(models.Task, {
      foreignKey: "projectId",
      onDelete: "CASCADE",
    });
    Project.hasMany(models.ProjectMember, {
      foreignKey: "projectId",
      as: "projectMembers",
      onDelete: "CASCADE",
    });
    Project.belongsToMany(models.User, {
      through: "ProjectMembers",
      as: "members",
      foreignKey: "projectId",
      otherKey: "userId",
    });
  };
  return Project;
};
