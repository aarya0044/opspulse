const mongoose = require('mongoose');
const { SEVERITIES, STATUSES } = require('../constants');

// Activity history is embedded in the incident: it is small and always read with it.
const activitySchema = new mongoose.Schema(
  {
    action: { type: String, required: true }, // created, status_changed, assigned, commented...
    message: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const incidentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    severity: { type: String, enum: SEVERITIES, required: true },
    status: { type: String, enum: STATUSES, default: 'Open' },
    assignee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    resolvedAt: { type: Date, default: null },
    activity: [activitySchema],
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

incidentSchema.index({ status: 1, severity: 1 });
incidentSchema.index({ service: 1 });
incidentSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Incident', incidentSchema);
