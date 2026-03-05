import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';
import Spinner from '../components/Spinner';
import toast from 'react-hot-toast';
import { FiBox, FiShoppingBag, FiUsers, FiDollarSign, FiEdit, FiTrash2, FiPlus } from 'react-icons/fi';

const TABS = ['Overview', 'Products', 'Orders', 'Users'];
const STATUS_OPTS = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

function StatCard({ icon, val, label, color }) {
    return (
        <div className="stat-card">
            <div className="stat-icon" style={{ background: `${color}22`, color }}>{icon}</div>
            <div className="stat-val">{val}</div>
            <div className="stat-key">{label}</div>
        </div>
    );
}

export default function AdminDashboard() {
    const navigate = useNavigate();
    const [tab, setTab] = useState('Overview');
    const [stats, setStats] = useState(null);
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showProductForm, setShowProductForm] = useState(false);
    const [editProduct, setEditProduct] = useState(null);
    const [productForm, setProductForm] = useState({ name: '', description: '', price: '', category: '', tags: '', stock: '', images: '' });

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                const [s, p, o, u] = await Promise.all([api.get('/admin/stats'), api.get('/admin/products'), api.get('/admin/orders'), api.get('/admin/users')]);
                setStats(s.data); setProducts(p.data.products || p.data); setOrders(o.data); setUsers(u.data);
            } catch (err) { if (err.response?.status === 403) navigate('/'); }
            setLoading(false);
        };
        load();
    }, []);

    const handleSaveProduct = async (e) => {
        e.preventDefault();
        const payload = { ...productForm, price: Number(productForm.price), stock: Number(productForm.stock), tags: productForm.tags.split(',').map(t => t.trim()).filter(Boolean), images: productForm.images.split(',').map(i => i.trim()).filter(Boolean) };
        try {
            if (editProduct) {
                const { data } = await api.put(`/admin/products/${editProduct._id}`, payload);
                setProducts(ps => ps.map(p => p._id === data._id ? data : p));
                toast.success('Product updated');
            } else {
                const { data } = await api.post('/admin/products', payload);
                setProducts(ps => [data, ...ps]);
                toast.success('Product created');
            }
            setShowProductForm(false); setEditProduct(null);
            setProductForm({ name: '', description: '', price: '', category: '', tags: '', stock: '', images: '' });
        } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    };

    const handleDeleteProduct = async (id) => {
        if (!window.confirm('Delete this product?')) return;
        try { await api.delete(`/admin/products/${id}`); setProducts(ps => ps.filter(p => p._id !== id)); toast.success('Deleted'); } catch { }
    };

    const handleOrderStatus = async (orderId, status) => {
        try { const { data } = await api.put(`/admin/orders/${orderId}`, { status }); setOrders(os => os.map(o => o._id === orderId ? data : o)); toast.success('Updated'); } catch { }
    };

    const openEdit = (p) => {
        setEditProduct(p);
        setProductForm({ name: p.name, description: p.description, price: p.price, category: p.category, tags: p.tags?.join(', '), stock: p.stock, images: p.images?.join(', ') });
        setShowProductForm(true);
    };

    if (loading) return <Spinner />;

    return (
        <div className="admin-layout">
            <div className="admin-sidebar">
                <div style={{ fontSize: '1.2rem', fontWeight: 900, color: 'var(--primary-light)', marginBottom: 28, padding: '0 8px' }}>⚡ ShopAI Admin</div>
                {TABS.map(t => (
                    <div key={t} className={`admin-nav-link ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
                        {t === 'Overview' && <FiDollarSign />}{t === 'Products' && <FiBox />}{t === 'Orders' && <FiShoppingBag />}{t === 'Users' && <FiUsers />}{t}
                    </div>
                ))}
            </div>

            <div className="admin-content">
                {tab === 'Overview' && stats && (
                    <>
                        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: 28 }}>Dashboard</h1>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20, marginBottom: 40 }}>
                            <StatCard icon={<FiDollarSign size={22} />} val={`₹${stats.revenue?.toFixed(0)}`} label="Revenue" color="var(--primary-light)" />
                            <StatCard icon={<FiShoppingBag size={22} />} val={stats.orderCount} label="Orders" color="var(--accent)" />
                            <StatCard icon={<FiBox size={22} />} val={stats.productCount} label="Products" color="var(--accent2)" />
                            <StatCard icon={<FiUsers size={22} />} val={stats.userCount} label="Customers" color="var(--warning)" />
                        </div>
                        <h2 style={{ fontWeight: 800, marginBottom: 16 }}>Recent Orders</h2>
                        <div style={{ overflowX: 'auto' }}>
                            <table className="data-table">
                                <thead><tr><th>Order ID</th><th>Customer</th><th>Total</th><th>Status</th><th>Date</th></tr></thead>
                                <tbody>{orders.slice(0, 8).map(o => (
                                    <tr key={o._id}>
                                        <td style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>#{o._id.slice(-8)}</td>
                                        <td>{o.user?.name}</td>
                                        <td style={{ fontWeight: 700, color: 'var(--primary-light)' }}>₹{o.totalPrice?.toFixed(2)}</td>
                                        <td><span className="badge badge-primary">{o.status}</span></td>
                                        <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{new Date(o.createdAt).toLocaleDateString()}</td>
                                    </tr>
                                ))}</tbody>
                            </table>
                        </div>
                    </>
                )}

                {tab === 'Products' && (
                    <>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                            <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Inventory</h1>
                            <button className="btn btn-primary" onClick={() => { setEditProduct(null); setProductForm({ name: '', description: '', price: '', category: '', tags: '', stock: '', images: '' }); setShowProductForm(true); }}><FiPlus /> Add Product</button>
                        </div>
                        {showProductForm && (
                            <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowProductForm(false)}>
                                <div className="modal">
                                    <h2 style={{ fontWeight: 800, marginBottom: 20 }}>{editProduct ? 'Edit Product' : 'New Product'}</h2>
                                    <form onSubmit={handleSaveProduct}>
                                        {[['name', 'Name'], ['description', 'Description'], ['category', 'Category'], ['price', 'Price'], ['stock', 'Stock'], ['tags', 'Tags (comma-separated)'], ['images', 'Image URLs (comma-separated)']].map(([field, label]) => (
                                            <div className="form-group" key={field}>
                                                <label className="form-label">{label}</label>
                                                {field === 'description'
                                                    ? <textarea className="input" rows={3} value={productForm[field]} onChange={e => setProductForm({ ...productForm, [field]: e.target.value })} style={{ resize: 'vertical' }} />
                                                    : <input className="input" type={['price', 'stock'].includes(field) ? 'number' : 'text'} value={productForm[field]} onChange={e => setProductForm({ ...productForm, [field]: e.target.value })} required={['name', 'price', 'stock', 'category'].includes(field)} />
                                                }
                                            </div>
                                        ))}
                                        <div style={{ display: 'flex', gap: 10 }}>
                                            <button type="submit" className="btn btn-primary">{editProduct ? 'Update' : 'Create'}</button>
                                            <button type="button" className="btn btn-outline" onClick={() => setShowProductForm(false)}>Cancel</button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        )}
                        <div style={{ overflowX: 'auto' }}>
                            <table className="data-table">
                                <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Rating</th><th>Actions</th></tr></thead>
                                <tbody>{products.map(p => (
                                    <tr key={p._id}>
                                        <td><div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><img src={p.images?.[0]} alt={p.name} style={{ width: 36, height: 36, objectFit: 'cover', borderRadius: 6, background: 'var(--bg3)' }} onError={e => { e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=50'; }} /><span style={{ fontWeight: 600, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</span></div></td>
                                        <td><span className="badge badge-primary">{p.category}</span></td>
                                        <td style={{ fontWeight: 700 }}>₹{p.price?.toFixed(2)}</td>
                                        <td><span className={`badge ${p.stock > 0 ? 'badge-success' : 'badge-danger'}`}>{p.stock}</span></td>
                                        <td>{p.rating?.toFixed(1)}</td>
                                        <td><div style={{ display: 'flex', gap: 6 }}><button className="btn btn-sm btn-outline" onClick={() => openEdit(p)}><FiEdit /></button><button className="btn btn-sm btn-danger" onClick={() => handleDeleteProduct(p._id)}><FiTrash2 /></button></div></td>
                                    </tr>
                                ))}</tbody>
                            </table>
                        </div>
                    </>
                )}

                {tab === 'Orders' && (
                    <>
                        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: 24 }}>All Orders</h1>
                        <div style={{ overflowX: 'auto' }}>
                            <table className="data-table">
                                <thead><tr><th>Order ID</th><th>Customer</th><th>Total</th><th>Status</th><th>Paid</th><th>Date</th></tr></thead>
                                <tbody>{orders.map(o => (
                                    <tr key={o._id}>
                                        <td style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>#{o._id.slice(-8)}</td>
                                        <td>{o.user?.name}<br /><span style={{ color: 'var(--text-dim)', fontSize: '0.78rem' }}>{o.user?.email}</span></td>
                                        <td style={{ fontWeight: 700, color: 'var(--primary-light)' }}>₹{o.totalPrice?.toFixed(2)}</td>
                                        <td><select className="input" style={{ width: 'auto', padding: '5px 8px', fontSize: '0.8rem' }} value={o.status} onChange={e => handleOrderStatus(o._id, e.target.value)}>{STATUS_OPTS.map(s => <option key={s} value={s}>{s}</option>)}</select></td>
                                        <td><span className={`badge ${o.isPaid ? 'badge-success' : 'badge-warning'}`}>{o.isPaid ? 'Paid' : 'Pending'}</span></td>
                                        <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{new Date(o.createdAt).toLocaleDateString()}</td>
                                    </tr>
                                ))}</tbody>
                            </table>
                        </div>
                    </>
                )}

                {tab === 'Users' && (
                    <>
                        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: 24 }}>Customers</h1>
                        <div style={{ overflowX: 'auto' }}>
                            <table className="data-table">
                                <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead>
                                <tbody>{users.map(u => (
                                    <tr key={u._id}>
                                        <td style={{ fontWeight: 600 }}>{u.name}</td>
                                        <td style={{ color: 'var(--text-muted)' }}>{u.email}</td>
                                        <td><span className={`badge ${u.role === 'admin' ? 'badge-danger' : 'badge-primary'}`}>{u.role}</span></td>
                                        <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                                    </tr>
                                ))}</tbody>
                            </table>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
