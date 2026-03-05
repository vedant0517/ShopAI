import { useState, useEffect, useCallback } from 'react';
import api from '../api/axiosConfig';
import ProductCard from '../components/ProductCard';
import Spinner from '../components/Spinner';
import { FiSearch, FiX } from 'react-icons/fi';

const CATEGORIES = ['Electronics', 'Gaming', 'Clothing', 'Footwear', 'Furniture', 'Kitchen', 'Fitness', 'Outdoor', 'Bags', 'Accessories'];
const SORTS = [{ value: 'newest', label: 'Newest' }, { value: 'popular', label: 'Most Popular' }, { value: 'price-asc', label: 'Price: Low→High' }, { value: 'price-desc', label: 'Price: High→Low' }, { value: 'rating', label: 'Top Rated' }];

export default function Products() {
    const [products, setProducts] = useState([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const [searchInput, setSearchInput] = useState('');
    const [category, setCategory] = useState('');
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');
    const [sort, setSort] = useState('newest');

    const fetchProducts = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({ page, limit: 12, sort });
            if (search) params.set('search', search);
            if (category) params.set('category', category);
            if (minPrice) params.set('minPrice', minPrice);
            if (maxPrice) params.set('maxPrice', maxPrice);
            const { data } = await api.get(`/products?${params}`);
            setProducts(data.products); setTotal(data.total);
        } catch { }
        setLoading(false);
    }, [page, search, category, minPrice, maxPrice, sort]);

    useEffect(() => { fetchProducts(); }, [fetchProducts]);

    const handleSearch = (e) => { e.preventDefault(); setSearch(searchInput); setPage(1); };
    const clearFilters = () => { setCategory(''); setMinPrice(''); setMaxPrice(''); setSearch(''); setSearchInput(''); setPage(1); };

    return (
        <div className="container" style={{ paddingTop: 32, paddingBottom: 64 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
                <div><h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>Products</h1><p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{total} items</p></div>
                <form onSubmit={handleSearch} style={{ display: 'flex', gap: 8, flex: 1, maxWidth: 420 }}>
                    <div style={{ position: 'relative', flex: 1 }}>
                        <FiSearch style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
                        <input className="input" style={{ paddingLeft: 36 }} placeholder="Search products..." value={searchInput} onChange={e => setSearchInput(e.target.value)} />
                    </div>
                    <button type="submit" className="btn btn-primary">Search</button>
                </form>
                <select className="input" style={{ width: 'auto' }} value={sort} onChange={e => { setSort(e.target.value); setPage(1); }}>
                    {SORTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 28, alignItems: 'start' }}>
                <div className="filter-sidebar">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                        <span style={{ fontWeight: 700 }}>Filters</span>
                        <button className="btn btn-sm btn-outline" onClick={clearFilters}><FiX /> Clear</button>
                    </div>
                    <div className="filter-section">
                        <div className="filter-title">Category</div>
                        <div>{['All', ...CATEGORIES].map(c => (
                            <span key={c} className={`filter-chip ${category === (c === 'All' ? '' : c) ? 'active' : ''}`} onClick={() => { setCategory(c === 'All' ? '' : c); setPage(1); }}>{c}</span>
                        ))}</div>
                    </div>
                    <div className="filter-section">
                        <div className="filter-title">Price Range</div>
                        <div className="price-inputs">
                            <input className="input" type="number" placeholder="Min" value={minPrice} onChange={e => { setMinPrice(e.target.value); setPage(1); }} />
                            <span className="price-sep">–</span>
                            <input className="input" type="number" placeholder="Max" value={maxPrice} onChange={e => { setMaxPrice(e.target.value); setPage(1); }} />
                        </div>
                    </div>
                </div>
                <div>
                    {loading ? <Spinner /> : products.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}><div style={{ fontSize: '3rem', marginBottom: 12 }}>🔍</div><p>No products found.</p></div>
                    ) : (
                        <div className="product-grid">{products.map(p => <ProductCard key={p._id} product={p} />)}</div>
                    )}
                    {total > 12 && (
                        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 36 }}>
                            {Array.from({ length: Math.ceil(total / 12) }, (_, i) => i + 1).map(p => (
                                <button key={p} className={`btn btn-sm ${page === p ? 'btn-primary' : 'btn-outline'}`} onClick={() => setPage(p)}>{p}</button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
