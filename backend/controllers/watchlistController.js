const User = require('../models/User');

// @desc    Get user watchlist
// @route   GET /api/watchlist
// @access  Private
exports.getWatchlist = async (req, res, next) => {
    try {
        console.log(`Fetching watchlist for user: ${req.user.id}`);
        const user = await User.findById(req.user.id);
        res.status(200).json({
            success: true,
            count: user.watchlist.length,
            data: user.watchlist
        });
    } catch (err) {
        console.error('Watchlist Fetch Error:', err.message);
        res.status(500).json({ success: false, message: 'Error fetching watchlist' });
    }
};

// @desc    Add stock to watchlist
// @route   POST /api/watchlist
// @access  Private
exports.addToWatchlist = async (req, res, next) => {
    const { symbol } = req.body;

    if (!symbol) {
        return res.status(400).json({ success: false, message: 'Please provide a stock symbol' });
    }

    try {
        console.log(`Adding ${symbol} to watchlist for user: ${req.user.id}`);
        const user = await User.findById(req.user.id);

        if (user.watchlist.includes(symbol.toUpperCase())) {
            return res.status(400).json({ success: false, message: 'Stock already in watchlist' });
        }

        user.watchlist.push(symbol.toUpperCase());
        await user.save();
        console.log(`Successfully added ${symbol} to watchlist`);

        res.status(200).json({
            success: true,
            data: user.watchlist
        });
    } catch (err) {
        console.error('Watchlist Add Error:', err.message);
        res.status(500).json({ success: false, message: 'Error adding to watchlist' });
    }
};

// @desc    Remove stock from watchlist
// @route   DELETE /api/watchlist/:symbol
// @access  Private
exports.removeFromWatchlist = async (req, res, next) => {
    const { symbol } = req.params;

    try {
        const user = await User.findById(req.user.id);

        user.watchlist = user.watchlist.filter(s => s !== symbol.toUpperCase());
        await user.save();

        res.status(200).json({
            success: true,
            data: user.watchlist
        });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Error removing from watchlist' });
    }
};
