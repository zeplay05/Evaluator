const express = require('express');
const router = express.Router();
const reportsController = require('../controllers/reportsController');
const { requireAuth } = require('../middlewares/auth');

router.use(requireAuth);

router.get('/normalized', reportsController.getNormalizedReport);
router.get('/progress', reportsController.getProgressReport);

module.exports = router;
