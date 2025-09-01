const Order = require('../models/Order');
exports.placeOrder = async (req, res) => {
  try {
    const order = await Order.create({ ...req.body, user: req.user ? req.user._id : null });
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
exports.updatePayment = async (req, res) => {
  try {
    const { transactionId, paymentStatus } = req.body;
    const order = await Order.findByIdAndUpdate(req.params.id, { transactionId, paymentStatus }, { new: true });
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
exports.getMyOrders = async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).populate('items.product');
  res.json(orders);
};
exports.getAll = async (req, res) => {
  const orders = await Order.find().populate('user').populate('items.product');
  res.json(orders);
};
