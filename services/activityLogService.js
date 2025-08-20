const { ActivityLog } = require("../models");

const logActivity = async ({
  userId,
  action,
  entityType,
  entityId,
  meta = {},
}) => {
  try {
    await ActivityLog.create({ userId, action, entityType, entityId, meta });
  } catch (error) {
    console.warn("ActivityLog error: ", error.message);
  }
};

module.exports = { logActivity };
