const Service = require('../models/Service');
const Incident = require('../models/Incident');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/services
exports.getServices = asyncHandler(async (req, res) => {
  const [services, counts] = await Promise.all([
    Service.find().sort({ name: 1 }).lean(),
    Incident.aggregate([
      { $match: { service: { $ne: null } } },
      {
        $group: {
          _id: '$service',
          totalIncidents: { $sum: 1 },
          openIncidents: {
            $sum: { $cond: [{ $ne: ['$status', 'Resolved'] }, 1, 0] },
          },
        },
      },
    ]),
  ]);

  const countMap = Object.fromEntries(
    counts.map((c) => [String(c._id), { totalIncidents: c.totalIncidents, openIncidents: c.openIncidents }])
  );

  const enriched = services.map((s) => ({
    ...s,
    totalIncidents: countMap[String(s._id)]?.totalIncidents || 0,
    openIncidents: countMap[String(s._id)]?.openIncidents || 0,
  }));

  res.json({ success: true, data: enriched });
});

// POST /api/services
exports.createService = asyncHandler(async (req, res) => {
  const { name, description, owner, environment, criticality } = req.body;
  const existing = await Service.findOne({ name: name.trim() });
  if (existing) throw new AppError('A service with this name already exists', 409);

  const service = await Service.create({
    name: name.trim(),
    description: description?.trim() || '',
    owner: owner?.trim() || 'Platform Engineering',
    environment,
    criticality,
    createdBy: req.user?._id || null,
  });

  res.status(201).json({ success: true, data: { ...service.toObject(), totalIncidents: 0, openIncidents: 0 } });
});

// PUT /api/services/:id
exports.updateService = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id);
  if (!service) throw new AppError('Service not found', 404);

  ['name', 'description', 'owner', 'environment', 'criticality'].forEach((field) => {
    if (req.body[field] !== undefined) service[field] = req.body[field];
  });

  await service.save();
  res.json({ success: true, data: service });
});

// DELETE /api/services/:id
exports.deleteService = asyncHandler(async (req, res) => {
  const service = await Service.findByIdAndDelete(req.params.id);
  if (!service) throw new AppError('Service not found', 404);
  await Incident.updateMany({ service: service._id }, { $set: { service: null } });
  res.json({ success: true, message: 'Service deleted' });
});
