const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');

// Contrôleurs d'IA
const AICareerRecommendationController = require('../controllers/aiCareerRecommendationController');
const AIAdaptiveQuizController = require('../controllers/aiAdaptiveQuizController');
const AICoachController = require('../controllers/aiCoachController');
const AIMarketTrendsController = require('../controllers/aiMarketTrendsController');
const AIEducationalPathController = require('../controllers/aiEducationalPathController');
const AISkillAnalysisController = require('../controllers/aiSkillAnalysisController');

// Middleware d'authentification pour toutes les routes
router.use(authenticateToken);

// === MOTEUR DE RECOMMANDATION DE CARRIÈRES (RF-015) ===
router.post('/career-recommendations', AICareerRecommendationController.generateRecommendations);
router.post('/skill-gap-analysis', AICareerRecommendationController.analyzeSkillGaps);
router.get('/career-recommendations/:userId/history', AICareerRecommendationController.getRecommendationHistory);
router.put('/career-recommendations/:userId/preferences', AICareerRecommendationController.updateRecommendationPreferences);

// === MOTEUR DE RECOMMANDATION DE PARCOURS ÉDUCATIFS & COMPÉTENCES (RF-016) ===
router.post('/educational-paths', AIEducationalPathController.generateEducationalPaths);
router.post('/skill-recommendations', AIEducationalPathController.recommendSkillsToDevelop);
router.post('/learning-resources', AIEducationalPathController.getPersonalizedLearningResources);
router.post('/skill-development-time', AIEducationalPathController.estimateSkillDevelopmentTime);

// === SYSTÈME DE Q&A ADAPTATIF (RF-019) ===
router.post('/adaptive-questions', AIAdaptiveQuizController.generateAdaptiveQuestions);
router.post('/analyze-answers', AIAdaptiveQuizController.analyzeAnswersAndAdjustDifficulty);
router.post('/reinforcement-exercises', AIAdaptiveQuizController.generateReinforcementExercises);
router.get('/skill-profile/:userId', AIAdaptiveQuizController.getAdaptiveSkillProfile);
router.put('/recommended-difficulty', AIAdaptiveQuizController.updateRecommendedDifficulty);

// === COACH DE CARRIÈRE VIRTUEL (NLP) (RF-022) ===
router.post('/coach/chat', AICoachController.sendMessageToCoach);
router.get('/coach/conversations/:userId', AICoachController.getConversationHistory);
router.post('/coach/career-interview', AICoachController.startCareerInterview);
router.post('/coach/interview-question', AICoachController.getNextInterviewQuestion);
router.post('/coach/finish-interview', AICoachController.finishCareerInterview);
router.get('/coach/advice/:userId', AICoachController.getPersonalizedAdvice);

// === PRÉVISIONS DE TENDANCES FUTURES (RF-026) ===
router.get('/market-trends', AIMarketTrendsController.getMarketTrends);
router.post('/predict-emerging-careers', AIMarketTrendsController.predictEmergingCareers);
router.post('/analyze-career-trend-impact', AIMarketTrendsController.analyzeCareerTrendImpact);
router.post('/future-opportunities', AIMarketTrendsController.getFutureOpportunities);
router.put('/trend-preferences/:userId', AIMarketTrendsController.updateTrendPreferences);
router.get('/trend-alerts/:userId', AIMarketTrendsController.getTrendAlerts);

// === ANALYSE DES COMPÉTENCES ET DES LACUNES (RF-013 & RF-014) ===
router.post('/skill-analysis/comprehensive', AISkillAnalysisController.comprehensiveSkillAnalysis);
router.post('/skill-analysis/gap-report', AISkillAnalysisController.generateSkillGapReport);
router.post('/skill-analysis/action-plan', AISkillAnalysisController.generateActionPlan);
router.get('/skill-analysis/profile/:userId', AISkillAnalysisController.getSkillProfile);
router.post('/skill-analysis/assessment', AISkillAnalysisController.assessSkillLevel);

module.exports = router;
