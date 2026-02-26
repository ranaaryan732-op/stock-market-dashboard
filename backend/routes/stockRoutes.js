const express = require('express');
const { getStockData, getStockChart, searchStocks } = require('../controllers/stockController');

const router = express.Router();

const { protect } = require('../middleware/authMiddleware');

// Protect all stock routes
router.use(protect);

router.get('/search/:keywords', searchStocks);
router.get('/:symbol', getStockData);
router.get('/:symbol/chart', getStockChart);

module.exports = router;
