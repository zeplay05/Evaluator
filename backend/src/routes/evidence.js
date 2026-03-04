const express = require('express');
const router = express.Router();
const evidenceController = require('../controllers/evidenceController');
const { requireAuth } = require('../middlewares/auth');

router.use(requireAuth);

router.post('/', evidenceController.middleware(), evidenceController.uploadEvidence);
router.get('/', evidenceController.listEvidence);
router.delete('/:id', evidenceController.deleteEvidence);

module.exports = router;
