const mongoose = require('mongoose');
const { ACTION_ITEM_STATUSES, ACTION_ITEM_PRIORITIES } = require('../constants');

const actionItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 140 },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    incident: { type: mongoose.Schema.Types.ObjectId, ref: 'Incident', default: null },
    assignee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    priority: { type: String, enum: ACTION_ITEM_PRIORITIES, default: 'Medium' },
    status: { type: String, enum: ACTION_ITEM_STATUSES, default: 'To Do' },
    dueDate: { type: Date, default: null },
    completedAt: { type: Date, default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

actionItemSchema.index({ status: 1, priority: 1, dueDate: 1 });

module.exports = mongoose.model('ActionItem', actionItemSchema);
