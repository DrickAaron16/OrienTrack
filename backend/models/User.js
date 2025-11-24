const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  // Ajoute dans le schéma
facebookId: {
  type: String,
  unique: true,
  sparse: true,
  default: null
},
appleId: {
  type: String,
  unique: true,
  sparse: true,
  default: null
},
whatsappId: {
  type: String,
  unique: true,
  sparse: true,
  default: null
},
  firstName: {
    type: String,
    required: [true, 'Le prénom est requis'],
    trim: true,
    maxlength: [50, 'Le prénom ne peut pas dépasser 50 caractères']
  },
  lastName: {
    type: String,
    required: [true, 'Le nom est requis'],
    trim: true,
    maxlength: [50, 'Le nom ne peut pas dépasser 50 caractères']
  },
  email: {
    type: String,
    required: [true, 'L\'email est requis'],
    unique: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Veuillez entrer un email valide']
  },
  password: {
    type: String,
    required: [true, 'Le mot de passe est requis'],
    minlength: [6, 'Le mot de passe doit contenir au moins 6 caractères'],
    select: false // Ne pas inclure le mot de passe dans les requêtes par défaut
  },
  googleId: {
    type: String,
    unique: true,
    sparse: true // Permet les valeurs null/undefined
  },
  avatar: {
    type: String,
    default: null
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date,
    default: Date.now
  },
  phoneNumber: {
    type: String,
    default: null
  },
  profilePicture: {
    type: String,
    default: null
  },
  currentPosition: {
    type: String,
    default: null
  },
  company: {
    type: String,
    default: null
  },
  industry: {
    type: String,
    default: null
  },
  yearsOfExperience: {
    type: Number,
    min: [0, 'L\'expérience ne peut pas être négative'],
    default: null
  },
  educationLevel: {
    type: String,
    enum: ['', 'BAC', 'BAC+2', 'BAC+3', 'BAC+5', 'Doctorat', 'Autre'],
    default: ''
  },
  fieldOfStudy: {
    type: String,
    default: null
  },
  university: {
    type: String,
    default: null
  },
  graduationYear: {
    type: Number,
    min: [1950, 'L\'année de diplôme doit être après 1950'],
    max: [new Date().getFullYear() + 5, 'L\'année de diplôme ne peut pas être dans le futur'],
    default: null
  },
  skills: {
    type: [String],
    default: []
  },
  interests: {
    type: [String],
    default: []
  },
  location: {
    type: String,
    default: null
  },
  linkedinProfile: {
    type: String,
    default: null
  },
  githubProfile: {
    type: String,
    default: null
  },
  portfolio: {
    type: String,
    default: null
  },
  selectedCareerId: {
    type: String,
    default: ''
  },
  completedLessons: [{
    type: String
  }],
  quizScores: {
    type: Map,
    of: Number,
    default: new Map()
  },
  preferences: {
    notifications: {
      type: Boolean,
      default: true
    },
    language: {
      type: String,
      default: 'fr'
    }
  },
  favorites: [{
    title: {
      type: String,
      required: true
    },
    description: {
      type: String,
      default: ''
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true // Ajoute automatiquement createdAt et updatedAt
});

// Index pour améliorer les performances
userSchema.index({ email: 1 });
userSchema.index({ googleId: 1 });
userSchema.index({ facebookId: 1 });
userSchema.index({ appleId: 1 });
userSchema.index({ whatsappId: 1 });
userSchema.index({ isActive: 1 });
userSchema.index({ role: 1 });
userSchema.index({ lastLogin: -1 });

// Middleware pre-save pour hasher le mot de passe
userSchema.pre('save', async function(next) {
  // Ne hasher le mot de passe que s'il a été modifié
  if (!this.isModified('password')) return next();
  
  try {
    // Hasher le mot de passe avec un salt de 12
    this.password = await bcrypt.hash(this.password, 12);
    next();
  } catch (error) {
    next(error);
  }
});

// Méthode pour comparer les mots de passe
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Méthode pour obtenir les informations publiques de l'utilisateur
userSchema.methods.getPublicProfile = function() {
  const userObject = this.toObject();
  delete userObject.password;
  
  // Adapter pour le frontend Flutter
  return {
    id: userObject._id.toString(),
    fullName: `${userObject.firstName} ${userObject.lastName}`,
    firstName: userObject.firstName,
    lastName: userObject.lastName,
    email: userObject.email,
    phoneNumber: userObject.phoneNumber,
    profilePicture: userObject.profilePicture,
    currentPosition: userObject.currentPosition,
    company: userObject.company,
    industry: userObject.industry,
    yearsOfExperience: userObject.yearsOfExperience,
    educationLevel: userObject.educationLevel,
    fieldOfStudy: userObject.fieldOfStudy,
    university: userObject.university,
    graduationYear: userObject.graduationYear,
    skills: userObject.skills || [],
    interests: userObject.interests || [],
    location: userObject.location,
    linkedinProfile: userObject.linkedinProfile,
    githubProfile: userObject.githubProfile,
    portfolio: userObject.portfolio,
    selectedCareerId: userObject.selectedCareerId || '',
    completedLessons: userObject.completedLessons || [],
    quizScores: userObject.quizScores || {},
    role: userObject.role === 'admin' ? 'admin' : 'student',
    avatar: userObject.avatar,
    googleId: userObject.googleId,
    facebookId: userObject.facebookId,
    appleId: userObject.appleId,
    whatsappId: userObject.whatsappId,
    isActive: userObject.isActive,
    lastLogin: userObject.lastLogin,
    preferences: userObject.preferences,
    favorites: userObject.favorites,
    createdAt: userObject.createdAt,
    updatedAt: userObject.updatedAt
  };
};

// Méthode statique pour trouver un utilisateur par email
userSchema.statics.findByEmail = function(email) {
  return this.findOne({ email: email.toLowerCase() });
};

// Méthode statique pour trouver un utilisateur par Google ID
userSchema.statics.findByGoogleId = function(googleId) {
  return this.findOne({ googleId });
};

// Méthode statique pour trouver un utilisateur par Facebook ID
userSchema.statics.findByFacebookId = function(facebookId) {
  return this.findOne({ facebookId });
};

// Méthode statique pour trouver un utilisateur par Apple ID
userSchema.statics.findByAppleId = function(appleId) {
  return this.findOne({ appleId });
};

// Méthode statique pour trouver un utilisateur par WhatsApp ID
userSchema.statics.findByWhatsappId = function(whatsappId) {
  return this.findOne({ whatsappId });
};

// Méthode statique pour obtenir les statistiques des utilisateurs
userSchema.statics.getStats = function() {
  return this.aggregate([
    {
      $group: {
        _id: null,
        totalUsers: { $sum: 1 },
        activeUsers: { $sum: { $cond: ['$isActive', 1, 0] } },
        googleUsers: { $sum: { $cond: [{ $ne: ['$googleId', null] }, 1, 0] } },
        facebookUsers: { $sum: { $cond: [{ $ne: ['$facebookId', null] }, 1, 0] } },
        appleUsers: { $sum: { $cond: [{ $ne: ['$appleId', null] }, 1, 0] } }
      }
    }
  ]);
};

// Méthode d'instance pour ajouter une leçon complétée
userSchema.methods.addCompletedLesson = function(lessonId) {
  if (!this.completedLessons.includes(lessonId)) {
    this.completedLessons.push(lessonId);
  }
  return this.save();
};

// Méthode d'instance pour ajouter un score de quiz
userSchema.methods.addQuizScore = function(quizId, score) {
  this.quizScores.set(quizId, score);
  return this.save();
};

// Méthode d'instance pour ajouter aux favoris
userSchema.methods.addToFavorites = function(title, description = '') {
  const favorite = {
    title,
    description,
    addedAt: new Date()
  };
  this.favorites.push(favorite);
  return this.save();
};

// Méthode d'instance pour supprimer des favoris
userSchema.methods.removeFromFavorites = function(favoriteId) {
  this.favorites.id(favoriteId).remove();
  return this.save();
};

// Méthode d'instance pour vérifier si un utilisateur est un nouvel utilisateur
userSchema.methods.isNewUser = function() {
  const now = new Date();
  const daysSinceCreation = (now - this.createdAt) / (1000 * 60 * 60 * 24);
  return daysSinceCreation <= 7; // Nouveau si créé il y a moins de 7 jours
};

// Méthode d'instance pour obtenir le type d'authentification
userSchema.methods.getAuthType = function() {
  if (this.googleId) return 'google';
  if (this.facebookId) return 'facebook';
  if (this.appleId) return 'apple';
  if (this.whatsappId) return 'whatsapp';
  return 'email';
};

module.exports = mongoose.model('User', userSchema); 