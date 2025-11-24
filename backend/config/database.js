const mongoose = require('mongoose');

// Configuration de la connexion MongoDB
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    
    // Écouter les événements de connexion
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('⚠️  MongoDB disconnected');
    });

    // Gestion propre de la fermeture
    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      console.log('🔌 MongoDB connection closed through app termination');
      process.exit(0);
    });

  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    console.log('💡 Vérifiez que MongoDB est installé et démarré');
    console.log('💡 Ou configurez MongoDB Atlas dans config.env');
    process.exit(1);
  }
};

// Fonction pour vérifier l'état de la connexion
const isConnected = () => {
  return mongoose.connection.readyState === 1;
};

// Fonction pour obtenir les statistiques de la base de données
const getDBStats = async () => {
  try {
    if (!isConnected()) {
      return { error: 'Base de données non connectée' };
    }

    const stats = await mongoose.connection.db.stats();
    return {
      database: stats.db,
      collections: stats.collections,
      dataSize: stats.dataSize,
      storageSize: stats.storageSize,
      indexes: stats.indexes
    };
  } catch (error) {
    return { error: error.message };
  }
};

module.exports = {
  connectDB,
  isConnected,
  getDBStats
}; 