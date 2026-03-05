import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import RecommendationRow from '../components/RecommendationRow';
import Spinner from '../components/Spinner';
import toast from 'react-hot-toast';
import { FiShoppingCart, FiArrowLeft } from 'react-icons/fi';

export default function ProductDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { addToCart } = useCart();
    const { user } = useAuth();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [qty, setQty] = useState(1);
    const [review, setReview] = useState({ rating: 5, comment: '' });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        api.get(`/products/${id}`).then(res => setProduct(res.data)).catch(() => navigate('/products')).finally(() => setLoading(false));
    }, [id]);

    const handleAddToCart = async () => { const ok = await addToCart(product._id, qty); if (ok) navigate('/cart'); };

    const handleReview = async (e) => {
        e.preventDefault(); setSubmitting(true);
        try {
            await api.post(`/products/${id}/reviews`, review);
            toast.success('Review submitted!');
            const { data } = await api.get(`/products/${id}`);
            setProduct(data); setReview({ rating: 5, comment: '' });
        } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
        setSubmitting(false);
    };

    if (loading) return <Spinner />;
    if (!product) return null;

    const discount = product.originalPrice > product.price ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0;

    return (
        <div className="container" style={{ paddingTop: 32, paddingBottom: 64 }}>
            <button className="btn btn-outline btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: 28 }}><FiArrowLeft /> Back</button>
            <div className="product-detail-layout">
                <div>
                    <img className="product-img-main" src={product.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400'} alt={product.name}
                        onError={e => { e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400'; }} />
                </div>
                <div>
                    <span className="badge badge-primary" style={{ marginBottom: 12 }}>{product.category}</span>
                    <h1 style={{ fontSize: '1.9rem', fontWeight: 800, marginBottom: 12, lineHeight: 1.2 }}>{product.name}</h1>
                    <div className="stars">{[1, 2, 3, 4, 5].map(s => <span key={s} className={`star ${s <= Math.round(product.rating) ? '' : 'empty'}`} style={{ fontSize: '1.1rem' }}>★</span>)}<span style={{ marginLeft: 6, color: 'var(--text-muted)', fontSize: '0.85rem' }}>({product.rating?.toFixed(1)}) · {product.numReviews} reviews</span></div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, margin: '20px 0' }}>
                        <span className="product-price-big">₹{product.price?.toFixed(2)}</span>
                        {discount > 0 && <><span style={{ color: 'var(--text-dim)', textDecoration: 'line-through', fontSize: '1.1rem' }}>₹{product.originalPrice?.toFixed(2)}</span><span className="product-card-discount" style={{ fontSize: '0.85rem' }}>-{discount}%</span></>}
                    </div>
                    <p style={{ color: 'var(--text-muted)', lineHeight: 1.7, marginBottom: 24 }}>{product.description}</p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <button className="qty-btn" onClick={() => setQty(q => Math.max(1, q - 1))}>−</button>
                            <span className="qty-num">{qty}</span>
                            <button className="qty-btn" onClick={() => setQty(q => Math.min(product.stock, q + 1))}>+</button>
                        </div>
                        <span style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>{product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}</span>
                    </div>
                    <button className="btn btn-primary btn-lg" onClick={handleAddToCart} disabled={product.stock === 0} style={{ width: '100%' }}>
                        <FiShoppingCart /> Add to Cart
                    </button>
                    {product.brand && <p style={{ color: 'var(--text-dim)', fontSize: '0.82rem', marginTop: 12 }}>Brand: <strong style={{ color: 'var(--text-muted)' }}>{product.brand}</strong></p>}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>{product.tags?.map(t => <span key={t} className="badge badge-primary">{t}</span>)}</div>
                </div>
            </div>

            <div className="divider" />
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: 24 }}>Customer Reviews</h2>
            <div style={{ display: 'grid', gridTemplateColumns: product.reviews.length > 0 ? '1fr 1fr' : '1fr', gap: 28 }}>
                {product.reviews.length > 0 && (
                    <div>{product.reviews.map((r, i) => (
                        <div key={i} style={{ padding: '16px', background: 'var(--surface)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-sm)', marginBottom: 12 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                                <strong style={{ fontSize: '0.9rem' }}>{r.name}</strong>
                                <div className="stars">{[...Array(5)].map((_, j) => <span key={j} className={`star ${j < r.rating ? '' : 'empty'}`}>★</span>)}</div>
                            </div>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>{r.comment}</p>
                        </div>
                    ))}</div>
                )}
                {user && (
                    <div>
                        <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Write a Review</h3>
                        <form onSubmit={handleReview}>
                            <div className="form-group"><label className="form-label">Rating</label><select className="input" value={review.rating} onChange={e => setReview({ ...review, rating: Number(e.target.value) })}>{[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} Stars</option>)}</select></div>
                            <div className="form-group"><label className="form-label">Comment</label><textarea className="input" rows={4} placeholder="Share your thoughts..." value={review.comment} onChange={e => setReview({ ...review, comment: e.target.value })} required style={{ resize: 'vertical' }} /></div>
                            <button className="btn btn-primary" disabled={submitting}>{submitting ? 'Submitting...' : 'Submit Review'}</button>
                        </form>
                    </div>
                )}
            </div>

            <div className="divider" />
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: 24 }}>Similar Products</h2>
            <RecommendationRow productId={id} />
        </div>
    );
}
