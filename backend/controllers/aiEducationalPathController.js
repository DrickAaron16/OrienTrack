const User = require('../models/User');
const EducationalPath = require('../models/EducationalPath');
const Skill = require('../models/Skill');
const { generateEducationalPathRecommendations } = require('../utils/deepseekUtils');

/**
 * Contrôleur pour les parcours éducatifs et compétences (RF-016)
 * Moteur de recommandation de parcours éducatifs & compétences
 */

/**
 * Génère des parcours éducatifs personnalisés
 * @route POST /api/ai/educational-paths
 */
const generateEducationalPaths = async (req, res) => {
    try {
        const { userId, targetCareer, currentSkills, learningPreferences, timeConstraints } = req.body;

        // Validation des données
        if (!userId || !targetCareer) {
            return res.status(400).json({
                success: false,
                message: 'userId et targetCareer sont requis'
            });
        }

        // Récupération du profil utilisateur
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Utilisateur non trouvé'
            });
        }

        // Analyse des compétences actuelles vs. cibles
        const skillGaps = await analyzeSkillGaps(user, targetCareer, currentSkills);

        // Génération des parcours éducatifs avec l'IA
        const educationalPaths = await generateEducationalPathRecommendations(
            user.profile,
            targetCareer,
            skillGaps
        );

        // Sauvegarde du parcours recommandé
        const newEducationalPath = new EducationalPath({
            userId,
            targetCareer,
            skillGaps,
            recommendedPath: educationalPaths,
            learningPreferences,
            timeConstraints,
            status: 'active',
            createdAt: new Date()
        });

        await newEducationalPath.save();

        res.status(200).json({
            success: true,
            data: {
                educationalPaths,
                skillGaps,
                estimatedDuration: calculateEstimatedDuration(educationalPaths),
                difficulty: assessPathDifficulty(educationalPaths),
                prerequisites: extractPrerequisites(educationalPaths)
            }
        });

    } catch (error) {
        console.error('Erreur lors de la génération des parcours éducatifs:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la génération des parcours éducatifs',
            error: error.message
        });
    }
};

/**
 * Recommande des compétences à développer
 * @route POST /api/ai/skill-recommendations
 */
const recommendSkillsToDevelop = async (req, res) => {
    try {
        const { userId, targetCareer, priorityLevel, timeHorizon } = req.body;

        if (!userId || !targetCareer) {
            return res.status(400).json({
                success: false,
                message: 'userId et targetCareer sont requis'
            });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Utilisateur non trouvé'
            });
        }

        // Analyse des compétences actuelles
        const currentSkills = user.skills || [];
        const skillGaps = await analyzeSkillGaps(user, targetCareer, currentSkills);

        // Filtrage par priorité et horizon temporel
        const prioritizedSkills = prioritizeSkills(skillGaps, priorityLevel, timeHorizon);

        // Recommandations avec ressources d'apprentissage
        const skillRecommendations = await Promise.all(
            prioritizedSkills.map(async (skill) => {
                const learningResources = await getLearningResourcesForSkill(skill.name);
                return {
                    skill: skill.name,
                    importance: skill.importance,
                    estimatedTime: skill.estimatedTime,
                    difficulty: skill.difficulty,
                    learningResources,
                    prerequisites: skill.prerequisites
                };
            })
        );

        res.status(200).json({
            success: true,
            data: {
                skillRecommendations,
                totalSkills: prioritizedSkills.length,
                estimatedTotalTime: calculateTotalTime(prioritizedSkills)
            }
        });

    } catch (error) {
        console.error('Erreur lors de la recommandation de compétences:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la recommandation de compétences',
            error: error.message
        });
    }
};

/**
 * Obtient des ressources d'apprentissage personnalisées
 * @route POST /api/ai/learning-resources
 */
const getPersonalizedLearningResources = async (req, res) => {
    try {
        const { userId, skillName, learningStyle, difficulty, format } = req.body;

        if (!userId || !skillName) {
            return res.status(400).json({
                success: false,
                message: 'userId et skillName sont requis'
            });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Utilisateur non trouvé'
            });
        }

        // Récupération des ressources d'apprentissage
        const learningResources = await getLearningResourcesForSkill(
            skillName,
            learningStyle,
            difficulty,
            format
        );

        // Personnalisation basée sur le profil utilisateur
        const personalizedResources = personalizeResources(
            learningResources,
            user.learningPreferences,
            user.skillLevel
        );

        res.status(200).json({
            success: true,
            data: {
                skillName,
                learningResources: personalizedResources,
                totalResources: personalizedResources.length,
                recommendedOrder: suggestLearningOrder(personalizedResources)
            }
        });

    } catch (error) {
        console.error('Erreur lors de la récupération des ressources:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des ressources d\'apprentissage',
            error: error.message
        });
    }
};

