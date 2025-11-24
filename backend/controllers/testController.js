const Test = require('../models/Test');
const TestResult = require('../models/TestResult');
const { logAdminAction } = require('../middleware/authorization');

/**
 * @desc    Obtenir tous les tests avec pagination et filtres
 * @route   GET /api/admin/tests
 * @access  Admin only
 */
const getAllTests = async (req, res) => {
  try {
    logAdminAction('Gérer tests')(req, res, async () => {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const category = req.query.category;
      const difficulty = req.query.difficulty;
      const isActive = req.query.isActive;
      const search = req.query.search;
      
      // Construire la requête de filtrage
      const filter = {};
      
      if (category) filter.category = category;
      if (difficulty) filter.difficulty = difficulty;
      if (isActive !== undefined) filter.isActive = isActive === 'true';
      if (search) {
        filter.$or = [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { tags: { $in: [new RegExp(search, 'i')] } }
        ];
      }
      
      // Compter le total de tests
      const totalTests = await Test.countDocuments(filter);
      
      // Récupérer les tests avec pagination
      const tests = await Test.find(filter)
        .populate('createdBy', 'firstName lastName email')
        .populate('lastModifiedBy', 'firstName lastName email')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit);
      
      const totalPages = Math.ceil(totalTests / limit);
      
      res.status(200).json({
        success: true,
        data: {
          tests,
          pagination: {
            currentPage: page,
            totalPages,
            totalTests,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1
          }
        }
      });
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des tests:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des tests',
      error: error.message
    });
  }
};

/**
 * @desc    Créer un nouveau test
 * @route   POST /api/admin/tests
 * @access  Admin only
 */
const createTest = async (req, res) => {
  try {
    logAdminAction('Créer test')(req, res, async () => {
      const testData = {
        ...req.body,
        createdBy: req.user._id,
        lastModifiedBy: req.user._id
      };
      
      // Vérifier si un test avec le même titre existe déjà
      const existingTest = await Test.findOne({ 
        title: { $regex: new RegExp(`^${req.body.title}$`, 'i') }
      });
      
      if (existingTest) {
        return res.status(400).json({
          success: false,
          message: 'Un test avec ce titre existe déjà'
        });
      }
      
      // Valider les questions
      if (!testData.questions || testData.questions.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Un test doit contenir au moins une question'
        });
      }
      
      // Valider chaque question
      for (let i = 0; i < testData.questions.length; i++) {
        const question = testData.questions[i];
        if (!question.text || !question.options || question.options.length < 2) {
          return res.status(400).json({
            success: false,
            message: `Question ${i + 1}: texte et au moins 2 options requises`
          });
        }
        
        if (question.correctAnswer === undefined || question.correctAnswer < 0 || question.correctAnswer >= question.options.length) {
          return res.status(400).json({
            success: false,
            message: `Question ${i + 1}: réponse correcte invalide`
          });
        }
      }
      
      // Créer le nouveau test
      const newTest = new Test(testData);
      await newTest.save();
      
      // Populate les références
      await newTest.populate('createdBy', 'firstName lastName email');
      
      res.status(201).json({
        success: true,
        message: 'Test créé avec succès',
        data: newTest
      });
    });
  } catch (error) {
    console.error('Erreur lors de la création du test:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création du test',
      error: error.message
    });
  }
};

/**
 * @desc    Obtenir un test par son ID
 * @route   GET /api/admin/tests/:id
 * @access  Admin only
 */
const getTestById = async (req, res) => {
  try {
    logAdminAction('Consulter test')(req, res, async () => {
      const { id } = req.params;
      
      const test = await Test.findById(id)
        .populate('createdBy', 'firstName lastName email')
        .populate('lastModifiedBy', 'firstName lastName email');
      
      if (!test) {
        return res.status(404).json({
          success: false,
          message: 'Test non trouvé'
        });
      }
      
      res.status(200).json({
        success: true,
        data: test
      });
    });
  } catch (error) {
    console.error('Erreur lors de la récupération du test:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du test',
      error: error.message
    });
  }
};

/**
 * @desc    Modifier un test existant
 * @route   PUT /api/admin/tests/:id
 * @access  Admin only
 */
