const User = require('../models/User');
const { predictMarketTrends } = require('../utils/deepseekUtils');

class AIMarketTrendsController {
  /**
   * Obtient les tendances du marché actuelles et futures
   */
  static async getMarketTrends(req, res) {
    try {
      const { sector, region, trendType } = req.query;

      // Générer des tendances du marché avec l'IA
      const trends = await this.generateMarketTrends(sector, region, trendType);
      
      // Filtrer et formater les tendances
      const formattedTrends = trends.map(trend => ({
        id: trend.id || `trend_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        title: trend.title,
        description: trend.description,
        sector: trend.sector,
        region: trend.region,
        trendType: trend.trendType,
        impact: trend.impact,
        confidence: trend.confidence,
        timeHorizon: trend.timeHorizon,
        affectedCareers: trend.affectedCareers || [],
        opportunities: trend.opportunities || [],
        risks: trend.risks || [],
        dataSources: trend.dataSources || [],
        lastUpdated: new Date()
      }));

      res.json({
        success: true,
        message: 'Tendances du marché récupérées avec succès',
        trends: formattedTrends,
        filters: { sector, region, trendType },
        totalCount: formattedTrends.length
      });

    } catch (error) {
      console.error('Erreur lors de la récupération des tendances:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la récupération des tendances',
        error: error.message
      });
    }
  }

  /**
   * Prédit les métiers émergents dans un secteur donné
   */
  static async predictEmergingCareers(req, res) {
    try {
      const { sector, region, timeHorizon } = req.body;

      if (!sector || !region || !timeHorizon) {
        return res.status(400).json({
          success: false,
          message: 'Secteur, région et horizon temporel requis'
        });
      }

      // Utiliser l'IA pour prédire les carrières émergentes
      const aiPredictions = await predictMarketTrends(sector, region, timeHorizon);
      
      // Formater les prédictions
      const predictions = this.formatEmergingCareerPredictions(aiPredictions, sector, region, timeHorizon);

      res.json({
        success: true,
        message: 'Prédictions des carrières émergentes générées',
        predictions: predictions,
        sector: sector,
        region: region,
        timeHorizon: timeHorizon,
        confidence: this.calculatePredictionConfidence(predictions)
      });

    } catch (error) {
      console.error('Erreur lors de la prédiction des carrières:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la prédiction des carrières',
        error: error.message
      });
    }
  }

  /**
   * Analyse l'impact des tendances sur une carrière spécifique
   */
  static async analyzeCareerTrendImpact(req, res) {
    try {
      const { careerId, region } = req.body;

      if (!careerId || !region) {
        return res.status(400).json({
          success: false,
          message: 'ID de carrière et région requis'
        });
      }

      // Analyser l'impact des tendances sur la carrière
      const impactAnalysis = await this.analyzeCareerImpact(careerId, region);
      
      // Générer des recommandations d'adaptation
      const adaptationRecommendations = this.generateAdaptationRecommendations(impactAnalysis);

      res.json({
        success: true,
        message: 'Analyse d\'impact des tendances terminée',
        analysis: impactAnalysis,
        recommendations: adaptationRecommendations,
        riskLevel: this.calculateRiskLevel(impactAnalysis),
        opportunityLevel: this.calculateOpportunityLevel(impactAnalysis)
      });

    } catch (error) {
      console.error('Erreur lors de l\'analyse d\'impact:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de l\'analyse d\'impact',
        error: error.message
      });
    }
  }

  /**
   * Obtient des opportunités futures basées sur les tendances
   */
  static async getFutureOpportunities(req, res) {
    try {
      const { userId, targetCareers, region } = req.body;

      if (!userId || !targetCareers || !region) {
        return res.status(400).json({
          success: false,
          message: 'ID utilisateur, carrières cibles et région requis'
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

      // Analyser les opportunités futures pour chaque carrière cible
      const opportunities = await this.analyzeFutureOpportunities(targetCareers, region, user);
      
      // Prioriser les opportunités selon le profil utilisateur
      const prioritizedOpportunities = this.prioritizeOpportunities(opportunities, user);

      res.json({
        success: true,
        message: 'Opportunités futures analysées',
        opportunities: prioritizedOpportunities,
        targetCareers: targetCareers,
        region: region,
        totalOpportunities: prioritizedOpportunities.length
      });

    } catch (error) {
      console.error('Erreur lors de l\'analyse des opportunités:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de l\'analyse des opportunités',
        error: error.message
      });
    }
  }

  /**
   * Met à jour les préférences de tendances de l'utilisateur
   */
  static async updateTrendPreferences(req, res) {
    try {
      const { userId } = req.params;
      const preferences = req.body;

      if (!userId || !preferences) {
        return res.status(400).json({
          success: false,
          message: 'ID utilisateur et préférences requis'
        });
      }

      // Mettre à jour les préférences de tendances
      const updatedUser = await User.findByIdAndUpdate(
        userId,
        { 
          $set: { 
            'preferences.marketTrends': preferences,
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
        message: 'Préférences de tendances mises à jour',
        preferences: preferences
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

  /**
   * Obtient des alertes personnalisées sur les tendances importantes
   */
  static async getTrendAlerts(req, res) {
    try {
      const { userId } = req.params;

      if (!userId) {
        return res.status(400).json({
          success: false,
          message: 'ID utilisateur requis'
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

      // Générer des alertes personnalisées basées sur le profil
      const alerts = await this.generatePersonalizedTrendAlerts(user);
      
      // Filtrer les alertes par priorité
      const prioritizedAlerts = this.prioritizeAlerts(alerts);

      res.json({
        success: true,
        message: 'Alertes de tendances récupérées',
        alerts: prioritizedAlerts,
        totalAlerts: prioritizedAlerts.length,
        highPriorityCount: prioritizedAlerts.filter(a => a.priority === 'high').length
      });

    } catch (error) {
      console.error('Erreur lors de la récupération des alertes:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la récupération des alertes',
        error: error.message
      });
    }
  }

  // === MÉTHODES PRIVÉES ===

  /**
   * Génère des tendances du marché
   */
  static async generateMarketTrends(sector, region, trendType) {
    // Simulation de tendances du marché - dans une vraie implémentation,
    // on utiliserait des APIs de données économiques et l'IA
    const baseTrends = [
      {
        title: 'Digitalisation accélérée',
        description: 'Transformation numérique rapide dans tous les secteurs',
        sector: 'technology',
        region: 'global',
        trendType: 'growth',
        impact: 'high',
        confidence: 0.9,
        timeHorizon: 24,
        affectedCareers: ['Data Scientist', 'DevOps Engineer', 'Digital Marketing'],
        opportunities: ['Formation en IA', 'Certifications cloud', 'Projets digitaux'],
        risks: ['Obsolescence des compétences', 'Concurrence accrue'],
        dataSources: ['Gartner', 'McKinsey', 'LinkedIn']
      },
      {
        title: 'Durabilité et ESG',
        description: 'Focus croissant sur l\'environnement et la responsabilité sociale',
        sector: 'all',
        region: 'global',
        trendType: 'emerging',
        impact: 'medium',
        confidence: 0.8,
        timeHorizon: 36,
        affectedCareers: ['Sustainability Manager', 'ESG Analyst', 'Green Tech Engineer'],
        opportunities: ['Formations ESG', 'Projets durables', 'Certifications vertes'],
        risks: ['Réglementation changeante', 'Investissements requis'],
        dataSources: ['Bloomberg', 'Sustainalytics', 'CDP']
      },
      {
        title: 'Travail hybride permanent',
        description: 'Modèle de travail flexible combinant bureau et télétravail',
        sector: 'all',
        region: 'global',
        trendType: 'stable',
        impact: 'medium',
        confidence: 0.85,
        timeHorizon: 60,
        affectedCareers: ['Remote Work Manager', 'Digital Collaboration Specialist'],
        opportunities: ['Formations en collaboration virtuelle', 'Outils de télétravail'],
        risks: ['Isolation sociale', 'Gestion des équipes à distance'],
        dataSources: ['Gallup', 'Microsoft', 'Slack']
      }
    ];

    // Filtrer selon les paramètres
    let filteredTrends = baseTrends;
    
    if (sector && sector !== 'all') {
      filteredTrends = filteredTrends.filter(t => t.sector === sector || t.sector === 'all');
    }
    
    if (region && region !== 'global') {
      filteredTrends = filteredTrends.filter(t => t.region === region || t.region === 'global');
    }
    
    if (trendType) {
      filteredTrends = filteredTrends.filter(t => t.trendType === trendType);
    }

    return filteredTrends;
  }

  /**
   * Formate les prédictions de carrières émergentes
   */
  static formatEmergingCareerPredictions(aiPredictions, sector, region, timeHorizon) {
    // Simulation de formatage des prédictions IA
    const predictions = [
      {
        careerTitle: 'AI Ethics Specialist',
        description: 'Expert en éthique de l\'intelligence artificielle',
        emergenceProbability: 0.9,
        timeToEmergence: 18,
        requiredSkills: ['Éthique', 'IA', 'Philosophie', 'Réglementation'],
        marketDemand: 'very_high',
        salaryPotential: 'high',
        entryBarriers: 'medium',
        growthRate: 'exponential'
      },
      {
        careerTitle: 'Quantum Computing Engineer',
        description: 'Développeur spécialisé en informatique quantique',
        emergenceProbability: 0.8,
        timeToEmergence: 24,
        requiredSkills: ['Physique quantique', 'Programmation', 'Mathématiques avancées'],
        marketDemand: 'high',
        salaryPotential: 'very_high',
        entryBarriers: 'very_high',
        growthRate: 'rapid'
      },
      {
        careerTitle: 'Climate Data Analyst',
        description: 'Analyste de données climatiques et environnementales',
        emergenceProbability: 0.95,
        timeToEmergence: 12,
        requiredSkills: ['Data Science', 'Climatologie', 'Statistiques', 'Visualisation'],
        marketDemand: 'very_high',
        salaryPotential: 'medium',
        entryBarriers: 'medium',
        growthRate: 'steady'
      }
    ];

    return predictions;
  }

  /**
   * Analyse l'impact des tendances sur une carrière
   */
  static async analyzeCareerImpact(careerId, region) {
    // Simulation d'analyse d'impact
    return {
      careerId: careerId,
      region: region,
      trendImpacts: [
        {
          trend: 'Digitalisation',
          impact: 'positive',
          strength: 'high',
          description: 'Augmentation de la demande pour les compétences digitales',
          timeFrame: '12-24 mois'
        },
        {
          trend: 'Automatisation',
          impact: 'mixed',
          strength: 'medium',
          description: 'Certaines tâches automatisées, nouvelles opportunités créées',
          timeFrame: '24-36 mois'
        }
      ],
      overallImpact: 'positive',
      confidence: 0.8,
      recommendations: [
        'Développer les compétences digitales',
        'Se former aux nouvelles technologies',
        'Adapter le profil aux évolutions du marché'
      ]
    };
  }

  /**
   * Génère des recommandations d'adaptation
   */
  static generateAdaptationRecommendations(impactAnalysis) {
    const recommendations = [];
    
    impactAnalysis.trendImpacts.forEach(impact => {
      if (impact.impact === 'positive') {
        recommendations.push({
          type: 'leverage',
          trend: impact.trend,
          action: `Capitaliser sur la tendance ${impact.trend}`,
          priority: 'high',
          timeFrame: impact.timeFrame
        });
      } else if (impact.impact === 'negative') {
        recommendations.push({
          type: 'mitigate',
          trend: impact.trend,
          action: `Développer des compétences alternatives`,
          priority: 'critical',
          timeFrame: impact.timeFrame
        });
      } else {
        recommendations.push({
          type: 'adapt',
          trend: impact.trend,
          action: `Adapter les compétences existantes`,
          priority: 'medium',
          timeFrame: impact.timeFrame
        });
      }
    });

    return recommendations;
  }

  /**
   * Analyse les opportunités futures
   */
  static async analyzeFutureOpportunities(targetCareers, region, user) {
    const opportunities = [];
    
    for (const career of targetCareers) {
      const careerOpportunities = await this.analyzeCareerOpportunities(career, region, user);
      opportunities.push(...careerOpportunities);
    }

    return opportunities;
  }

  /**
   * Analyse les opportunités pour une carrière spécifique
   */
  static async analyzeCareerOpportunities(career, region, user) {
    // Simulation d'analyse des opportunités
    return [
      {
        career: career,
        region: region,
        opportunity: 'Formation spécialisée',
        description: 'Programme de formation avancée dans le domaine',
        probability: 0.8,
        timeFrame: '6-12 mois',
        requirements: ['Niveau intermédiaire', 'Engagement temps plein'],
        benefits: ['Compétences avancées', 'Certification reconnue', 'Réseau professionnel'],
        risk: 'low',
        investment: 'medium'
      },
      {
        career: career,
        region: region,
        opportunity: 'Projet innovant',
        description: 'Participation à un projet pilote innovant',
        probability: 0.6,
        timeFrame: '3-6 mois',
        requirements: ['Compétences techniques', 'Esprit d\'équipe'],
        benefits: ['Expérience pratique', 'Visibilité', 'Innovation'],
        risk: 'medium',
        investment: 'low'
      }
    ];
  }

  /**
   * Priorise les opportunités selon le profil utilisateur
   */
  static prioritizeOpportunities(opportunities, user) {
    return opportunities.sort((a, b) => {
      // Score basé sur la probabilité, les bénéfices et la compatibilité avec le profil
      const scoreA = this.calculateOpportunityScore(a, user);
      const scoreB = this.calculateOpportunityScore(b, user);
      return scoreB - scoreA;
    });
  }

  /**
   * Calcule le score d'une opportunité
   */
  static calculateOpportunityScore(opportunity, user) {
    let score = opportunity.probability * 100;
    
    // Bonus pour les opportunités compatibles avec le profil
    if (this.isOpportunityCompatible(opportunity, user)) {
      score += 20;
    }
    
    // Bonus pour les opportunités à faible risque
    if (opportunity.risk === 'low') {
      score += 15;
    }
    
    // Bonus pour les opportunités à court terme
    if (opportunity.timeFrame.includes('3-6')) {
      score += 10;
    }
    
    return score;
  }

  /**
   * Vérifie la compatibilité d'une opportunité avec le profil utilisateur
   */
  static isOpportunityCompatible(opportunity, user) {
    // Logique de vérification de compatibilité
    const userSkills = user.skillLevels || {};
    const requiredSkills = opportunity.requirements || [];
    
    // Vérifier si l'utilisateur a les compétences requises
    return requiredSkills.some(skill => 
      Object.keys(userSkills).some(userSkill => 
        userSkill.toLowerCase().includes(skill.toLowerCase())
      )
    );
  }

  /**
   * Génère des alertes personnalisées
   */
  static async generatePersonalizedTrendAlerts(user) {
    const alerts = [];
    
    // Analyser le profil utilisateur pour générer des alertes pertinentes
    const userInterests = user.interests || [];
    const userSkills = user.skillLevels || {};
    
    // Alerte pour les compétences en demande
    if (Object.keys(userSkills).length > 0) {
      alerts.push({
        id: `alert_${Date.now()}_1`,
        type: 'skill_demand',
        title: 'Compétences en forte demande',
        description: 'Vos compétences sont très recherchées sur le marché',
        priority: 'medium',
        category: 'career_development',
        actionable: true,
        timeFrame: '3-6 mois'
      });
    }
    
    // Alerte pour les nouvelles tendances
    alerts.push({
      id: `alert_${Date.now()}_2`,
      type: 'emerging_trend',
      title: 'Nouvelle tendance émergente',
      description: 'Une nouvelle tendance pourrait impacter votre secteur',
      priority: 'high',
      category: 'market_awareness',
      actionable: true,
      timeFrame: '6-12 mois'
    });
    
    return alerts;
  }

  /**
   * Priorise les alertes
   */
  static prioritizeAlerts(alerts) {
    const priorityOrder = { 'critical': 4, 'high': 3, 'medium': 2, 'low': 1 };
    
    return alerts.sort((a, b) => {
      const priorityA = priorityOrder[a.priority] || 1;
      const priorityB = priorityOrder[b.priority] || 1;
      return priorityB - priorityA;
    });
  }

  // === MÉTHODES UTILITAIRES ===

  static calculatePredictionConfidence(predictions) {
    if (predictions.length === 0) return 0;
    
    const totalConfidence = predictions.reduce((sum, p) => sum + (p.emergenceProbability || 0), 0);
    return totalConfidence / predictions.length;
  }

  static calculateRiskLevel(impactAnalysis) {
    const negativeImpacts = impactAnalysis.trendImpacts.filter(i => i.impact === 'negative');
    if (negativeImpacts.length === 0) return 'low';
    if (negativeImpacts.some(i => i.strength === 'high')) return 'high';
    return 'medium';
  }

  static calculateOpportunityLevel(impactAnalysis) {
    const positiveImpacts = impactAnalysis.trendImpacts.filter(i => i.impact === 'positive');
    if (positiveImpacts.length === 0) return 'low';
    if (positiveImpacts.some(i => i.strength === 'high')) return 'high';
    return 'medium';
  }
}

module.exports = AIMarketTrendsController;
