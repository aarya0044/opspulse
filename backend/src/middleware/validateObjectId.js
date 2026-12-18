const AppError = require('../utils/AppError');

const OBJECT_ID = /^[0-9a-fA-F]{24}$/;
exports.isObjectId = (value) => OBJECT_ID.test(String(value));

// Usage: validateObjectId('id') -> rejects /api/incidents/abc with 400
exports.validateObjectId = (param = 'id') => (req, res, next) => {
  if (!OBJECT_ID.test(req.params[param])) {
    return next(new AppError(`Invalid ${param}: "${req.params[param]}" is not a valid ID`, 400));
  }
  next();
};
