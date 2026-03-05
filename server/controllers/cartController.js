const Cart = require('../models/Cart');
const Product = require('../models/Product');

const getCart = async (req, res) => {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product', 'name images price stock');
    res.json(cart || { items: [], totalPrice: 0 });
};

const addToCart = async (req, res) => {
    const { productId, quantity = 1 } = req.body;
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (product.stock < quantity) return res.status(400).json({ message: 'Insufficient stock' });
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = new Cart({ user: req.user._id, items: [] });
    const itemIdx = cart.items.findIndex(i => i.product.toString() === productId);
    if (itemIdx > -1) { cart.items[itemIdx].quantity += quantity; }
    else { cart.items.push({ product: productId, quantity, price: product.price }); }
    cart.calcTotal();
    await cart.save();
    await cart.populate('items.product', 'name images price stock');
    res.json(cart);
};

const updateCartItem = async (req, res) => {
    const { quantity } = req.body;
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });
    const item = cart.items.find(i => i.product.toString() === req.params.productId);
    if (!item) return res.status(404).json({ message: 'Item not in cart' });
    if (quantity <= 0) { cart.items = cart.items.filter(i => i.product.toString() !== req.params.productId); }
    else { item.quantity = quantity; }
    cart.calcTotal();
    await cart.save();
    await cart.populate('items.product', 'name images price stock');
    res.json(cart);
};

const removeFromCart = async (req, res) => {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });
    cart.items = cart.items.filter(i => i.product.toString() !== req.params.productId);
    cart.calcTotal();
    await cart.save();
    res.json(cart);
};

const clearCart = async (req, res) => {
    const cart = await Cart.findOne({ user: req.user._id });
    if (cart) { cart.items = []; cart.totalPrice = 0; await cart.save(); }
    res.json({ message: 'Cart cleared' });
};

module.exports = { getCart, addToCart, updateCartItem, removeFromCart, clearCart };
