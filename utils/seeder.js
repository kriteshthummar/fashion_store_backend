require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Category = require('../models/Category');
const Product = require('../models/Product');

const SAMPLE_PRODUCTS = [
    {
        name: 'Essential White Tee',
        gender: 'men',
        subcategory: 't-shirts',
        price: 499,
        originalPrice: 799,
        rating: 4.4,
        numReviews: 201,
        isFeatured: true,
        brand: 'BasicCo',
        material: '180gsm Cotton',
        colors: ['White', 'Black', 'Grey'],
        sizes: [{ size: 'S', stock: 20 }, { size: 'M', stock: 25 }, { size: 'L', stock: 18 }, { size: 'XL', stock: 10 }],
        tags: ['essential', 'basic'],
        description: 'The perfect everyday white t-shirt — heavyweight cotton, clean cut.',
        images: [{ url: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800', isMain: true }],
    },
    {
        name: 'Slim Fit Graphic Tee',
        gender: 'men',
        subcategory: 't-shirts',
        price: 599,
        originalPrice: 899,
        rating: 4.2,
        numReviews: 89,
        isFeatured: false,
        brand: 'UrbanEdge',
        material: '100% Cotton',
        colors: ['Black', 'Grey'],
        sizes: [{ size: 'XS', stock: 5 }, { size: 'S', stock: 12 }, { size: 'M', stock: 18 }, { size: 'L', stock: 10 }],
        tags: ['casual', 'streetwear'],
        description: 'Comfortable slim-fit graphic print t-shirt for everyday wear.',
        images: [{ url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800', isMain: true }],
    },
    {
        name: 'Oversized Streetwear Tee',
        gender: 'men',
        subcategory: 't-shirts',
        price: 699,
        originalPrice: 999,
        rating: 4.0,
        numReviews: 63,
        isFeatured: false,
        brand: 'DropShoulder',
        material: '100% Cotton',
        colors: ['Cream', 'Washed Black'],
        sizes: [{ size: 'S', stock: 8 }, { size: 'M', stock: 15 }, { size: 'L', stock: 12 }, { size: 'XL', stock: 9 }],
        tags: ['streetwear', 'oversized'],
        description: 'Boxy oversized tee with dropped shoulder for the modern look.',
        images: [{ url: 'https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=800', isMain: true }],
    },
];

const seed = async () => {
    try {
        await connectDB();
        console.log('🌱 Seeding database...');

        await Category.deleteMany({});
        await Product.deleteMany({});

        // Create parent + sub category
        const menCat = await Category.create({ name: 'Men', slug: 'men', gender: 'men', tryOnSupported: false });
        const tshirtCat = await Category.create({ name: 'T-Shirts', slug: 'men-tshirts', gender: 'men', parent: menCat._id, tryOnSupported: true });

        for (const p of SAMPLE_PRODUCTS) {
            await Product.create({ ...p, category: tshirtCat._id, tryOnSupported: true });
        }

        console.log(`✅ Seeded ${SAMPLE_PRODUCTS.length} men's t-shirts!`);
        process.exit(0);
    } catch (err) {
        console.error('❌ Seed error:', err.message);
        process.exit(1);
    }
};

seed();
