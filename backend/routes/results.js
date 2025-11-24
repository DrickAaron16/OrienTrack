const express = require('express');
const router = express.Router();
const resultsController = require('../controllers/resultsController');
const { authenticateToken } = require('../middleware/auth');

// Routes pour les résultats et recommandations
router.get('/:userId', resultsController.getUserResults);
router.get('/recommendations/:userId', resultsController.getRecommendations);

// Routes pour les favoris (nécessitent une authentification)
router.post('/favorites/add', authenticateToken, resultsController.addToFavorites);
router.delete('/favorites/remove', authenticateToken, resultsController.removeFromFavorites);
router.get('/favorites', authenticateToken, resultsController.getUserFavorites);

module.exports = router; 