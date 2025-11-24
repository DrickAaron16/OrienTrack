const express = require('express');
const router = express.Router();
const { authenticate, requireAdmin, logAdminAction } = require('../middleware/authorization');
const adminController = require('../controllers/adminController');
const careerController = require('../controllers/careerController');
const testController = require('../controllers/testController');

// Middleware d'authentification et d'autorisation pour toutes les routes admin
router.use(authenticate);
router.use(requireAdmin);

/**
 * @route   GET /api/admin/statistics
 * @desc    Obtenir les statistiques générales du système
 * @access  Admin only
 */
router.get('/statistics', adminController.getSystemStatistics);

/**
 * @route   GET /api/admin/export-statistics
 * @desc    Exporter les statistiques en format CSV
 * @access  Admin only
 */
router.get('/export-statistics', adminController.exportStatistics);

/**
 * @route   GET /api/admin/users
 * @desc    Obtenir la liste des utilisateurs avec pagination et filtres
 * @access  Admin only
 */
router.get('/users', adminController.getUsers);

/**
 * @route   POST /api/admin/users
 * @desc    Créer un nouveau compte utilisateur
 * @access  Admin only
 */
router.post('/users', adminController.createUser);

/**
 * @route   PATCH /api/admin/users/:id/deactivate
 * @desc    Désactiver un compte utilisateur
 * @access  Admin only
 */
router.patch('/users/:id/deactivate', adminController.deactivateUser);

/**
 * @route   DELETE /api/admin/users/:id
 * @desc    Supprimer un compte utilisateur
 * @access  Admin only
 */
router.delete('/users/:id', adminController.deleteUser);

/**
 * @route   GET /api/admin/careers
 * @desc    Obtenir la liste des carrières avec pagination et filtres
 * @access  Admin only
 */
router.get('/careers', careerController.getAllCareers);

/**
 * @route   POST /api/admin/careers
 * @desc    Créer une nouvelle fiche métier
 * @access  Admin only
 */
router.post('/careers', careerController.createCareer);

/**
 * @route   PUT /api/admin/careers/:id
 * @desc    Modifier une fiche métier existante
 * @access  Admin only
 */
router.put('/careers/:id', careerController.updateCareer);

/**
 * @route   PATCH /api/admin/careers/:id/deactivate
 * @desc    Désactiver une fiche métier
 * @access  Admin only
 */
router.patch('/careers/:id/deactivate', careerController.deactivateCareer);

/**
 * @route   PATCH /api/admin/careers/:id/activate
 * @desc    Activer une fiche métier
 * @access  Admin only
 */
router.patch('/careers/:id/activate', careerController.activateCareer);

/**
 * @route   GET /api/admin/careers/stats
 * @desc    Obtenir les statistiques des carrières
 * @access  Admin only
 */
router.get('/careers/stats', careerController.getCareerStats);

/**
 * @route   GET /api/admin/careers/search
 * @desc    Rechercher des carrières
 * @access  Admin only
 */
router.get('/careers/search', careerController.searchCareers);

/**
 * @route   DELETE /api/admin/careers/:id
 * @desc    Supprimer une fiche métier
 * @access  Admin only
 */
router.delete('/careers/:id', careerController.deleteCareer);

/**
 * @route   GET /api/admin/careers/:id
 * @desc    Obtenir les détails d'une fiche métier
 * @access  Admin only
 */
router.get('/careers/:id', careerController.getCareerById);

/**
 * @route   GET /api/admin/tests
 * @desc    Obtenir la liste des tests avec pagination et filtres
 * @access  Admin only
 */
router.get('/tests', testController.getAllTests);

/**
 * @route   POST /api/admin/tests
 * @desc    Créer un nouveau test
 * @access  Admin only
 */
router.post('/tests', testController.createTest);

/**
 * @route   PUT /api/admin/tests/:id
 * @desc    Modifier un test existant
 * @access  Admin only
 */
router.put('/tests/:id', testController.updateTest);

/**
 * @route   DELETE /api/admin/tests/:id
 * @desc    Supprimer un test
 * @access  Admin only
 */
router.delete('/tests/:id', testController.deleteTest);

/**
 * @route   GET /api/admin/tests/:id
 * @desc    Obtenir les détails d'un test
 * @access  Admin only
 */
router.get('/tests/:id', testController.getTestById);

/**
 * @route   PATCH /api/admin/tests/:id/activate
 * @desc    Activer un test
 * @access  Admin only
 */
router.patch('/tests/:id/activate', testController.activateTest);

/**
 * @route   PATCH /api/admin/tests/:id/deactivate
 * @desc    Désactiver un test
 * @access  Admin only
 */
router.patch('/tests/:id/deactivate', testController.deactivateTest);

/**
 * @route   GET /api/admin/tests/:id/stats
 * @desc    Obtenir les statistiques d'un test
 * @access  Admin only
 */
router.get('/tests/:id/stats', testController.getTestStats);

/**
 * @route   POST /api/admin/tests/:id/duplicate
 * @desc    Dupliquer un test existant
 * @access  Admin only
 */
router.post('/tests/:id/duplicate', testController.duplicateTest);

/**
 * @route   GET /api/admin/dashboard
 * @desc    Obtenir les données du tableau de bord administrateur
 * @access  Admin only
 */
router.get('/dashboard', async (req, res) => {
  try {
    logAdminAction('Accéder au tableau de bord')(req, res, async () => {
      // Données pour le tableau de bord
      const dashboardData = {
        recentUsers: [],
        recentCareers: [],
        recentTests: [],
        systemHealth: {
          status: 'healthy',
          lastBackup: new Date().toISOString(),
          uptime: process.uptime()
        }
      };
      
      res.status(200).json({
        success: true,
        data: dashboardData
      });
    });
  } catch (error) {
    console.error('Erreur lors de l\'accès au tableau de bord:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'accès au tableau de bord',
      error: error.message
    });
  }
});

module.exports = router;
