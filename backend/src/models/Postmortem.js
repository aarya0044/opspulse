const mongoose = require('mongoose');
const { SEVERITIES } = require('../constants');

const timelineEntrySchema = new mongoose.Schema(
  {
    time: { type: String, required: true },
    event: { type: String, required: true },
  },
  { _id: false }
);

const postmortemSchema = new mongoose.Schema(
  {
    incident: { type: mongoose.Schema.Types.ObjectId, ref: 'Incident', required: true, unique: true },
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', default: null },
    summary: { type: String, required: true, trim: true, maxlength: 2000 },
    severity: { type: String, enum: SEVERITIES, required: true },
    impactDescription: { type: String, trim: true, maxlength: 2000, default: '' },
    detectionMethod: { type: String, trim: true, maxlength: 300, default: 'Manual / Alerting' },
    timeline: [timelineEntrySchema],
    rootCause: { type: String, trim: true, maxlength: 3000, default: '' },
    resolutionSteps: { type: String, trim: true, maxlength: 3000, default: '' },
    wentWell: { type: String, trim: true, maxlength: 2000, default: '' },
    toImprove: { type: String, trim: true, maxlength: 2000, default: '' },
    preventiveActions: { type: String, trim: true, maxlength: 2000, default: '' },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    status: { type: String, enum: ['Draft', 'Published'], default: 'Draft' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Postmortem', postmortemSchema);
