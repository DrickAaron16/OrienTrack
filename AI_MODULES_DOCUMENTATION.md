# 🚀 Modules AI - OrienTrack2

## 📋 Vue d'ensemble

Cette documentation décrit l'implémentation complète des modules AI selon le cahier des charges OrienTrack2. Tous les modules sont maintenant fonctionnels et intégrés dans l'API backend.

## 🏗️ Architecture des modules AI

### Structure des fichiers
```
backend/
├── routes/
│   └── ai.js                    # Routes centralisées pour tous les modules AI
├── controllers/
│   ├── aiCareerRecommendationController.js    # RF-015
│   ├── aiEducationalPathController.js         # RF-016
│   ├── aiAdaptiveQuizController.js            # RF-019
│   ├── aiCoachController.js                   # RF-022
│   ├── aiMarketTrendsController.js            # RF-026
│   └── aiSkillAnalysisController.js           # RF-013 & RF-014
└── utils/
    └── openaiUtils.js            # Fonctions AI centralisées
```

## 🔧 Modules implémentés

### 1. 🎯 Moteur de recommandation de carrières (RF-015)

**Contrôleur:** `aiCareerRecommendationController.js`

**Fonctionnalités:**
- Analyse des profils étudiants
- Comparaison avec les données du marché
- Propositions de carrières compatibles avec score
- Explications des recommandations

**Endpoints:**
```http
POST /api/ai/career-recommendations
POST /api/ai/skill-gap-analysis
GET  /api/ai/career-recommendations/:userId/history
PUT  /api/ai/career-recommendations/:userId/preferences
```

**Exemple d'utilisation:**
```javascript
const response = await fetch('/api/ai/career-recommendations', {
    method: 'POST',
    headers: { 'Authorization': 'Bearer token' },
    body: JSON.stringify({
        userId: 'user123',
        userProfile: {
            interests: ['technologie', 'innovation'],
            skills: ['programmation', 'analyse'],
            experience: 'débutant'
        },
        marketData: {
            sector: 'tech',
            region: 'Europe'
        }
    })
});
```

### 2. 📚 Moteur de recommandation de parcours éducatifs & compétences (RF-016)

**Contrôleur:** `aiEducationalPathController.js`

**Fonctionnalités:**
- Identification des compétences manquantes
- Recommandations de formation/leçons/certifications adaptées
- Classification par pertinence/accessibilité
- Estimation du temps de développement

**Endpoints:**
```http
POST /api/ai/educational-paths
POST /api/ai/skill-recommendations
POST /api/ai/learning-resources
POST /api/ai/skill-development-time
```

**Exemple d'utilisation:**
```javascript
const response = await fetch('/api/ai/educational-paths', {
    method: 'POST',
    headers: { 'Authorization': 'Bearer token' },
    body: JSON.stringify({
        userId: 'user123',
        targetCareer: 'Développeur Full-Stack',
        currentSkills: ['HTML', 'CSS'],
        learningPreferences: 'visuel',
        timeConstraints: '6 mois'
    })
});
```

### 3. ❓ Système de Q&A adaptatif (RF-019)

**Contrôleur:** `aiAdaptiveQuizController.js`

**Fonctionnalités:**
- Ajustement automatique de la difficulté
- Analyse des réponses pour identifier forces/faiblesses
- Propositions d'exercices/révisions ciblés
- Profil de compétences adaptatif

**Endpoints:**
```http
POST /api/ai/adaptive-questions
POST /api/ai/analyze-answers
POST /api/ai/reinforcement-exercises
GET  /api/ai/skill-profile/:userId
PUT  /api/ai/recommended-difficulty
```

**Exemple d'utilisation:**
```javascript
const response = await fetch('/api/ai/adaptive-questions', {
    method: 'POST',
    headers: { 'Authorization': 'Bearer token' },
    body: JSON.stringify({
        userId: 'user123',
        category: 'programmation',
        difficulty: 'intermédiaire',
        userProfile: {
            skillLevel: 'débutant',
            learningStyle: 'pratique'
        },
        previousAnswers: []
    })
});
```

### 4. 🤖 Coach de carrière virtuel (NLP) (RF-022)

**Contrôleur:** `aiCoachController.js`

**Fonctionnalités:**
- Questions en langage naturel
- Réponses personnalisées
- Simulation d'entretiens de carrière
- Conseils personnalisés

**Endpoints:**
```http
POST /api/ai/coach/chat
GET  /api/ai/coach/conversations/:userId
POST /api/ai/coach/career-interview
POST /api/ai/coach/interview-question
POST /api/ai/coach/finish-interview
GET  /api/ai/coach/advice/:userId
```

