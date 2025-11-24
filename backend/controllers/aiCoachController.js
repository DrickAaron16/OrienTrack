const User = require('../models/User');
const { coachConversation } = require('../utils/deepseekUtils');

class AICoachController {
  /**
   * Envoie un message au coach IA et obtient une réponse
   */
  static async sendMessageToCoach(req, res) {
    try {
      const { userId, message, context } = req.body;

      if (!userId || !message) {
        return res.status(400).json({
          success: false,
          message: 'Message et ID utilisateur requis'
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

      // Construire le profil utilisateur pour le contexte
      const userProfile = await this.buildUserProfileForCoach(user);
      
      // Obtenir une réponse du coach IA
      const coachResponse = await coachConversation(message, context || 'general', userProfile);
      
      // Formater la réponse
      const formattedResponse = {
        id: `msg_${Date.now()}`,
        userId: userId,
        message: message,
        response: coachResponse,
        context: context || 'general',
        timestamp: new Date(),
        type: 'coach_response'
      };

      res.json({
        success: true,
        message: 'Réponse du coach IA reçue',
        response: formattedResponse
      });

    } catch (error) {
      console.error('Erreur lors de la communication avec le coach:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la communication avec le coach',
        error: error.message
      });
    }
  }

  /**
   * Obtient l'historique des conversations avec le coach
   */
  static async getConversationHistory(req, res) {
    try {
      const { userId } = req.params;

      if (!userId) {
        return res.status(400).json({
          success: false,
          message: 'ID utilisateur manquant'
        });
      }

      // Récupérer l'historique des conversations (simulé pour l'instant)
      // Dans une vraie implémentation, on stockerait les conversations en base
      const conversations = await this.getStoredConversations(userId);

      res.json({
        success: true,
        message: 'Historique des conversations récupéré',
        conversations: conversations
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
   * Simule un entretien carrière guidé
   */
  static async startCareerInterview(req, res) {
    try {
      const { userId, targetCareer, userProfile } = req.body;

      if (!userId || !targetCareer) {
        return res.status(400).json({
          success: false,
          message: 'ID utilisateur et carrière cible requis'
        });
      }

      // Créer un nouvel entretien
      const interview = await this.createCareerInterview(userId, targetCareer, userProfile);
      
      // Générer la première question
      const firstQuestion = await this.generateInterviewQuestion(interview, null);

      res.json({
        success: true,
        message: 'Entretien carrière démarré',
        interview: {
          id: interview.id,
          targetCareer: targetCareer,
          currentQuestion: firstQuestion,
          status: 'active',
          progress: 0
        }
      });

    } catch (error) {
      console.error('Erreur lors du démarrage de l\'entretien:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors du démarrage de l\'entretien',
        error: error.message
      });
    }
  }

  /**
   * Obtient la prochaine question d'entretien
   */
  static async getNextInterviewQuestion(req, res) {
    try {
      const { interviewId, previousAnswer } = req.body;

      if (!interviewId) {
        return res.status(400).json({
          success: false,
          message: 'ID d\'entretien requis'
        });
      }

      // Analyser la réponse précédente
      const answerAnalysis = await this.analyzeInterviewAnswer(interviewId, previousAnswer);
      
      // Générer la question suivante
      const nextQuestion = await this.generateInterviewQuestion(interviewId, answerAnalysis);
      
      // Mettre à jour le progrès de l'entretien
      const updatedProgress = await this.updateInterviewProgress(interviewId, answerAnalysis);

      res.json({
        success: true,
        message: 'Question suivante générée',
        question: nextQuestion,
        progress: updatedProgress,
        feedback: answerAnalysis.feedback
      });

    } catch (error) {
      console.error('Erreur lors de la récupération de la question:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la récupération de la question',
        error: error.message
      });
    }
  }

  /**
   * Termine l'entretien et obtient un rapport
   */
  static async finishCareerInterview(req, res) {
    try {
      const { interviewId } = req.body;

      if (!interviewId) {
        return res.status(400).json({
          success: false,
          message: 'ID d\'entretien requis'
        });
      }

      // Finaliser l'entretien
      const interview = await this.finalizeInterview(interviewId);
      
      // Générer le rapport final
      const finalReport = await this.generateInterviewReport(interview);
      
      // Mettre à jour le profil utilisateur avec les insights
      await this.updateUserProfileWithInsights(interview.userId, finalReport);

      res.json({
        success: true,
        message: 'Entretien terminé avec succès',
        report: finalReport,
        recommendations: finalReport.recommendations
      });

    } catch (error) {
      console.error('Erreur lors de la finalisation de l\'entretien:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la finalisation de l\'entretien',
        error: error.message
      });
    }
  }

  /**
   * Obtient des conseils personnalisés basés sur le profil
   */
  static async getPersonalizedAdvice(req, res) {
    try {
      const { userId } = req.params;
      const { type } = req.query;

      if (!userId) {
        return res.status(400).json({
          success: false,
          message: 'ID utilisateur manquant'
        });
      }

      // Récupérer le profil utilisateur
      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Utilisateur non trouvé'
        });
      }

      // Générer des conseils personnalisés selon le type demandé
      const advice = await this.generatePersonalizedAdvice(user, type || 'general');

      res.json({
        success: true,
        message: 'Conseils personnalisés générés',
        advice: advice,
        type: type || 'general'
      });

    } catch (error) {
      console.error('Erreur lors de la génération des conseils:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la génération des conseils',
        error: error.message
      });
    }
  }

  // === MÉTHODES PRIVÉES ===

  /**
   * Construit le profil utilisateur pour le coach
   */
  static async buildUserProfileForCoach(user) {
    return {
      id: user._id,
      name: user.name,
      age: user.age,
      degree: user.degree,
      interests: user.interests || [],
      completedLessons: user.completedLessons || [],
      quizScores: user.quizScores || {},
      skillLevels: user.skillLevels || {},
      careerGoals: user.careerGoals || [],
      experience: user.experience || [],
      preferences: user.preferences || {}
    };
  }

  /**
   * Récupère les conversations stockées
   */
  static async getStoredConversations(userId) {
    // Simulation - dans une vraie implémentation, on interrogerait la base
    return [
      {
        id: 'conv_1',
        userId: userId,
        messages: [
          {
            id: 'msg_1',
            type: 'user',
            content: 'Quel métier me correspond le mieux ?',
            timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000)
          },
          {
            id: 'msg_2',
            type: 'coach',
            content: 'Basé sur votre profil, je recommande...',
            timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000)
          }
        ],
        lastUpdated: new Date(Date.now() - 24 * 60 * 60 * 1000)
      }
    ];
  }

  /**
   * Crée un nouvel entretien carrière
   */
  static async createCareerInterview(userId, targetCareer, userProfile) {
    return {
      id: `interview_${Date.now()}`,
      userId: userId,
      targetCareer: targetCareer,
      userProfile: userProfile,
      questions: [],
      answers: [],
      startTime: new Date(),
      status: 'active',
      progress: 0
    };
  }

  /**
   * Génère une question d'entretien
   */
  static async generateInterviewQuestion(interview, previousAnswer) {
    const questions = [
      {
        id: 'q1',
        question: 'Pouvez-vous me parler de votre expérience dans ce domaine ?',
        type: 'experience',
        category: 'background',
        expectedAnswer: 'experience_description'
      },
      {
        id: 'q2',
        question: 'Quelles sont vos principales motivations pour cette carrière ?',
        type: 'motivation',
        category: 'personal',
        expectedAnswer: 'motivation_analysis'
      },
      {
        id: 'q3',
        question: 'Comment gérez-vous les défis et les situations stressantes ?',
        type: 'behavioral',
        category: 'soft_skills',
        expectedAnswer: 'stress_management'
      },
      {
        id: 'q4',
        question: 'Où vous voyez-vous dans 5 ans dans cette carrière ?',
        type: 'future',
        category: 'planning',
        expectedAnswer: 'career_vision'
      },
      {
        id: 'q5',
        question: 'Quelles compétences pensez-vous devoir développer ?',
        type: 'development',
        category: 'skills',
        expectedAnswer: 'skill_gap_analysis'
      }
    ];

    // Logique pour sélectionner la question appropriée
    const currentQuestionIndex = interview.questions.length;
    return questions[currentQuestionIndex] || questions[0];
  }

  /**
   * Analyse la réponse à une question d'entretien
   */
  static async analyzeInterviewAnswer(interviewId, answer) {
    // Simulation de l'analyse IA
    return {
      quality: this.assessAnswerQuality(answer),
      insights: this.extractInsights(answer),
      feedback: this.generateFeedback(answer),
      score: this.calculateAnswerScore(answer),
      areas: this.identifyAreas(answer)
    };
  }

  /**
   * Met à jour le progrès de l'entretien
   */
  static async updateInterviewProgress(interviewId, answerAnalysis) {
    // Simulation de mise à jour du progrès
    return Math.min(100, 20 + (answerAnalysis.score * 20));
  }

  /**
   * Finalise l'entretien
   */
  static async finalizeInterview(interviewId) {
    // Simulation de finalisation
    return {
      id: interviewId,
      status: 'completed',
      endTime: new Date(),
      totalScore: 85,
      insights: ['Bon niveau de motivation', 'Expérience pertinente', 'Compétences à développer']
    };
  }

  /**
   * Génère le rapport final de l'entretien
   */
  static async generateInterviewReport(interview) {
    return {
      interviewId: interview.id,
      summary: 'Entretien carrière réussi avec de bonnes perspectives',
      strengths: ['Motivation élevée', 'Expérience pertinente', 'Communication claire'],
      areas: ['Compétences techniques', 'Connaissances sectorielles'],
      recommendations: [
        'Développer les compétences techniques spécifiques',
        'Suivre des formations sectorielles',
        'Construire un réseau professionnel'
      ],
      nextSteps: [
        'Établir un plan de développement des compétences',
        'Rechercher des opportunités de formation',
        'Planifier des entretiens de suivi'
      ],
      confidence: 0.85
    };
  }

  /**
   * Met à jour le profil utilisateur avec les insights
   */
  static async updateUserProfileWithInsights(userId, report) {
    try {
      await User.findByIdAndUpdate(userId, {
        $set: {
          'insights.interviewReport': report,
          'insights.lastUpdated': Date.now(),
          updatedAt: Date.now()
        }
      });
    } catch (error) {
      console.error('Erreur lors de la mise à jour du profil:', error);
    }
  }

  /**
   * Génère des conseils personnalisés
   */
  static async generatePersonalizedAdvice(user, type) {
    const advice = [];

    switch (type) {
      case 'career':
        advice.push(
          {
            title: 'Développement de carrière',
            content: 'Basé sur votre profil, je recommande de vous concentrer sur...',
            priority: 'high',
            actionable: true
          }
        );
        break;
      
      case 'skills':
        advice.push(
          {
            title: 'Développement des compétences',
            content: 'Vos compétences actuelles suggèrent de développer...',
            priority: 'medium',
            actionable: true
          }
        );
        break;
      
      case 'interview':
        advice.push(
          {
            title: 'Préparation aux entretiens',
            content: 'Pour vos prochains entretiens, préparez-vous en...',
            priority: 'high',
            actionable: true
          }
        );
        break;
      
      case 'networking':
        advice.push(
          {
            title: 'Développement du réseau',
            content: 'Votre réseau professionnel pourrait être renforcé par...',
            priority: 'medium',
            actionable: true
          }
        );
        break;
      
      default:
        advice.push(
          {
            title: 'Conseils généraux',
            content: 'Voici quelques recommandations générales pour votre développement...',
            priority: 'medium',
            actionable: true
          }
        );
    }

    return advice;
  }

  // === MÉTHODES UTILITAIRES ===

  static assessAnswerQuality(answer) {
    if (!answer || answer.length < 10) return 'poor';
    if (answer.length < 50) return 'basic';
    if (answer.length < 150) return 'good';
    return 'excellent';
  }

  static extractInsights(answer) {
    const insights = [];
    if (answer.includes('expérience')) insights.push('Expérience mentionnée');
    if (answer.includes('motivation')) insights.push('Motivation exprimée');
    if (answer.includes('compétence')) insights.push('Compétences identifiées');
    return insights;
  }

  static generateFeedback(answer) {
    const quality = this.assessAnswerQuality(answer);
    switch (quality) {
      case 'excellent':
        return 'Excellente réponse, très détaillée et pertinente';
      case 'good':
        return 'Bonne réponse, vous pourriez ajouter plus de détails';
      case 'basic':
        return 'Réponse correcte mais pourrait être plus développée';
      default:
        return 'Réponse trop courte, essayez d\'être plus spécifique';
    }
  }

  static calculateAnswerScore(answer) {
    const quality = this.assessAnswerQuality(answer);
    switch (quality) {
      case 'excellent': return 0.9;
      case 'good': return 0.7;
      case 'basic': return 0.5;
      default: return 0.3;
    }
  }

  static identifyAreas(answer) {
    const areas = [];
    if (answer.length < 50) areas.push('Développement des réponses');
    if (!answer.includes('exemple')) areas.push('Ajout d\'exemples concrets');
    if (!answer.includes('résultat')) areas.push('Focus sur les résultats');
    return areas;
  }
}

module.exports = AICoachController;
