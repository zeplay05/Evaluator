const express = require('express');
const router = express.Router();
const resultsController = require('../controllers/resultsController');
const { requireAuth } = require('../middlewares/auth');

router.use(requireAuth);

router.get('/', resultsController.list);
router.get('/:id', resultsController.get);
// Evaluator or Admin updates the score
router.put('/:id', resultsController.update);
router.patch('/:id', resultsController.update); // allow patch for partial updates
router.patch('/:id/submit', resultsController.submit);

module.exports = router;
