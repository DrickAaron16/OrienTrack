const TestResult = require('../models/TestResult');
const User = require('../models/User');

exports.getUserResults = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const testResult = await TestResult.getLatestByUserId(userId);
    
    if (!testResult) {
      return res.status(404).json({
        success: false,
        message: 'Aucun résultat trouvé pour cet utilisateur'
      });
    }
    
    res.json({
      success: true,
      results: testResult.analysis
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des résultats',
      error: error.message
    });
  }
};

exports.getRecommendations = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const testResult = await TestResult.getLatestByUserId(userId);
    
    if (!testResult) {
      return res.status(404).json({
        success: false,
        message: 'Aucun résultat trouvé pour générer des recommandations'
      });
    }
    
    // Générer des recommandations personnalisées basées sur l'analyse
    const recommendations = generatePersonalizedRecommendations(testResult.analysis);
    
    res.json({
      success: true,
      recommendations
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la génération des recommandations',
      error: error.message
    });
  }
};

exports.addToFavorites = async (req, res) => {
  try {
    const { jobTitle, jobDescription } = req.body;
    const user = req.user; // Utiliser l'utilisateur authentifié
    
    console.log('🔍 DEBUG: addToFavorites appelé');
    console.log('🔍 DEBUG: jobTitle:', jobTitle);
    console.log('🔍 DEBUG: jobDescription:', jobDescription);
    console.log('🔍 DEBUG: user:', user._id);
    
    if (!jobTitle) {
      console.log('❌ DEBUG: Titre du métier manquant');
      return res.status(400).json({
        success: false,
        message: 'Titre du métier requis'
      });
    }
    
    // Mettre à jour l'utilisateur avec le nouveau favori
    if (!user.favorites) {
      user.favorites = [];
      console.log('🔍 DEBUG: Initialisation du tableau des favoris');
    }
    
    // Vérifier si le métier n'est pas déjà dans les favoris
    const existingFavorite = user.favorites.find(fav => fav.title === jobTitle);
    if (!existingFavorite) {
      user.favorites.push({
        title: jobTitle,
        description: jobDescription || '',
        addedAt: new Date()
      });
      
      console.log('🔍 DEBUG: Favori ajouté, nombre total:', user.favorites.length);
      await user.save();
    } else {
      console.log('🔍 DEBUG: Métier déjà dans les favoris');
    }
    
    res.json({
      success: true,
      message: 'Métier ajouté aux favoris',
      favorites: user.favorites
    });
    
  } catch (error) {
    console.log('❌ DEBUG: Erreur dans addToFavorites:', error.message);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'ajout aux favoris',
      error: error.message
    });
  }
};

exports.getUserFavorites = async (req, res) => {
  try {
    const user = req.user; // Utiliser l'utilisateur authentifié
    
    res.json({
      success: true,
      favorites: user.favorites || []
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des favoris',
      error: error.message
    });
  }
};

exports.removeFromFavorites = async (req, res) => {
  try {
    const { jobTitle } = req.body;
    const user = req.user; // Utiliser l'utilisateur authentifié
    
    if (!jobTitle) {
      return res.status(400).json({
        success: false,
        message: 'Titre du métier requis'
      });
    }
    
    if (!user.favorites) {
      return res.status(404).json({
        success: false,
        message: 'Aucun favori trouvé'
      });
    }
    
    // Retirer le métier des favoris
    const initialLength = user.favorites.length;
    user.favorites = user.favorites.filter(fav => fav.title !== jobTitle);
    
    if (user.favorites.length === initialLength) {
      return res.status(404).json({
        success: false,
        message: 'Métier non trouvé dans les favoris'
      });
    }
    
    await user.save();
    
    res.json({
      success: true,
      message: 'Métier retiré des favoris',
      favorites: user.favorites
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression des favoris',
      error: error.message
    });
  }
};