const updateTest = async (req, res) => {
  try {
    logAdminAction('Modifier test')(req, res, async () => {
      const { id } = req.params;
      
      // Vérifier que le test existe
      const existingTest = await Test.findById(id);
      if (!existingTest) {
        return res.status(404).json({
          success: false,
          message: 'Test non trouvé'
        });
      }
      
      // Vérifier si le titre est modifié et s'il n'existe pas déjà
      if (req.body.title && req.body.title !== existingTest.title) {
        const duplicateTest = await Test.findOne({ 
          title: { $regex: new RegExp(`^${req.body.title}$`, 'i') },
          _id: { $ne: id }
        });
        
        if (duplicateTest) {
          return res.status(400).json({
            success: false,
            message: 'Un test avec ce titre existe déjà'
          });
        }
      }
      
      // Valider les questions si elles sont modifiées
      if (req.body.questions) {
        if (req.body.questions.length === 0) {
          return res.status(400).json({
            success: false,
            message: 'Un test doit contenir au moins une question'
          });
        }
        
        // Valider chaque question
        for (let i = 0; i < req.body.questions.length; i++) {
          const question = req.body.questions[i];
          if (!question.text || !question.options || question.options.length < 2) {
            return res.status(400).json({
              success: false,
              message: `Question ${i + 1}: texte et au moins 2 options requises`
            });
          }
          
          if (question.correctAnswer === undefined || question.correctAnswer < 0 || question.correctAnswer >= question.options.length) {
            return res.status(400).json({
              success: false,
              message: `Question ${i + 1}: réponse correcte invalide`
            });
          }
        }
      }
      
      // Mettre à jour le test
      const updatedTest = await Test.findByIdAndUpdate(
        id,
        {
          ...req.body,
          lastModifiedBy: req.user._id
        },
        { new: true, runValidators: true }
      ).populate('createdBy', 'firstName lastName email')
       .populate('lastModifiedBy', 'firstName lastName email');
      
      res.status(200).json({
        success: true,
        message: 'Test mis à jour avec succès',
        data: updatedTest
      });
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour du test:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du test',
      error: error.message
    });
  }
};

/**
 * @desc    Supprimer un test
 * @route   DELETE /api/admin/tests/:id
 * @access  Admin only
 */
const deleteTest = async (req, res) => {
  try {
    logAdminAction('Supprimer test')(req, res, async () => {
      const { id } = req.params;
      
      // Vérifier que le test existe
      const test = await Test.findById(id);
      if (!test) {
        return res.status(404).json({
          success: false,
          message: 'Test non trouvé'
        });
      }
      
      // Vérifier si le test a des résultats
      const testResults = await TestResult.find({ testId: id });
      if (testResults.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Impossible de supprimer ce test car il a des résultats',
          resultsCount: testResults.length
        });
      }
      
      // Supprimer le test
      await Test.findByIdAndDelete(id);
      
      res.status(200).json({
        success: true,
        message: 'Test supprimé avec succès'
      });
    });
  } catch (error) {
    console.error('Erreur lors de la suppression du test:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression du test',
      error: error.message
    });
  }
};

/**
 * @desc    Activer un test
 * @route   PATCH /api/admin/tests/:id/activate
 * @access  Admin only
 */
const activateTest = async (req, res) => {
  try {
    logAdminAction('Activer test')(req, res, async () => {
      const { id } = req.params;
      
      const test = await Test.findByIdAndUpdate(
        id,
        { isActive: true, lastModifiedBy: req.user._id },
        { new: true }
      ).populate('lastModifiedBy', 'firstName lastName email');
      
      if (!test) {
        return res.status(404).json({
          success: false,
          message: 'Test non trouvé'
        });
      }
      
      res.status(200).json({
        success: true,
        message: 'Test activé avec succès',
        data: test
      });
    });
  } catch (error) {
    console.error('Erreur lors de l\'activation du test:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'activation du test',
      error: error.message
    });
  }
};

/**
 * @desc    Désactiver un test
 * @route   PATCH /api/admin/tests/:id/deactivate
 * @access  Admin only
 */
const deactivateTest = async (req, res) => {
  try {
    logAdminAction('Désactiver test')(req, res, async () => {
      const { id } = req.params;
      
      const test = await Test.findByIdAndUpdate(
        id,
        { isActive: false, lastModifiedBy: req.user._id },
        { new: true }
      ).populate('lastModifiedBy', 'firstName lastName email');
      
      if (!test) {
        return res.status(404).json({
          success: false,
          message: 'Test non trouvé'
        });
      }
      
      res.status(200).json({
        success: true,
        message: 'Test désactivé avec succès',
        data: test
      });
    });
  } catch (error) {
    console.error('Erreur lors de la désactivation du test:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la désactivation du test',
      error: error.message
    });
  }
};

