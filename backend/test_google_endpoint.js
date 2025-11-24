const fetch = require('node-fetch');

const testGoogleEndpoint = async () => {
  try {
    console.log('🧪 Test de l\'endpoint Google Sign-In...');
    console.log('🌐 URL: http://localhost:5000/api/auth/google');
    
    const response = await fetch('http://localhost:5000/api/auth/google', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        idToken: 'invalid_test_token'
      })
    });
    
    const data = await response.json();
    console.log('📊 Réponse:', {
      status: response.status,
      statusText: response.statusText,
      data: data
    });
    
    if (response.status === 400) {
      console.log('✅ Endpoint accessible - Erreur attendue pour token invalide');
    } else if (response.status === 500) {
      console.log('⚠️ Endpoint accessible mais erreur serveur');
    } else {
      console.log('❓ Réponse inattendue');
    }
    
  } catch (error) {
    console.error('❌ Erreur de test:', error.message);
    console.log('💡 Vérifiez que le backend est démarré sur le port 5000');
  }
};

const testHealthEndpoint = async () => {
  try {
    console.log('\n🏥 Test de l\'endpoint health...');
    const response = await fetch('http://localhost:5000/api/health');
    const data = await response.json();
    console.log('📊 Health check:', {
      status: response.status,
      data: data
    });
  } catch (error) {
    console.error('❌ Erreur health check:', error.message);
  }
};

// Tests
testHealthEndpoint().then(() => {
  setTimeout(testGoogleEndpoint, 1000);
});
