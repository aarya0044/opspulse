const router = require('express').Router();
const services = require('../controllers/serviceController');
const validate = require('../middleware/validate');
const { validateObjectId } = require('../middleware/validateObjectId');
const { serviceRules } = require('../middleware/validators');

router.route('/')
  .get(services.getServices)
  .post(serviceRules, validate, services.createService);

router.route('/:id')
  .put(validateObjectId('id'), services.updateService)
  .delete(validateObjectId('id'), services.deleteService);

module.exports = router;
