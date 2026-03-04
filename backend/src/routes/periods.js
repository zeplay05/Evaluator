const express = require('express');
const router = express.Router();
const periodsController = require('../controllers/periodsController');
const { requireAuth, requireRole } = require('../middlewares/auth');

router.use(requireAuth);

router.get('/', periodsController.list);
router.get('/:id', periodsController.get);

// Admin only
router.post('/', requireRole(['Admin']), periodsController.create);
router.put('/:id', requireRole(['Admin']), periodsController.update);
router.delete('/:id', requireRole(['Admin']), periodsController.delete);

module.exports = router;
