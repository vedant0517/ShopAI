require('dotenv').config();
const connectDB = require('../config/db');
const User = require('../models/User');
const Product = require('../models/Product');

const products = [
    { name: 'Premium Wireless Headphones', description: 'High-fidelity audio with active noise cancellation and 40-hour battery life.', price: 199.99, originalPrice: 299.99, category: 'Electronics', tags: ['audio', 'wireless', 'headphones'], brand: 'SoundWave', images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400'], stock: 50, sold: 120, rating: 4.8, numReviews: 89, featured: true },
    { name: 'Smart Fitness Watch', description: 'Track your health metrics, GPS routes, and receive notifications on your wrist.', price: 149.99, originalPrice: 199.99, category: 'Electronics', tags: ['fitness', 'watch', 'smartwatch'], brand: 'FitTech', images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400'], stock: 75, sold: 250, rating: 4.6, numReviews: 134, featured: true },
    { name: 'Mechanical Gaming Keyboard', description: 'RGB backlit mechanical keyboard with Cherry MX switches.', price: 89.99, originalPrice: 129.99, category: 'Gaming', tags: ['keyboard', 'gaming', 'mechanical', 'rgb'], brand: 'GameForce', images: ['https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=400'], stock: 30, sold: 89, rating: 4.7, numReviews: 56 },
    { name: 'Ultra-Wide Gaming Monitor', description: '34" curved ultrawide QHD monitor with 144Hz refresh rate.', price: 499.99, originalPrice: 699.99, category: 'Gaming', tags: ['monitor', 'gaming', 'ultrawide'], brand: 'VisionPro', images: ['https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400'], stock: 15, sold: 45, rating: 4.9, numReviews: 32, featured: true },
    { name: 'Ergonomic Office Chair', description: 'Lumbar support, adjustable armrests, breathable mesh back.', price: 299.99, originalPrice: 449.99, category: 'Furniture', tags: ['chair', 'ergonomic', 'office'], brand: 'ComfortPlus', images: ['https://images.unsplash.com/photo-1592078615290-033ee584e267?w=400'], stock: 20, sold: 67, rating: 4.5, numReviews: 41 },
    { name: "Men's Running Shoes", description: 'Lightweight running shoes with foam cushioning.', price: 89.99, originalPrice: 119.99, category: 'Footwear', tags: ['shoes', 'running', 'sports', 'men'], brand: 'FlexRun', images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400'], stock: 100, sold: 340, rating: 4.4, numReviews: 211 },
    { name: "Women's Yoga Leggings", description: 'High-waist compression leggings with moisture-wicking fabric.', price: 44.99, originalPrice: 69.99, category: 'Clothing', tags: ['yoga', 'leggings', 'women', 'fitness'], brand: 'ZenFit', images: ['https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=400'], stock: 120, sold: 490, rating: 4.7, numReviews: 312 },
    { name: 'Stainless Steel Water Bottle', description: '32oz vacuum-insulated bottle keeps drinks cold 24h.', price: 29.99, originalPrice: 39.99, category: 'Kitchen', tags: ['bottle', 'water', 'insulated', 'eco-friendly'], brand: 'HydroLife', images: ['https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400'], stock: 200, sold: 650, rating: 4.6, numReviews: 428 },
    { name: 'Portable Bluetooth Speaker', description: '360° surround sound with 20h playback, waterproof IPX7.', price: 59.99, originalPrice: 79.99, category: 'Electronics', tags: ['speaker', 'bluetooth', 'portable', 'waterproof'], brand: 'SoundWave', images: ['https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400'], stock: 60, sold: 180, rating: 4.5, numReviews: 97 },
    { name: 'Coffee Maker Pro', description: 'Programmable 12-cup coffee maker with built-in grinder.', price: 119.99, originalPrice: 159.99, category: 'Kitchen', tags: ['coffee', 'kitchen', 'appliance'], brand: 'BrewMaster', images: ['https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400'], stock: 35, sold: 123, rating: 4.4, numReviews: 78 },
    { name: 'Wireless Charging Pad', description: '15W fast wireless charger for all Qi-enabled devices.', price: 24.99, originalPrice: 34.99, category: 'Electronics', tags: ['charger', 'wireless', 'qi'], brand: 'ChargeFast', images: ['https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400'], stock: 150, sold: 420, rating: 4.3, numReviews: 195 },
    { name: 'Backpacking Tent 2-Person', description: 'Ultralight 3-season tent with quick-pitch setup.', price: 179.99, originalPrice: 249.99, category: 'Outdoor', tags: ['tent', 'camping', 'outdoor', 'hiking'], brand: 'WildPeak', images: ['https://images.unsplash.com/photo-1504851149312-7a075b496cc7?w=400'], stock: 25, sold: 67, rating: 4.8, numReviews: 43 },
    { name: 'Leather Laptop Bag', description: 'Handcrafted full-grain leather bag for up to 15" laptop.', price: 89.99, originalPrice: 129.99, category: 'Bags', tags: ['leather', 'laptop', 'bag'], brand: 'CraftLeather', images: ['https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400'], stock: 40, sold: 88, rating: 4.7, numReviews: 52 },
    { name: 'Smart LED Desk Lamp', description: 'Adjustable color temperature lamp with USB charging.', price: 39.99, originalPrice: 59.99, category: 'Electronics', tags: ['lamp', 'desk', 'led', 'smart'], brand: 'LumaTech', images: ['https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400'], stock: 80, sold: 230, rating: 4.4, numReviews: 143 },
    { name: 'Electric Standing Desk', description: 'Height-adjustable electric desk with memory settings.', price: 449.99, originalPrice: 599.99, category: 'Furniture', tags: ['desk', 'standing', 'office', 'ergonomic'], brand: 'StandUp', images: ['https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=400'], stock: 12, sold: 34, rating: 4.9, numReviews: 28, featured: true },
    { name: 'Yoga Mat Premium', description: 'Extra thick 6mm non-slip yoga mat with carrying strap.', price: 34.99, originalPrice: 49.99, category: 'Fitness', tags: ['yoga', 'mat', 'fitness'], brand: 'ZenFit', images: ['https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400'], stock: 90, sold: 310, rating: 4.6, numReviews: 187 },
    { name: 'Polarized Sunglasses', description: 'UV400 protection with lightweight titanium frame.', price: 49.99, originalPrice: 79.99, category: 'Accessories', tags: ['sunglasses', 'polarized', 'outdoor'], brand: 'SunShield', images: ['https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400'], stock: 70, sold: 190, rating: 4.5, numReviews: 112 },
    { name: 'Protein Shaker Bottle', description: 'BPA-free 700ml shaker with mixing ball.', price: 14.99, originalPrice: 24.99, category: 'Fitness', tags: ['shaker', 'gym', 'fitness'], brand: 'FitTech', images: ['https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=400'], stock: 250, sold: 780, rating: 4.3, numReviews: 423 },
    { name: 'Digital Photo Frame', description: '10.1" IPS WiFi frame with cloud storage sync.', price: 79.99, originalPrice: 99.99, category: 'Electronics', tags: ['photo', 'frame', 'digital', 'wifi'], brand: 'LumaTech', images: ['https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400'], stock: 45, sold: 89, rating: 4.2, numReviews: 55 },
    { name: 'Professional Knife Set', description: '15-piece stainless steel knife set with self-sharpening block.', price: 64.99, originalPrice: 89.99, category: 'Kitchen', tags: ['knife', 'kitchen', 'cooking'], brand: 'BrewMaster', images: ['https://images.unsplash.com/photo-1593618998160-e34014e67546?w=400'], stock: 55, sold: 167, rating: 4.7, numReviews: 92 },
];

const seed = async () => {
    await connectDB();
    console.log('🌱 Seeding database...');
    await User.deleteMany();
    await Product.deleteMany();
    await User.create({ name: 'Admin User', email: 'admin@shopai.com', password: 'Admin@123', role: 'admin' });
    await User.create({ name: 'Test User', email: 'user@shopai.com', password: 'User@123' });
    await Product.insertMany(products);
    console.log('✅ Seed complete!');
    console.log('👤 Admin: admin@shopai.com / Admin@123');
    console.log('👤 User:  user@shopai.com  / User@123');
    process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });
