const mongoose = require('mongoose');
const { USER_ROLES } = require('../constants');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, select: false },
    role: {
      type: String,
      enum: USER_ROLES,
      default: 'Developer',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
