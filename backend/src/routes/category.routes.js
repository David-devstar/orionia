const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/category.controller');
const verifyToken = require('../middleware/auth.middleware');

// Public routes (to show categories as tabs)
router.get('/', categoryController.getCategories);

// Protected routes (to create categories)
router.post('/', verifyToken, categoryController.createCategory);

module.exports = router;
