const express = require('express');
const router = express.Router();
const { getRecommendations, getSimilar } = require('../controllers/recommendController');
const { protect } = require('../middleware/auth');
router.get('/', protect, getRecommendations);
router.get('/similar/:id', getSimilar);
module.exports = router;
