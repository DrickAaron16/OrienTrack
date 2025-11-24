const express = require('express');

console.log('🧪 Test d\'intégration des modules AI...\n');

try {
    // Test 1: Charger l'application principale
    console.log('📱 Test 1: Chargement de app.js');
    const app = require('./app.js');
    console.log('✅ App.js chargé avec succès');

    // Test 2: Vérifier les routes AI
    console.log('\n🔗 Test 2: Vérification des routes AI');
    const aiRoutes = require('./routes/ai');
    console.log('✅ Routes AI chargées avec succès');

    // Test 3: Vérifier les contrôleurs AI
    console.log('\n🎮 Test 3: Vérification des contrôleurs AI');
    
    const AICareerRecommendationController = require('./controllers/aiCareerRecommendationController');
    console.log('✅ AICareerRecommendationController chargé');
    
    const AIAdaptiveQuizController = require('./controllers/aiAdaptiveQuizController');
    console.log('✅ AIAdaptiveQuizController chargé');
    
    const AICoachController = require('./controllers/aiCoachController');
    console.log('✅ AICoachController chargé');
    
    const AIMarketTrendsController = require('./controllers/aiMarketTrendsController');
    console.log('✅ AIMarketTrendsController chargé');
    
    const AIEducationalPathController = require('./controllers/aiEducationalPathController');
    console.log('✅ AIEducationalPathController chargé');
    
    const AISkillAnalysisController = require('./controllers/aiSkillAnalysisController');
    console.log('✅ AISkillAnalysisController chargé');

    // Test 4: Vérifier les utilitaires OpenAI
    console.log('\n🤖 Test 4: Vérification des utilitaires OpenAI');
    const deepseekUtils = require('./utils/deepseekUtils');
    console.log('✅ Utilitaires DeepSeek chargés');

    // Test 5: Vérifier les modèles
    console.log('\n🗄️ Test 5: Vérification des modèles');
    
    const User = require('./models/User');
    console.log('✅ Modèle User chargé');
    
    const CareerRecommendation = require('./models/CareerRecommendation');
    console.log('✅ Modèle CareerRecommendation chargé');
    
    const EducationalPath = require('./models/EducationalPath');
    console.log('✅ Modèle EducationalPath chargé');
    
    const Skill = require('./models/Skill');
    console.log('✅ Modèle Skill chargé');
    
    const TestResult = require('./models/TestResult');
    console.log('✅ Modèle TestResult chargé');

    console.log('\n🎉 Tous les tests d\'intégration sont passés avec succès !');
    console.log('🚀 L\'application est prête à démarrer avec tous les modules AI.');

} catch (error) {
    console.error('\n❌ Erreur lors du test d\'intégration:', error.message);
    console.error('Stack trace:', error.stack);
    process.exit(1);
}
