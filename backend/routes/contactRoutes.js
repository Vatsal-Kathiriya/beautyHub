const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/contactController');
const { auth } = require('../middleware/authMiddleware');

router.post('/', ctrl.create);
router.get('/', auth, ctrl.getAll);

module.exports = router;
