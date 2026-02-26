const Profile = require('../models/Profile');
const Product = require('../models/Product');
const { recommendSize } = require('../services/sizeService');
const { generateTryOnImages, isTryOnSupported } = require('../services/huggingfaceService');
const { getMatchingItems } = require('../services/recommendationService');

// @desc  Get smart size recommendation
// @route GET /api/ai/recommend-size?productId=xxx
const recommendSizeHandler = async (req, res, next) => {
    try {
        const profile = await Profile.findOne({ user: req.user._id });
        if (!profile) return res.status(404).json({ message: 'Profile not found. Please complete your profile.' });

        const result = recommendSize({
            height: profile.height,
            weight: profile.weight,
            gender: profile.gender,
            bodyType: profile.bodyType,
        });

        res.json(result);
    } catch (error) {
        next(error);
    }
};

// @desc  AI Virtual Try-On
// @route POST /api/ai/tryon
const tryOn = async (req, res, next) => {
    try {
        const { productId } = req.body;
        if (!productId) return res.status(400).json({ message: 'productId is required' });

        // Fetch user profile
        const profile = await Profile.findOne({ user: req.user._id });
        if (!profile?.photoUrl) {
            return res.status(400).json({
                message: 'Please upload your full-body photo in your Profile before using Try-On.',
                requiresPhoto: true,
            });
        }

        // Fetch product
        const product = await Product.findById(productId);
        if (!product) return res.status(404).json({ message: 'Product not found' });

        if (!isTryOnSupported(product.subcategory)) {
            console.log(`🚫 Try-On Rejected. Subcategory: "${product.subcategory}"`);
            return res.status(400).json({ message: 'Try-On is not supported for this product type.' });
        }

        const images = await generateTryOnImages(profile.photoUrl, product);

        res.json({
            success: true,
            productName: product.name,
            images,
        });
    } catch (error) {
        next(error);
    }
};

// @desc  Get matching/complementary items for a product
// @route GET /api/ai/matching-items/:productId
const matchingItems = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.productId);
        if (!product) return res.status(404).json({ message: 'Product not found' });

        const items = await getMatchingItems(product);
        res.json(items);
    } catch (error) {
        next(error);
    }
};

module.exports = { recommendSizeHandler, tryOn, matchingItems };
