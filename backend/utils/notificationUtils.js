const admin = require('firebase-admin');

// Initialisation du SDK Firebase Admin
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.applicationDefault(),
  });
}

/**
 * Envoie une notification push à un ou plusieurs tokens FCM
 * @param {string[]} tokens - Liste des tokens FCM des destinataires
 * @param {Object} notification - Objet { title, body }
 * @param {Object} [data] - Données personnalisées optionnelles
 */
async function sendPushNotification(tokens, notification, data = {}) {
  const message = {
    notification,
    data,
    tokens,
  };
  try {
    const response = await admin.messaging().sendMulticast(message);
    return response;
  } catch (error) {
    console.error('Erreur lors de l\'envoi de la notification FCM:', error);
    throw error;
  }
}

module.exports = { sendPushNotification };