const express = require('express');
const router = express.Router();
const forgotPasswordController = require('../controllers/forgotPassword.controller');

// Check if user is registered
router.post('/check-registration', forgotPasswordController.checkRegistration);

// Send validation code
router.post('/send-code', forgotPasswordController.sendCode);

// Verify validation code
router.post('/verify-code', forgotPasswordController.verifyCode);

// Reset password
router.post('/reset-password', forgotPasswordController.resetPassword);

module.exports = router;