/**
 * Estime le temps de développement des compétences
 * @route POST /api/ai/skill-development-time
 */
const estimateSkillDevelopmentTime = async (req, res) => {
    try {
        const { userId, skills, learningIntensity, availableTime } = req.body;

        if (!userId || !skills || !Array.isArray(skills)) {
            return res.status(400).json({
                success: false,
                message: 'userId et skills (array) sont requis'
            });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Utilisateur non trouvé'
            });
        }

        // Estimation du temps pour chaque compétence
        const timeEstimates = await Promise.all(
            skills.map(async (skill) => {
                const estimate = await estimateSkillTime(
                    skill.name,
                    skill.currentLevel,
                    skill.targetLevel,
                    learningIntensity,
                    availableTime,
                    user.learningStyle
                );
                return {
                    skill: skill.name,
                    currentLevel: skill.currentLevel,
                    targetLevel: skill.targetLevel,
                    estimatedTime: estimate.totalTime,
                    weeklyHours: estimate.weeklyHours,
                    milestones: estimate.milestones
                };
            })
        );

        // Plan d'apprentissage global
        const learningPlan = createLearningPlan(timeEstimates, availableTime, learningIntensity);

        res.status(200).json({
            success: true,
            data: {
                timeEstimates,
                learningPlan,
                totalEstimatedTime: calculateTotalEstimatedTime(timeEstimates),
                recommendedSchedule: generateRecommendedSchedule(learningPlan)
            }
        });

    } catch (error) {
        console.error('Erreur lors de l\'estimation du temps:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de l\'estimation du temps de développement',
            error: error.message
        });
    }
};

// === FONCTIONS UTILITAIRES ===

/**
 * Analyse les lacunes de compétences
 */
const analyzeSkillGaps = async (user, targetCareer, currentSkills) => {
    try {
        // Utilisation de l'IA pour analyser les lacunes
        const skillGaps = await generateEducationalPathRecommendations(
            user.profile,
            targetCareer,
            currentSkills
        );

        return skillGaps.skillGaps || [];
    } catch (error) {
        console.error('Erreur lors de l\'analyse des lacunes:', error);
        return [];
    }
};

/**
 * Priorise les compétences selon l'importance et l'horizon temporel
 */
const prioritizeSkills = (skillGaps, priorityLevel = 'medium', timeHorizon = '6months') => {
    const priorityWeights = {
        high: 3,
        medium: 2,
        low: 1
    };

    const timeWeights = {
        '1month': 3,
        '3months': 2,
        '6months': 1,
        '1year': 0.5
    };

    return skillGaps
        .map(skill => ({
            ...skill,
            priorityScore: (priorityWeights[priorityLevel] || 2) * 
                          (timeWeights[timeHorizon] || 1) * 
                          (skill.importance || 1)
        }))
        .sort((a, b) => b.priorityScore - a.priorityScore);
};

/**
 * Récupère les ressources d'apprentissage pour une compétence
 */
const getLearningResourcesForSkill = async (skillName, learningStyle = 'visual', difficulty = 'beginner', format = 'all') => {
    // Simulation de ressources d'apprentissage
    const resourceTypes = {
        visual: ['vidéos', 'infographies', 'diagrammes'],
        auditory: ['podcasts', 'audio-cours', 'webinaires'],
        kinesthetic: ['exercices pratiques', 'projets', 'simulations'],
        reading: ['livres', 'articles', 'documentation']
    };

    const difficultyLevels = {
        beginner: ['tutoriels de base', 'introductions', 'concepts fondamentaux'],
        intermediate: ['cours avancés', 'projets pratiques', 'études de cas'],
        advanced: ['spécialisations', 'recherche', 'mentorat']
    };

    const formats = {
        video: ['cours vidéo', 'tutoriels', 'webinaires'],
        text: ['livres', 'articles', 'documentation'],
        interactive: ['exercices', 'quiz', 'projets'],
        all: ['cours vidéo', 'livres', 'exercices', 'webinaires']
    };

    return {
        skillName,
        resources: {
            types: resourceTypes[learningStyle] || resourceTypes.visual,
            difficulty: difficultyLevels[difficulty] || difficultyLevels.beginner,
            formats: formats[format] || formats.all
        },
        estimatedTime: '2-4 heures par semaine',
        difficulty: difficulty,
        prerequisites: []
    };
};

