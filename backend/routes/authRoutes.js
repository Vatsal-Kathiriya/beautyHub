const express = require('express');
const router = express.Router();
const controller = require('../controllers/authController');
const { auth, verifyAdmin } = require('../middleware/authMiddleware');

router.post('/register', controller.register);
router.post('/login', controller.login);

// New route to get all users (admin only)
router.get('/users', auth, verifyAdmin, controller.getUsers);

module.exports = router;
