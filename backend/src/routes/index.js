const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { getUsers } = require('../controllers/userController');
const { getStats } = require('../controllers/dashboardController');

router.use('/auth', require('./authRoutes'));

router.use('/incidents', protect, require('./incidentRoutes'));
router.use('/services', protect, require('./serviceRoutes'));
router.use('/postmortems', protect, require('./postmortemRoutes'));
router.use('/action-items', protect, require('./actionItemRoutes'));
router.get('/users', protect, getUsers);
router.get('/dashboard/stats', protect, getStats);

module.exports = router;
