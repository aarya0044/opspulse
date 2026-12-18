const router = require('express').Router();
const actionItems = require('../controllers/actionItemController');
const validate = require('../middleware/validate');
const { validateObjectId } = require('../middleware/validateObjectId');
const { actionItemRules } = require('../middleware/validators');

router.route('/')
  .get(actionItems.getActionItems)
  .post(actionItemRules, validate, actionItems.createActionItem);

router.route('/:id')
  .put(validateObjectId('id'), actionItems.updateActionItem)
  .delete(validateObjectId('id'), actionItems.deleteActionItem);

module.exports = router;
