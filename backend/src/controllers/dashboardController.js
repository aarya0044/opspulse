const Incident = require('../models/Incident');
const ActionItem = require('../models/ActionItem');
const asyncHandler = require('../utils/asyncHandler');
const { SEVERITIES, STATUSES } = require('../constants');

const toCounts = (rows, keys) => {
  const result = Object.fromEntries(keys.map((k) => [k, 0]));
  rows.forEach((r) => {
    result[r._id] = r.count;
  });
  return result;
};

// GET /api/dashboard/stats
exports.getStats = asyncHandler(async (req, res) => {
  const now = new Date();

  const [facets, recentIncidents, pendingActionItems, overdueActionItems] = await Promise.all([
    Incident.aggregate([
      {
        $facet: {
          bySeverity: [{ $group: { _id: '$severity', count: { $sum: 1 } } }],
          byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
          activeCritical: [
            { $match: { severity: 'Critical', status: { $ne: 'Resolved' } } },
            { $count: 'count' },
          ],
          byAssignee: [
            { $group: { _id: '$assignee', count: { $sum: 1 } } },
            { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
            {
              $project: {
                _id: 0,
                count: 1,
                name: { $ifNull: [{ $arrayElemAt: ['$user.name', 0] }, 'Unassigned'] },
              },
            },
            { $sort: { count: -1 } },
          ],
          byService: [
            { $group: { _id: '$service', count: { $sum: 1 } } },
            { $lookup: { from: 'services', localField: '_id', foreignField: '_id', as: 'svc' } },
            {
              $project: {
                _id: 0,
                serviceId: '$_id',
                count: 1,
                name: { $ifNull: [{ $arrayElemAt: ['$svc.name', 0] }, 'Unassigned Service'] },
              },
            },
            { $sort: { count: -1 } },
          ],
          mttrStats: [
            { $match: { status: 'Resolved', resolvedAt: { $ne: null }, createdAt: { $ne: null } } },
            {
              $project: {
                durationMs: { $subtract: ['$resolvedAt', '$createdAt'] },
              },
            },
            { $match: { durationMs: { $gte: 0 } } },
            {
              $group: {
                _id: null,
                avgDurationMs: { $avg: '$durationMs' },
                resolvedCount: { $sum: 1 },
              },
            },
          ],
          trendsOverTime: [
            {
              $group: {
                _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
                incidents: { $sum: 1 },
                resolved: {
                  $sum: { $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0] },
                },
                avgMttrMs: {
                  $avg: {
                    $cond: [
                      { $and: [{ $eq: ['$status', 'Resolved'] }, { $ne: ['$resolvedAt', null] }] },
                      { $subtract: ['$resolvedAt', '$createdAt'] },
                      null,
                    ],
                  },
                },
              },
            },
            { $sort: { _id: 1 } },
            { $limit: 30 },
          ],
        },
      },
    ]),
    Incident.find()
      .select('-activity')
      .populate('assignee', 'name')
      .populate('service', 'name environment')
      .sort({ createdAt: -1 })
      .limit(6),
    ActionItem.countDocuments({ status: { $ne: 'Completed' } }),
    ActionItem.countDocuments({ status: { $ne: 'Completed' }, dueDate: { $lt: now } }),
  ]);

  const f = facets[0];
  const bySeverity = toCounts(f.bySeverity, SEVERITIES);
  const byStatus = toCounts(f.byStatus, STATUSES);
  const mttrMs = f.mttrStats[0]?.avgDurationMs || 0;
  const mttrMinutes = f.mttrStats[0]?.resolvedCount ? Math.round(mttrMs / 60000) : null;

  const trendsOverTime = f.trendsOverTime.map((t) => ({
    date: t._id,
    incidents: t.incidents,
    resolved: t.resolved,
    mttrMinutes: t.avgMttrMs !== null ? Math.round(t.avgMttrMs / 60000) : null,
  }));

  const recurringServices = f.byService.filter((s) => s.serviceId && s.count >= 2);

  res.json({
    success: true,
    data: {
      total: Object.values(byStatus).reduce((a, b) => a + b, 0),
      open: byStatus.Open,
      critical: f.activeCritical[0]?.count || 0,
      resolved: byStatus.Resolved,
      mttrMinutes,
      pendingActionItems,
      overdueActionItems,
      bySeverity,
      byStatus,
      byAssignee: f.byAssignee,
      byService: f.byService,
      recurringServices,
      trendsOverTime,
      recentIncidents,
    },
  });
});
