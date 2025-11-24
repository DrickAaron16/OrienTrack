const User = require('../models/User');

// ========== OBTENIR TOUS LES UTILISATEURS ==========
exports.getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, role, isActive } = req.query;
    
    console.log('📋 Récupération des utilisateurs - page:', page, 'limit:', limit);
    
    // Construire le filtre de recherche
    const filter = {};
    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    if (role) filter.role = role;
    if (isActive !== undefined) filter.isActive = isActive === 'true';

    const users = await User.find(filter)
      .select('-password')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(filter);

    res.json({
      success: true,
      count: users.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      data: users.map(user => user.getPublicProfile())
    });
  } catch (error) {
    console.error('❌ Get all users error:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur lors de la récupération des utilisateurs',
      message: error.message
    });
  }
};

// ========== OBTENIR UN UTILISATEUR PAR ID ==========
exports.getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    
    console.log('👤 Récupération utilisateur ID:', id);
    
    const user = await User.findById(id).select('-password');
    
    if (!user) {
      console.log('❌ Utilisateur non trouvé:', id);
      return res.status(404).json({
        success: false,
        error: 'Utilisateur non trouvé',
        message: 'Aucun utilisateur trouvé avec cet ID'
      });
    }
    
    console.log('✅ Utilisateur trouvé:', user.email);
    
    res.json({
      success: true,
      data: user.getPublicProfile()
    });
  } catch (error) {
    console.error('❌ Get user by ID error:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur lors de la récupération de l\'utilisateur',
      message: error.message
    });
  }
};

// ========== METTRE À JOUR UN UTILISATEUR (ADMIN) ==========
exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { firstName, lastName, email, isActive, role, currentPosition, company, industry, yearsOfExperience, educationLevel, fieldOfStudy, university, graduationYear, skills, interests, location, linkedinProfile, githubProfile, portfolio } = req.body;
    
    console.log('📝 Mise à jour utilisateur ID:', id);
    
    // Vérifier si l'email est déjà utilisé
    if (email) {
      const existingUser = await User.findOne({ email, _id: { $ne: id } });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          error: 'Email déjà utilisé',
          message: 'Cet email est déjà utilisé par un autre utilisateur'
        });
      }
    }
    
    const updateData = {};
    if (firstName !== undefined) updateData.firstName = firstName;
    if (lastName !== undefined) updateData.lastName = lastName;
    if (email !== undefined) updateData.email = email;
    if (isActive !== undefined) updateData.isActive = isActive;
    if (role !== undefined) updateData.role = role;
    if (currentPosition !== undefined) updateData.currentPosition = currentPosition;
    if (company !== undefined) updateData.company = company;
    if (industry !== undefined) updateData.industry = industry;
    if (yearsOfExperience !== undefined) updateData.yearsOfExperience = yearsOfExperience;
    if (educationLevel !== undefined) updateData.educationLevel = educationLevel;
    if (fieldOfStudy !== undefined) updateData.fieldOfStudy = fieldOfStudy;
    if (university !== undefined) updateData.university = university;
    if (graduationYear !== undefined) updateData.graduationYear = graduationYear;
    if (skills !== undefined) updateData.skills = skills;
    if (interests !== undefined) updateData.interests = interests;
    if (location !== undefined) updateData.location = location;
    if (linkedinProfile !== undefined) updateData.linkedinProfile = linkedinProfile;
    if (githubProfile !== undefined) updateData.githubProfile = githubProfile;
    if (portfolio !== undefined) updateData.portfolio = portfolio;

    const user = await User.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');
    
    if (!user) {
      console.log('❌ Utilisateur non trouvé pour mise à jour:', id);
      return res.status(404).json({
        success: false,
        error: 'Utilisateur non trouvé',
        message: 'Impossible de mettre à jour cet utilisateur'
      });
    }
    
    console.log('✅ Utilisateur mis à jour:', user.email);
    
    res.json({
      success: true,
      message: 'Utilisateur mis à jour avec succès',
      data: user.getPublicProfile()
    });
  } catch (error) {
    console.error('❌ Update user error:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur lors de la mise à jour de l\'utilisateur',
      message: error.message
    });
  }
};

// ========== SUPPRIMER UN UTILISATEUR ==========
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    
    console.log('🗑️ Suppression utilisateur ID:', id);
    
    // Ne pas supprimer complètement, juste désactiver
    const user = await User.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    ).select('-password');
    
    if (!user) {
      console.log('❌ Utilisateur non trouvé pour suppression:', id);
      return res.status(404).json({
        success: false,
        error: 'Utilisateur non trouvé',
        message: 'Impossible de supprimer cet utilisateur'
      });
    }
    
    console.log('✅ Utilisateur désactivé:', user.email);
    
    res.json({
      success: true,
      message: 'Utilisateur supprimé avec succès',
      data: user.getPublicProfile()
    });
  } catch (error) {
    console.error('❌ Delete user error:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur lors de la suppression de l\'utilisateur',
      message: error.message
    });
  }
};

