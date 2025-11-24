const CareerRecommendation = require('../models/CareerRecommendation');
const User = require('../models/User');
const { generateCareerRecommendations, analyzeSkillGapsWithAI } = require('../utils/deepseekUtils');
const { validateToken } = require('../middleware/auth');

class AICareerRecommendationController {
  /**
   * Génère des recommandations de carrière basées sur l'IA
   */
  static async generateRecommendations(req, res) {
    try {
      const { userId, userProfile, userSkills, preferences } = req.body;

      // Validation des données
      if (!userId || !userProfile) {
        return res.status(400).json({
          success: false,
          message: 'Données utilisateur manquantes'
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

      // Générer les recommandations de carrière directement
      const recommendations = await generateCareerRecommendations(userProfile, { userSkills, preferences });

      // Sauvegarder les recommandations dans la base de données
      const savedRecommendations = [];
      for (const rec of recommendations) {
        const recommendation = new CareerRecommendation({
          userId: userId,
          careerId: rec.careerId,
          careerName: rec.careerName,
          matchScore: rec.matchScore,
          reasoning: rec.reasoning,
          matchingSkills: rec.matchingSkills,
          missingSkills: rec.missingSkills,
          skillGaps: rec.skillGaps,
          marketTrend: rec.marketTrend,
          salaryPotential: rec.salaryPotential,
          difficulty: rec.difficulty,
          alternativeCareers: rec.alternativeCareers
        });

        const savedRec = await recommendation.save();
        savedRecommendations.push(savedRec);
      }

      res.json({
        success: true,
        message: 'Recommandations générées avec succès',
        recommendations: savedRecommendations
      });

    } catch (error) {
      console.error('Erreur lors de la génération des recommandations:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la génération des recommandations',
        error: error.message
      });
    }
  }

  /**
   * Analyse les écarts de compétences pour une carrière cible
   */
  static async analyzeSkillGaps(req, res) {
    try {
      const { targetCareerId, userSkills } = req.body;

      if (!targetCareerId || !userSkills) {
        return res.status(400).json({
          success: false,
          message: 'Données manquantes pour l\'analyse'
        });
      }

      // Analyser les écarts de compétences avec l'IA
      const skillGapAnalysis = await analyzeSkillGapsWithAI(targetCareerId, userSkills);

      res.json({
        success: true,
        message: 'Analyse des compétences terminée',
        analysis: skillGapAnalysis
      });

    } catch (error) {
      console.error('Erreur lors de l\'analyse des compétences:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de l\'analyse des compétences',
        error: error.message
      });
    }
  }

  /**
   * Obtient l'historique des recommandations pour un utilisateur
   */
  static async getRecommendationHistory(req, res) {
    try {
      const { userId } = req.params;

      if (!userId) {
        return res.status(400).json({
          success: false,
          message: 'ID utilisateur manquant'
        });
      }

      // Récupérer l'historique des recommandations
      const recommendations = await CareerRecommendation.find({ userId })
        .sort({ createdAt: -1 })
        .limit(50);

      res.json({
        success: true,
        message: 'Historique récupéré avec succès',
        recommendations: recommendations
      });

    } catch (error) {
      console.error('Erreur lors de la récupération de l\'historique:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la récupération de l\'historique',
        error: error.message
      });
    }
  }

  /**
   * Met à jour les préférences de recommandation
   */
  static async updateRecommendationPreferences(req, res) {
    try {
      const { userId } = req.params;
      const preferences = req.body;

      if (!userId || !preferences) {
        return res.status(400).json({
          success: false,
          message: 'Données manquantes'
        });
      }

      // Mettre à jour les préférences de l'utilisateur
      const updatedUser = await User.findByIdAndUpdate(
        userId,
        { 
          $set: { 
            'preferences.recommendations': preferences,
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
        message: 'Préférences mises à jour avec succès',
        user: updatedUser
      });

    } catch (error) {
      console.error('Erreur lors de la mise à jour des préférences:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la mise à jour des préférences',
        error: error.message
      });
    }
  }
}

module.exports = AICareerRecommendationController;
