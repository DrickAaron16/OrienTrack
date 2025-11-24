const mongoose = require('mongoose');

const careerRecommendationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'L\'ID utilisateur est requis']
  },
  careerId: {
    type: String,
    required: [true, 'L\'ID de la carrière est requis']
  },
  careerName: {
    type: String,
    required: [true, 'Le nom de la carrière est requis']
  },
  matchScore: {
    type: Number,
    required: [true, 'Le score de correspondance est requis'],
    min: [0, 'Le score minimum est 0'],
    max: [1, 'Le score maximum est 1']
  },
  reasoning: {
    type: String,
    required: [true, 'Le raisonnement de l\'IA est requis'],
    maxlength: [1000, 'Le raisonnement ne peut pas dépasser 1000 caractères']
  },
  matchingSkills: [{
    type: String
  }],
  missingSkills: [{
    type: String
  }],
  skillGaps: {
    type: Map,
    of: Number
  },
  marketTrend: {
    type: String,
    required: [true, 'La tendance du marché est requise'],
    enum: ['growing', 'stable', 'declining']
  },
  salaryPotential: {
    type: Number,
    required: [true, 'Le potentiel salarial est requis'],
    min: [0, 'Le potentiel minimum est 0'],
    max: [1, 'Le potentiel maximum est 1']
  },
  difficulty: {
    type: String,
    required: [true, 'La difficulté est requise'],
    enum: ['easy', 'moderate', 'challenging']
  },
  alternativeCareers: [{
    type: String
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Index pour améliorer les performances des requêtes
careerRecommendationSchema.index({ userId: 1, createdAt: -1 });
careerRecommendationSchema.index({ careerId: 1 });
careerRecommendationSchema.index({ matchScore: -1 });

// Middleware pour mettre à jour updatedAt
careerRecommendationSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('CareerRecommendation', careerRecommendationSchema);
