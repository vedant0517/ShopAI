import { Link } from 'react-router-dom';
import { FiShoppingCart } from 'react-icons/fi';
import { useCart } from '../context/CartContext';

const StarRating = ({ rating }) => (
    <div className="stars">
        {[1, 2, 3, 4, 5].map(s => <span key={s} className={`star ${s <= Math.round(rating) ? '' : 'empty'}`}>★</span>)}
    </div>
);

export default function ProductCard({ product }) {
    const { addToCart } = useCart();
    const discount = product.originalPrice > product.price ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0;

    return (
        <div className="card product-card">
            <Link to={`/products/${product._id}`}>
                <div style={{ overflow: 'hidden' }}>
                    <img className="product-card-img" src={product.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400'} alt={product.name}
                        onError={e => { e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400'; }} />
                </div>
            </Link>
            <div className="product-card-body">
                <div className="product-card-cat">{product.category}</div>
                <Link to={`/products/${product._id}`}><div className="product-card-name">{product.name}</div></Link>
                <StarRating rating={product.rating} />
                <div className="product-card-prices">
                    <span className="product-card-price">₹{product.price?.toFixed(2)}</span>
                    {discount > 0 && <><span className="product-card-original">₹{product.originalPrice?.toFixed(2)}</span><span className="product-card-discount">-{discount}%</span></>}
                </div>
                <div className="product-card-footer">
                    <button className="add-to-cart-btn" onClick={() => addToCart(product._id)} disabled={product.stock === 0}>
                        <FiShoppingCart style={{ marginRight: 4 }} />{product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                    </button>
                </div>
            </div>
        </div>
    );
}
