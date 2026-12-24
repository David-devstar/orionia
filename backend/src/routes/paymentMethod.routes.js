const express = require('express');
const router = express.Router();
const paymentMethodController = require('../controllers/paymentMethod.controller');
const authMiddleware = require('../middleware/auth.middleware');

// Routes for debit cards
router.post('/debit', authMiddleware, paymentMethodController.saveDebitCard);
router.get('/debit', authMiddleware, paymentMethodController.getDebitCard);

module.exports = router;
