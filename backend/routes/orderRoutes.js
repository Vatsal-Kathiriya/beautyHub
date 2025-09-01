const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/orderController');
const { auth } = require('../middleware/authMiddleware');
router.post('/', auth, ctrl.placeOrder);
router.put('/:id/payment', auth, ctrl.updatePayment);
router.get('/my', auth, ctrl.getMyOrders);
router.get('/', auth, ctrl.getAll);
module.exports = router;
