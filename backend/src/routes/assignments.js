const express = require('express');
const router = express.Router();
const assignmentsController = require('../controllers/assignmentsController');
const { requireAuth, requireRole } = require('../middlewares/auth');

router.use(requireAuth);

router.get('/', assignmentsController.list);
router.get('/:id', assignmentsController.get);

// Admin only (often assigned by Admin)
router.post('/', requireRole(['Admin']), assignmentsController.create);
router.put('/:id', requireRole(['Admin']), assignmentsController.update);

module.exports = router;
