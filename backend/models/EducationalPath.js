const mongoose = require('mongoose');

const pathStepSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Le titre de l\'étape est requis'],
    maxlength: [200, 'Le titre ne peut pas dépasser 200 caractères']
  },
  description: {
    type: String,
    required: [true, 'La description de l\'étape est requise'],
    maxlength: [1000, 'La description ne peut pas dépasser 1000 caractères']
  },
  type: {
    type: String,
    required: [true, 'Le type d\'étape est requis'],
    enum: ['course', 'certification', 'project', 'internship', 'workshop', 'mentorship']
  },
  duration: {
    type: Number,
    required: [true, 'La durée est requise'],
    min: [1, 'La durée minimum est 1 semaine']
  },
  cost: {
    type: Number,
    required: [true, 'Le coût est requis'],
    min: [0, 'Le coût minimum est 0']
  },
  resourceUrl: {
    type: String,
    default: null
  },
  skillsGained: [{
    type: String
  }],
  prerequisites: [{
    type: String
  }],
  order: {
    type: Number,
    required: [true, 'L\'ordre de l\'étape est requis']
  }
});

const educationalPathSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Le titre du parcours est requis'],
    maxlength: [200, 'Le titre ne peut pas dépasser 200 caractères']
  },
  description: {
    type: String,
    required: [true, 'La description du parcours est requise'],
    maxlength: [1000, 'La description ne peut pas dépasser 1000 caractères']
  },
  targetCareerId: {
    type: String,
    required: [true, 'L\'ID de la carrière cible est requis']
  },
  requiredSkills: [{
    type: String
  }],
  steps: [pathStepSchema],
  difficulty: {
    type: String,
    required: [true, 'La difficulté est requise'],
    enum: ['beginner', 'intermediate', 'advanced']
  },
  estimatedDuration: {
    type: Number,
    required: [true, 'La durée estimée est requise'],
    min: [1, 'La durée minimum est 1 semaine']
  },
  cost: {
    type: Number,
    required: [true, 'Le coût total est requis'],
    min: [0, 'Le coût minimum est 0']
  },
  provider: {
    type: String,
    required: [true, 'Le fournisseur est requis'],
    enum: ['internal', 'partner', 'external']
  },
  relevanceScore: {
    type: Number,
    required: [true, 'Le score de pertinence est requis'],
    min: [0, 'Le score minimum est 0'],
    max: [1, 'Le score maximum est 1']
  },
  prerequisites: [{
    type: String
  }],
  tags: [{
    type: String
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Index pour améliorer les performances
educationalPathSchema.index({ targetCareerId: 1, difficulty: 1 });
educationalPathSchema.index({ relevanceScore: -1 });
educationalPathSchema.index({ tags: 1 });

// Middleware pour mettre à jour updatedAt
educationalPathSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('EducationalPath', educationalPathSchema);
