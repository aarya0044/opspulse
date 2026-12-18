const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/users
exports.getUsers = asyncHandler(async (req, res) => {
  const users = await User.find().sort({ name: 1 });
  res.json({ success: true, data: users });
});
