const Product = require('../models/Product');
const User = require('../models/User');

const computeSimilarity = (product, interestSet) => {
    let score = 0;
    const tokens = [product.category.toLowerCase(), ...product.tags.map(t => t.toLowerCase()), product.brand.toLowerCase()];
    for (const token of tokens) { if (interestSet.has(token)) score++; }
    score += product.rating * 0.3 + Math.min(product.sold / 50, 1);
    return score;
};

const getRecommendations = async (req, res) => {
    const user = await User.findById(req.user._id).populate('purchaseHistory', 'category tags brand');
    const allProducts = await Product.find({ stock: { $gt: 0 } });
    const purchasedIds = new Set(user.purchaseHistory.map(p => p._id.toString()));
    const interestSet = new Set();
    for (const p of user.purchaseHistory) {
        if (p.category) interestSet.add(p.category.toLowerCase());
        for (const t of p.tags || []) interestSet.add(t.toLowerCase());
        if (p.brand) interestSet.add(p.brand.toLowerCase());
    }
    const candidates = allProducts.filter(p => !purchasedIds.has(p._id.toString()));
    if (interestSet.size === 0) {
        const fallback = allProducts.sort((a, b) => b.rating - a.rating || b.sold - a.sold).slice(0, 8);
        return res.json({ recommendations: fallback, type: 'popular' });
    }
    const scored = candidates
        .map(p => ({ product: p, score: computeSimilarity(p, interestSet) }))
        .sort((a, b) => b.score - a.score).slice(0, 8).map(s => s.product);
    res.json({ recommendations: scored, type: 'personalized' });
};

const getSimilar = async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    const interestSet = new Set([product.category.toLowerCase(), ...product.tags.map(t => t.toLowerCase())]);
    const all = await Product.find({ _id: { $ne: product._id }, stock: { $gt: 0 } });
    const similar = all
        .map(p => ({ product: p, score: computeSimilarity(p, interestSet) }))
        .sort((a, b) => b.score - a.score).slice(0, 6).map(s => s.product);
    res.json(similar);
};

module.exports = { getRecommendations, getSimilar };
