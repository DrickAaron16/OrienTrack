const express = require('express');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Base de données des métiers (en attendant l'intégration OpenAI)
const jobsDatabase = [
  {
    id: 1,
    title: "Développeur Full Stack",
    description: "Crée des applications web complètes avec frontend et backend",
    competences: ["JavaScript", "React", "Node.js", "MongoDB", "Git"],
    niveauEtude: "Bac+3 en Informatique",
    formations: ["Licence Informatique", "Bootcamp Développement Web", "Formation continue"],
    evolutions: ["Lead Developer", "Architecte Logiciel", "Tech Lead"],
    lienFormation: "https://www.openclassrooms.com/fr/paths/185-developpeur-web",
    salaire: "35k-60k€",
    secteur: "Technologie"
  },
  {
    id: 2,
    title: "Data Scientist",
    description: "Analyse des données massives pour extraire des insights",
    competences: ["Python", "Machine Learning", "SQL", "Statistiques", "R"],
    niveauEtude: "Bac+5 en Data Science",
    formations: ["Master Data Science", "Formation spécialisée IA", "Certifications"],
    evolutions: ["Lead Data Scientist", "Chief Data Officer", "Expert IA"],
    lienFormation: "https://www.datacamp.com/career-tracks/data-scientist-with-python",
    salaire: "45k-80k€",
    secteur: "Technologie"
  },
  {
    id: 3,
    title: "UX/UI Designer",
    description: "Conçoit des expériences utilisateur intuitives et esthétiques",
    competences: ["Figma", "Adobe Creative Suite", "Design Thinking", "Prototypage", "Recherche utilisateur"],
    niveauEtude: "Bac+3 en Design",
    formations: ["École de Design", "Formation UX/UI", "Certifications"],
    evolutions: ["Senior Designer", "Design Manager", "Directeur Créatif"],
    lienFormation: "https://www.interaction-design.org/courses",
    salaire: "30k-65k€",
    secteur: "Design"
  },
  {
    id: 4,
    title: "Chef de Projet Digital",
    description: "Gère des projets digitaux de A à Z",
    competences: ["Gestion de projet", "Agile", "Communication", "Stratégie digitale", "Outils de gestion"],
    niveauEtude: "Bac+3 en Management",
    formations: ["Master Management", "Certification PMP", "Formation Agile"],
    evolutions: ["Directeur de Projet", "Product Owner", "Scrum Master"],
    lienFormation: "https://www.pmi.org/certifications/project-management-pmp",
    salaire: "40k-70k€",
    secteur: "Management"
  },
  {
    id: 5,
    title: "Marketing Digital",
    description: "Développe des stratégies marketing sur les canaux digitaux",
    competences: ["Google Ads", "Facebook Ads", "SEO", "Content Marketing", "Analytics"],
    niveauEtude: "Bac+3 en Marketing",
    formations: ["Master Marketing Digital", "Certifications Google", "Formation continue"],
    evolutions: ["Directeur Marketing", "Growth Hacker", "Consultant"],
    lienFormation: "https://skillshop.exceedlms.com/student/catalog/list?category_ids=1",
    salaire: "35k-60k€",
    secteur: "Marketing"
  },
  {
    id: 6,
    title: "Psychologue",
    description: "Accompagne les personnes dans leur développement personnel",
    competences: ["Écoute active", "Empathie", "Thérapies cognitives", "Communication", "Éthique"],
    niveauEtude: "Master en Psychologie",
    formations: ["Master Psychologie", "Formation continue", "Spécialisations"],
    evolutions: ["Psychologue clinicien", "Psychothérapeute", "Chercheur"],
    lienFormation: "https://www.psychologue.fr/formation/",
    salaire: "25k-50k€",
    secteur: "Santé"
  },
  {
    id: 7,
    title: "Infirmier/Infirmière",
    description: "Soigne et accompagne les patients dans leur parcours de santé",
    competences: ["Soins infirmiers", "Empathie", "Rigueur", "Travail d'équipe", "Gestion du stress"],
    niveauEtude: "Bac+3 en Soins Infirmiers",
    formations: ["IFSI", "Spécialisations", "Formation continue"],
    evolutions: ["Infirmier spécialisé", "Cadre de santé", "Formateur"],
    lienFormation: "https://www.ifsi.fr/",
    salaire: "20k-45k€",
    secteur: "Santé"
  },
  {
    id: 8,
    title: "Enseignant",
    description: "Transmet le savoir et accompagne les élèves dans leur apprentissage",
    competences: ["Pédagogie", "Patience", "Communication", "Organisation", "Adaptabilité"],
    niveauEtude: "Master MEEF",
    formations: ["Master MEEF", "Concours enseignant", "Formation continue"],
    evolutions: ["Professeur principal", "Directeur d'établissement", "Formateur"],
    lienFormation: "https://www.devenirenseignant.gouv.fr/",
    salaire: "20k-45k€",
    secteur: "Éducation"
  }
];

// @route   GET /api/jobs
// @desc    Obtenir la liste des métiers
// @access  Private
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { search, secteur, niveau } = req.query;
    
    let filteredJobs = [...jobsDatabase];

    // Filtrage par recherche
    if (search) {
      filteredJobs = filteredJobs.filter(job => 
        job.title.toLowerCase().includes(search.toLowerCase()) ||
        job.description.toLowerCase().includes(search.toLowerCase()) ||
        job.competences.some(comp => comp.toLowerCase().includes(search.toLowerCase()))
      );
    }

    // Filtrage par secteur
    if (secteur) {
      filteredJobs = filteredJobs.filter(job => 
        job.secteur.toLowerCase() === secteur.toLowerCase()
      );
    }

    // Filtrage par niveau d'étude
    if (niveau) {
      filteredJobs = filteredJobs.filter(job => 
        job.niveauEtude.toLowerCase().includes(niveau.toLowerCase())
      );
    }

    res.json({
      success: true,
      jobs: filteredJobs,
      total: filteredJobs.length
    });
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({
      error: 'Erreur lors de la récupération des métiers',
      message: error.message
    });
  }
});

