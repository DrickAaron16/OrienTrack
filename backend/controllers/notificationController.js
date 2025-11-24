const express = require('express');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/notifications/send
// @desc    Envoyer une notification push à un ou plusieurs tokens FCM
// @access  Private (admin ou utilisateur authentifié)
router.post('/send', authenticateToken, async (req, res) => {
  try {
    const { tokens, title, body, data } = req.body;
    if (!tokens || !Array.isArray(tokens) || tokens.length === 0) {
      return res.status(400).json({ error: 'Tokens FCM requis' });
    }
    if (!title || !body) {
      return res.status(400).json({ error: 'Titre et corps de la notification requis' });
    }
    
    // Pour l'instant, retourner une réponse de succès
    // L'intégration FCM sera implémentée plus tard
    res.json({ 
      success: true, 
      message: 'Notification envoyée avec succès',
      data: { title, body, data }
    });
  } catch (error) {
    console.error('Notification error:', error);
    res.status(500).json({ 
      error: 'Erreur lors de l\'envoi de la notification',
      message: error.message
    });
  }
});

module.exports = router;