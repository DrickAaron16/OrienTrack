const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticateToken, requireRole } = require('../middleware/auth');

// ========== ROUTES UTILISATEUR PERSONNEL ==========
// Routes pour l'utilisateur connecté (profil personnel)

// Obtenir les statistiques personnelles de l'utilisateur connecté
router.get('/personal/stats', authenticateToken, userController.getPersonalStats);

// Ajouter une leçon complétée
router.post('/lessons/completed', authenticateToken, userController.addCompletedLesson);

// Ajouter un score de quiz
router.post('/quiz/score', authenticateToken, userController.addQuizScore);

// ========== ROUTES ADMIN ==========
// Routes administrateur pour gérer tous les utilisateurs

// Obtenir tous les utilisateurs (Admin seulement)
router.get('/', authenticateToken, requireRole(['admin']), userController.getAllUsers);

// Obtenir les statistiques des utilisateurs (Admin seulement)
router.get('/stats', authenticateToken, requireRole(['admin']), userController.getUserStats);

// Obtenir un utilisateur par ID (Admin seulement)
router.get('/:id', authenticateToken, requireRole(['admin']), userController.getUserById);

// Mettre à jour un utilisateur (Admin seulement)
router.put('/:id', authenticateToken, requireRole(['admin']), userController.updateUser);

// Supprimer un utilisateur (Admin seulement)
router.delete('/:id', authenticateToken, requireRole(['admin']), userController.deleteUser);

module.exports = router;