// Fonction pour générer des recommandations personnalisées
function generatePersonalizedRecommendations(analysis) {
  const { dominantCategory, skills, personalityTraits } = analysis;
  
  const recommendations = {
    jobs: [],
    courses: [],
    skills: []
  };
  
  // Recommandations de métiers basées sur la catégorie dominante
  switch (dominantCategory) {
    case 'analytical':
      recommendations.jobs = [
        {
          title: 'Data Analyst',
          description: 'Analyse des données pour prendre des décisions éclairées',
          match: '95%',
          skills: ['SQL', 'Python', 'Excel', 'Tableau'],
          salary: '35k-55k€'
        },
        {
          title: 'Ingénieur Logiciel',
          description: 'Développement d\'applications et systèmes informatiques',
          match: '88%',
          skills: ['Java', 'Python', 'JavaScript', 'Git'],
          salary: '40k-70k€'
        },
        {
          title: 'Scientifique des Données',
          description: 'Analyse avancée et modélisation prédictive',
          match: '85%',
          skills: ['Python', 'R', 'Machine Learning', 'Statistiques'],
          salary: '45k-75k€'
        }
      ];
      recommendations.courses = [
        'Formation Data Science',
        'Master en Informatique',
        'Certification Python'
      ];
      break;
      
    case 'creative':
      recommendations.jobs = [
        {
          title: 'Designer UX/UI',
          description: 'Conception d\'expériences utilisateur innovantes',
          match: '92%',
          skills: ['Figma', 'Adobe Creative Suite', 'Prototypage'],
          salary: '35k-60k€'
        },
        {
          title: 'Architecte',
          description: 'Conception de bâtiments et espaces créatifs',
          match: '90%',
          skills: ['AutoCAD', 'Revit', 'Design thinking'],
          salary: '40k-80k€'
        },
        {
          title: 'Marketing Digital',
          description: 'Stratégies marketing innovantes et créatives',
          match: '87%',
          skills: ['Réseaux sociaux', 'Google Ads', 'Content Marketing'],
          salary: '30k-55k€'
        }
      ];
      recommendations.courses = [
        'Formation Design Thinking',
        'Master en Design',
        'Certification Marketing Digital'
      ];
      break;
      
    case 'social':
      recommendations.jobs = [
        {
          title: 'Psychologue',
          description: 'Accompagnement et soutien psychologique',
          match: '94%',
          skills: ['Écoute active', 'Empathie', 'Thérapie'],
          salary: '35k-65k€'
        },
        {
          title: 'Infirmier',
          description: 'Soins et accompagnement des patients',
          match: '91%',
          skills: ['Soins', 'Empathie', 'Rigueur'],
          salary: '30k-50k€'
        },
        {
          title: 'Enseignant',
          description: 'Transmission du savoir aux nouvelles générations',
          match: '89%',
          skills: ['Pédagogie', 'Communication', 'Patience'],
          salary: '25k-45k€'
        }
      ];
      recommendations.courses = [
        'Master en Psychologie',
        'Formation en Soins Infirmiers',
        'Master MEEF'
      ];
      break;
      
    case 'leadership':
      recommendations.jobs = [
        {
          title: 'Manager',
          description: 'Direction d\'équipe et gestion de projets',
          match: '93%',
          skills: ['Leadership', 'Gestion d\'équipe', 'Communication'],
          salary: '45k-80k€'
        },
        {
          title: 'Entrepreneur',
          description: 'Création et développement d\'entreprise',
          match: '90%',
          skills: ['Vision', 'Résilience', 'Business'],
          salary: 'Variable'
        },
        {
          title: 'Consultant',
          description: 'Conseil aux entreprises et organisations',
          match: '88%',
          skills: ['Analyse', 'Communication', 'Expertise'],
          salary: '50k-90k€'
        }
      ];
      recommendations.courses = [
        'MBA',
        'Formation en Leadership',
        'Master en Management'
      ];
      break;
      
    default:
      recommendations.jobs = [
        {
          title: 'Développeur Full Stack',
          description: 'Développement web complet',
          match: '85%',
          skills: ['JavaScript', 'React', 'Node.js', 'SQL'],
          salary: '35k-65k€'
        }
      ];
  }
  
  // Recommandations de compétences à développer
  recommendations.skills = Object.entries(skills)
    .filter(([skill, level]) => level < 0.8)
    .map(([skill, level]) => ({
      name: skill,
      currentLevel: Math.round(level * 100),
      targetLevel: 80,
      resources: getSkillResources(skill)
    }));
  
  return recommendations;
}

function getSkillResources(skill) {
  const resources = {
    'Analyse': ['Cours de statistiques', 'Formation Excel avancé', 'Certification Data Analysis'],
    'Créativité': ['Cours de design thinking', 'Formation Adobe Creative Suite', 'Ateliers créatifs'],
    'Leadership': ['Formation en management', 'Cours de communication', 'Mentorat'],
    'Technique': ['Formation en programmation', 'Certifications IT', 'Projets pratiques'],
    'Social': ['Formation en communication', 'Cours de psychologie', 'Ateliers de développement personnel']
  };
  
  return resources[skill] || ['Formation générale', 'Pratique régulière', 'Mentorat'];
} 