const express = require('express');
const router = express.Router();
const metadataController = require('../controllers/metadata.controller');

router.get('/', metadataController.getMetadata);
router.get('/platform-stats', metadataController.getPlatformStats);

module.exports = router;
