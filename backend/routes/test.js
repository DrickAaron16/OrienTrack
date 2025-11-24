const express = require('express');
const router = express.Router();
const testController = require('../controllers/testController');
const { authenticateToken, optionalAuth } = require('../middleware/auth');

// Routes pour les tests d'orientation
// Soumettre un test (nécessite authentification pour sécuriser userId)
router.post('/submit', authenticateToken, testController.submitTest);
// Obtenir les questions (public, mais peut être amélioré avec optionalAuth pour tracking)
router.get('/questions', optionalAuth, testController.getQuestions);
// Obtenir les résultats (nécessite authentification pour sécuriser l'accès aux résultats)
router.get('/results/:userId', authenticateToken, testController.getUserResults);

module.exports = router; 