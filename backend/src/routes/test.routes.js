const express = require('express');
const { getTestMessage, getHealthStatus } = require('../controllers/test.controller');
const router = express.Router();

// Test routes using controllers
router.get('/test', getTestMessage);
router.get('/health', getHealthStatus);

module.exports = router;