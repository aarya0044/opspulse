const { body, query } = require('express-validator');
const {
  SEVERITIES,
  STATUSES,
  PUBLIC_ROLES,
  SERVICE_ENVIRONMENTS,
  SERVICE_CRITICALITIES,
  ACTION_ITEM_STATUSES,
  ACTION_ITEM_PRIORITIES,
} = require('../constants');
const { isObjectId } = require('./validateObjectId');

const assigneeRule = body('assignee')
  .optional({ nullable: true }) // may be missing or null (= unassign)
  .custom(isObjectId)
  .withMessage('assignee must be a valid user ID');

exports.createIncidentRules = [
  body('title').trim().notEmpty().withMessage('title is required').isLength({ min: 3, max: 120 }).withMessage('title must be 3-120 characters'),
  body('description').trim().notEmpty().withMessage('description is required').isLength({ max: 2000 }).withMessage('description max 2000 characters'),
  body('severity').isIn(SEVERITIES).withMessage(`severity must be one of: ${SEVERITIES.join(', ')}`),
  body('status').optional().isIn(STATUSES).withMessage(`status must be one of: ${STATUSES.join(', ')}`),
  assigneeRule,
];

exports.updateIncidentRules = [
  body('title').optional().trim().isLength({ min: 3, max: 120 }).withMessage('title must be 3-120 characters'),
  body('description').optional().trim().notEmpty().isLength({ max: 2000 }).withMessage('description must be 1-2000 characters'),
  body('severity').optional().isIn(SEVERITIES).withMessage(`severity must be one of: ${SEVERITIES.join(', ')}`),
  body('status').optional().isIn(STATUSES).withMessage(`status must be one of: ${STATUSES.join(', ')}`),
  assigneeRule,
];

exports.listIncidentRules = [
  query('page').optional().isInt({ min: 1 }).withMessage('page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('limit must be 1-100'),
  query('severity').optional().isIn(SEVERITIES).withMessage(`severity must be one of: ${SEVERITIES.join(', ')}`),
  query('status').optional().isIn(STATUSES).withMessage(`status must be one of: ${STATUSES.join(', ')}`),
  query('assignee').optional().custom((v) => v === 'unassigned' || isObjectId(v)).withMessage('assignee must be a user ID or "unassigned"'),
  query('sortBy').optional().isIn(['createdAt', 'updatedAt', 'severity', 'status', 'title']).withMessage('invalid sortBy'),
  query('order').optional().isIn(['asc', 'desc']).withMessage('order must be asc or desc'),
];

exports.createCommentRules = [
  body('author').custom(isObjectId).withMessage('author must be a valid user ID'),
  body('text').trim().notEmpty().withMessage('text is required').isLength({ max: 1000 }).withMessage('text max 1000 characters'),
];

exports.registerRules = [
  body('name').trim().notEmpty().withMessage('name is required').isLength({ min: 2, max: 80 }).withMessage('name must be 2-80 characters'),
  body('email').trim().isEmail().withMessage('valid email is required').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('password must be at least 6 characters'),
  body('role').optional().isIn(PUBLIC_ROLES).withMessage(`role must be one of: ${PUBLIC_ROLES.join(', ')}`),
];

exports.loginRules = [
  body('email').trim().isEmail().withMessage('valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('password is required'),
];

exports.serviceRules = [
  body('name').trim().notEmpty().withMessage('service name is required').isLength({ min: 2, max: 80 }),
  body('description').optional().trim().isLength({ max: 500 }),
  body('owner').optional().trim().isLength({ max: 80 }),
  body('environment').optional().isIn(SERVICE_ENVIRONMENTS),
  body('criticality').optional().isIn(SERVICE_CRITICALITIES),
];

exports.actionItemRules = [
  body('title').trim().notEmpty().withMessage('title is required').isLength({ min: 3, max: 140 }),
  body('description').optional().trim().isLength({ max: 1000 }),
  body('priority').optional().isIn(ACTION_ITEM_PRIORITIES),
  body('status').optional().isIn(ACTION_ITEM_STATUSES),
  body('assignee').optional({ nullable: true }).custom(isObjectId).withMessage('assignee must be a valid user ID'),
  body('incident').optional({ nullable: true }).custom(isObjectId).withMessage('incident must be a valid incident ID'),
];
