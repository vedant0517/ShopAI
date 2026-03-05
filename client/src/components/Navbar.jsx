import { Link, useNavigate } from 'react-router-dom';
import { FiShoppingCart, FiUser, FiLogOut } from 'react-icons/fi';
import { HiSparkles } from 'react-icons/hi2';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
    const { user, logout } = useAuth();
    const { itemCount } = useCart();
    const navigate = useNavigate();
    const handleLogout = async () => { await logout(); navigate('/login'); };

    return (
        <nav className="navbar glass">
            <div className="nav-inner">
                <Link to="/" className="nav-logo"><HiSparkles style={{ display: 'inline', marginRight: 4 }} />ShopAI</Link>
                <div className="nav-links">
                    <Link to="/products" className="nav-link">Products</Link>
                    {user && <Link to="/orders" className="nav-link">Orders</Link>}
                    {user?.role === 'admin' && <Link to="/admin" className="nav-link">Admin</Link>}
                    {user ? (
                        <>
                            <span className="nav-link" style={{ color: 'var(--text-muted)', borderRight: '1px solid var(--border-light)', paddingRight: 12, marginRight: 4 }}>
                                <FiUser style={{ marginRight: 4 }} />{user.name.split(' ')[0]}
                            </span>
                            <button className="nav-link" onClick={handleLogout} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, color: 'var(--text-muted)' }}>
                                <FiLogOut /> Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="nav-link">Login</Link>
                            <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
                        </>
                    )}
                    <Link to="/cart" className="nav-cart-btn">
                        <FiShoppingCart />
                        {itemCount > 0 && <span className="cart-count">{itemCount > 99 ? '99+' : itemCount}</span>}
                    </Link>
                </div>
            </div>
        </nav>
    );
}