/**
 * @desc    Obtenir les statistiques d'un test
 * @route   GET /api/admin/tests/:id/stats
 * @access  Admin only
 */
const getTestStats = async (req, res) => {
  try {
    logAdminAction('Voir statistiques test')(req, res, async () => {
      const { id } = req.params;
      
      // Vérifier que le test existe
      const test = await Test.findById(id);
      if (!test) {
        return res.status(404).json({
          success: false,
          message: 'Test non trouvé'
        });
      }
      
      // Obtenir les statistiques des résultats
      const results = await TestResult.find({ testId: id })
        .populate('userId', 'firstName lastName email');
      
      // Calculer les statistiques
      const totalResults = results.length;
      const averageScore = totalResults > 0 ? 
        results.reduce((sum, result) => sum + result.score, 0) / totalResults : 0;
      
      const scoreDistribution = {
        excellent: results.filter(r => r.score >= 90).length,
        good: results.filter(r => r.score >= 70 && r.score < 90).length,
        average: results.filter(r => r.score >= 50 && r.score < 70).length,
        poor: results.filter(r => r.score < 50).length
      };
      
      const recentResults = results
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 10);
      
      const stats = {
        test: {
          id: test._id,
          title: test.title,
          category: test.category,
          difficulty: test.difficulty,
          questionCount: test.questions ? test.questions.length : 0
        },
        results: {
          total: totalResults,
          averageScore: Math.round(averageScore * 100) / 100,
          scoreDistribution,
          recentResults
        }
      };
      
      res.status(200).json({
        success: true,
        data: stats
      });
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques du test:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des statistiques',
      error: error.message
    });
  }
};

/**
 * @desc    Dupliquer un test existant
 * @route   POST /api/admin/tests/:id/duplicate
 * @access  Admin only
 */
const duplicateTest = async (req, res) => {
  try {
    logAdminAction('Dupliquer test')(req, res, async () => {
      const { id } = req.params;
      const { newTitle, newDescription } = req.body;
      
      // Vérifier que le test existe
      const originalTest = await Test.findById(id);
      if (!originalTest) {
        return res.status(404).json({
          success: false,
          message: 'Test original non trouvé'
        });
      }
      
      // Créer le nouveau test
      const newTest = new Test({
        title: newTitle || `${originalTest.title} (Copie)`,
        description: newDescription || originalTest.description,
        category: originalTest.category,
        difficulty: originalTest.difficulty,
        tags: originalTest.tags,
        questions: originalTest.questions,
        timeLimit: originalTest.timeLimit,
        passingScore: originalTest.passingScore,
        isActive: false, // Désactivé par défaut
        createdBy: req.user._id,
        lastModifiedBy: req.user._id
      });
      
      await newTest.save();
      
      // Populate les références
      await newTest.populate('createdBy', 'firstName lastName email');
      
      res.status(201).json({
        success: true,
        message: 'Test dupliqué avec succès',
        data: newTest
      });
    });
  } catch (error) {
    console.error('Erreur lors de la duplication du test:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la duplication du test',
      error: error.message
    });
  }
};

/**
 * @desc    Soumettre un test d'orientation
 * @route   POST /api/tests/submit
 * @access  Private (Authenticated)
 */
