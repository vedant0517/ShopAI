const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const User = require('../models/User');

const createOrder = async (req, res) => {
    const { shippingAddress } = req.body;
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    if (!cart || cart.items.length === 0)
        return res.status(400).json({ message: 'Cart is empty' });

    const itemsPrice = cart.totalPrice;
    const shippingPrice = itemsPrice > 100 ? 0 : 10;
    const taxPrice = parseFloat((0.08 * itemsPrice).toFixed(2));
    const totalPrice = parseFloat((itemsPrice + shippingPrice + taxPrice).toFixed(2));

    const order = await Order.create({
        user: req.user._id,
        items: cart.items.map(i => ({
            product: i.product._id,
            name: i.product.name,
            image: i.product.images[0] || '',
            price: i.price,
            quantity: i.quantity,
        })),
        shippingAddress,
        itemsPrice,
        shippingPrice,
        taxPrice,
        totalPrice,
        stripePaymentIntentId: 'pi_test_placeholder',
    });

    for (const item of cart.items) {
        await Product.findByIdAndUpdate(item.product._id, {
            $inc: { stock: -item.quantity, sold: item.quantity },
        });
    }

    const productIds = cart.items.map(i => i.product._id);
    await User.findByIdAndUpdate(req.user._id, {
        $addToSet: { purchaseHistory: { $each: productIds } },
    });

    cart.items = []; cart.totalPrice = 0;
    await cart.save();

    res.status(201).json({ order, clientSecret: 'test_secret' });
};

const markPaid = async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.user.toString() !== req.user._id.toString())
        return res.status(403).json({ message: 'Not your order' });
    order.isPaid = true;
    order.paidAt = Date.now();
    order.status = 'processing';
    await order.save();
    res.json(order);
};

const getMyOrders = async (req, res) => {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
};

const getOrder = async (req, res) => {
    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin')
        return res.status(403).json({ message: 'Not authorized' });
    res.json(order);
};

module.exports = { createOrder, markPaid, getMyOrders, getOrder };
