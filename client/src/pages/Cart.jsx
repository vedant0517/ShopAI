import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { FiTrash2, FiShoppingBag } from 'react-icons/fi';

export default function Cart() {
    const { cart, updateItem, removeItem } = useCart();
    const navigate = useNavigate();
    const shippingPrice = cart.totalPrice > 100 ? 0 : (cart.totalPrice > 0 ? 10 : 0);
    const tax = parseFloat((cart.totalPrice * 0.08).toFixed(2));
    const total = parseFloat((cart.totalPrice + shippingPrice + tax).toFixed(2));

    if (cart.items?.length === 0) {
        return (
            <div className="container" style={{ textAlign: 'center', padding: '80px 20px' }}>
                <div style={{ fontSize: '5rem', marginBottom: 16 }}>🛒</div>
                <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: 8 }}>Your cart is empty</h2>
                <p style={{ color: 'var(--text-muted)', marginBottom: 28 }}>Add some products to get started!</p>
                <Link to="/products" className="btn btn-primary btn-lg"><FiShoppingBag /> Browse Products</Link>
            </div>
        );
    }

    return (
        <div className="container" style={{ paddingTop: 32, paddingBottom: 64 }}>
            <h1 style={{ fontSize: '1.9rem', fontWeight: 800, marginBottom: 28 }}>Shopping Cart</h1>
            <div className="cart-layout">
                <div>
                    {cart.items?.map(item => (
                        <div className="cart-item" key={item.product?._id || item._id}>
                            <img className="cart-item-img" src={item.product?.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200'} alt={item.product?.name} onError={e => { e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200'; }} />
                            <div style={{ flex: 1 }}>
                                <div className="cart-item-name">{item.product?.name}</div>
                                <div className="cart-item-price">₹{item.price?.toFixed(2)} each</div>
                                <div className="qty-control">
                                    <button className="qty-btn" onClick={() => updateItem(item.product?._id, item.quantity - 1)}>−</button>
                                    <span className="qty-num">{item.quantity}</span>
                                    <button className="qty-btn" onClick={() => updateItem(item.product?._id, item.quantity + 1)}>+</button>
                                    <button className="btn btn-sm btn-danger" onClick={() => removeItem(item.product?._id)} style={{ marginLeft: 8 }}><FiTrash2 /></button>
                                </div>
                            </div>
                            <div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--primary-light)', minWidth: 70, textAlign: 'right' }}>₹{(item.price * item.quantity).toFixed(2)}</div>
                        </div>
                    ))}
                </div>
                <div className="cart-summary">
                    <h3 style={{ fontWeight: 800, marginBottom: 20, fontSize: '1.1rem' }}>Order Summary</h3>
                    <div className="summary-row"><span>Subtotal</span><span>₹{cart.totalPrice?.toFixed(2)}</span></div>
                    <div className="summary-row"><span>Shipping</span><span>{shippingPrice === 0 ? '🎉 Free' : `₹${shippingPrice}`}</span></div>
                    <div className="summary-row"><span>Tax (8%)</span><span>₹{tax}</span></div>
                    <div className="summary-row total"><span>Total</span><span>₹{total}</span></div>
                    <button className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: 20 }} onClick={() => navigate('/checkout')}>Proceed to Checkout</button>
                    <Link to="/products" className="btn btn-outline" style={{ width: '100%', marginTop: 10, justifyContent: 'center' }}>Continue Shopping</Link>
                </div>
            </div>
        </div>
    );
}
