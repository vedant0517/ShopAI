import { useLocation, Link } from 'react-router-dom';

export default function OrderSuccess() {
    const { state } = useLocation();
    const order = state?.order;
    return (
        <div className="container" style={{ textAlign: 'center', padding: '80px 20px', maxWidth: 560 }}>
            <div className="success-icon">🎉</div>
            <h1 style={{ fontSize: '2rem', fontWeight: 900, marginBottom: 12 }}>Order Placed!</h1>
            <p style={{ color: 'var(--text-muted)', marginBottom: 8 }}>Thank you! Your order is being processed.</p>
            {order && <p style={{ color: 'var(--primary-light)', fontWeight: 600, marginBottom: 28 }}>Order ID: #{order._id?.slice(-8).toUpperCase()}</p>}
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                <Link to="/orders" className="btn btn-primary btn-lg">View My Orders</Link>
                <Link to="/products" className="btn btn-outline btn-lg">Continue Shopping</Link>
            </div>
        </div>
    );
}
