const pagination = (defaultLimit = 20, maxLimit = 100) => {
  return (req, res, next) => {
    const limit = Math.min(Number(req.query.limit) || defaultLimit, maxLimit);
    const offset = Number(req.query.offset) || 0;
    req.pagination = { limit, offset };
    next();
  };
};

module.exports = pagination;
