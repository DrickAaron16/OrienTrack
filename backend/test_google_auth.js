const { OAuth2Client } = require('google-auth-library');
require('dotenv').config({ path: './config.env' });

console.log('🔍 Test de la configuration Google OAuth');
console.log('=====================================');

// Vérifier les variables d'environnement
console.log('\n📋 Variables d\'environnement:');
console.log('GOOGLE_CLIENT_ID:', process.env.GOOGLE_CLIENT_ID ? '✅ Configuré' : '❌ Manquant');
console.log('GOOGLE_CLIENT_SECRET:', process.env.GOOGLE_CLIENT_SECRET ? '✅ Configuré' : '❌ Manquant');

// Tester la création du client OAuth
try {
  const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
  console.log('\n✅ Client OAuth2 créé avec succès');
  
  // Vérifier que le CLIENT_ID est valide
  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_ID.includes('.apps.googleusercontent.com')) {
    console.log('✅ Format du CLIENT_ID valide');
  } else {
    console.log('❌ Format du CLIENT_ID invalide');
  }
  
} catch (error) {
  console.log('\n❌ Erreur lors de la création du client OAuth2:', error.message);
}

// Test de connexion à l'API Google
console.log('\n🌐 Test de connexion à l\'API Google...');

const testGoogleConnection = async () => {
  try {
    const response = await fetch('https://www.googleapis.com/oauth2/v1/certs');
    if (response.ok) {
      console.log('✅ Connexion à l\'API Google réussie');
    } else {
      console.log('❌ Erreur de connexion à l\'API Google:', response.status);
    }
  } catch (error) {
    console.log('❌ Erreur réseau:', error.message);
  }
};

testGoogleConnection();

console.log('\n📝 Recommandations:');
console.log('1. Vérifiez que GOOGLE_CLIENT_ID est correct dans config.env');
console.log('2. Assurez-vous que l\'API Google+ est activée dans Google Cloud Console');
console.log('3. Vérifiez que le projet Google Cloud est bien configuré');
console.log('4. Testez avec un token ID valide pour vérifier la vérification');
