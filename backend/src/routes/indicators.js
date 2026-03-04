const express = require('express');
const router = express.Router();
const indicatorsController = require('../controllers/indicatorsController');
const { requireAuth, requireRole } = require('../middlewares/auth');

router.use(requireAuth);

router.get('/', indicatorsController.list);
router.get('/:id', indicatorsController.get);

// Admin only
router.post('/', requireRole(['Admin']), indicatorsController.create);
router.put('/:id', requireRole(['Admin']), indicatorsController.update);
router.patch('/:id', requireRole(['Admin']), indicatorsController.update);
router.delete('/:id', requireRole(['Admin']), indicatorsController.delete);

module.exports = router;
