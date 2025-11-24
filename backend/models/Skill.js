const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Le nom de la compétence est requis'],
    trim: true,
    maxlength: [100, 'Le nom ne peut pas dépasser 100 caractères']
  },
  category: {
    type: String,
    required: [true, 'La catégorie est requise'],
    enum: ['technical', 'soft', 'language', 'business', 'creative', 'analytical']
  },
  description: {
    type: String,
    required: [true, 'La description est requise'],
    maxlength: [500, 'La description ne peut pas dépasser 500 caractères']
  },
  level: {
    type: Number,
    required: [true, 'Le niveau est requis'],
    min: [1, 'Le niveau minimum est 1'],
    max: [5, 'Le niveau maximum est 5']
  },
  type: {
    type: String,
    required: [true, 'Le type est requis'],
    enum: ['technical', 'soft', 'language']
  },
  isCertified: {
    type: Boolean,
    default: false
  },
  certificationDate: {
    type: Date,
    default: null
  },
  certificationProvider: {
    type: String,
    default: null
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

// Middleware pour mettre à jour updatedAt
skillSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Skill', skillSchema);
