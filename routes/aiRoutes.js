const express = require('express');
const router = express.Router();
const { recommendSizeHandler, tryOn, matchingItems } = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

router.get('/recommend-size', protect, recommendSizeHandler);
router.post('/tryon', protect, tryOn);
router.get('/matching-items/:productId', matchingItems);

module.exports = router;
