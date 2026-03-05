import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axiosConfig';
import Spinner from '../components/Spinner';

const STATUS_COLORS = { pending: 'warning', processing: 'primary', shipped: 'primary', delivered: 'success', cancelled: 'danger' };

export default function Orders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => { api.get('/orders/mine').then(res => setOrders(res.data)).catch(() => { }).finally(() => setLoading(false)); }, []);

    if (loading) return <Spinner />;
    if (orders.length === 0) {
        return (
            <div className="container" style={{ textAlign: 'center', padding: '80px 20px' }}>
                <div style={{ fontSize: '4rem', marginBottom: 16 }}>📦</div>
                <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: 8 }}>No orders yet</h2>
                <p style={{ color: 'var(--text-muted)', marginBottom: 28 }}>Your orders will appear here after checkout.</p>
                <Link to="/products" className="btn btn-primary btn-lg">Start Shopping</Link>
            </div>
        );
    }

    return (
        <div className="container" style={{ paddingTop: 32, paddingBottom: 64 }}>
            <div className="page-header"><h1>My Orders</h1><p style={{ color: 'var(--text-muted)', marginTop: 4 }}>{orders.length} order{orders.length !== 1 ? 's' : ''}</p></div>
            {orders.map(order => (
                <div key={order._id} className="card" style={{ padding: 24, marginBottom: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
                        <div>
                            <div style={{ fontWeight: 700, marginBottom: 4 }}>Order #{order._id.slice(-8).toUpperCase()}</div>
                            <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
                        </div>
                        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                            <span className={`badge badge-${STATUS_COLORS[order.status] || 'primary'}`}>{order.status}</span>
                            <span className={`badge ${order.isPaid ? 'badge-success' : 'badge-warning'}`}>{order.isPaid ? '✓ Paid' : 'Pending'}</span>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
                        {order.items?.map((item, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--bg3)', borderRadius: 'var(--radius-sm)', padding: '6px 12px', fontSize: '0.85rem' }}>
                                <img src={item.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=50'} alt={item.name} style={{ width: 32, height: 32, objectFit: 'cover', borderRadius: 4 }} onError={e => { e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=50'; }} />
                                <span>{item.name} × {item.quantity}</span>
                            </div>
                        ))}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 14, borderTop: '1px solid var(--border-light)' }}>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{order.shippingAddress?.city}, {order.shippingAddress?.country}</span>
                        <span style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--primary-light)' }}>₹{order.totalPrice?.toFixed(2)}</span>
                    </div>
                </div>
            ))}
        </div>
    );
}
