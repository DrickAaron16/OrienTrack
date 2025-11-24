const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');

// ========== ROUTES PUBLIQUES ==========
// Routes d'authentification (sans token requis)
router.post('/register', authController.register);
router.post('/login', authController.login);

// Authentification sociale
router.post('/google', authController.googleSignIn);
router.post('/facebook', authController.facebookSignIn);
router.post('/apple', authController.appleSignIn);
router.post('/whatsapp', authController.whatsappSignIn);

// ========== ROUTES PROTÉGÉES ==========
// Routes nécessitant une authentification
router.get('/me', authenticateToken, authController.getMe);
router.put('/profile', authenticateToken, authController.updateProfile);
router.post('/logout', authenticateToken, authController.logout);
router.delete('/account', authenticateToken, authController.deleteAccount);

module.exports = router;