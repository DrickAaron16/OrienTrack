const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware d'authentification
const authenticateToken = async (req, res, next) => {
  try {
    console.log('🔐 Middleware d\'authentification - Vérification token...');
    
    // Extraire le token du header Authorization
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // "Bearer TOKEN"

    console.log('🔍 Token présent:', token ? 'Oui' : 'Non');

    if (!token) {
      console.log('❌ Token manquant');
      return res.status(401).json({
        success: false,
        error: 'Token d\'accès requis',
        message: 'Veuillez vous connecter pour accéder à cette ressource'
      });
    }

    // Vérifier le token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('🔍 Token décodé pour utilisateur ID:', decoded.id);
    
    // Trouver l'utilisateur
    const user = await User.findById(decoded.id);
    
    if (!user) {
      console.log('❌ Utilisateur non trouvé:', decoded.id);
      return res.status(401).json({
        success: false,
        error: 'Token invalide',
        message: 'Utilisateur non trouvé'
      });
    }

    // Vérifier si le compte est actif
    if (!user.isActive) {
      console.log('❌ Compte désactivé:', user.email);
      return res.status(401).json({
        success: false,
        error: 'Compte désactivé',
        message: 'Votre compte a été désactivé'
      });
    }

    console.log('✅ Authentification réussie:', user.email);
    
    // Ajouter l'utilisateur à la requête
    req.user = user;
    next();

  } catch (error) {
    console.error('❌ Auth middleware error:', error);
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        error: 'Token invalide',
        message: 'Veuillez vous reconnecter'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: 'Token expiré',
        message: 'Votre session a expiré, veuillez vous reconnecter'
      });
    }

    return res.status(500).json({
      success: false,
      error: 'Erreur d\'authentification',
      message: 'Une erreur est survenue lors de la vérification du token'
    });
  }
};

// Middleware optionnel (pour les routes qui peuvent être accessibles avec ou sans token)
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      
      if (user && user.isActive) {
        req.user = user;
      }
    }
    
    next();
  } catch (error) {
    // En cas d'erreur, continuer sans utilisateur
    next();
  }
};

// Middleware pour vérifier les rôles
const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Accès non autorisé',
        message: 'Veuillez vous connecter'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        error: 'Accès interdit',
        message: 'Vous n\'avez pas les permissions nécessaires'
      });
    }

    next();
  };
};

module.exports = {
  authenticateToken,
  optionalAuth,
  requireRole
}; 