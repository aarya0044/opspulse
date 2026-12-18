const mongoose = require('mongoose');
const { SERVICE_ENVIRONMENTS, SERVICE_CRITICALITIES } = require('../constants');

const serviceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true, minlength: 2, maxlength: 80 },
    description: { type: String, trim: true, maxlength: 500, default: '' },
    owner: { type: String, trim: true, maxlength: 80, default: 'Platform Engineering' },
    environment: { type: String, enum: SERVICE_ENVIRONMENTS, default: 'Production' },
    criticality: { type: String, enum: SERVICE_CRITICALITIES, default: 'High' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

serviceSchema.index({ environment: 1, criticality: 1 });

module.exports = mongoose.model('Service', serviceSchema);