// ========== STATISTIQUES DES UTILISATEURS ==========
exports.getUserStats = async (req, res) => {
  try {
    console.log('📊 Récupération des statistiques utilisateurs');
    
    const stats = await User.getStats();
    
    // Statistiques additionnelles
    const recentUsers = await User.countDocuments({
      createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } // 7 derniers jours
    });
    
    const result = {
      ...stats[0],
      recentUsers,
      timestamp: new Date()
    };

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('❌ Get user stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur lors de la récupération des statistiques',
      message: error.message
    });
  }
};

// ========== STATISTIQUES PERSONNELLES DE L'UTILISATEUR ==========
exports.getPersonalStats = async (req, res) => {
  try {
    const user = req.user;
    
    console.log('📊 Récupération des statistiques personnelles pour:', user._id);
    
    // Calculer les statistiques personnelles
    const stats = {
      testsCompleted: user.completedLessons?.length || 0,
      pathsExplored: user.completedLessons?.length || 0, // Pour l'instant, basé sur les leçons
      favoritesCount: user.favorites?.length || 0,
      totalQuizScores: user.quizScores?.size || 0,
      averageQuizScore: 0,
      lastActivity: user.lastLogin,
      memberSince: user.createdAt,
      profileCompletion: _calculateProfileCompletion(user)
    };
    
    // Calculer le score moyen des quiz
    if (user.quizScores && user.quizScores.size > 0) {
      const scores = Array.from(user.quizScores.values());
      stats.averageQuizScore = scores.reduce((sum, score) => sum + score, 0) / scores.length;
    }
    
    console.log('✅ Statistiques personnelles récupérées');
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('❌ Get personal stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur lors de la récupération des statistiques personnelles',
      message: error.message
    });
  }
};

// Fonction utilitaire pour calculer le pourcentage de complétion du profil
function _calculateProfileCompletion(user) {
  let completed = 0;
  let total = 0;
  
  // Champs obligatoires
  if (user.firstName) completed++;
  total++;
  if (user.lastName) completed++;
  total++;
  if (user.email) completed++;
  total++;
  
  // Champs optionnels
  if (user.currentPosition) completed++;
  total++;
  if (user.company) completed++;
  total++;
  if (user.industry) completed++;
  total++;
  if (user.yearsOfExperience) completed++;
  total++;
  if (user.educationLevel) completed++;
  total++;
  if (user.fieldOfStudy) completed++;
  total++;
  if (user.university) completed++;
  total++;
  if (user.graduationYear) completed++;
  total++;
  if (user.skills && user.skills.length > 0) completed++;
  total++;
  if (user.interests && user.interests.length > 0) completed++;
  total++;
  if (user.location) completed++;
  total++;
  if (user.avatar) completed++;
  total++;
  
  return Math.round((completed / total) * 100);
}

// ========== AJOUTER UNE LEÇON COMPLÉTÉE ==========
exports.addCompletedLesson = async (req, res) => {
  try {
    const { lessonId } = req.body;
    const user = req.user;
    
    console.log('📚 Ajout leçon complétée:', { userId: user._id, lessonId });
    
    if (!lessonId) {
      return res.status(400).json({
        success: false,
        error: 'ID de leçon requis',
        message: 'Veuillez fournir l\'ID de la leçon'
      });
    }

    await user.addCompletedLesson(lessonId);
    
    console.log('✅ Leçon ajoutée aux complétées');
    
    res.json({
      success: true,
      message: 'Leçon marquée comme complétée',
      data: {
        completedLessons: user.completedLessons
      }
    });
  } catch (error) {
    console.error('❌ Add completed lesson error:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur lors de l\'ajout de la leçon',
      message: error.message
    });
  }
};

// ========== AJOUTER UN SCORE DE QUIZ ==========
exports.addQuizScore = async (req, res) => {
  try {
    const { quizId, score } = req.body;
    const user = req.user;
    
    console.log('🎯 Ajout score quiz:', { userId: user._id, quizId, score });
    
    if (!quizId || score === undefined) {
      return res.status(400).json({
        success: false,
        error: 'ID de quiz et score requis',
        message: 'Veuillez fournir l\'ID du quiz et le score'
      });
    }

    await user.addQuizScore(quizId, score);
    
    console.log('✅ Score de quiz ajouté');
    
    res.json({
      success: true,
      message: 'Score de quiz enregistré',
      data: {
        quizScores: user.quizScores
      }
    });
  } catch (error) {
    console.error('❌ Add quiz score error:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur lors de l\'enregistrement du score',
      message: error.message
    });
  }
};