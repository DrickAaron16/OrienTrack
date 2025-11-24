const Test = require('../models/Test');
const TestResult = require('../models/TestResult');
const User = require('../models/User');
const { generateAdaptiveQuestions } = require('../utils/deepseekUtils');

class AIAdaptiveQuizController {
  /**
   * Génère des questions adaptatives basées sur le niveau de l'utilisateur
   */
  static async generateAdaptiveQuestions(req, res) {
    try {
      const { userId, category, difficulty, userProfile } = req.body;

      if (!userId || !category) {
        return res.status(400).json({
          success: false,
          message: 'Données manquantes pour la génération des questions'
        });
      }

      // Vérifier que l'utilisateur existe
      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Utilisateur non trouvé'
        });
      }

      // Analyser le profil utilisateur pour ajuster la difficulté
      const adaptiveDifficulty = await this.calculateAdaptiveDifficulty(userId, category, difficulty);
      
      // Générer des questions adaptatives avec l'IA
      const aiQuestions = await generateAdaptiveQuestions(category, adaptiveDifficulty, userProfile, []);
      
      // Formater les questions pour la base de données
      const formattedQuestions = aiQuestions.map((q, index) => ({
        id: `adaptive_${Date.now()}_${index}`,
        question: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        difficulty: adaptiveDifficulty,
        category: category,
        adaptiveLevel: q.adaptiveLevel || adaptiveDifficulty,
        timeEstimate: q.timeEstimate || 60,
        skillTags: q.skillTags || []
      }));

      res.json({
        success: true,
        message: 'Questions adaptatives générées avec succès',
        questions: formattedQuestions,
        adaptiveDifficulty: adaptiveDifficulty,
        category: category
      });

    } catch (error) {
      console.error('Erreur lors de la génération des questions adaptatives:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la génération des questions adaptatives',
        error: error.message
      });
    }
  }

  /**
   * Analyse les réponses et ajuste la difficulté
   */
  static async analyzeAnswersAndAdjustDifficulty(req, res) {
    try {
      const { userId, answers, category } = req.body;

      if (!userId || !answers || !category) {
        return res.status(400).json({
          success: false,
          message: 'Données manquantes pour l\'analyse'
        });
      }

      // Analyser les performances
      const performanceAnalysis = await this.analyzePerformance(answers);
      
      // Calculer le nouveau niveau de difficulté recommandé
      const newDifficulty = await this.calculateNewDifficulty(userId, category, performanceAnalysis);
      
      // Identifier les forces et faiblesses
      const strengthsWeaknesses = await this.identifyStrengthsWeaknesses(answers, category);
      
      // Mettre à jour le profil de compétences de l'utilisateur
      await this.updateUserSkillProfile(userId, category, performanceAnalysis, strengthsWeaknesses);

      res.json({
        success: true,
        message: 'Analyse des réponses terminée',
        analysis: {
          performance: performanceAnalysis,
          newDifficulty: newDifficulty,
          strengths: strengthsWeaknesses.strengths,
          weaknesses: strengthsWeaknesses.weaknesses,
          recommendations: strengthsWeaknesses.recommendations
        }
      });

    } catch (error) {
      console.error('Erreur lors de l\'analyse des réponses:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de l\'analyse des réponses',
        error: error.message
      });
    }
  }

  /**
   * Génère des exercices de renforcement personnalisés
   */
  static async generateReinforcementExercises(req, res) {
    try {
      const { userId, weakAreas, category } = req.body;

      if (!userId || !weakAreas || !category) {
        return res.status(400).json({
          success: false,
          message: 'Données manquantes pour la génération des exercices'
        });
      }

      // Générer des exercices ciblés pour les domaines faibles
      const exercises = await this.createTargetedExercises(weakAreas, category);
      
      // Adapter la difficulté au niveau de l'utilisateur
      const userLevel = await this.getUserLevel(userId, category);
      const adaptedExercises = exercises.map(ex => ({
        ...ex,
        difficulty: Math.max(1, userLevel - 1), // Un niveau en dessous pour renforcer
        estimatedTime: ex.estimatedTime || 15,
        skillFocus: ex.skillFocus || weakAreas[0]
      }));

      res.json({
        success: true,
        message: 'Exercices de renforcement générés avec succès',
        exercises: adaptedExercises,
        weakAreas: weakAreas,
        category: category
      });

    } catch (error) {
      console.error('Erreur lors de la génération des exercices:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la génération des exercices',
        error: error.message
      });
    }
  }

  /**
   * Obtient le profil de compétences adaptatif de l'utilisateur
   */
  static async getAdaptiveSkillProfile(req, res) {
    try {
      const { userId } = req.params;

      if (!userId) {
        return res.status(400).json({
          success: false,
          message: 'ID utilisateur manquant'
        });
      }

      // Récupérer le profil de compétences complet
      const skillProfile = await this.buildComprehensiveSkillProfile(userId);
      
      // Calculer les recommandations d'apprentissage
      const learningRecommendations = await this.generateLearningRecommendations(skillProfile);

      res.json({
        success: true,
        message: 'Profil de compétences récupéré avec succès',
        skillProfile: skillProfile,
        learningRecommendations: learningRecommendations
      });

    } catch (error) {
      console.error('Erreur lors de la récupération du profil:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la récupération du profil',
        error: error.message
      });
    }
  }

  /**
   * Met à jour le niveau de difficulté recommandé
   */
  static async updateRecommendedDifficulty(req, res) {
    try {
      const { userId, category, difficulty } = req.body;

      if (!userId || !category || difficulty === undefined) {
        return res.status(400).json({
          success: false,
          message: 'Données manquantes pour la mise à jour'
        });
      }

      // Mettre à jour le niveau recommandé dans le profil utilisateur
      const updatedUser = await User.findByIdAndUpdate(
        userId,
        { 
          $set: { 
            [`skillLevels.${category}.recommendedDifficulty`]: difficulty,
            updatedAt: Date.now()
          }
        },
        { new: true }
      );

      if (!updatedUser) {
        return res.status(404).json({
          success: false,
          message: 'Utilisateur non trouvé'
        });
      }

      res.json({
        success: true,
        message: 'Niveau de difficulté mis à jour avec succès',
        newDifficulty: difficulty,
        category: category
      });

    } catch (error) {
      console.error('Erreur lors de la mise à jour de la difficulté:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la mise à jour de la difficulté',
        error: error.message
      });
    }
  }

  // === MÉTHODES PRIVÉES ===

  /**
   * Calcule la difficulté adaptative basée sur l'historique
   */
  static async calculateAdaptiveDifficulty(userId, category, requestedDifficulty) {
    try {
      // Récupérer l'historique des tests de l'utilisateur
      const testResults = await TestResult.find({ 
        userId, 
        category,
        completedAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } // 30 derniers jours
      }).sort({ completedAt: -1 }).limit(10);

      if (testResults.length === 0) {
        return requestedDifficulty || 1; // Niveau débutant par défaut
      }

      // Calculer la performance moyenne
      const averageScore = testResults.reduce((sum, result) => sum + result.score, 0) / testResults.length;
      
      // Ajuster la difficulté basée sur la performance
      let adaptiveDifficulty = requestedDifficulty || 1;
      
      if (averageScore > 0.8) {
        adaptiveDifficulty = Math.min(5, adaptiveDifficulty + 1); // Augmenter si très bon
      } else if (averageScore < 0.4) {
        adaptiveDifficulty = Math.max(1, adaptiveDifficulty - 1); // Diminuer si faible
      }

      return adaptiveDifficulty;
    } catch (error) {
      console.error('Erreur lors du calcul de la difficulté adaptative:', error);
      return requestedDifficulty || 1;
    }
  }

  /**
   * Analyse la performance des réponses
   */
  static async analyzePerformance(answers) {
    const totalQuestions = answers.length;
    const correctAnswers = answers.filter(a => a.isCorrect).length;
    const score = totalQuestions > 0 ? correctAnswers / totalQuestions : 0;
    
    // Analyser le temps de réponse
    const responseTimes = answers.map(a => a.responseTime || 0).filter(t => t > 0);
    const averageResponseTime = responseTimes.length > 0 
      ? responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length 
      : 0;

    return {
      score: score,
      correctAnswers: correctAnswers,
      totalQuestions: totalQuestions,
      averageResponseTime: averageResponseTime,
      performanceLevel: this.getPerformanceLevel(score),
      confidence: this.calculateConfidence(answers)
    };
  }

  /**
   * Calcule le nouveau niveau de difficulté
   */
  static async calculateNewDifficulty(userId, category, performanceAnalysis) {
    const { score, performanceLevel } = performanceAnalysis;
    
    // Logique d'adaptation de la difficulté
    let difficultyChange = 0;
    
    if (performanceLevel === 'excellent' && score > 0.9) {
      difficultyChange = 1; // Augmenter
    } else if (performanceLevel === 'good' && score > 0.7) {
      difficultyChange = 0.5; // Augmenter légèrement
    } else if (performanceLevel === 'poor' && score < 0.4) {
      difficultyChange = -1; // Diminuer
    }

    // Récupérer le niveau actuel
    const user = await User.findById(userId);
    const currentDifficulty = user?.skillLevels?.[category]?.currentDifficulty || 1;
    
    return Math.max(1, Math.min(5, currentDifficulty + difficultyChange));
  }

  /**
   * Identifie les forces et faiblesses
   */
  static async identifyStrengthsWeaknesses(answers, category) {
    const strengths = [];
    const weaknesses = [];
    const recommendations = [];

    // Analyser les réponses par compétence
    const skillAnalysis = {};
    
    answers.forEach(answer => {
      if (answer.skillTags) {
        answer.skillTags.forEach(skill => {
          if (!skillAnalysis[skill]) {
            skillAnalysis[skill] = { correct: 0, total: 0 };
          }
          skillAnalysis[skill].total++;
          if (answer.isCorrect) {
            skillAnalysis[skill].correct++;
          }
        });
      }
    });

    // Identifier les forces et faiblesses
    Object.entries(skillAnalysis).forEach(([skill, data]) => {
      const skillScore = data.correct / data.total;
      
      if (skillScore >= 0.8) {
        strengths.push({ skill, score: skillScore, mastery: 'excellent' });
      } else if (skillScore <= 0.4) {
        weaknesses.push({ skill, score: skillScore, priority: 'high' });
        recommendations.push({
          type: 'reinforcement',
          skill: skill,
          reason: 'Score faible détecté',
          suggestedActions: ['Exercices ciblés', 'Révision des concepts de base']
        });
      }
    });

    return { strengths, weaknesses, recommendations };
  }

  /**
   * Met à jour le profil de compétences de l'utilisateur
   */
  static async updateUserSkillProfile(userId, category, performanceAnalysis, strengthsWeaknesses) {
    try {
      const updateData = {
        [`skillLevels.${category}.lastUpdated`]: Date.now(),
        [`skillLevels.${category}.lastScore`]: performanceAnalysis.score,
        [`skillLevels.${category}.strengths`]: strengthsWeaknesses.strengths.map(s => s.skill),
        [`skillLevels.${category}.weaknesses`]: strengthsWeaknesses.weaknesses.map(w => w.skill),
        updatedAt: Date.now()
      };

      await User.findByIdAndUpdate(userId, { $set: updateData });
    } catch (error) {
      console.error('Erreur lors de la mise à jour du profil de compétences:', error);
    }
  }

  /**
   * Crée des exercices ciblés
   */
  static async createTargetedExercises(weakAreas, category) {
    // Logique de génération d'exercices ciblés
    const exercises = [];
    
    weakAreas.forEach((area, index) => {
      exercises.push({
        id: `exercise_${Date.now()}_${index}`,
        title: `Renforcement en ${area}`,
        description: `Exercice ciblé pour améliorer vos compétences en ${area}`,
        type: 'reinforcement',
        skillFocus: area,
        difficulty: 1, // Niveau débutant pour le renforcement
        estimatedTime: 15,
        content: `Contenu de l'exercice pour ${area}`,
        expectedOutcome: `Amélioration des compétences en ${area}`
      });
    });

    return exercises;
  }

  /**
   * Obtient le niveau de l'utilisateur dans une catégorie
   */
  static async getUserLevel(userId, category) {
    try {
      const user = await User.findById(userId);
      return user?.skillLevels?.[category]?.currentDifficulty || 1;
    } catch (error) {
      return 1;
    }
  }

  /**
   * Construit un profil de compétences complet
   */
  static async buildComprehensiveSkillProfile(userId) {
    try {
      const user = await User.findById(userId);
      const testResults = await TestResult.find({ userId }).sort({ completedAt: -1 });

      const skillProfile = {
        userId: userId,
        overallLevel: this.calculateOverallLevel(testResults),
        categoryLevels: {},
        recentPerformance: this.analyzeRecentPerformance(testResults),
        learningProgress: this.calculateLearningProgress(testResults),
        skillGaps: user?.skillLevels || {},
        lastUpdated: Date.now()
      };

      // Analyser par catégorie
      const categories = [...new Set(testResults.map(r => r.category))];
      categories.forEach(category => {
        const categoryResults = testResults.filter(r => r.category === category);
        skillProfile.categoryLevels[category] = {
          currentLevel: this.calculateCategoryLevel(categoryResults),
          averageScore: this.calculateAverageScore(categoryResults),
          totalTests: categoryResults.length,
          lastTestDate: categoryResults[0]?.completedAt,
          trend: this.calculateTrend(categoryResults)
        };
      });

      return skillProfile;
    } catch (error) {
      console.error('Erreur lors de la construction du profil:', error);
      return {};
    }
  }

  /**
   * Génère des recommandations d'apprentissage
   */
  static async generateLearningRecommendations(skillProfile) {
    const recommendations = [];

    Object.entries(skillProfile.categoryLevels).forEach(([category, data]) => {
      if (data.averageScore < 0.6) {
        recommendations.push({
          type: 'skill_improvement',
          category: category,
          priority: 'high',
          reason: 'Score moyen faible',
          suggestedActions: [
            'Révision des concepts de base',
            'Exercices de renforcement',
            'Tutoriels ciblés'
          ]
        });
      } else if (data.averageScore > 0.8 && data.trend === 'improving') {
        recommendations.push({
          type: 'skill_advancement',
          category: category,
          priority: 'medium',
          reason: 'Bon niveau, possibilité d\'avancer',
          suggestedActions: [
            'Nouveaux concepts avancés',
            'Projets pratiques',
            'Défis de niveau supérieur'
          ]
        });
      }
    });

    return recommendations;
  }

  // === MÉTHODES UTILITAIRES ===

  static getPerformanceLevel(score) {
    if (score >= 0.9) return 'excellent';
    if (score >= 0.7) return 'good';
    if (score >= 0.5) return 'average';
    return 'poor';
  }

  static calculateConfidence(answers) {
    const confidenceScores = answers.map(a => a.confidence || 0.5);
    return confidenceScores.reduce((sum, score) => sum + score, 0) / confidenceScores.length;
  }

  static calculateOverallLevel(testResults) {
    if (testResults.length === 0) return 1;
    const averageScore = testResults.reduce((sum, r) => sum + r.score, 0) / testResults.length;
    return Math.floor(averageScore * 5) + 1;
  }

  static calculateCategoryLevel(categoryResults) {
    if (categoryResults.length === 0) return 1;
    const averageScore = categoryResults.reduce((sum, r) => sum + r.score, 0) / categoryResults.length;
    return Math.floor(averageScore * 5) + 1;
  }

  static calculateAverageScore(results) {
    if (results.length === 0) return 0;
    return results.reduce((sum, r) => sum + r.score, 0) / results.length;
  }

  static calculateTrend(results) {
    if (results.length < 2) return 'stable';
    
    const recentScores = results.slice(0, 3).map(r => r.score);
    const olderScores = results.slice(-3).map(r => r.score);
    
    const recentAvg = recentScores.reduce((sum, s) => sum + s, 0) / recentScores.length;
    const olderAvg = olderScores.reduce((sum, s) => sum + s, 0) / olderScores.length;
    
    if (recentAvg > olderAvg + 0.1) return 'improving';
    if (recentAvg < olderAvg - 0.1) return 'declining';
    return 'stable';
  }

  static analyzeRecentPerformance(results) {
    const recentResults = results.filter(r => 
      r.completedAt >= new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // 7 derniers jours
    );
    
    return {
      totalTests: recentResults.length,
      averageScore: this.calculateAverageScore(recentResults),
      improvement: this.calculateImprovement(results, recentResults)
    };
  }

  static calculateLearningProgress(results) {
    if (results.length < 2) return { progress: 0, trend: 'stable' };
    
    const firstHalf = results.slice(Math.floor(results.length / 2));
    const secondHalf = results.slice(0, Math.floor(results.length / 2));
    
    const firstAvg = this.calculateAverageScore(firstHalf);
    const secondAvg = this.calculateAverageScore(secondHalf);
    
    return {
      progress: secondAvg - firstAvg,
      trend: secondAvg > firstAvg ? 'improving' : 'declining'
    };
  }

  static calculateImprovement(allResults, recentResults) {
    if (allResults.length === 0 || recentResults.length === 0) return 0;
    
    const allAvg = this.calculateAverageScore(allResults);
    const recentAvg = this.calculateAverageScore(recentResults);
    
    return recentAvg - allAvg;
  }
}

module.exports = AIAdaptiveQuizController;
