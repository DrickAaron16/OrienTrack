const Career = require('../models/Career');
const User = require('../models/User');
const { logAdminAction } = require('../middleware/authorization');

/**
 * @desc    Obtenir toutes les carrières avec pagination et filtres
 * @route   GET /api/admin/careers
 * @access  Admin only
 */
const getAllCareers = async (req, res) => {
  try {
    logAdminAction('Consulter fiches métiers')(req, res, async () => {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const category = req.query.category;
      const subcategory = req.query.subcategory;
      const isActive = req.query.isActive;
      const search = req.query.search;
      
      // Construire la requête de filtrage
      const filter = {};
      
      if (category) filter.category = category;
      if (subcategory) filter.subcategory = subcategory;
      if (isActive !== undefined) filter.isActive = isActive === 'true';
      if (search) {
        filter.$or = [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { tags: { $in: [new RegExp(search, 'i')] } }
        ];
      }
      
      // Compter le total de carrières
      const totalCareers = await Career.countDocuments(filter);
      
      // Récupérer les carrières avec pagination
      const careers = await Career.find(filter)
        .populate('createdBy', 'firstName lastName email')
        .populate('lastModifiedBy', 'firstName lastName email')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit);
      
      const totalPages = Math.ceil(totalCareers / limit);
      
      res.status(200).json({
        success: true,
        data: {
          careers,
          pagination: {
            currentPage: page,
            totalPages,
            totalCareers,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1
          }
        }
      });
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des carrières:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des carrières',
      error: error.message
    });
  }
};

/**
 * @desc    Créer une nouvelle fiche métier
 * @route   POST /api/admin/careers
 * @access  Admin only
 */
const createCareer = async (req, res) => {
  try {
    logAdminAction('Ajouter fiche métier')(req, res, async () => {
      const careerData = {
        ...req.body,
        createdBy: req.user._id,
        lastModifiedBy: req.user._id
      };
      
      // Vérifier si une carrière avec le même titre existe déjà
      const existingCareer = await Career.findOne({ 
        title: { $regex: new RegExp(`^${req.body.title}$`, 'i') }
      });
      
      if (existingCareer) {
        return res.status(400).json({
          success: false,
          message: 'Une carrière avec ce titre existe déjà'
        });
      }
      
      // Créer la nouvelle carrière
      const newCareer = new Career(careerData);
      await newCareer.save();
      
      // Populate les références
      await newCareer.populate('createdBy', 'firstName lastName email');
      
      res.status(201).json({
        success: true,
        message: 'Fiche métier créée avec succès',
        data: newCareer
      });
    });
  } catch (error) {
    console.error('Erreur lors de la création de la carrière:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création de la carrière',
      error: error.message
    });
  }
};

/**
 * @desc    Obtenir une carrière par son ID
 * @route   GET /api/admin/careers/:id
 * @access  Admin only
 */
const getCareerById = async (req, res) => {
  try {
    logAdminAction('Consulter fiche métier')(req, res, async () => {
      const { id } = req.params;
      
      const career = await Career.findById(id)
        .populate('createdBy', 'firstName lastName email')
        .populate('lastModifiedBy', 'firstName lastName email')
        .populate('relatedCareers.careerId', 'title category');
      
      if (!career) {
        return res.status(404).json({
          success: false,
          message: 'Fiche métier non trouvée'
        });
      }
      
      res.status(200).json({
        success: true,
        data: career
      });
    });
  } catch (error) {
    console.error('Erreur lors de la récupération de la carrière:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération de la carrière',
      error: error.message
    });
  }
};

/**
 * @desc    Modifier une fiche métier existante
 * @route   PUT /api/admin/careers/:id
 * @access  Admin only
 */
const updateCareer = async (req, res) => {
  try {
    logAdminAction('Modifier fiche métier')(req, res, async () => {
      const { id } = req.params;
      
      // Vérifier que la carrière existe
      const existingCareer = await Career.findById(id);
      if (!existingCareer) {
        return res.status(404).json({
          success: false,
          message: 'Fiche métier non trouvée'
        });
      }
      
      // Vérifier si le titre est modifié et s'il n'existe pas déjà
      if (req.body.title && req.body.title !== existingCareer.title) {
        const duplicateCareer = await Career.findOne({ 
          title: { $regex: new RegExp(`^${req.body.title}$`, 'i') },
          _id: { $ne: id }
        });
        
        if (duplicateCareer) {
          return res.status(400).json({
            success: false,
            message: 'Une carrière avec ce titre existe déjà'
          });
        }
      }
      
      // Mettre à jour la carrière
      const updatedCareer = await Career.findByIdAndUpdate(
        id,
        {
          ...req.body,
          lastModifiedBy: req.user._id
        },
        { new: true, runValidators: true }
      ).populate('createdBy', 'firstName lastName email')
       .populate('lastModifiedBy', 'firstName lastName email');
      
      res.status(200).json({
        success: true,
        message: 'Fiche métier mise à jour avec succès',
        data: updatedCareer
      });
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour de la carrière:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour de la carrière',
      error: error.message
    });
  }
};

