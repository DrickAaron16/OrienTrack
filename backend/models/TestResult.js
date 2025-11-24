const mongoose = require('mongoose');

const testResultSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  answers: [{
    questionId: {
      type: Number,
      required: true
    },
    answer: {
      type: String,
      required: true
    },
    category: {
      type: String
    }
  }],
  analysis: {
    // Structure flexible pour l'analyse IA
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  aiGenerated: {
    type: Boolean,
    default: false
  },
  completedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index pour optimiser les requêtes
testResultSchema.index({ userId: 1, completedAt: -1 });

// Méthode statique pour obtenir les derniers résultats d'un utilisateur
testResultSchema.statics.getLatestByUserId = function(userId) {
  return this.findOne({ userId }).sort({ completedAt: -1 });
};

// Méthode statique pour obtenir tous les résultats d'un utilisateur
testResultSchema.statics.getAllByUserId = function(userId) {
  return this.find({ userId }).sort({ completedAt: -1 });
};

module.exports = mongoose.model('TestResult', testResultSchema); 