const express = require('express');
const router = express.Router();
const { getProducts, createProduct, logProductAction } = require('../controllers/product.controller');

router.get('/', getProducts);
router.post('/create', createProduct);
router.post('/action', logProductAction);

module.exports = router;
