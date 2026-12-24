const express = require('express');
const router = express.Router();
const planController = require('../controllers/plan.controller');
const authMiddleware = require('../middleware/auth.middleware');

router.get('/user', authMiddleware, planController.getUserPlan);
router.put('/user', authMiddleware, planController.updateUserPlan);

module.exports = router;
