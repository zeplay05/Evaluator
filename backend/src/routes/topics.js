const express = require('express');
const router = express.Router();
const topicsController = require('../controllers/topicsController');
const { requireAuth, requireRole } = require('../middlewares/auth');

router.use(requireAuth);

router.get('/', topicsController.list);
router.get('/:id', topicsController.get);

// Admin only
router.post('/', requireRole(['Admin']), topicsController.create);
router.put('/:id', requireRole(['Admin']), topicsController.update);
router.delete('/:id', requireRole(['Admin']), topicsController.delete);

module.exports = router;
