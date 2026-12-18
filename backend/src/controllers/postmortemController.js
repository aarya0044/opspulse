const Postmortem = require('../models/Postmortem');
const Incident = require('../models/Incident');
const Comment = require('../models/Comment');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// Deterministic template-based draft generator from incident, comments, and activity
const buildDraftFromIncident = (incident, comments) => {
  const timeline = (incident.activity || []).map((a) => ({
    time: new Date(a.createdAt).toISOString(),
    event: a.message,
  }));

  comments.forEach((c) => {
    timeline.push({
      time: new Date(c.createdAt).toISOString(),
      event: `${c.author?.name || 'Engineer'} commented: ${c.text}`,
    });
  });

  timeline.sort((a, b) => new Date(a.time) - new Date(b.time));

  const durationMin =
    incident.resolvedAt && incident.createdAt
      ? Math.max(1, Math.round((new Date(incident.resolvedAt) - new Date(incident.createdAt)) / 60000))
      : null;

  return {
    incident: incident._id,
    service: incident.service?._id || null,
    summary: `${incident.title} (${incident.severity} severity)${
      durationMin !== null ? ` — resolved in ${durationMin} minutes.` : '.'
    }`,
    severity: incident.severity,
    impactDescription: incident.description,
    detectionMethod: 'Operational alerting / engineering report',
    timeline,
    rootCause: 'Pending engineering root-cause analysis. Review timeline and service logs to document the underlying cause.',
    resolutionSteps:
      incident.status === 'Resolved'
        ? 'Incident was transitioned to Resolved. Document the specific mitigation or rollback steps taken.'
        : 'Incident is not yet resolved.',
    wentWell: 'Incident was logged, tracked, and assigned within OpsPulse.',
    toImprove: 'Identify monitoring gaps or runbook improvements to reduce detection and resolution time.',
    preventiveActions: 'Create linked preventive Action Items to track follow-up engineering work.',
    status: 'Draft',
  };
};

// GET /api/postmortems
exports.getPostmortems = asyncHandler(async (req, res) => {
  const postmortems = await Postmortem.find()
    .populate('incident', 'title severity status createdAt resolvedAt')
    .populate('service', 'name environment')
    .populate('author', 'name role')
    .sort({ updatedAt: -1 });

  res.json({ success: true, data: postmortems });
});

// GET /api/postmortems/incident/:incidentId
exports.getPostmortemByIncident = asyncHandler(async (req, res) => {
  const postmortem = await Postmortem.findOne({ incident: req.params.incidentId })
    .populate('incident', 'title severity status createdAt resolvedAt')
    .populate('service', 'name environment')
    .populate('author', 'name role');

  if (!postmortem) throw new AppError('Postmortem not found for this incident', 404);
  res.json({ success: true, data: postmortem });
});

// POST /api/postmortems/generate/:incidentId
exports.generatePostmortem = asyncHandler(async (req, res) => {
  const existing = await Postmortem.findOne({ incident: req.params.incidentId })
    .populate('incident', 'title severity status createdAt resolvedAt')
    .populate('service', 'name environment')
    .populate('author', 'name role');

  if (existing) {
    return res.json({ success: true, data: existing });
  }

  const incident = await Incident.findById(req.params.incidentId).populate('service', 'name environment');
  if (!incident) throw new AppError('Incident not found', 404);

  const comments = await Comment.find({ incident: incident._id })
    .populate('author', 'name')
    .sort({ createdAt: 1 });

  const draft = buildDraftFromIncident(incident, comments);
  const created = await Postmortem.create({
    ...draft,
    author: req.user?._id || null,
  });

  await created.populate([
    { path: 'incident', select: 'title severity status createdAt resolvedAt' },
    { path: 'service', select: 'name environment' },
    { path: 'author', select: 'name role' },
  ]);

  res.status(201).json({ success: true, data: created });
});

// PUT /api/postmortems/:id
exports.updatePostmortem = asyncHandler(async (req, res) => {
  const postmortem = await Postmortem.findById(req.params.id);
  if (!postmortem) throw new AppError('Postmortem not found', 404);

  const updatable = [
    'summary',
    'severity',
    'impactDescription',
    'detectionMethod',
    'timeline',
    'rootCause',
    'resolutionSteps',
    'wentWell',
    'toImprove',
    'preventiveActions',
    'status',
  ];

  updatable.forEach((field) => {
    if (req.body[field] !== undefined) postmortem[field] = req.body[field];
  });

  await postmortem.save();
  await postmortem.populate([
    { path: 'incident', select: 'title severity status createdAt resolvedAt' },
    { path: 'service', select: 'name environment' },
    { path: 'author', select: 'name role' },
  ]);

  res.json({ success: true, data: postmortem });
});
