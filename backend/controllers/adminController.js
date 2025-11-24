const User = require('../models/User');
const Career = require('../models/Career');
const Test = require('../models/Test');
const TestResult = require('../models/TestResult');
const { logAdminAction } = require('../middleware/authorization');

/**
 * @desc    Obtenir les statistiques générales du système
 * @route   GET /api/admin/statistics
 * @access  Admin only
 */
const getSystemStatistics = async (req, res) => {
  try {
    logAdminAction('Voir statistiques')(req, res, async () => {
      // Statistiques des utilisateurs
      const userStats = await User.getStats();
      
      // Statistiques des carrières
      const careerStats = await Career.getStats();
      
      // Statistiques des tests
      const testStats = await Test.aggregate([
        {
          $group: {
            _id: null,
            totalTests: { $sum: 1 },
            activeTests: { $sum: { $cond: ['$isActive', 1, 0] } }
          }
        }
      ]);
      
      // Statistiques des résultats de tests
      const resultStats = await TestResult.aggregate([
        {
          $group: {
            _id: null,
            totalResults: { $sum: 1 },
            averageScore: { $avg: '$score' },
            totalParticipants: { $addToSet: '$userId' }
          }
        },
        {
          $project: {
            totalResults: 1,
            averageScore: { $round: ['$averageScore', 2] },
            uniqueParticipants: { $size: '$totalParticipants' }
          }
        }
      ]);
      
      // Statistiques des carrières par catégorie
      const careersByCategory = await Career.getCareersByCategory();
      
      // Statistiques des utilisateurs par rôle
      const usersByRole = await User.aggregate([
        {
          $group: {
            _id: '$role',
            count: { $sum: 1 },
            activeCount: { $sum: { $cond: ['$isActive', 1, 0] } }
          }
        }
      ]);
      
      // Statistiques des utilisateurs par méthode d'authentification
      const authStats = await User.aggregate([
        {
          $project: {
            authType: {
              $cond: [
                { $ne: ['$googleId', null] },
                'google',
                {
                  $cond: [
                    { $ne: ['$facebookId', null] },
                    'facebook',
                    {
                      $cond: [
                        { $ne: ['$appleId', null] },
                        'apple',
                        {
                          $cond: [
                            { $ne: ['$whatsappId', null] },
                            'whatsapp',
                            'email'
                          ]
                        }
                      ]
                    }
                  ]
                }
              ]
            }
          }
        },
        {
          $group: {
            _id: '$authType',
            count: { $sum: 1 }
          }
        }
      ]);
      
      const statistics = {
        users: userStats[0] || {},
        careers: careerStats[0] || {},
        tests: testStats[0] || {},
        results: resultStats[0] || {},
        careersByCategory,
        usersByRole,
        authStats,
        system: {
          totalActiveUsers: userStats[0]?.activeUsers || 0,
          totalActiveCareers: careerStats[0]?.activeCareers || 0,
          totalActiveTests: testStats[0]?.activeTests || 0,
          averageTestScore: resultStats[0]?.averageScore || 0
        }
      };
      
      res.status(200).json({
        success: true,
        data: statistics
      });
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des statistiques',
      error: error.message
    });
  }
};

/**
 * @desc    Exporter les statistiques en format CSV
 * @route   GET /api/admin/export-statistics
 * @access  Admin only
 */