// @route   GET /api/jobs/:id
// @desc    Obtenir les détails d'un métier
// @access  Private
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const jobId = parseInt(req.params.id);
    const job = jobsDatabase.find(job => job.id === jobId);

    if (!job) {
      return res.status(404).json({
        error: 'Métier non trouvé',
        message: 'Le métier demandé n\'existe pas'
      });
    }

    res.json({
      success: true,
      job: job
    });
  } catch (error) {
    console.error('Get job details error:', error);
    res.status(500).json({
      error: 'Erreur lors de la récupération des détails du métier',
      message: error.message
    });
  }
});

// @route   GET /api/jobs/favorites
// @desc    Obtenir les métiers favoris de l'utilisateur
// @access  Private
router.get('/favorites', authenticateToken, async (req, res) => {
  try {
    // Pour l'instant, retourner une liste vide
    // À implémenter avec une vraie base de données
    res.json({
      success: true,
      favorites: [],
      message: 'Fonctionnalité à implémenter'
    });
  } catch (error) {
    console.error('Get favorites error:', error);
    res.status(500).json({
      error: 'Erreur lors de la récupération des favoris',
      message: error.message
    });
  }
});

// @route   POST /api/jobs/:id/favorite
// @desc    Ajouter un métier aux favoris
// @access  Private
router.post('/:id/favorite', authenticateToken, async (req, res) => {
  try {
    const jobId = parseInt(req.params.id);
    const job = jobsDatabase.find(job => job.id === jobId);

    if (!job) {
      return res.status(404).json({
        error: 'Métier non trouvé',
        message: 'Le métier demandé n\'existe pas'
      });
    }

    // À implémenter avec une vraie base de données
    res.json({
      success: true,
      message: 'Métier ajouté aux favoris',
      job: job
    });
  } catch (error) {
    console.error('Add favorite error:', error);
    res.status(500).json({
      error: 'Erreur lors de l\'ajout aux favoris',
      message: error.message
    });
  }
});

// @route   DELETE /api/jobs/:id/favorite
// @desc    Retirer un métier des favoris
// @access  Private
router.delete('/:id/favorite', authenticateToken, async (req, res) => {
  try {
    const jobId = parseInt(req.params.id);
    
    // À implémenter avec une vraie base de données
    res.json({
      success: true,
      message: 'Métier retiré des favoris'
    });
  } catch (error) {
    console.error('Remove favorite error:', error);
    res.status(500).json({
      error: 'Erreur lors du retrait des favoris',
      message: error.message
    });
  }
});

module.exports = router; 