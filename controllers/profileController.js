const Profile = require('../models/Profile');
const { cloudinary } = require('../config/cloudinary');

// @desc  Get user profile
// @route GET /api/profile
const getProfile = async (req, res, next) => {
    try {
        const profile = await Profile.findOne({ user: req.user._id });
        if (!profile) return res.status(404).json({ message: 'Profile not found' });
        res.json(profile);
    } catch (error) {
        next(error);
    }
};

// @desc  Update user profile
// @route PUT /api/profile
const updateProfile = async (req, res, next) => {
    try {
        const { height, weight, gender, bodyType, age } = req.body;

        const profile = await Profile.findOneAndUpdate(
            { user: req.user._id },
            { height, weight, gender, bodyType, age },
            { new: true, upsert: true, runValidators: true }
        );

        res.json(profile);
    } catch (error) {
        next(error);
    }
};

// @desc  Upload profile photo to Cloudinary
// @route POST /api/profile/upload-photo
const uploadPhoto = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        // Delete old photo if exists
        const existing = await Profile.findOne({ user: req.user._id });
        if (existing?.photoPublicId) {
            await cloudinary.uploader.destroy(existing.photoPublicId);
        }

        const profile = await Profile.findOneAndUpdate(
            { user: req.user._id },
            {
                photoUrl: req.file.path,
                photoPublicId: req.file.filename,
            },
            { new: true, upsert: true }
        );

        res.json({ photoUrl: profile.photoUrl, message: 'Photo uploaded successfully' });
    } catch (error) {
        next(error);
    }
};

module.exports = { getProfile, updateProfile, uploadPhoto };
