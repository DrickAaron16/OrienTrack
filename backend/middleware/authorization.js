const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Middleware pour vérifier si l'utilisateur est authentifié
 */
const authenticate = async (req, res, next) => {
  try {
    let token;

    // Vérifier si le token est dans le header Authorization
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Accès refusé. Token requis.'
      });
    }

    // Vérifier et décoder le token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Récupérer l'utilisateur depuis la base de données
    const user = await User.findById(decoded.id).select('-password');
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Token invalide. Utilisateur non trouvé.'
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Compte désactivé. Contactez l\'administrateur.'
      });
    }

    // Ajouter l'utilisateur à la requête
    req.user = user;
    next();
  } catch (error) {
    console.error('Erreur d\'authentification:', error);
    return res.status(401).json({
      success: false,
      message: 'Token invalide ou expiré.'
    });
  }
};

/**
 * Middleware pour vérifier si l'utilisateur est un administrateur
 */
const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentification requise.'
    });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Accès refusé. Privilèges administrateur requis.'
    });
  }

  next();
};

/**
 * Middleware pour vérifier si l'utilisateur est un étudiant
 */
const requireStudent = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentification requise.'
    });
  }

  if (req.user.role !== 'user') {
    return res.status(403).json({
      success: false,
      message: 'Accès refusé. Privilèges étudiant requis.'
    });
  }

  next();
};

/**
 * Middleware pour vérifier si l'utilisateur peut accéder à ses propres ressources
 * ou s'il est administrateur
 */
const requireOwnershipOrAdmin = (resourceUserId) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentification requise.'
      });
    }

    // Les administrateurs peuvent accéder à toutes les ressources
    if (req.user.role === 'admin') {
      return next();
    }

    // Les étudiants ne peuvent accéder qu'à leurs propres ressources
    if (req.user._id.toString() === resourceUserId) {
      return next();
    }

    return res.status(403).json({
      success: false,
      message: 'Accès refusé. Vous ne pouvez accéder qu\'à vos propres ressources.'
    });
  };
};

/**
 * Middleware pour vérifier les permissions spécifiques
 */
const checkPermission = (permission) => {
  const permissions = {
    // Permissions administrateur
    'manage_users': ['admin'],
    'manage_careers': ['admin'],
    'manage_tests': ['admin'],
    'view_statistics': ['admin'],
    'export_data': ['admin'],
    
    // Permissions étudiant
    'take_tests': ['user', 'admin'],
    'view_results': ['user', 'admin'],
    'manage_profile': ['user', 'admin'],
    
    // Permissions communes
    'authenticate': ['user', 'admin']
  };

  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentification requise.'
      });
    }

    const allowedRoles = permissions[permission];
    if (!allowedRoles) {
      return res.status(500).json({
        success: false,
        message: 'Permission non définie.'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Permission '${permission}' requise.`
      });
    }

    next();
  };
};

/**
 * Middleware pour logger les actions d'administration
 */
const logAdminAction = (action) => {
  return (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
      console.log(`[ADMIN ACTION] ${req.user.email} - ${action} - ${new Date().toISOString()}`);
    }
    next();
  };
};

module.exports = {
  authenticate,
  requireAdmin,
  requireStudent,
  requireOwnershipOrAdmin,
  checkPermission,
  logAdminAction
};
