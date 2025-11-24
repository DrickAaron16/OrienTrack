const mongoose = require('mongoose');

const careerSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Le titre du métier est requis'],
    trim: true,
    maxlength: [100, 'Le titre ne peut pas dépasser 100 caractères']
  },
  description: {
    type: String,
    required: [true, 'La description du métier est requise'],
    trim: true,
    maxlength: [2000, 'La description ne peut pas dépasser 2000 caractères']
  },
  shortDescription: {
    type: String,
    required: [true, 'La description courte est requise'],
    trim: true,
    maxlength: [200, 'La description courte ne peut pas dépasser 200 caractères']
  },
  category: {
    type: String,
    required: [true, 'La catégorie est requise'],
    enum: [
      'Technologie',
      'Santé',
      'Éducation',
      'Finance',
      'Marketing',
      'Design',
      'Ingénierie',
      'Commerce',
      'Art',
      'Sciences',
      'Autre'
    ]
  },
  subcategory: {
    type: String,
    trim: true,
    maxlength: [50, 'La sous-catégorie ne peut pas dépasser 50 caractères']
  },
  requiredSkills: [{
    skill: {
      type: String,
      required: true,
      trim: true
    },
    level: {
      type: String,
      enum: ['Débutant', 'Intermédiaire', 'Avancé', 'Expert'],
      default: 'Débutant'
    }
  }],
  recommendedSkills: [{
    skill: {
      type: String,
      required: true,
      trim: true
    },
    level: {
      type: String,
      enum: ['Débutant', 'Intermédiaire', 'Avancé', 'Expert'],
      default: 'Débutant'
    }
  }],
  education: {
    minimumLevel: {
      type: String,
      enum: ['BAC', 'BAC+2', 'BAC+3', 'BAC+5', 'Doctorat', 'Autre'],
      required: true
    },
    recommendedFields: [{
      type: String,
      trim: true
    }],
    certifications: [{
      type: String,
      trim: true
    }]
  },
  experience: {
    entryLevel: {
      type: String,
      enum: ['Aucune', '0-1 an', '1-3 ans', '3-5 ans', '5+ ans'],
      default: 'Aucune'
    },
    careerProgression: [{
      level: {
        type: String,
        required: true,
        trim: true
      },
      yearsOfExperience: {
        type: Number,
        required: true,
        min: 0
      },
      responsibilities: [{
        type: String,
        trim: true
      }]
    }]
  },
  salary: {
    entryLevel: {
      min: {
        type: Number,
        min: 0
      },
      max: {
        type: Number,
        min: 0
      },
      currency: {
        type: String,
        default: 'EUR'
      }
    },
    experienced: {
      min: {
        type: Number,
        min: 0
      },
      max: {
        type: Number,
        min: 0
      },
      currency: {
        type: String,
        default: 'EUR'
      }
    }
  },
  workEnvironment: {
    type: String,
    enum: ['Bureau', 'Terrain', 'Laboratoire', 'Usine', 'École', 'Hôpital', 'Boutique', 'Télétravail', 'Hybride', 'Autre'],
    required: true
  },
  workSchedule: {
    type: String,
    enum: ['Temps plein', 'Temps partiel', 'Flexible', 'Travail de nuit', 'Travail de weekend', 'Autre'],
    default: 'Temps plein'
  },
  jobOutlook: {
    type: String,
    enum: ['En croissance', 'Stable', 'En déclin', 'Variable'],
    required: true
  },
  growthRate: {
    type: Number,
    min: -100,
    max: 100,
    description: 'Taux de croissance en pourcentage sur 10 ans'
  },
  companies: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    type: {
      type: String,
      enum: ['Startup', 'PME', 'Grande entreprise', 'Organisation publique', 'ONG'],
      default: 'PME'
    }
  }],
  locations: [{
    city: {
      type: String,
      trim: true
    },
    country: {
      type: String,
      trim: true
    },
    remote: {
      type: Boolean,
      default: false
    }
  }],
  benefits: [{
    type: String,
    trim: true
  }],
  challenges: [{
    type: String,
    trim: true
  }],
  dailyTasks: [{
    type: String,
    trim: true
  }],
  tools: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      enum: ['Logiciel', 'Matériel', 'Plateforme', 'Certification'],
      default: 'Logiciel'
    }
  }],
  relatedCareers: [{
    careerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Career'
    },
    relationship: {
      type: String,
      enum: ['Similaire', 'Évolution', 'Spécialisation', 'Alternative'],
      default: 'Similaire'
    }
  }],
  resources: {
    courses: [{
      title: {
        type: String,
        required: true,
        trim: true
      },
      url: {
        type: String,
        trim: true
      },
      platform: {
        type: String,
        trim: true
      },
      level: {
        type: String,
        enum: ['Débutant', 'Intermédiaire', 'Avancé'],
        default: 'Débutant'
      }
    }],
    books: [{
      title: {
        type: String,
        required: true,
        trim: true
      },
      author: {
        type: String,
        trim: true
      },
      isbn: {
        type: String,
        trim: true
      }
    }],
    websites: [{
      name: {
        type: String,
        required: true,
        trim: true
      },
      url: {
        type: String,
        required: true,
        trim: true
      },
      description: {
        type: String,
        trim: true
      }
    }]
  },
  tags: [{
    type: String,
    trim: true
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  lastModifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  views: {
    type: Number,
    default: 0
  },
  favorites: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Index pour améliorer les performances
careerSchema.index({ title: 'text', description: 'text', category: 1 });
careerSchema.index({ isActive: 1 });
careerSchema.index({ category: 1, subcategory: 1 });
careerSchema.index({ 'education.minimumLevel': 1 });
careerSchema.index({ jobOutlook: 1 });
careerSchema.index({ tags: 1 });

// Méthode statique pour rechercher des carrières
careerSchema.statics.searchCareers = function(query, filters = {}) {
  const searchQuery = {};
  
  // Recherche textuelle
  if (query) {
    searchQuery.$text = { $search: query };
  }
  
  // Filtres
  if (filters.category) {
    searchQuery.category = filters.category;
  }
  
  if (filters.subcategory) {
    searchQuery.subcategory = filters.subcategory;
  }
  
  if (filters.educationLevel) {
    searchQuery['education.minimumLevel'] = filters.educationLevel;
  }
  
  if (filters.jobOutlook) {
    searchQuery.jobOutlook = filters.jobOutlook;
  }
  
  if (filters.isActive !== undefined) {
    searchQuery.isActive = filters.isActive;
  }
  
  return this.find(searchQuery)
    .sort({ score: { $meta: 'textScore' }, title: 1 })
    .populate('createdBy', 'firstName lastName email')
    .populate('lastModifiedBy', 'firstName lastName email');
};

// Méthode d'instance pour incrémenter les vues
careerSchema.methods.incrementViews = function() {
  this.views += 1;
  return this.save();
};

// Méthode d'instance pour incrémenter les favoris
careerSchema.methods.incrementFavorites = function() {
  this.favorites += 1;
  return this.save();
};

// Méthode d'instance pour décrémenter les favoris
careerSchema.methods.decrementFavorites = function() {
  if (this.favorites > 0) {
    this.favorites -= 1;
  }
  return this.save();
};

// Méthode statique pour obtenir les statistiques des carrières
careerSchema.statics.getStats = function() {
  return this.aggregate([
    {
      $group: {
        _id: null,
        totalCareers: { $sum: 1 },
        activeCareers: { $sum: { $cond: ['$isActive', 1, 0] } },
        totalViews: { $sum: '$views' },
        totalFavorites: { $sum: '$favorites' }
      }
    }
  ]);
};

// Méthode statique pour obtenir les carrières par catégorie
careerSchema.statics.getCareersByCategory = function() {
  return this.aggregate([
    {
      $group: {
        _id: '$category',
        count: { $sum: 1 },
        avgViews: { $avg: '$views' },
        avgFavorites: { $avg: '$favorites' }
      }
    },
    {
      $sort: { count: -1 }
    }
  ]);
};

module.exports = mongoose.model('Career', careerSchema);
