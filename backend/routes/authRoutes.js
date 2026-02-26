const express = require('express');
const { register, login, getMe, getUsers } = require('../controllers/authController');

const router = express.Router();

const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/adminMiddleware');

router.post('/signup', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.get('/users', protect, authorize('admin'), getUsers);

module.exports = router;