const submitTest = async (req, res) => {
  try {
    const { userId: bodyUserId, testId, answers, timeSpent } = req.body;
    
    // Validation des champs requis
    if (!testId) {
      return res.status(400).json({
        success: false,
        message: 'ID du test requis'
      });
    }
    
    if (!answers || !Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Les réponses sont requises'
      });
    }
    
    // Utiliser l'ID de l'utilisateur authentifié pour la sécurité
    // Si userId est fourni dans le body, vérifier qu'il correspond à l'utilisateur connecté
    const userId = req.user._id.toString();
    if (bodyUserId && bodyUserId !== userId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Vous ne pouvez soumettre un test que pour votre propre compte'
      });
    }
    
    // Vérifier que le test existe et est actif
    const test = await Test.findById(testId);
    if (!test) {
      return res.status(404).json({
        success: false,
        message: 'Test non trouvé'
      });
    }
    
    if (!test.isActive) {
      return res.status(400).json({
        success: false,
        message: 'Ce test n\'est pas actuellement disponible'
      });
    }
    
    // Vérifier que le nombre de réponses correspond au nombre de questions
    const totalQuestions = test.questions.length;
    if (answers.length !== totalQuestions) {
      return res.status(400).json({
        success: false,
        message: `Le nombre de réponses (${answers.length}) ne correspond pas au nombre de questions (${totalQuestions})`
      });
    }
    
    // Calculer le score
    let correctAnswers = 0;
    for (let i = 0; i < totalQuestions; i++) {
      if (answers[i] === test.questions[i].correctAnswer) {
        correctAnswers++;
      }
    }
    
    const score = Math.round((correctAnswers / totalQuestions) * 100);
    
    // Créer le résultat du test
    const testResult = new TestResult({
      userId,
      testId,
      answers,
      score,
      timeSpent,
      completedAt: new Date()
    });
    
    await testResult.save();
    
    res.status(201).json({
      success: true,
      message: 'Test soumis avec succès',
      data: {
        score,
        correctAnswers,
        totalQuestions,
        timeSpent,
        completedAt: testResult.completedAt
      }
    });
  } catch (error) {
    console.error('Erreur lors de la soumission du test:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la soumission du test',
      error: error.message
    });
  }
};

/**
 * @desc    Obtenir les questions d'un test
 * @route   GET /api/tests/questions
 * @access  Public (avec authentification optionnelle pour tracking)
 */
const getQuestions = async (req, res) => {
  try {
    const { testId } = req.query;
    
    if (!testId) {
      return res.status(400).json({
        success: false,
        message: 'ID du test requis'
      });
    }
    
    const test = await Test.findById(testId);
    if (!test) {
      return res.status(404).json({
        success: false,
        message: 'Test non trouvé'
      });
    }
    
    if (!test.isActive) {
      return res.status(400).json({
        success: false,
        message: 'Ce test n\'est pas actuellement disponible'
      });
    }
    
    // Retourner seulement les questions sans les réponses correctes
    const questions = test.questions.map(q => ({
      id: q._id,
      text: q.text,
      options: q.options,
      type: q.type || 'multiple_choice'
    }));
    
    res.status(200).json({
      success: true,
      data: {
        testId: test._id,
        title: test.title,
        description: test.description,
        timeLimit: test.timeLimit,
        questions
      }
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des questions:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des questions',
      error: error.message
    });
  }
};

/**
 * @desc    Obtenir les résultats d'un utilisateur
 * @route   GET /api/tests/results/:userId
 * @access  Private (Authenticated - own results only)
 */
const getUserResults = async (req, res) => {
  try {
    const { userId } = req.params;
    const authenticatedUserId = req.user._id.toString();
    
    // Sécurité : un utilisateur ne peut voir que ses propres résultats
    if (userId !== authenticatedUserId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Vous n\'avez pas l\'autorisation de voir ces résultats'
      });
    }
    
    const results = await TestResult.find({ userId })
      .populate('testId', 'title category difficulty')
      .sort({ completedAt: -1 });
    
    if (results.length === 0) {
      return res.status(200).json({
        success: true,
        data: [],
        message: 'Aucun résultat trouvé pour cet utilisateur'
      });
    }
    
    // Calculer les statistiques globales
    const totalTests = results.length;
    const averageScore = results.reduce((sum, result) => sum + result.score, 0) / totalTests;
    const bestScore = Math.max(...results.map(r => r.score));
    const worstScore = Math.min(...results.map(r => r.score));
    
    const stats = {
      totalTests,
      averageScore: Math.round(averageScore * 100) / 100,
      bestScore,
      worstScore,
      recentResults: results.slice(0, 5)
    };
    
    res.status(200).json({
      success: true,
      data: {
        results,
        stats
      }
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des résultats:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des résultats',
      error: error.message
    });
  }
};

module.exports = {
  getAllTests,
  createTest,
  getTestById,
  updateTest,
  deleteTest,
  activateTest,
  deactivateTest,
  getTestStats,
  duplicateTest,
  submitTest,
  getQuestions,
  getUserResults
};
