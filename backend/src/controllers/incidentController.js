const Incident = require('../models/Incident');
const Comment = require('../models/Comment');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const ASSIGNEE_FIELDS = 'name email role';
const SERVICE_FIELDS = 'name environment criticality';
const UPDATABLE = ['title', 'description', 'severity', 'status', 'assignee', 'service'];

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Returns the user, or throws 404 if the ID doesn't belong to a team member.
const findUserOrFail = async (id) => {
  const user = await User.findById(id);
  if (!user) throw new AppError('Assignee not found', 404);
  return user;
};

// GET /api/incidents?search=&severity=&status=&assignee=&page=&limit=&sortBy=&order=
exports.getIncidents = asyncHandler(async (req, res) => {
  const { search, severity, status, assignee, service, sortBy = 'createdAt', order = 'desc' } = req.query;
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;

  const filter = {};
  if (severity) filter.severity = severity;
  if (status) filter.status = status;
  if (service) filter.service = service;
  if (assignee) filter.assignee = assignee === 'unassigned' ? null : assignee;
  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i'); // case-insensitive
    filter.$or = [{ title: regex }, { description: regex }];
  }

  const [incidents, total] = await Promise.all([
    Incident.find(filter)
      .select('-activity') // keep list responses light
      .populate('assignee', ASSIGNEE_FIELDS)
      .populate('service', SERVICE_FIELDS)
      .sort({ [sortBy]: order === 'asc' ? 1 : -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Incident.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: incidents,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  });
});

// GET /api/incidents/:id
exports.getIncidentById = asyncHandler(async (req, res) => {
  const incident = await Incident.findById(req.params.id)
    .populate('assignee', ASSIGNEE_FIELDS)
    .populate('service', SERVICE_FIELDS);
  if (!incident) throw new AppError('Incident not found', 404);
  const commentCount = await Comment.countDocuments({ incident: incident._id });
  res.json({ success: true, data: { ...incident.toObject(), commentCount } });
});

// POST /api/incidents
exports.createIncident = asyncHandler(async (req, res) => {
  const { title, description, severity, status, assignee, service } = req.body;
  const activity = [{ action: 'created', message: `Incident created with ${severity} severity` }];

  if (assignee) {
    const user = await findUserOrFail(assignee);
    activity.push({ action: 'assigned', message: `Assigned to ${user.name}` });
  }

  const incident = await Incident.create({
    title, description, severity, status,
    assignee: assignee || null,
    service: service || null,
    createdBy: req.user?._id || null,
    activity,
    resolvedAt: status === 'Resolved' ? new Date() : null,
  });
  await incident.populate([
    { path: 'assignee', select: ASSIGNEE_FIELDS },
    { path: 'service', select: SERVICE_FIELDS },
  ]);
  res.status(201).json({ success: true, data: incident });
});

// PUT /api/incidents/:id  (partial updates allowed)
exports.updateIncident = asyncHandler(async (req, res) => {
  const incident = await Incident.findById(req.params.id);
  if (!incident) throw new AppError('Incident not found', 404);

  const updates = {};
  UPDATABLE.forEach((f) => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });
  if (Object.keys(updates).length === 0) throw new AppError('Provide at least one field to update', 400);

  const log = []; // activity entries describing what changed

  if (updates.status && updates.status !== incident.status) {
    log.push({ action: 'status_changed', message: `Status changed from ${incident.status} to ${updates.status}` });
    incident.resolvedAt = updates.status === 'Resolved' ? new Date() : null;
  }
  if (updates.severity && updates.severity !== incident.severity) {
    log.push({ action: 'severity_changed', message: `Severity changed from ${incident.severity} to ${updates.severity}` });
  }
  if ('assignee' in updates) {
    const oldId = incident.assignee ? String(incident.assignee) : null;
    const newId = updates.assignee || null;
    if (oldId !== newId) {
      const message = newId ? `Assigned to ${(await findUserOrFail(newId)).name}` : 'Incident unassigned';
      log.push({ action: 'assigned', message });
    }
    updates.assignee = newId;
  }
  if ((updates.title && updates.title !== incident.title) || (updates.description && updates.description !== incident.description)) {
    log.push({ action: 'updated', message: 'Title or description updated' });
  }

  Object.assign(incident, updates);
  incident.activity.push(...log);
  await incident.save(); // runs schema validation
  await incident.populate([
    { path: 'assignee', select: ASSIGNEE_FIELDS },
    { path: 'service', select: SERVICE_FIELDS },
  ]);
  res.json({ success: true, data: incident });
});

// DELETE /api/incidents/:id
exports.deleteIncident = asyncHandler(async (req, res) => {
  const incident = await Incident.findByIdAndDelete(req.params.id);
  if (!incident) throw new AppError('Incident not found', 404);
  await Comment.deleteMany({ incident: incident._id }); // no orphan comments
  res.json({ success: true, message: 'Incident deleted' });
});
