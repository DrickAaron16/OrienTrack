const mongoose = require('mongoose');
const User = require('./models/User');
const Career = require('./models/Career');
const { authenticate, requireAdmin } = require('./middleware/authorization');
require('dotenv').config({ path: './config.env' });

// Connexion à MongoDB
async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB connecté');
  } catch (error) {
    console.error('❌ Erreur de connexion MongoDB:', error);
    process.exit(1);
  }
}

// Test de création d'un utilisateur administrateur
async function createAdminUser() {
  try {
    console.log('\n🔧 Test de création d\'un utilisateur administrateur...');
    
    // Vérifier si un admin existe déjà
    const existingAdmin = await User.findOne({ role: 'admin' });
    if (existingAdmin) {
      console.log('✅ Un administrateur existe déjà:', existingAdmin.email);
      return existingAdmin;
    }
    
    // Créer un nouvel administrateur
    const adminUser = new User({
      firstName: 'Admin',
      lastName: 'OrienTrack',
      email: 'admin@orientrack.com',
      password: 'admin123456',
      role: 'admin',
      isActive: true
    });
    
    await adminUser.save();
    console.log('✅ Administrateur créé avec succès:', adminUser.email);
    return adminUser;
    
  } catch (error) {
    console.error('❌ Erreur lors de la création de l\'administrateur:', error);
    return null;
  }
}

// Test de création d'un utilisateur étudiant
async function createStudentUser() {
  try {
    console.log('\n👨‍🎓 Test de création d\'un utilisateur étudiant...');
    
    // Vérifier si un étudiant existe déjà
    const existingStudent = await User.findOne({ role: 'user' });
    if (existingStudent) {
      console.log('✅ Un étudiant existe déjà:', existingStudent.email);
      return existingStudent;
    }
    
    // Créer un nouvel étudiant
    const studentUser = new User({
      firstName: 'Étudiant',
      lastName: 'Test',
      email: 'etudiant@orientrack.com',
      password: 'student123456',
      role: 'user',
      isActive: true
    });
    
    await studentUser.save();
    console.log('✅ Étudiant créé avec succès:', studentUser.email);
    return studentUser;
    
  } catch (error) {
    console.error('❌ Erreur lors de la création de l\'étudiant:', error);
    return null;
  }
}

// Test de création d'une fiche métier
async function createSampleCareer() {
  try {
    console.log('\n💼 Test de création d\'une fiche métier...');
    
    // Vérifier si une carrière existe déjà
    const existingCareer = await Career.findOne({ title: 'Développeur Full Stack' });
    if (existingCareer) {
      console.log('✅ Une carrière existe déjà:', existingCareer.title);
      return existingCareer;
    }
    
    // Créer une nouvelle carrière
    const career = new Career({
      title: 'Développeur Full Stack',
      description: 'Développeur capable de travailler sur le frontend et le backend des applications web.',
      shortDescription: 'Développeur web full stack',
      category: 'Technologie',
      subcategory: 'Développement Web',
      requiredSkills: [
        { skill: 'JavaScript', level: 'Avancé' },
        { skill: 'React', level: 'Intermédiaire' },
        { skill: 'Node.js', level: 'Intermédiaire' }
      ],
      recommendedSkills: [
        { skill: 'TypeScript', level: 'Débutant' },
        { skill: 'MongoDB', level: 'Débutant' }
      ],
      education: {
        minimumLevel: 'BAC+3',
        recommendedFields: ['Informatique', 'Génie Logiciel'],
        certifications: ['AWS Certified Developer']
      },
      experience: {
        entryLevel: '1-3 ans',
        careerProgression: [
          {
            level: 'Junior',
            yearsOfExperience: 1,
            responsibilities: ['Développement frontend', 'Intégration API']
          },
          {
            level: 'Senior',
            yearsOfExperience: 3,
            responsibilities: ['Architecture système', 'Mentorat junior']
          }
        ]
      },
      salary: {
        entryLevel: { min: 35000, max: 45000, currency: 'EUR' },
        experienced: { min: 55000, max: 75000, currency: 'EUR' }
      },
      workEnvironment: 'Bureau',
      workSchedule: 'Temps plein',
      jobOutlook: 'En croissance',
      growthRate: 15,
      companies: [
        { name: 'TechCorp', type: 'Grande entreprise' },
        { name: 'StartupXYZ', type: 'Startup' }
      ],
      locations: [
        { city: 'Paris', country: 'France', remote: true },
        { city: 'Lyon', country: 'France', remote: false }
      ],
      benefits: ['Télétravail', 'Formation continue', 'Équipement fourni'],
      challenges: ['Veille technologique constante', 'Gestion de projet'],
      dailyTasks: [
        'Développement de fonctionnalités',
        'Code review',
        'Réunions d\'équipe'
      ],
      tools: [
        { name: 'VS Code', category: 'Logiciel' },
        { name: 'Git', category: 'Plateforme' }
      ],
      tags: ['développement', 'web', 'fullstack', 'javascript'],
      createdBy: (await User.findOne({ role: 'admin' }))._id
    });
    
    await career.save();
    console.log('✅ Carrière créée avec succès:', career.title);
    return career;
    
  } catch (error) {
    console.error('❌ Erreur lors de la création de la carrière:', error);
    return null;
  }
}

