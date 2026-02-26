const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, uploadPhoto } = require('../controllers/profileController');
const { protect } = require('../middleware/authMiddleware');
const { uploadProfile } = require('../config/cloudinary');

router.get('/', protect, getProfile);
router.put('/', protect, updateProfile);
router.post('/upload-photo', protect, uploadProfile.single('photo'), uploadPhoto);

module.exports = router;
