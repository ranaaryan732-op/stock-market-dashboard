const express = require('express');
const { getWatchlist, addToWatchlist, removeFromWatchlist } = require('../controllers/watchlistController');

const router = express.Router();

const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/')
    .get(getWatchlist)
    .post(addToWatchlist);

router.delete('/:symbol', removeFromWatchlist);

module.exports = router;
