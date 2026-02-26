const Transaction = require('../models/Transaction');
const User = require('../models/User');
const s3Service = require('../utils/s3Service');

// @desc    Submit buy/sell request
// @route   POST /api/transactions
// @access  Private (User)
exports.createTransaction = async (req, res, next) => {
    const { symbol, transactionType, quantity, priceAtTransaction } = req.body;

    if (!symbol || !transactionType || !quantity || !priceAtTransaction) {
        return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }

    try {
        const transaction = await Transaction.create({
            user: req.user.id,
            symbol: symbol.toUpperCase(),
            transactionType,
            quantity,
            priceAtTransaction,
            totalAmount: quantity * priceAtTransaction,
            status: 'pending'
        });

        res.status(201).json({
            success: true,
            data: transaction
        });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Error creating transaction' });
    }
};

// @desc    Get user transaction history
// @route   GET /api/transactions
// @access  Private (User)
exports.getMyTransactions = async (req, res, next) => {
    try {
        const transactions = await Transaction.find({ user: req.user.id }).sort('-createdAt');

        res.status(200).json({
            success: true,
            count: transactions.length,
            data: transactions
        });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Error fetching transactions' });
    }
};

// @desc    Export transactions to CSV and upload to S3
// @route   GET /api/transactions/export
// @access  Private (User)
exports.exportTrades = async (req, res) => {
    try {
        const transactions = await Transaction.find({ user: req.user.id }).sort('-createdAt');
        
        if (!transactions || transactions.length === 0) {
            return res.status(400).json({ success: false, message: 'No transactions to export' });
        }

        // Create CSV content
        let csvContent = 'Date,Symbol,Type,Quantity,Price,Total,Status\n';
        transactions.forEach(t => {
            const date = new Date(t.createdAt).toLocaleDateString();
            csvContent += `${date},${t.symbol},${t.transactionType},${t.quantity},${t.priceAtTransaction},${t.totalAmount},${t.status}\n`;
        });

        const fileName = `trades_${req.user.id}_${Date.now()}.csv`;
        
        // Upload to S3
        await s3Service.uploadFile(fileName, csvContent, 'text/csv');
        
        // Get signed URL for download
        const downloadUrl = await s3Service.getDownloadUrl(fileName);

        res.status(200).json({
            success: true,
            message: 'Report generated successfully',
            downloadUrl
        });
    } catch (err) {
        console.error('Export Error:', err.message);
        res.status(500).json({ success: false, message: 'Error exporting trades', error: err.message });
    }
};

// @desc    Get all transactions (Admin only)
// @route   GET /api/transactions/admin
// @access  Private (Admin)
exports.getAllTransactions = async (req, res, next) => {
    try {
        const transactions = await Transaction.find().populate('user', 'username email').sort('-createdAt');

        res.status(200).json({
            success: true,
            count: transactions.length,
            data: transactions
        });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Error fetching transactions' });
    }
};

// @desc    Approve or Reject transaction (Admin only)
// @route   PUT /api/transactions/:id
// @access  Private (Admin)
exports.updateTransactionStatus = async (req, res, next) => {
    const { status } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
        return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    try {
        let transaction = await Transaction.findById(req.params.id);

        if (!transaction) {
            return res.status(404).json({ success: false, message: 'Transaction not found' });
        }

        transaction.status = status;
        await transaction.save();

        res.status(200).json({
            success: true,
            data: transaction
        });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Error updating transaction' });
    }
};
