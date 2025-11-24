const User = require('../models/User');
const TestResult = require('../models/TestResult');
const { analyzeSkillGapsWithAI } = require('../utils/deepseekUtils');

class AISkillAnalysisController {
  /**
   * Analyse complète des compétences de l'utilisateur
   */
  static async comprehensiveSkillAnalysis(req, res) {
    try {
      const { userId } = req.body;

      if (!userId) {
        return res.status(400).json({
          success: false,
          message: 'ID utilisateur requis'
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

      // Récupérer tous les résultats de tests
      const testResults = await TestResult.find({ userId }).sort({ completedAt: -1 });
      
      // Analyser les compétences de manière complète
      const skillAnalysis = await this.performComprehensiveAnalysis(user, testResults);
      
      // Mettre à jour le profil utilisateur avec l'analyse
      await this.updateUserSkillAnalysis(userId, skillAnalysis);

      res.json({
        success: true,
        message: 'Analyse complète des compétences terminée',
        analysis: skillAnalysis,
        summary: {
          totalSkills: skillAnalysis.skills.length,
          strongSkills: skillAnalysis.skills.filter(s => s.level === 'strong').length,
          weakSkills: skillAnalysis.skills.filter(s => s.level === 'weak').length,
          improvementAreas: skillAnalysis.improvementAreas.length
        }
      });

    } catch (error) {
      console.error('Erreur lors de l\'analyse complète:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de l\'analyse complète',
        error: error.message
      });
    }
  }

  /**
   * Génère un rapport détaillé des lacunes de compétences
   */
  static async generateSkillGapReport(req, res) {
    try {
      const { userId, targetCareer } = req.body;

      if (!userId || !targetCareer) {
        return res.status(400).json({
          success: false,
          message: 'ID utilisateur et carrière cible requis'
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

      // Analyser les écarts de compétences avec l'IA
      const skillGapAnalysis = await analyzeSkillGapsWithAI(targetCareer, user.skillLevels || {});
      
      // Formater le rapport des lacunes
      const gapReport = this.formatSkillGapReport(skillGapAnalysis, user, targetCareer);
      
      // Calculer les priorités d'apprentissage
      const learningPriorities = this.calculateLearningPriorities(gapReport);

      res.json({
        success: true,
        message: 'Rapport des lacunes de compétences généré',
        gapReport: gapReport,
        learningPriorities: learningPriorities,
        targetCareer: targetCareer,
        totalGaps: gapReport.skillGaps.length,
        criticalGaps: gapReport.skillGaps.filter(g => g.priority === 'critical').length
      });

    } catch (error) {
      console.error('Erreur lors de la génération du rapport:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la génération du rapport',
        error: error.message
      });
    }
  }

  /**
   * Génère un plan d'action personnalisé
   */
  static async generateActionPlan(req, res) {
    try {
      const { userId, skillGaps, timeFrame, learningStyle } = req.body;

      if (!userId || !skillGaps || !timeFrame) {
        return res.status(400).json({
          success: false,
          message: 'ID utilisateur, lacunes de compétences et délai requis'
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

      // Générer un plan d'action personnalisé
      const actionPlan = await this.createPersonalizedActionPlan(user, skillGaps, timeFrame, learningStyle);
      
      // Calculer les estimations de temps et de coût
      const estimates = this.calculatePlanEstimates(actionPlan);
      
      // Mettre à jour le profil utilisateur avec le plan
      await this.updateUserActionPlan(userId, actionPlan);

      res.json({
        success: true,
        message: 'Plan d\'action personnalisé généré',
        actionPlan: actionPlan,
        estimates: estimates,
        timeFrame: timeFrame,
        totalActions: actionPlan.actions.length,
        estimatedCompletion: estimates.estimatedCompletion
      });

    } catch (error) {
      console.error('Erreur lors de la génération du plan d\'action:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la génération du plan d\'action',
        error: error.message
      });
    }
  }

  /**
   * Obtient le profil de compétences de l'utilisateur
   */
  static async getSkillProfile(req, res) {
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

      // Construire le profil de compétences complet
      const skillProfile = await this.buildDetailedSkillProfile(user);
      
      // Générer des recommandations de développement
      const developmentRecommendations = this.generateDevelopmentRecommendations(skillProfile);

      res.json({
        success: true,
        message: 'Profil de compétences récupéré',
        skillProfile: skillProfile,
        recommendations: developmentRecommendations,
        lastUpdated: user.updatedAt || user.createdAt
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
   * Évalue le niveau d'une compétence spécifique
   */
  static async assessSkillLevel(req, res) {
    try {
      const { userId, skillName, assessmentMethod } = req.body;

      if (!userId || !skillName) {
        return res.status(400).json({
          success: false,
          message: 'ID utilisateur et nom de compétence requis'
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

      // Évaluer le niveau de la compétence
      const skillAssessment = await this.performSkillAssessment(user, skillName, assessmentMethod);
      
      // Mettre à jour le profil de compétences
      await this.updateSkillLevel(userId, skillName, skillAssessment);

      res.json({
        success: true,
        message: 'Évaluation de compétence terminée',
        assessment: skillAssessment,
        skillName: skillName,
        currentLevel: skillAssessment.currentLevel,
        recommendedLevel: skillAssessment.recommendedLevel
      });

    } catch (error) {
      console.error('Erreur lors de l\'évaluation:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de l\'évaluation',
        error: error.message
      });
    }
  }

  // === MÉTHODES PRIVÉES ===

  /**
   * Effectue une analyse complète des compétences
   */
  static async performComprehensiveAnalysis(user, testResults) {
    const analysis = {
      userId: user._id,
      analysisDate: new Date(),
      skills: [],
      strengths: [],
      weaknesses: [],
      improvementAreas: [],
      overallScore: 0,
      confidence: 0.8
    };

    // Analyser les compétences existantes
    const existingSkills = user.skillLevels || {};
    Object.entries(existingSkills).forEach(([skillName, skillData]) => {
      const skill = {
        name: skillName,
        currentLevel: skillData.currentDifficulty || 1,
        confidence: skillData.confidence || 0.5,
        lastAssessed: skillData.lastUpdated || user.createdAt,
        trend: this.calculateSkillTrend(testResults, skillName),
        level: this.categorizeSkillLevel(skillData.currentDifficulty || 1)
      };

      analysis.skills.push(skill);

      if (skill.level === 'strong') {
        analysis.strengths.push(skill);
      } else if (skill.level === 'weak') {
        analysis.weaknesses.push(skill);
        analysis.improvementAreas.push({
          skill: skillName,
          priority: this.calculateImprovementPriority(skill),
          estimatedTime: this.estimateImprovementTime(skill),
          recommendedActions: this.getRecommendedActions(skill)
        });
      }
    });

    // Calculer le score global
    analysis.overallScore = this.calculateOverallScore(analysis.skills);
    
    // Identifier les compétences manquantes importantes
    const missingSkills = this.identifyMissingSkills(user, testResults);
    analysis.improvementAreas.push(...missingSkills);

    return analysis;
  }

  /**
   * Met à jour l'analyse des compétences de l'utilisateur
   */
  static async updateUserSkillAnalysis(userId, skillAnalysis) {
    try {
      await User.findByIdAndUpdate(userId, {
        $set: {
          'skillAnalysis': skillAnalysis,
          'skillAnalysis.lastUpdated': Date.now(),
          updatedAt: Date.now()
        }
      });
    } catch (error) {
      console.error('Erreur lors de la mise à jour de l\'analyse:', error);
    }
  }

  /**
   * Formate le rapport des lacunes de compétences
   */
  static formatSkillGapReport(skillGapAnalysis, user, targetCareer) {
    const report = {
      userId: user._id,
      targetCareer: targetCareer,
      analysisDate: new Date(),
      skillGaps: [],
      criticalGaps: [],
      moderateGaps: [],
      minorGaps: [],
      recommendations: [],
      estimatedTimeToTarget: 0
    };

    // Formater les lacunes identifiées par l'IA
    if (skillGapAnalysis.missingSkills) {
      skillGapAnalysis.missingSkills.forEach(skill => {
        const gap = {
          skill: skill.name || skill,
          currentLevel: skill.currentLevel || 0,
          requiredLevel: skill.requiredLevel || 3,
          gapSize: (skill.requiredLevel || 3) - (skill.currentLevel || 0),
          priority: this.calculateGapPriority(skill),
          estimatedTime: skill.estimatedTime || 3,
          resources: skill.resources || [],
          difficulty: this.calculateGapDifficulty(skill)
        };

        report.skillGaps.push(gap);

        // Catégoriser par priorité
        if (gap.priority === 'critical') {
          report.criticalGaps.push(gap);
        } else if (gap.priority === 'moderate') {
          report.moderateGaps.push(gap);
        } else {
          report.minorGaps.push(gap);
        }
      });
    }

    // Générer des recommandations
    report.recommendations = this.generateGapRecommendations(report.skillGaps);
    
    // Calculer le temps estimé pour atteindre l'objectif
    report.estimatedTimeToTarget = this.calculateTimeToTarget(report.skillGaps);

    return report;
  }

  /**
   * Calcule les priorités d'apprentissage
   */
  static calculateLearningPriorities(gapReport) {
    const priorities = [];

    // Priorité 1: Compétences critiques
    gapReport.criticalGaps.forEach(gap => {
      priorities.push({
        skill: gap.skill,
        priority: 'critical',
        reason: 'Compétence critique pour la carrière cible',
        timeFrame: '3-6 mois',
        actions: ['Formation intensive', 'Projets pratiques', 'Mentorat']
      });
    });

    // Priorité 2: Compétences modérées
    gapReport.moderateGaps.forEach(gap => {
      priorities.push({
        skill: gap.skill,
        priority: 'moderate',
        reason: 'Compétence importante pour la progression',
        timeFrame: '6-12 mois',
        actions: ['Formation continue', 'Pratique régulière', 'Certifications']
      });
    });

    // Priorité 3: Compétences mineures
    gapReport.minorGaps.forEach(gap => {
      priorities.push({
        skill: gap.skill,
        priority: 'minor',
        reason: 'Compétence complémentaire utile',
        timeFrame: '12+ mois',
        actions: ['Apprentissage autonome', 'Formation optionnelle']
      });
    });

    return priorities;
  }

  /**
   * Crée un plan d'action personnalisé
   */
  static async createPersonalizedActionPlan(user, skillGaps, timeFrame, learningStyle) {
    const actionPlan = {
      userId: user._id,
      createdAt: new Date(),
      timeFrame: timeFrame,
      learningStyle: learningStyle,
      actions: [],
      milestones: [],
      estimatedCompletion: null
    };

    // Créer des actions pour chaque lacune
    skillGaps.forEach(gap => {
      const actions = this.createActionsForSkill(gap, learningStyle, timeFrame);
      actionPlan.actions.push(...actions);
    });

    // Créer des jalons
    actionPlan.milestones = this.createMilestones(actionPlan.actions, timeFrame);
    
    // Calculer la date de completion estimée
    actionPlan.estimatedCompletion = this.calculateEstimatedCompletion(actionPlan.actions, timeFrame);

    return actionPlan;
  }

  /**
   * Calcule les estimations du plan
   */
  static calculatePlanEstimates(actionPlan) {
    const totalTime = actionPlan.actions.reduce((sum, action) => sum + (action.estimatedTime || 0), 0);
    const totalCost = actionPlan.actions.reduce((sum, action) => sum + (action.estimatedCost || 0), 0);
    
    return {
      totalTime: totalTime,
      totalCost: totalCost,
      averageTimePerAction: totalTime / actionPlan.actions.length,
      estimatedCompletion: actionPlan.estimatedCompletion,
      timeDistribution: this.calculateTimeDistribution(actionPlan.actions)
    };
  }

  /**
   * Met à jour le plan d'action de l'utilisateur
   */
  static async updateUserActionPlan(userId, actionPlan) {
    try {
      await User.findByIdAndUpdate(userId, {
        $set: {
          'actionPlan': actionPlan,
          'actionPlan.lastUpdated': Date.now(),
          updatedAt: Date.now()
        }
      });
    } catch (error) {
      console.error('Erreur lors de la mise à jour du plan d\'action:', error);
    }
  }

  /**
   * Construit un profil de compétences détaillé
   */
  static async buildDetailedSkillProfile(user) {
    const profile = {
      userId: user._id,
      personalInfo: {
        name: user.name,
        age: user.age,
        degree: user.degree,
        experience: user.experience || []
      },
      skillCategories: {},
      overallAssessment: {},
      progress: {},
      recommendations: []
    };

    // Organiser les compétences par catégorie
    const skillLevels = user.skillLevels || {};
    Object.entries(skillLevels).forEach(([skillName, skillData]) => {
      const category = this.categorizeSkill(skillName);
      
      if (!profile.skillCategories[category]) {
        profile.skillCategories[category] = [];
      }

      profile.skillCategories[category].push({
        name: skillName,
        level: skillData.currentDifficulty || 1,
        confidence: skillData.confidence || 0.5,
        lastUpdated: skillData.lastUpdated || user.createdAt,
        strengths: skillData.strengths || [],
        weaknesses: skillData.weaknesses || []
      });
    });

    // Calculer l'évaluation globale
    profile.overallAssessment = this.calculateOverallAssessment(profile.skillCategories);
    
    // Calculer le progrès
    profile.progress = this.calculateProgress(user);

    return profile;
  }

  /**
   * Génère des recommandations de développement
   */
  static generateDevelopmentRecommendations(skillProfile) {
    const recommendations = [];

    Object.entries(skillProfile.skillCategories).forEach(([category, skills]) => {
      const weakSkills = skills.filter(s => s.level <= 2);
      const strongSkills = skills.filter(s => s.level >= 4);

      if (weakSkills.length > 0) {
        recommendations.push({
          category: category,
          type: 'improvement',
          priority: 'high',
          skills: weakSkills.map(s => s.name),
          actions: ['Formation ciblée', 'Pratique intensive', 'Mentorat']
        });
      }

      if (strongSkills.length > 0) {
        recommendations.push({
          category: category,
          type: 'leverage',
          priority: 'medium',
          skills: strongSkills.map(s => s.name),
          actions: ['Certification avancée', 'Mentorat junior', 'Projets complexes']
        });
      }
    });

    return recommendations;
  }

  /**
   * Effectue l'évaluation d'une compétence
   */
  static async performSkillAssessment(user, skillName, assessmentMethod) {
    // Simulation d'évaluation - dans une vraie implémentation,
    // on utiliserait des tests, des projets ou des évaluations par des experts
    const currentLevel = user.skillLevels?.[skillName]?.currentDifficulty || 1;
    
    const assessment = {
      skillName: skillName,
      assessmentMethod: assessmentMethod || 'self_assessment',
      assessmentDate: new Date(),
      currentLevel: currentLevel,
      recommendedLevel: this.calculateRecommendedLevel(currentLevel),
      confidence: 0.7,
      evidence: [],
      nextSteps: []
    };

    // Générer des preuves d'évaluation
    assessment.evidence = this.generateAssessmentEvidence(skillName, currentLevel);
    
    // Générer les prochaines étapes
    assessment.nextSteps = this.generateNextSteps(assessment);

    return assessment;
  }

  /**
   * Met à jour le niveau d'une compétence
   */
  static async updateSkillLevel(userId, skillName, assessment) {
    try {
      await User.findByIdAndUpdate(userId, {
        $set: {
          [`skillLevels.${skillName}.currentDifficulty`]: assessment.currentLevel,
          [`skillLevels.${skillName}.lastUpdated`]: Date.now(),
          [`skillLevels.${skillName}.confidence`]: assessment.confidence,
          updatedAt: Date.now()
        }
      });
    } catch (error) {
      console.error('Erreur lors de la mise à jour du niveau:', error);
    }
  }

  // === MÉTHODES UTILITAIRES ===

  static calculateSkillTrend(testResults, skillName) {
    const skillResults = testResults.filter(r => 
      r.skillTags && r.skillTags.includes(skillName)
    ).sort((a, b) => new Date(a.completedAt) - new Date(b.completedAt));

    if (skillResults.length < 2) return 'stable';

    const recentScores = skillResults.slice(-3).map(r => r.score);
    const olderScores = skillResults.slice(0, 3).map(r => r.score);

    const recentAvg = recentScores.reduce((sum, s) => sum + s, 0) / recentScores.length;
    const olderAvg = olderScores.reduce((sum, s) => sum + s, 0) / olderScores.length;

    if (recentAvg > olderAvg + 0.1) return 'improving';
    if (recentAvg < olderAvg - 0.1) return 'declining';
    return 'stable';
  }

  static categorizeSkillLevel(level) {
    if (level >= 4) return 'strong';
    if (level >= 2) return 'moderate';
    return 'weak';
  }

  static calculateImprovementPriority(skill) {
    if (skill.currentLevel <= 1) return 'critical';
    if (skill.currentLevel <= 2) return 'high';
    return 'medium';
  }

  static estimateImprovementTime(skill) {
    const baseTime = 3; // mois de base
    const levelMultiplier = 5 - skill.currentLevel;
    return baseTime * levelMultiplier;
  }

  static getRecommendedActions(skill) {
    const actions = [];
    
    if (skill.currentLevel <= 1) {
      actions.push('Formation de base', 'Tutoriels', 'Pratique guidée');
    } else if (skill.currentLevel <= 2) {
      actions.push('Formation intermédiaire', 'Projets pratiques', 'Mentorat');
    } else {
      actions.push('Formation avancée', 'Projets complexes', 'Certification');
    }

    return actions;
  }

  static identifyMissingSkills(user, testResults) {
    // Logique pour identifier les compétences manquantes importantes
    const commonSkills = ['Communication', 'Leadership', 'Problem Solving', 'Teamwork'];
    const userSkills = Object.keys(user.skillLevels || {});
    
    return commonSkills
      .filter(skill => !userSkills.includes(skill))
      .map(skill => ({
        skill: skill,
        priority: 'medium',
        estimatedTime: 6,
        recommendedActions: ['Formation générale', 'Développement personnel']
      }));
  }

  static calculateOverallScore(skills) {
    if (skills.length === 0) return 0;
    const totalScore = skills.reduce((sum, skill) => sum + skill.currentLevel, 0);
    return totalScore / skills.length;
  }

  static calculateGapPriority(skill) {
    const gapSize = skill.requiredLevel - skill.currentLevel;
    if (gapSize >= 3) return 'critical';
    if (gapSize >= 2) return 'moderate';
    return 'minor';
  }

  static calculateGapDifficulty(skill) {
    const gapSize = skill.requiredLevel - skill.currentLevel;
    if (gapSize >= 3) return 'very_hard';
    if (gapSize >= 2) return 'hard';
    if (gapSize >= 1) return 'moderate';
    return 'easy';
  }

  static generateGapRecommendations(skillGaps) {
    return skillGaps.map(gap => ({
      skill: gap.skill,
      action: `Développer ${gap.skill} de niveau ${gap.currentLevel} à ${gap.requiredLevel}`,
      priority: gap.priority,
      timeFrame: `${gap.estimatedTime} mois`,
      resources: gap.resources
    }));
  }

  static calculateTimeToTarget(skillGaps) {
    if (skillGaps.length === 0) return 0;
    
    const totalTime = skillGaps.reduce((sum, gap) => sum + gap.estimatedTime, 0);
    const parallelLearning = Math.min(skillGaps.length, 3); // 3 compétences en parallèle max
    
    return Math.ceil(totalTime / parallelLearning);
  }

  static createActionsForSkill(gap, learningStyle, timeFrame) {
    const actions = [];
    const monthsPerAction = Math.ceil(gap.estimatedTime / 3);

    // Action 1: Formation
    actions.push({
      id: `action_${Date.now()}_1`,
      type: 'training',
      skill: gap.skill,
      description: `Formation en ${gap.skill}`,
      estimatedTime: monthsPerAction,
      estimatedCost: 500,
      priority: gap.priority,
      learningStyle: learningStyle
    });

    // Action 2: Pratique
    actions.push({
      id: `action_${Date.now()}_2`,
      type: 'practice',
      skill: gap.skill,
      description: `Projets pratiques en ${gap.skill}`,
      estimatedTime: monthsPerAction,
      estimatedCost: 100,
      priority: gap.priority,
      learningStyle: learningStyle
    });

    // Action 3: Validation
    actions.push({
      id: `action_${Date.now()}_3`,
      type: 'validation',
      skill: gap.skill,
      description: `Validation des compétences en ${gap.skill}`,
      estimatedTime: 1,
      estimatedCost: 200,
      priority: gap.priority,
      learningStyle: learningStyle
    });

    return actions;
  }

  static createMilestones(actions, timeFrame) {
    const milestones = [];
    let currentMonth = 1;

    actions.forEach((action, index) => {
      if (index % 3 === 0) {
        milestones.push({
          month: currentMonth,
          description: `Validation de ${action.skill}`,
          actions: actions.slice(index, index + 3).map(a => a.skill)
        });
        currentMonth += 2;
      }
    });

    return milestones;
  }

  static calculateEstimatedCompletion(actions, timeFrame) {
    const totalTime = actions.reduce((sum, action) => sum + action.estimatedTime, 0);
    const completionDate = new Date();
    completionDate.setMonth(completionDate.getMonth() + totalTime);
    return completionDate;
  }

  static calculateTimeDistribution(actions) {
    const distribution = { '1-3 mois': 0, '4-6 mois': 0, '7-12 mois': 0, '12+ mois': 0 };
    
    actions.forEach(action => {
      if (action.estimatedTime <= 3) distribution['1-3 mois']++;
      else if (action.estimatedTime <= 6) distribution['4-6 mois']++;
      else if (action.estimatedTime <= 12) distribution['7-12 mois']++;
      else distribution['12+ mois']++;
    });

    return distribution;
  }

  static categorizeSkill(skillName) {
    const categories = {
      'technical': ['Programming', 'Data Analysis', 'Design', 'Engineering'],
      'soft': ['Communication', 'Leadership', 'Teamwork', 'Problem Solving'],
      'business': ['Marketing', 'Finance', 'Management', 'Strategy'],
      'creative': ['Design', 'Writing', 'Art', 'Innovation']
    };

    for (const [category, skills] of Object.entries(categories)) {
      if (skills.some(skill => skillName.toLowerCase().includes(skill.toLowerCase()))) {
        return category;
      }
    }

    return 'general';
  }

  static calculateOverallAssessment(skillCategories) {
    const assessments = [];
    
    Object.entries(skillCategories).forEach(([category, skills]) => {
      const avgLevel = skills.reduce((sum, skill) => sum + skill.level, 0) / skills.length;
      assessments.push({
        category: category,
        averageLevel: avgLevel,
        strength: this.categorizeSkillLevel(avgLevel),
        skillCount: skills.length
      });
    });

    return assessments;
  }

  static calculateProgress(user) {
    // Logique de calcul du progrès basée sur l'historique
    return {
      overallProgress: 0.65,
      recentImprovements: ['Communication', 'Problem Solving'],
      areasOfFocus: ['Technical Skills', 'Leadership'],
      nextMilestone: 'Niveau intermédiaire global'
    };
  }

  static calculateRecommendedLevel(currentLevel) {
    return Math.min(5, currentLevel + 1);
  }

  static generateAssessmentEvidence(skillName, currentLevel) {
    const evidence = [];
    
    if (currentLevel >= 2) {
      evidence.push('Tests réussis', 'Projets complétés');
    }
    if (currentLevel >= 3) {
      evidence.push('Certifications obtenues', 'Feedback positif');
    }
    if (currentLevel >= 4) {
      evidence.push('Mentorat fourni', 'Projets complexes réussis');
    }

    return evidence;
  }

  static generateNextSteps(assessment) {
    const nextSteps = [];
    
    if (assessment.currentLevel < assessment.recommendedLevel) {
      nextSteps.push('Formation ciblée', 'Pratique intensive', 'Évaluation de suivi');
    } else {
      nextSteps.push('Maintenir le niveau', 'Développer des compétences avancées', 'Mentorat junior');
    }

    return nextSteps;
  }
}

module.exports = AISkillAnalysisController;
