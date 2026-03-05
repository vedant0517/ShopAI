const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');

const getStats = async (req, res) => {
    const [productCount, orderCount, userCount, orders] = await Promise.all([
        Product.countDocuments(),
        Order.countDocuments(),
        User.countDocuments({ role: 'user' }),
        Order.find().select('totalPrice isPaid'),
    ]);
    const revenue = orders.filter(o => o.isPaid).reduce((sum, o) => sum + o.totalPrice, 0);
    res.json({ productCount, orderCount, userCount, revenue });
};

const getAllOrders = async (req, res) => {
    const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 });
    res.json(orders);
};

const updateOrderStatus = async (req, res) => {
    const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
};

const getUsers = async (req, res) => {
    const users = await User.find().select('-password -refreshToken').sort({ createdAt: -1 });
    res.json(users);
};

module.exports = { getStats, getAllOrders, updateOrderStatus, getUsers };
