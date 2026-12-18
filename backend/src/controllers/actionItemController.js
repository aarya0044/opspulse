const ActionItem = require('../models/ActionItem');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/action-items?status=&priority=&overdue=
exports.getActionItems = asyncHandler(async (req, res) => {
  const { status, priority, overdue } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (overdue === 'true') {
    filter.status = { $ne: 'Completed' };
    filter.dueDate = { $lt: new Date() };
  }

  const items = await ActionItem.find(filter)
    .populate('incident', 'title severity status')
    .populate('assignee', 'name email role')
    .sort({ status: 1, dueDate: 1, createdAt: -1 });

  res.json({ success: true, data: items });
});

// POST /api/action-items
exports.createActionItem = asyncHandler(async (req, res) => {
  const { title, description, incident, assignee, priority, status, dueDate } = req.body;

  const item = await ActionItem.create({
    title: title.trim(),
    description: description?.trim() || '',
    incident: incident || null,
    assignee: assignee || null,
    priority: priority || 'Medium',
    status: status || 'To Do',
    dueDate: dueDate ? new Date(dueDate) : null,
    completedAt: status === 'Completed' ? new Date() : null,
    createdBy: req.user?._id || null,
  });

  await item.populate([
    { path: 'incident', select: 'title severity status' },
    { path: 'assignee', select: 'name email role' },
  ]);

  res.status(201).json({ success: true, data: item });
});

// PUT /api/action-items/:id
exports.updateActionItem = asyncHandler(async (req, res) => {
  const item = await ActionItem.findById(req.params.id);
  if (!item) throw new AppError('Action item not found', 404);

  const updatable = ['title', 'description', 'incident', 'assignee', 'priority', 'status', 'dueDate'];
  updatable.forEach((field) => {
    if (req.body[field] !== undefined) {
      if (field === 'dueDate') {
        item.dueDate = req.body.dueDate ? new Date(req.body.dueDate) : null;
      } else if (field === 'assignee' || field === 'incident') {
        item[field] = req.body[field] || null;
      } else {
        item[field] = req.body[field];
      }
    }
  });

  if (req.body.status === 'Completed' && !item.completedAt) {
    item.completedAt = new Date();
  } else if (req.body.status && req.body.status !== 'Completed') {
    item.completedAt = null;
  }

  await item.save();
  await item.populate([
    { path: 'incident', select: 'title severity status' },
    { path: 'assignee', select: 'name email role' },
  ]);

  res.json({ success: true, data: item });
});

// DELETE /api/action-items/:id
exports.deleteActionItem = asyncHandler(async (req, res) => {
  const item = await ActionItem.findByIdAndDelete(req.params.id);
  if (!item) throw new AppError('Action item not found', 404);
  res.json({ success: true, message: 'Action item deleted' });
});
