# OrienTrack Backend API

Backend Node.js/Express pour l'application OrienTrack - Orientation professionnelle assistée par IA.

## 🚀 Technologies

- **Node.js** - Runtime JavaScript
- **Express.js** - Framework web
- **MongoDB** - Base de données NoSQL
- **Mongoose** - ODM pour MongoDB
- **JWT** - Authentification
- **OpenAI API** - Intelligence artificielle
- **Google OAuth** - Authentification sociale
- **bcryptjs** - Hachage des mots de passe

## 📋 Prérequis

- Node.js (v16 ou supérieur)
- MongoDB (local ou Atlas)
- Compte OpenAI (pour l'API)
- Compte Google Cloud (pour OAuth)

## 🔧 Installation

1. **Cloner le projet**
```bash
cd backend
```

2. **Installer les dépendances**
```bash
npm install
```

3. **Configurer les variables d'environnement**
```bash
# Copier le fichier de configuration
cp config.env.example config.env

# Éditer config.env avec vos clés API
```

4. **Variables d'environnement requises**
```env
# Server
PORT=5000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb://localhost:27017/orientrack

# JWT
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=7d

# OpenAI
OPENAI_API_KEY=your_openai_api_key_here

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here

# CORS
CORS_ORIGIN=http://localhost:3000
```

## 🏃‍♂️ Démarrage

**Mode développement (avec nodemon)**
```bash
npm run dev
```

**Mode production**
```bash
npm start
```

Le serveur démarre sur `http://localhost:5000`

## 📚 API Endpoints

### Authentification
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion
- `POST /api/auth/google` - Connexion Google OAuth
- `GET /api/auth/me` - Profil utilisateur connecté

### Utilisateurs
- `GET /api/users/profile` - Obtenir le profil
- `PUT /api/users/profile` - Mettre à jour le profil

### Tests d'orientation
- `GET /api/test/questions` - Obtenir les questions
- `POST /api/test/submit` - Soumettre les réponses

### Métiers
- `GET /api/jobs` - Liste des métiers
- `GET /api/jobs/:id` - Détails d'un métier
- `GET /api/jobs/favorites` - Métiers favoris

## 🗂️ Structure du projet

```
backend/
├── controllers/          # Contrôleurs des routes
│   ├── authController.js
│   ├── userController.js
│   ├── testController.js
│   └── jobController.js
├── middleware/           # Middlewares
│   └── auth.js
├── models/              # Modèles MongoDB
│   └── User.js
├── utils/               # Utilitaires
│   └── jwtUtils.js
├── server.js            # Point d'entrée
├── config.env           # Variables d'environnement
└── package.json
```

## 🔐 Authentification

L'API utilise JWT pour l'authentification. Incluez le token dans le header :
```
Authorization: Bearer <your_jwt_token>
```

## 🤖 Intégration OpenAI

L'API OpenAI est utilisée pour :
- Générer des questions de test dynamiques
- Analyser les réponses des utilisateurs
- Générer des recommandations personnalisées

## 📝 Prochaines étapes

- [ ] Modèles pour les tests et résultats
- [ ] Intégration complète OpenAI
- [ ] Système de favoris
- [ ] Parcours recommandés
- [ ] Tests unitaires
- [ ] Documentation Swagger

## 🐛 Débogage

**Vérifier la santé de l'API**
```bash
curl http://localhost:5000/api/health
```

**Logs de développement**
```bash
npm run dev
```

## 📄 Licence

ISC 