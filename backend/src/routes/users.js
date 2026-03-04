const express = require('express');
const router = express.Router();
const usersController = require('../controllers/usersController');
const { requireAuth, requireRole } = require('../middlewares/auth');

router.use(requireAuth);

// Admin only for full CRUD
router.get('/', requireRole(['Admin']), usersController.list);
router.post('/', requireRole(['Admin']), usersController.create);
router.get('/:id', requireRole(['Admin']), usersController.get);
router.put('/:id', requireRole(['Admin']), usersController.update);
router.patch('/:id', requireRole(['Admin']), usersController.update);
router.delete('/:id', requireRole(['Admin']), usersController.delete);

module.exports = router;
