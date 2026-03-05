import { useState, useEffect } from 'react';
import api from '../api/axiosConfig';
import ProductCard from './ProductCard';
import { HiSparkles } from 'react-icons/hi2';
import Spinner from './Spinner';

export default function RecommendationRow({ productId }) {
    const [recs, setRecs] = useState([]);
    const [type, setType] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchRecs = async () => {
            try {
                if (productId) {
                    const res = await api.get(`/recommend/similar/${productId}`);
                    setRecs(res.data);
                } else {
                    const res = await api.get('/recommend');
                    setRecs(res.data.recommendations);
                    setType(res.data.type);
                }
            } catch { setRecs([]); }
            finally { setLoading(false); }
        };
        fetchRecs();
    }, [productId]);

    if (loading) return <Spinner />;
    if (recs.length === 0) return null;

    return (
        <div>
            <div style={{ marginBottom: 20 }}>
                <span className="rec-badge">
                    <HiSparkles />{productId ? 'Similar Products' : type === 'personalized' ? 'Picked For You' : 'Trending Now'}
                </span>
            </div>
            <div className="rec-row">{recs.map(p => <ProductCard key={p._id} product={p} />)}</div>
        </div>
    );
}
