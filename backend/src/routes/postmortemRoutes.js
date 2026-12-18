const router = require('express').Router();
const postmortems = require('../controllers/postmortemController');
const { validateObjectId } = require('../middleware/validateObjectId');

router.get('/', postmortems.getPostmortems);
router.get('/incident/:incidentId', validateObjectId('incidentId'), postmortems.getPostmortemByIncident);
router.post('/generate/:incidentId', validateObjectId('incidentId'), postmortems.generatePostmortem);
router.put('/:id', validateObjectId('id'), postmortems.updatePostmortem);

module.exports = router;