**Exemple d'utilisation:**
```javascript
const response = await fetch('/api/ai/coach/chat', {
    method: 'POST',
    headers: { 'Authorization': 'Bearer token' },
    body: JSON.stringify({
        userId: 'user123',
        message: 'Comment puis-je améliorer mes compétences en programmation ?',
        context: 'débutant en développement web',
        userProfile: {
            experience: 'débutant',
            goals: 'devenir développeur full-stack'
        }
    })
});
```

### 5. 📈 Prévisions de tendances futures (RF-026)

**Contrôleur:** `aiMarketTrendsController.js`

**Fonctionnalités:**
- Analyse des données de marché
- Prédiction des emplois émergents/déclinants
- Informations sur les opportunités futures
- Alertes personnalisées

**Endpoints:**
```http
GET  /api/ai/market-trends
POST /api/ai/predict-emerging-careers
POST /api/ai/analyze-career-trend-impact
POST /api/ai/future-opportunities
PUT  /api/ai/trend-preferences/:userId
GET  /api/ai/trend-alerts/:userId
```

**Exemple d'utilisation:**
```javascript
const response = await fetch('/api/ai/market-trends?sector=technologie&region=Europe&timeHorizon=2ans', {
    method: 'GET',
    headers: { 'Authorization': 'Bearer token' }
});
```

### 6. 🔍 Analyse des compétences et des lacunes (RF-013 & RF-014)

**Contrôleur:** `aiSkillAnalysisController.js`

**Fonctionnalités:**
- Évaluation automatique des compétences via Q&A
- Historique de formation
- Auto-évaluations
- Rapports avec forces, zones d'amélioration et plans d'action

**Endpoints:**
```http
POST /api/ai/skill-analysis/comprehensive
POST /api/ai/skill-analysis/gap-report
POST /api/ai/skill-analysis/action-plan
GET  /api/ai/skill-analysis/profile/:userId
POST /api/ai/skill-analysis/assessment
```

**Exemple d'utilisation:**
```javascript
const response = await fetch('/api/ai/skill-analysis/comprehensive', {
    method: 'POST',
    headers: { 'Authorization': 'Bearer token' },
    body: JSON.stringify({
        userId: 'user123',
        targetCareer: 'Développeur Full-Stack',
        currentSkills: ['HTML', 'CSS', 'JavaScript'],
        assessmentMethod: 'quiz'
    })
});
```

## 🛠️ Configuration et installation

### Prérequis
- Node.js 16+
- MongoDB
- Clé API OpenAI

### Variables d'environnement
```env
OPENAI_API_KEY=your_openai_api_key
MONGODB_URI=your_mongodb_connection_string
NODE_ENV=development
```

### Installation
```bash
cd backend
npm install
npm start
```

## 🧪 Tests

### Test des routes AI
```bash
cd backend
node test_ai_routes.js
```

### Test de santé de l'API
```bash
curl http://localhost:5000/api/health
```

## 🔐 Sécurité

- Toutes les routes AI sont protégées par le middleware `validateToken`
- Validation des données d'entrée
- Gestion des erreurs centralisée
- Rate limiting configurable

## 📱 Intégration Flutter

### Service AI dans Flutter
```dart
// Exemple d'utilisation du service AI
final aiService = AICareerRecommendationService();

try {
  final recommendations = await aiService.generateRecommendations(
    userProfile: userProfile,
    marketData: marketData,
  );
  
  // Traitement des recommandations
  print('Recommandations: ${recommendations.length}');
} catch (e) {
  print('Erreur: $e');
}
```

### Services disponibles
- `AICareerRecommendationService` - Recommandations de carrière
- `AIAdaptiveQuizService` - Quiz adaptatifs
- `AICoachService` - Coach virtuel
- `AIMarketTrendsService` - Tendances du marché
- `AIEducationalPathService` - Parcours éducatifs
- `AISkillAnalysisService` - Analyse des compétences

## 🚀 Déploiement

### Production
1. Configurer les variables d'environnement
2. Optimiser la base de données
3. Configurer le monitoring
4. Déployer avec PM2 ou Docker

### Docker
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

## 📊 Monitoring et logs

### Logs
- Logs des requêtes API
- Logs des erreurs
- Logs des performances AI

### Métriques
- Temps de réponse des modules AI
- Taux de succès des recommandations
- Utilisation des ressources OpenAI

## 🔄 Maintenance et mises à jour

### Mises à jour des modèles AI
- Vérification régulière des performances
- Ajustement des prompts OpenAI
- Optimisation des algorithmes

### Sauvegarde des données
- Sauvegarde automatique de la base de données
- Sauvegarde des configurations AI
- Versioning des modèles

## 📞 Support

Pour toute question ou problème :
1. Vérifier les logs de l'application
2. Consulter la documentation des erreurs
3. Tester les endpoints individuellement
4. Contacter l'équipe de développement

---

**Version:** 1.0.0  
**Dernière mise à jour:** Décembre 2024  
**Statut:** ✅ Implémentation complète
