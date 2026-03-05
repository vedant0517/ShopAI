import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import api from '../api/axiosConfig';
import toast from 'react-hot-toast';
import { FiCreditCard, FiMapPin } from 'react-icons/fi';

export default function Checkout() {
    const { cart, clearCart } = useCart();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [address, setAddress] = useState({ address: '', city: '', postalCode: '', country: '' });
    const [card, setCard] = useState({ number: '', expiry: '', cvc: '' });
    const shippingPrice = cart.totalPrice > 100 ? 0 : 10;
    const tax = parseFloat((cart.totalPrice * 0.08).toFixed(2));
    const total = parseFloat((cart.totalPrice + shippingPrice + tax).toFixed(2));

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!address.address || !address.city || !address.country) { toast.error('Fill in all address fields'); return; }
        setLoading(true);
        try {
            const { data } = await api.post('/orders', { shippingAddress: address });
            await api.put(`/orders/${data.order._id}/pay`);
            clearCart();
            toast.success('Order placed! 🎉');
            navigate('/order-success', { state: { order: data.order } });
        } catch (err) { toast.error(err.response?.data?.message || 'Checkout failed'); }
        finally { setLoading(false); }
    };

    if (!cart.items?.length) { navigate('/cart'); return null; }

    return (
        <div className="container" style={{ paddingTop: 32, paddingBottom: 64 }}>
            <h1 style={{ fontSize: '1.9rem', fontWeight: 800, marginBottom: 28 }}>Checkout</h1>
            <form onSubmit={handleSubmit}>
                <div className="checkout-layout">
                    <div>
                        <div className="card" style={{ padding: 28, marginBottom: 20 }}>
                            <h2 style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}><FiMapPin style={{ color: 'var(--primary-light)' }} /> Shipping Address</h2>
                            <div className="form-group"><label className="form-label">Street Address</label><input className="input" placeholder="123 Main St" value={address.address} onChange={e => setAddress({ ...address, address: e.target.value })} required /></div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                <div className="form-group"><label className="form-label">City</label><input className="input" placeholder="New York" value={address.city} onChange={e => setAddress({ ...address, city: e.target.value })} required /></div>
                                <div className="form-group"><label className="form-label">Postal Code</label><input className="input" placeholder="10001" value={address.postalCode} onChange={e => setAddress({ ...address, postalCode: e.target.value })} /></div>
                            </div>
                            <div className="form-group"><label className="form-label">Country</label><input className="input" placeholder="United States" value={address.country} onChange={e => setAddress({ ...address, country: e.target.value })} required /></div>
                        </div>
                        <div className="card" style={{ padding: 28 }}>
                            <h2 style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}><FiCreditCard style={{ color: 'var(--primary-light)' }} /> Payment</h2>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginBottom: 20 }}>Test card: <strong style={{ color: 'var(--text)' }}>4242 4242 4242 4242</strong>, any future date, CVC 123</p>
                            <div className="form-group"><label className="form-label">Card Number</label><div className="stripe-element-wrap"><input style={{ background: 'transparent', border: 'none', color: 'var(--text)', width: '100%', fontSize: '0.95rem' }} placeholder="4242 4242 4242 4242" value={card.number} onChange={e => setCard({ ...card, number: e.target.value })} maxLength={19} /></div></div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                <div className="form-group"><label className="form-label">Expiry</label><div className="stripe-element-wrap"><input style={{ background: 'transparent', border: 'none', color: 'var(--text)', width: '100%', fontSize: '0.95rem' }} placeholder="MM/YY" value={card.expiry} onChange={e => setCard({ ...card, expiry: e.target.value })} maxLength={7} /></div></div>
                                <div className="form-group"><label className="form-label">CVC</label><div className="stripe-element-wrap"><input style={{ background: 'transparent', border: 'none', color: 'var(--text)', width: '100%', fontSize: '0.95rem' }} placeholder="123" value={card.cvc} onChange={e => setCard({ ...card, cvc: e.target.value })} maxLength={4} /></div></div>
                            </div>
                        </div>
                    </div>
                    <div className="cart-summary">
                        <h3 style={{ fontWeight: 800, marginBottom: 20 }}>Order Summary</h3>
                        {cart.items?.map(item => (
                            <div key={item.product?._id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: '0.88rem' }}>
                                <span style={{ color: 'var(--text-muted)' }}>{item.product?.name} × {item.quantity}</span>
                                <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                            </div>
                        ))}
                        <div className="divider" style={{ margin: '12px 0' }} />
                        <div className="summary-row"><span>Subtotal</span><span>₹{cart.totalPrice?.toFixed(2)}</span></div>
                        <div className="summary-row"><span>Shipping</span><span>{shippingPrice === 0 ? 'Free' : `₹${shippingPrice}`}</span></div>
                        <div className="summary-row"><span>Tax (8%)</span><span>₹{tax}</span></div>
                        <div className="summary-row total"><span>Total</span><span>₹{total}</span></div>
                        <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: 20 }} disabled={loading}>{loading ? 'Processing...' : `Pay ₹${total}`}</button>
                    </div>
                </div>
            </form>
        </div>
    );
}
