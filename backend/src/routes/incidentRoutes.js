const router = require('express').Router();
const incidents = require('../controllers/incidentController');
const comments = require('../controllers/commentController');
const validate = require('../middleware/validate');
const { validateObjectId } = require('../middleware/validateObjectId');
const { createIncidentRules, updateIncidentRules, listIncidentRules, createCommentRules } = require('../middleware/validators');

router.route('/')
  .get(listIncidentRules, validate, incidents.getIncidents)
  .post(createIncidentRules, validate, incidents.createIncident);

router.route('/:id')
  .get(validateObjectId('id'), incidents.getIncidentById)
  .put(validateObjectId('id'), updateIncidentRules, validate, incidents.updateIncident)
  .delete(validateObjectId('id'), incidents.deleteIncident);

router.route('/:id/comments')
  .get(validateObjectId('id'), comments.getComments)
  .post(validateObjectId('id'), createCommentRules, validate, comments.createComment);

module.exports = router;