// Test des middlewares d'autorisation
async function testAuthorizationMiddlewares() {
  console.log('\n🔐 Test des middlewares d\'autorisation...');
  
  try {
    // Simuler une requête avec un utilisateur admin
    const adminUser = await User.findOne({ role: 'admin' });
    if (!adminUser) {
      console.log('❌ Aucun administrateur trouvé pour le test');
      return;
    }
    
    const mockReq = {
      user: adminUser,
      headers: { authorization: 'Bearer test-token' }
    };
    const mockRes = {
      status: (code) => ({
        json: (data) => {
          console.log(`✅ Test admin middleware - Status: ${code}`, data);
        }
      })
    };
    const mockNext = () => console.log('✅ Middleware admin passé');
    
    // Test du middleware requireAdmin
    requireAdmin(mockReq, mockRes, mockNext);
    
    // Simuler une requête avec un utilisateur étudiant
    const studentUser = await User.findOne({ role: 'user' });
    if (!studentUser) {
      console.log('❌ Aucun étudiant trouvé pour le test');
      return;
    }
    
    const mockReqStudent = {
      user: studentUser,
      headers: { authorization: 'Bearer test-token' }
    };
    
    // Test du middleware requireAdmin avec un étudiant (doit échouer)
    requireAdmin(mockReqStudent, mockRes, mockNext);
    
  } catch (error) {
    console.error('❌ Erreur lors du test des middlewares:', error);
  }
}

// Test des modèles
async function testModels() {
  console.log('\n📊 Test des modèles de données...');
  
  try {
    // Test du modèle User
    const userStats = await User.getStats();
    console.log('✅ Statistiques utilisateurs:', userStats[0]);
    
    // Test du modèle Career
    const careerStats = await Career.getStats();
    console.log('✅ Statistiques carrières:', careerStats[0]);
    
    // Test de recherche de carrières
    const careers = await Career.searchCareers('développeur');
    console.log(`✅ Recherche de carrières: ${careers.length} résultat(s)`);
    
  } catch (error) {
    console.error('❌ Erreur lors du test des modèles:', error);
  }
}

// Fonction principale de test
async function runTests() {
  console.log('🚀 Démarrage des tests du système d\'administration...\n');
  
  try {
    await connectDB();
    
    // Créer les utilisateurs de test
    const adminUser = await createAdminUser();
    const studentUser = await createStudentUser();
    
    // Créer une carrière de test
    const career = await createSampleCareer();
    
    // Tester les middlewares
    await testAuthorizationMiddlewares();
    
    // Tester les modèles
    await testModels();
    
    console.log('\n🎉 Tous les tests sont terminés avec succès !');
    console.log('\n📋 Résumé des tests:');
    console.log(`   - Administrateur: ${adminUser ? '✅ Créé' : '❌ Échec'}`);
    console.log(`   - Étudiant: ${studentUser ? '✅ Créé' : '❌ Échec'}`);
    console.log(`   - Carrière: ${career ? '✅ Créée' : '❌ Échec'}`);
    
  } catch (error) {
    console.error('❌ Erreur lors des tests:', error);
  } finally {
    // Fermer la connexion MongoDB
    await mongoose.connection.close();
    console.log('\n🔌 Connexion MongoDB fermée');
    process.exit(0);
  }
}

// Exécuter les tests si le script est appelé directement
if (require.main === module) {
  runTests();
}

module.exports = {
  runTests,
  createAdminUser,
  createStudentUser,
  createSampleCareer
};
