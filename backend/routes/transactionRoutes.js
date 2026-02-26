const express = require('express');
const { 
    createTransaction, 
    getMyTransactions, 
    exportTrades,
    getAllTransactions, 
    updateTransactionStatus 
} = require('../controllers/transactionController');

const router = express.Router();

const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/adminMiddleware');

// Protect all routes
router.use(protect);

// User routes
router.route('/')
    .post(createTransaction)
    .get(getMyTransactions);

router.get('/export', exportTrades);

// Admin routes
router.get('/admin', authorize('admin'), getAllTransactions);
router.put('/:id', authorize('admin'), updateTransactionStatus);

module.exports = router;