/**
 * Personnalise les ressources selon les préférences utilisateur
 */
const personalizeResources = (resources, userPreferences, userSkillLevel) => {
    // Logique de personnalisation basée sur les préférences
    return resources;
};

/**
 * Suggère un ordre d'apprentissage
 */
const suggestLearningOrder = (resources) => {
    // Logique de suggestion d'ordre
    return resources;
};

/**
 * Estime le temps de développement d'une compétence
 */
const estimateSkillTime = async (skillName, currentLevel, targetLevel, intensity, availableTime, learningStyle) => {
    const baseTime = {
        beginner: 40,
        intermediate: 60,
        advanced: 80
    };

    const intensityMultiplier = {
        low: 1.5,
        medium: 1.0,
        high: 0.7
    };

    const levelDifference = getLevelDifference(currentLevel, targetLevel);
    const baseTimeForSkill = baseTime[targetLevel] || 60;
    const adjustedTime = baseTimeForSkill * levelDifference * (intensityMultiplier[intensity] || 1.0);

    return {
        totalTime: Math.round(adjustedTime),
        weeklyHours: Math.round(adjustedTime / 8), // 8 semaines par défaut
        milestones: generateMilestones(skillName, currentLevel, targetLevel, adjustedTime)
    };
};

/**
 * Calcule la différence de niveau
 */
const getLevelDifference = (current, target) => {
    const levels = ['beginner', 'intermediate', 'advanced'];
    const currentIndex = levels.indexOf(current) || 0;
    const targetIndex = levels.indexOf(target) || 1;
    return Math.max(1, targetIndex - currentIndex);
};

/**
 * Génère des jalons d'apprentissage
 */
const generateMilestones = (skillName, currentLevel, targetLevel, totalTime) => {
    const milestones = [];
    const weeks = Math.ceil(totalTime / 8);

    for (let i = 1; i <= weeks; i++) {
        milestones.push({
            week: i,
            objective: `Maîtriser ${skillName} niveau ${i === weeks ? targetLevel : 'intermédiaire'}`,
            estimatedHours: Math.round(totalTime / weeks)
        });
    }

    return milestones;
};

/**
 * Crée un plan d'apprentissage global
 */
const createLearningPlan = (timeEstimates, availableTime, intensity) => {
    const totalTime = timeEstimates.reduce((sum, skill) => sum + skill.estimatedTime, 0);
    const weeklyHours = Math.round(totalTime / 8);

    return {
        totalSkills: timeEstimates.length,
        totalEstimatedTime: totalTime,
        weeklyHours,
        weeklySchedule: generateWeeklySchedule(timeEstimates, availableTime, intensity),
        milestones: timeEstimates.flatMap(skill => skill.milestones)
    };
};

/**
 * Génère un planning hebdomadaire
 */
const generateWeeklySchedule = (timeEstimates, availableTime, intensity) => {
    // Logique de génération de planning
    return timeEstimates.map(skill => ({
        skill: skill.skill,
        weeklyHours: skill.weeklyHours,
        days: ['lundi', 'mercredi', 'vendredi']
    }));
};

/**
 * Calcule le temps total estimé
 */
const calculateTotalEstimatedTime = (timeEstimates) => {
    return timeEstimates.reduce((sum, skill) => sum + skill.estimatedTime, 0);
};

/**
 * Génère un planning recommandé
 */
const generateRecommendedSchedule = (learningPlan) => {
    // Logique de génération de planning recommandé
    return learningPlan;
};

/**
 * Calcule la durée estimée d'un parcours
 */
const calculateEstimatedDuration = (educationalPaths) => {
    // Logique de calcul de durée
    return '6-12 mois';
};

/**
 * Évalue la difficulté d'un parcours
 */
const assessPathDifficulty = (educationalPaths) => {
    // Logique d'évaluation de difficulté
    return 'intermédiaire';
};

/**
 * Extrait les prérequis d'un parcours
 */
const extractPrerequisites = (educationalPaths) => {
    // Logique d'extraction des prérequis
    return ['compétences de base', 'connaissances générales'];
};

module.exports = {
    generateEducationalPaths,
    recommendSkillsToDevelop,
    getPersonalizedLearningResources,
    estimateSkillDevelopmentTime
};