/**
 * @desc    Supprimer une fiche métier
 * @route   DELETE /api/admin/careers/:id
 * @access  Admin only
 */
const deleteCareer = async (req, res) => {
  try {
    logAdminAction('Supprimer fiche métier')(req, res, async () => {
      const { id } = req.params;
      
      // Vérifier que la carrière existe
      const career = await Career.findById(id);
      if (!career) {
        return res.status(404).json({
          success: false,
          message: 'Fiche métier non trouvée'
        });
      }
      
      // Vérifier si la carrière est référencée par d'autres carrières
      const referencedCareers = await Career.find({
        'relatedCareers.careerId': id
      });
      
      if (referencedCareers.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Impossible de supprimer cette carrière car elle est référencée par d\'autres carrières',
          referencedBy: referencedCareers.map(c => ({ id: c._id, title: c.title }))
        });
      }
      
      // Supprimer la carrière
      await Career.findByIdAndDelete(id);
      
      res.status(200).json({
        success: true,
        message: 'Fiche métier supprimée avec succès'
      });
    });
  } catch (error) {
    console.error('Erreur lors de la suppression de la carrière:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression de la carrière',
      error: error.message
    });
  }
};

/**
 * @desc    Activer une carrière
 * @route   PATCH /api/admin/careers/:id/activate
 * @access  Admin only
 */
const activateCareer = async (req, res) => {
  try {
    logAdminAction('Activer fiche métier')(req, res, async () => {
      const { id } = req.params;
      
      const career = await Career.findByIdAndUpdate(
        id,
        { isActive: true, lastModifiedBy: req.user._id },
        { new: true }
      ).populate('lastModifiedBy', 'firstName lastName email');
      
      if (!career) {
        return res.status(404).json({
          success: false,
          message: 'Fiche métier non trouvée'
        });
      }
      
      res.status(200).json({
        success: true,
        message: 'Fiche métier activée avec succès',
        data: career
      });
    });
  } catch (error) {
    console.error('Erreur lors de l\'activation de la carrière:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'activation de la carrière',
      error: error.message
    });
  }
};

/**
 * @desc    Désactiver une carrière
 * @route   PATCH /api/admin/careers/:id/deactivate
 * @access  Admin only
 */
const deactivateCareer = async (req, res) => {
  try {
    logAdminAction('Désactiver fiche métier')(req, res, async () => {
      const { id } = req.params;
      
      const career = await Career.findByIdAndUpdate(
        id,
        { isActive: false, lastModifiedBy: req.user._id },
        { new: true }
      ).populate('lastModifiedBy', 'firstName lastName email');
      
      if (!career) {
        return res.status(404).json({
          success: false,
          message: 'Fiche métier non trouvée'
        });
      }
      
      res.status(200).json({
        success: true,
        message: 'Fiche métier désactivée avec succès',
        data: career
      });
    });
  } catch (error) {
    console.error('Erreur lors de la désactivation de la carrière:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la désactivation de la carrière',
      error: error.message
    });
  }
};

/**
 * @desc    Obtenir les statistiques des carrières
 * @route   GET /api/admin/careers/stats
 * @access  Admin only
 */
const getCareerStats = async (req, res) => {
  try {
    logAdminAction('Voir statistiques carrières')(req, res, async () => {
      const stats = await Career.getStats();
      const careersByCategory = await Career.getCareersByCategory();
      
      res.status(200).json({
        success: true,
        data: {
          general: stats[0] || {},
          byCategory: careersByCategory
        }
      });
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques des carrières:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des statistiques',
      error: error.message
    });
  }
};

/**
 * @desc    Rechercher des carrières
 * @route   GET /api/admin/careers/search
 * @access  Admin only
 */
const searchCareers = async (req, res) => {
  try {
    logAdminAction('Rechercher carrières')(req, res, async () => {
      const { query, filters } = req.query;
      
      const careers = await Career.searchCareers(query, filters);
      
      res.status(200).json({
        success: true,
        data: careers
      });
    });
  } catch (error) {
    console.error('Erreur lors de la recherche des carrières:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la recherche des carrières',
      error: error.message
    });
  }
};

module.exports = {
  getAllCareers,
  createCareer,
  getCareerById,
  updateCareer,
  deleteCareer,
  activateCareer,
  deactivateCareer,
  getCareerStats,
  searchCareers
};
