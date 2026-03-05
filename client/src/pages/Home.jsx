import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axiosConfig';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';
import RecommendationRow from '../components/RecommendationRow';
import Spinner from '../components/Spinner';
import { HiSparkles, HiArrowRight } from 'react-icons/hi2';
import { FiPackage, FiShield, FiTruck } from 'react-icons/fi';

export default function Home() {
    const { user } = useAuth();
    const [featured, setFeatured] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/products?limit=8').then(res => setFeatured(res.data.products.slice(0, 8))).catch(() => { }).finally(() => setLoading(false));
    }, []);

    return (
        <div>
            <section className="hero">
                <div className="container">
                    <div className="hero-label"><HiSparkles /> AI-Powered Shopping Experience</div>
                    <h1 className="hero-title">Shop Smarter with<br /><span className="gradient">Intelligent Picks</span></h1>
                    <p className="hero-sub">Discover products tailored just for you. Our AI engine learns your preferences to surface perfect items every time.</p>
                    <div className="hero-actions">
                        <Link to="/products" className="btn btn-primary btn-lg">Shop Now <HiArrowRight /></Link>
                        {!user && <Link to="/register" className="btn btn-outline btn-lg">Join for Free</Link>}
                    </div>
                    <div className="hero-stats">
                        {[{ num: '20K+', label: 'Happy Customers' }, { num: '500+', label: 'Products' }, { num: '4.9★', label: 'Avg Rating' }, { num: 'Free', label: 'Returns' }].map(s => (
                            <div key={s.label}><div className="hero-stat-num">{s.num}</div><div className="hero-stat-label">{s.label}</div></div>
                        ))}
                    </div>
                </div>
            </section>

            <div style={{ background: 'var(--surface)', borderTop: '1px solid var(--border-light)', borderBottom: '1px solid var(--border-light)' }}>
                <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 28, padding: '28px 24px' }}>
                    {[{ icon: <FiTruck size={22} />, title: 'Free Shipping', sub: 'On orders over $100' }, { icon: <FiShield size={22} />, title: 'Secure Payments', sub: 'SSL encrypted checkout' }, { icon: <FiPackage size={22} />, title: 'Easy Returns', sub: '30-day policy' }, { icon: <HiSparkles size={22} />, title: 'AI Picks', sub: 'Personalized for you' }].map(f => (
                        <div key={f.title} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                            <div style={{ color: 'var(--primary-light)' }}>{f.icon}</div>
                            <div><div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{f.title}</div><div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{f.sub}</div></div>
                        </div>
                    ))}
                </div>
            </div>

            <section className="section">
                <div className="container">
                    <h2 className="section-title">Featured Products</h2>
                    <p className="section-sub">Hand-picked items from our top categories</p>
                    {loading ? <Spinner /> : <div className="product-grid">{featured.map(p => <ProductCard key={p._id} product={p} />)}</div>}
                    <div style={{ textAlign: 'center', marginTop: 36 }}>
                        <Link to="/products" className="btn btn-outline btn-lg">View All Products <HiArrowRight /></Link>
                    </div>
                </div>
            </section>

            {user && (
                <section className="section" style={{ background: 'var(--surface)', borderTop: '1px solid var(--border-light)' }}>
                    <div className="container">
                        <h2 className="section-title">Your AI Picks</h2>
                        <p className="section-sub">Personalized recommendations based on your history</p>
                        <RecommendationRow />
                    </div>
                </section>
            )}

            <footer style={{ background: 'var(--surface)', borderTop: '1px solid var(--border-light)', padding: '40px 24px', textAlign: 'center', color: 'var(--text-dim)', fontSize: '0.85rem' }}>
                <div style={{ fontSize: '1.3rem', fontWeight: 900, color: 'var(--primary-light)', marginBottom: 8 }}><HiSparkles style={{ display: 'inline', marginRight: 4 }} />ShopAI</div>
                <p>© 2026 ShopAI. Built with the MERN stack.</p>
            </footer>
        </div>
    );
}