const exportStatistics = async (req, res) => {
  try {
    logAdminAction('Exporter statistiques')(req, res, async () => {
      // Récupérer toutes les données nécessaires
      const users = await User.find().select('-password');
      const careers = await Career.find();
      const tests = await Test.find();
      const results = await TestResult.find().populate('userId', 'firstName lastName email');
      
      // Créer le contenu CSV
      let csvContent = 'Type,Données\n';
      
      // Ajouter les utilisateurs
      csvContent += 'Utilisateurs\n';
      csvContent += 'ID,Prénom,Nom,Email,Rôle,Statut,Date de création\n';
      users.forEach(user => {
        csvContent += `${user._id},${user.firstName},${user.lastName},${user.email},${user.role},${user.isActive ? 'Actif' : 'Inactif'},${user.createdAt}\n`;
      });
      
      csvContent += '\nCarrières\n';
      csvContent += 'ID,Titre,Catégorie,Statut,Vues,Favoris,Date de création\n';
      careers.forEach(career => {
        csvContent += `${career._id},${career.title},${career.category},${career.isActive ? 'Active' : 'Inactive'},${career.views},${career.favorites},${career.createdAt}\n`;
      });
      
      csvContent += '\nTests\n';
      csvContent += 'ID,Titre,Statut,Nombre de questions,Date de création\n';
      tests.forEach(test => {
        csvContent += `${test._id},${test.title},${test.isActive ? 'Actif' : 'Inactif'},${test.questions ? test.questions.length : 0},${test.createdAt}\n`;
      });
      
      csvContent += '\nRésultats de tests\n';
      csvContent += 'ID,Utilisateur,Test,Score,Date\n';
      results.forEach(result => {
        const userName = result.userId ? `${result.userId.firstName} ${result.userId.lastName}` : 'Utilisateur inconnu';
        csvContent += `${result._id},${userName},${result.testId},${result.score},${result.createdAt}\n`;
      });
      
      // Définir les headers pour le téléchargement
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=orientrack-statistics-${new Date().toISOString().split('T')[0]}.csv`);
      
      res.status(200).send(csvContent);
    });
  } catch (error) {
    console.error('Erreur lors de l\'export des statistiques:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'export des statistiques',
      error: error.message
    });
  }
};

/**
 * @desc    Obtenir la liste des utilisateurs avec pagination et filtres
 * @route   GET /api/admin/users
 * @access  Admin only
 */
const getUsers = async (req, res) => {
  try {
    logAdminAction('Gérer les comptes')(req, res, async () => {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const role = req.query.role;
      const isActive = req.query.isActive;
      const search = req.query.search;
      
      // Construire la requête de filtrage
      const filter = {};
      
      if (role) filter.role = role;
      if (isActive !== undefined) filter.isActive = isActive === 'true';
      if (search) {
        filter.$or = [
          { firstName: { $regex: search, $options: 'i' } },
          { lastName: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ];
      }
      
      // Compter le total d'utilisateurs
      const totalUsers = await User.countDocuments(filter);
      
      // Récupérer les utilisateurs avec pagination
      const users = await User.find(filter)
        .select('-password')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit);
      
      const totalPages = Math.ceil(totalUsers / limit);
      
      res.status(200).json({
        success: true,
        data: {
          users,
          pagination: {
            currentPage: page,
            totalPages,
            totalUsers,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1
          }
        }
      });
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des utilisateurs:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des utilisateurs',
      error: error.message
    });
  }
};

/**
 * @desc    Créer un nouveau compte utilisateur
 * @route   POST /api/admin/users
 * @access  Admin only
 */
const createUser = async (req, res) => {
  try {
    logAdminAction('Créer compte')(req, res, async () => {
      const { firstName, lastName, email, password, role, isActive } = req.body;
      
      // Vérifier si l'email existe déjà
      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'Un utilisateur avec cet email existe déjà'
        });
      }
      
      // Créer le nouvel utilisateur
      const newUser = new User({
        firstName,
        lastName,
        email: email.toLowerCase(),
        password,
        role: role || 'user',
        isActive: isActive !== undefined ? isActive : true
      });
      
      await newUser.save();
      
      // Retourner l'utilisateur sans le mot de passe
      const userResponse = newUser.getPublicProfile();
      
      res.status(201).json({
        success: true,
        message: 'Utilisateur créé avec succès',
        data: userResponse
      });
    });
  } catch (error) {
    console.error('Erreur lors de la création de l\'utilisateur:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création de l\'utilisateur',
      error: error.message
    });
  }
};

/**
 * @desc    Désactiver un compte utilisateur
 * @route   PATCH /api/admin/users/:id/deactivate
 * @access  Admin only
 */
const deactivateUser = async (req, res) => {
  try {
    logAdminAction('Désactiver compte')(req, res, async () => {
      const { id } = req.params;
      
      // Vérifier que l'utilisateur existe
      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Utilisateur non trouvé'
        });
      }
      
      // Empêcher la désactivation d'un administrateur
      if (user.role === 'admin') {
        return res.status(400).json({
          success: false,
          message: 'Impossible de désactiver un compte administrateur'
        });
      }
      
      // Désactiver l'utilisateur
      user.isActive = false;
      await user.save();
      
      res.status(200).json({
        success: true,
        message: 'Compte utilisateur désactivé avec succès',
        data: {
          id: user._id,
          email: user.email,
          isActive: user.isActive
        }
      });
    });
  } catch (error) {
    console.error('Erreur lors de la désactivation de l\'utilisateur:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la désactivation de l\'utilisateur',
      error: error.message
    });
  }
};

/**
 * @desc    Supprimer un compte utilisateur
 * @route   DELETE /api/admin/users/:id
 * @access  Admin only
 */
const deleteUser = async (req, res) => {
  try {
    logAdminAction('Supprimer compte')(req, res, async () => {
      const { id } = req.params;
      
      // Vérifier que l'utilisateur existe
      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Utilisateur non trouvé'
        });
      }
      
      // Empêcher la suppression d'un administrateur
      if (user.role === 'admin') {
        return res.status(400).json({
          success: false,
          message: 'Impossible de supprimer un compte administrateur'
        });
      }
      
      // Supprimer l'utilisateur
      await User.findByIdAndDelete(id);
      
      res.status(200).json({
        success: true,
        message: 'Compte utilisateur supprimé avec succès'
      });
    });
  } catch (error) {
    console.error('Erreur lors de la suppression de l\'utilisateur:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression de l\'utilisateur',
      error: error.message
    });
  }
};

module.exports = {
  getSystemStatistics,
  exportStatistics,
  getUsers,
  createUser,
  deactivateUser,
  deleteUser
};
