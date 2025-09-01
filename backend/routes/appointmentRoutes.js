const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/appointmentController');
const authMiddleware = require('../middleware/authMiddleware');

// Public routes
router.post('/', ctrl.create);

// Protected routes (Admin only)
router.get('/', authMiddleware, ctrl.getAll);
router.get('/upcoming', authMiddleware, ctrl.getUpcoming);
router.get('/date-range', authMiddleware, ctrl.getByDateRange);
router.get('/:id', authMiddleware, ctrl.getById);
router.put('/:id', authMiddleware, ctrl.update);
router.patch('/:id/status', authMiddleware, ctrl.updateStatus);
router.delete('/:id', authMiddleware, ctrl.remove);

module.exports = router;
