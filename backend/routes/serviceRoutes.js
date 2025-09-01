const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/serviceController');
const authMiddleware = require('../middleware/authMiddleware');

// Public routes
router.get('/', ctrl.getAll);
router.get('/popular', ctrl.getPopular);
router.get('/category/:category', ctrl.getByCategory);
router.get('/:id', ctrl.getById);

// Protected routes (Admin only)
router.post('/', authMiddleware, ctrl.create);
router.put('/:id', authMiddleware, ctrl.update);
router.delete('/:id', authMiddleware, ctrl.remove);

module.exports = router;
