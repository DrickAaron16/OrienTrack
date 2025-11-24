const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';
const TEST_USER_ID = '507f1f77bcf86cd799439011'; // ID de test

// Configuration pour les tests
const config = {
    headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer test_token_for_testing'
    }
};

/**
 * Tests des routes AI
 */
async function testAIRoutes() {
    console.log('🧪 Test des routes AI...\n');

    try {
        // === TEST 1: MOTEUR DE RECOMMANDATION DE CARRIÈRES (RF-015) ===
        console.log('📊 Test 1: Moteur de recommandation de carrières');
        
        const careerRecommendationData = {
            userId: TEST_USER_ID,
            userProfile: {
                interests: ['technologie', 'innovation'],
                skills: ['programmation', 'analyse'],
                experience: 'débutant'
            },
            marketData: {
                sector: 'tech',
                region: 'Europe'
            }
        };

        try {
            const response = await axios.post(
                `${BASE_URL}/ai/career-recommendations`,
                careerRecommendationData,
                config
            );
            console.log('✅ Recommandations de carrière:', response.status);
        } catch (error) {
            console.log('❌ Recommandations de carrière:', error.response?.status || error.message);
        }

        // === TEST 2: PARCOURS ÉDUCATIFS (RF-016) ===
        console.log('\n📚 Test 2: Parcours éducatifs');
        
        const educationalPathData = {
            userId: TEST_USER_ID,
            targetCareer: 'Développeur Full-Stack',
            currentSkills: ['HTML', 'CSS'],
            learningPreferences: 'visuel',
            timeConstraints: '6 mois'
        };

        try {
            const response = await axios.post(
                `${BASE_URL}/ai/educational-paths`,
                educationalPathData,
                config
            );
            console.log('✅ Parcours éducatifs:', response.status);
        } catch (error) {
            console.log('❌ Parcours éducatifs:', error.response?.status || error.message);
        }

        // === TEST 3: Q&A ADAPTATIF (RF-019) ===
        console.log('\n❓ Test 3: Q&A adaptatif');
        
        const adaptiveQuizData = {
            userId: TEST_USER_ID,
            category: 'programmation',
            difficulty: 'intermédiaire',
            userProfile: {
                skillLevel: 'débutant',
                learningStyle: 'pratique'
            },
            previousAnswers: []
        };

        try {
            const response = await axios.post(
                `${BASE_URL}/ai/adaptive-questions`,
                adaptiveQuizData,
                config
            );
            console.log('✅ Questions adaptatives:', response.status);
        } catch (error) {
            console.log('❌ Questions adaptatives:', error.response?.status || error.message);
        }

        // === TEST 4: COACH IA (RF-022) ===
        console.log('\n🤖 Test 4: Coach IA');
        
        const coachData = {
            userId: TEST_USER_ID,
            message: 'Comment puis-je améliorer mes compétences en programmation ?',
            context: 'débutant en développement web',
            userProfile: {
                experience: 'débutant',
                goals: 'devenir développeur full-stack'
            }
        };

        try {
            const response = await axios.post(
                `${BASE_URL}/ai/coach/chat`,
                coachData,
                config
            );
            console.log('✅ Coach IA:', response.status);
        } catch (error) {
            console.log('❌ Coach IA:', error.response?.status || error.message);
        }

        // === TEST 5: TENDANCES MARCHÉ (RF-026) ===
        console.log('\n📈 Test 5: Tendances marché');
        
        const marketTrendsData = {
            sector: 'technologie',
            region: 'Europe',
            timeHorizon: '2 ans'
        };

        try {
            const response = await axios.get(
                `${BASE_URL}/ai/market-trends`,
                { ...config, params: marketTrendsData }
            );
            console.log('✅ Tendances marché:', response.status);
        } catch (error) {
            console.log('❌ Tendances marché:', error.response?.status || error.message);
        }

        // === TEST 6: ANALYSE COMPÉTENCES (RF-013 & RF-014) ===
        console.log('\n🔍 Test 6: Analyse compétences');
        
        const skillAnalysisData = {
            userId: TEST_USER_ID,
            targetCareer: 'Développeur Full-Stack',
            currentSkills: ['HTML', 'CSS', 'JavaScript'],
            assessmentMethod: 'quiz'
        };

        try {
            const response = await axios.post(
                `${BASE_URL}/ai/skill-analysis/comprehensive`,
                skillAnalysisData,
                config
            );
            console.log('✅ Analyse compétences:', response.status);
        } catch (error) {
            console.log('❌ Analyse compétences:', error.response?.status || error.message);
        }

        console.log('\n🎯 Tests terminés !');

    } catch (error) {
        console.error('❌ Erreur générale:', error.message);
    }
}

/**
 * Test de santé de l'API
 */
async function testAPIHealth() {
    try {
        const response = await axios.get(`${BASE_URL}/health`);
        console.log('🏥 API Health:', response.status, response.data.status);
        return true;
    } catch (error) {
        console.log('❌ API non accessible:', error.message);
        return false;
    }
}

/**
 * Fonction principale
 */
async function main() {
    console.log('🚀 Démarrage des tests AI...\n');
    
    // Test de santé de l'API
    const isHealthy = await testAPIHealth();
    if (!isHealthy) {
        console.log('❌ Impossible de continuer les tests - API non accessible');
        return;
    }
    
    // Tests des routes AI
    await testAIRoutes();
    
    console.log('\n✨ Tests terminés !');
}

// Exécution si le fichier est appelé directement
if (require.main === module) {
    main().catch(console.error);
}

module.exports = { testAIRoutes, testAPIHealth };
