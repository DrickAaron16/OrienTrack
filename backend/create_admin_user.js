const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
require('dotenv').config({ path: './config.env' });

async function createAdminUser() {
  try {
    // Connexion à MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connecté à MongoDB');

    // Supprimer l'ancien admin s'il existe
    const existingAdmin = await User.findOne({ email: 'admin@orientrack.com' });
    if (existingAdmin) {
      console.log('🗑️  Suppression de l\'ancien administrateur...');
      await User.findByIdAndDelete(existingAdmin._id);
      console.log('✅ Ancien administrateur supprimé');
    }

    // Créer le nouvel utilisateur administrateur
    console.log('👑 Création du nouvel administrateur...');
    
    const adminUser = new User({
      firstName: 'Admin',
      lastName: 'OrienTrack',
      email: 'admin@orientrack.com',
      password: 'admin123', // Sera automatiquement hashé par le middleware
      role: 'admin',
      isActive: true,
      emailVerified: true,
      createdAt: new Date(),
      lastLogin: new Date()
    });

    await adminUser.save();
    console.log('✅ Administrateur créé avec succès !');
    console.log('📧 Email: admin@orientrack.com');
    console.log('🔑 Mot de passe: admin123');
    console.log('👑 Rôle: admin');
    console.log('🆔 ID:', adminUser._id);

  } catch (error) {
    console.error('❌ Erreur lors de la création de l\'administrateur:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Déconnecté de MongoDB');
  }
}

createAdminUser();
