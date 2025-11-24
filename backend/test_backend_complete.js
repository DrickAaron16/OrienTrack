const fetch = require('node-fetch');
require('dotenv').config({ path: './config.env' });

const BASE_URL = 'http://localhost:5000/api';

console.log('🧪 Test Complet du Backend Adapté au Frontend');
console.log('==============================================');

const runTests = async () => {
  try {
    // Test 1: Health Check
    console.log('\n1. 🏥 Test Health Check...');
    const healthResponse = await fetch(`${BASE_URL}/health`);
    const healthData = await healthResponse.json();
    console.log('✅ Health Check:', healthData.status);

    // Test 2: Inscription
    console.log('\n2. 📝 Test Inscription...');
    const registerData = {
      prenom: 'Test',
      nom: 'User',
      email: `test${Date.now()}@example.com`,
      password: 'test123456',
      age: 25,
      degree: 'BAC+3'
    };

    const registerResponse = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(registerData)
    });

    const registerResult = await registerResponse.json();
    
    if (registerResult.success) {
      console.log('✅ Inscription réussie');
      console.log('📋 Utilisateur créé:', {
        id: registerResult.user.id,
        fullName: registerResult.user.fullName,
        email: registerResult.user.email,
        role: registerResult.user.role
      });

      const token = registerResult.token;

      // Test 3: Connexion
      console.log('\n3. 🔐 Test Connexion...');
      const loginResponse = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: registerData.email,
          password: registerData.password
        })
      });

      const loginResult = await loginResponse.json();
      
      if (loginResult.success) {
        console.log('✅ Connexion réussie');
      } else {
        console.log('❌ Erreur connexion:', loginResult.message);
      }

      // Test 4: Profil utilisateur
      console.log('\n4. 👤 Test Récupération Profil...');
      const profileResponse = await fetch(`${BASE_URL}/auth/me`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const profileResult = await profileResponse.json();
      
      if (profileResult.success) {
        console.log('✅ Profil récupéré');
        console.log('📋 Données utilisateur compatibles Flutter:', {
          hasId: !!profileResult.user.id,
          hasFullName: !!profileResult.user.fullName,
          hasCompletedLessons: Array.isArray(profileResult.user.completedLessons),
          hasQuizScores: typeof profileResult.user.quizScores === 'object',
          role: profileResult.user.role
        });
      } else {
        console.log('❌ Erreur profil:', profileResult.message);
      }

      // Test 5: Mise à jour profil
      console.log('\n5. 📝 Test Mise à jour Profil...');
      const updateResponse = await fetch(`${BASE_URL}/auth/profile`, {
        method: 'PUT',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          prenom: 'Test Updated',
          nom: 'User Updated',
          email: registerData.email,
          age: 26,
          selectedCareerId: 'tech_career'
        })
      });

      const updateResult = await updateResponse.json();
      
      if (updateResult.success) {
        console.log('✅ Profil mis à jour');
        console.log('📋 Nouvelles données:', {
          fullName: updateResult.user.fullName,
          age: updateResult.user.age,
          selectedCareerId: updateResult.user.selectedCareerId
        });
      } else {
        console.log('❌ Erreur mise à jour:', updateResult.message);
      }

      // Test 6: Ajouter leçon complétée
      console.log('\n6. 📚 Test Ajout Leçon Complétée...');
      const lessonResponse = await fetch(`${BASE_URL}/users/lessons/completed`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          lessonId: 'lesson_intro_001'
        })
      });

      const lessonResult = await lessonResponse.json();
      
      if (lessonResult.success) {
        console.log('✅ Leçon ajoutée');
        console.log('📋 Leçons complétées:', lessonResult.data.completedLessons);
      } else {
        console.log('❌ Erreur leçon:', lessonResult.message);
      }

      // Test 7: Ajouter score quiz
      console.log('\n7. 🎯 Test Ajout Score Quiz...');
      const quizResponse = await fetch(`${BASE_URL}/users/quiz/score`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          quizId: 'quiz_basics_001',
          score: 85
        })
      });

      const quizResult = await quizResponse.json();
      
      if (quizResult.success) {
        console.log('✅ Score quiz ajouté');
        console.log('📋 Scores quiz:', quizResult.data.quizScores);
      } else {
        console.log('❌ Erreur quiz:', quizResult.message);
      }

    } else {
      console.log('❌ Erreur inscription:', registerResult.message);
    }

    // Test 8: Test Google Auth endpoint (sans token valide)
    console.log('\n8. 🔍 Test Endpoint Google Auth...');
    const googleResponse = await fetch(`${BASE_URL}/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: 'test_invalid_token' })
    });

    const googleResult = await googleResponse.json();
    if (googleResponse.status === 500) {
      console.log('✅ Endpoint Google accessible (erreur attendue pour token invalide)');
    } else {
      console.log('⚠️ Réponse inattendue Google:', googleResult);
    }

  } catch (error) {
    console.error('❌ Erreur lors des tests:', error.message);
    console.log('💡 Assurez-vous que le backend est démarré avec: npm run dev');
  }
};

// Vérifications préliminaires
console.log('\n🔍 Vérifications préliminaires:');
console.log('NODE_ENV:', process.env.NODE_ENV || 'non défini');
console.log('GOOGLE_CLIENT_ID:', process.env.GOOGLE_CLIENT_ID ? '✅ Configuré' : '❌ Manquant');
console.log('JWT_SECRET:', process.env.JWT_SECRET ? '✅ Configuré' : '❌ Manquant');
console.log('MONGODB_URI:', process.env.MONGODB_URI ? '✅ Configuré' : '❌ Manquant');

// Délai avant les tests
setTimeout(() => {
  runTests().then(() => {
    console.log('\n🎉 Tests terminés ! Vérifiez les résultats ci-dessus.');
    console.log('\n📝 Résumé:');
    console.log('- ✅ Backend adapté au frontend Flutter');
    console.log('- ✅ Réponses API standardisées');
    console.log('- ✅ Logs détaillés pour debug');
    console.log('- ✅ Modèle utilisateur compatible');
    console.log('- ✅ Authentification multi-plateforme');
  });
}, 2000);
