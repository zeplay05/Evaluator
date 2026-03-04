const express = require('express');
const router = express.Router();
const departmentsController = require('../controllers/departmentsController');
const { requireAuth, requireRole } = require('../middlewares/auth');

router.use(requireAuth);

router.get('/', departmentsController.list); // Evaluators/Users might need to see departments
router.get('/:id', departmentsController.get);

// Admin only for modifying
router.post('/', requireRole(['Admin']), departmentsController.create);
router.put('/:id', requireRole(['Admin']), departmentsController.update);
router.delete('/:id', requireRole(['Admin']), departmentsController.delete);

module.exports = router;
