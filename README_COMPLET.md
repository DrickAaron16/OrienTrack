# OrienTrack - Application d'Orientation Professionnelle avec IA

## 🎯 Description

OrienTrack est une application mobile Flutter avec un backend Node.js qui aide les utilisateurs à découvrir leur orientation professionnelle grâce à des tests personnalisés et des recommandations basées sur l'IA.

## 🏗️ Architecture

- **Frontend**: Flutter (Dart)
- **Backend**: Node.js + Express
- **Base de données**: MongoDB
- **Authentification**: JWT + Google OAuth
- **IA**: OpenAI API (à configurer)

## 📋 Prérequis

### Logiciels requis
- [Node.js](https://nodejs.org/) (version 16 ou supérieure)
- [Flutter](https://flutter.dev/) (version 3.0 ou supérieure)
- [MongoDB](https://www.mongodb.com/) (local ou Atlas)

### Vérification des installations
```bash
node --version
npm --version
flutter --version
```

## 🚀 Installation et Configuration

### 1. Configuration de la Base de Données

#### Option A: MongoDB Local
1. Téléchargez et installez [MongoDB Community Server](https://www.mongodb.com/try/download/community)
2. Démarrez le service MongoDB
3. Créez une base de données nommée `orientrack`

#### Option B: MongoDB Atlas (Recommandé)
1. Créez un compte sur [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Créez un nouveau cluster (gratuit)
3. Obtenez votre URI de connexion
4. Modifiez `backend/config.env`:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/orientrack
```

### 2. Configuration du Backend

1. Naviguez vers le dossier backend:
```bash
cd backend
```

2. Installez les dépendances:
```bash
npm install
```

3. Configurez les variables d'environnement dans `config.env`:
```env
# Remplacez ces valeurs par vos propres clés
JWT_SECRET=votre_cle_secrete_jwt_ici
OPENAI_API_KEY=votre_cle_api_openai_ici
GOOGLE_CLIENT_ID=votre_client_id_google_ici
GOOGLE_CLIENT_SECRET=votre_client_secret_google_ici
```

### 3. Configuration du Frontend

1. Naviguez vers le dossier Flutter:
```bash
cd orien_track_app
```

2. Installez les dépendances:
```bash
flutter pub get
```

## 🎮 Démarrage Rapide

### Méthode 1: Scripts automatiques (Windows)

1. **Démarrer le backend**:
```bash
start_app.bat
```

2. **Démarrer Flutter** (dans un nouveau terminal):
```bash
start_flutter.bat
```

### Méthode 2: Commandes manuelles

1. **Démarrer le backend**:
```bash
cd backend
npm run dev
```

2. **Démarrer Flutter** (dans un nouveau terminal):
```bash
cd orien_track_app
flutter run
```

## 🔧 Configuration des Services

### OpenAI API
1. Créez un compte sur [OpenAI](https://platform.openai.com/)
2. Générez une clé API
3. Ajoutez-la dans `backend/config.env`:
```env
OPENAI_API_KEY=sk-votre_cle_api_ici
```

### Google OAuth (Optionnel)
1. Créez un projet sur [Google Cloud Console](https://console.cloud.google.com/)
2. Activez l'API Google+ 
3. Créez des identifiants OAuth 2.0
4. Ajoutez-les dans `backend/config.env`:
```env
GOOGLE_CLIENT_ID=votre_client_id
GOOGLE_CLIENT_SECRET=votre_client_secret
```

## 📱 Fonctionnalités de l'Application

### ✅ Fonctionnalités Implémentées
- ✅ Authentification (inscription/connexion)
- ✅ Tests d'orientation personnalisés
- ✅ Recommandations de métiers
- ✅ Profil utilisateur
- ✅ Favoris
- ✅ Interface moderne et responsive

### 🔄 Fonctionnalités en Cours
- 🔄 Intégration OpenAI pour les recommandations avancées
- 🔄 Notifications push
- 🔄 Export des résultats

## 🛠️ Structure du Projet

```
OrienTrack2/
├── backend/                 # API Node.js
│   ├── controllers/        # Contrôleurs API
│   ├── models/            # Modèles MongoDB
│   ├── middleware/        # Middleware Express
│   ├── utils/            # Utilitaires
│   ├── app.js           # Configuration Express
│   ├── server.js        # Point d'entrée
│   └── config.env       # Variables d'environnement
├── orien_track_app/       # Application Flutter
│   ├── lib/
│   │   ├── screens/      # Écrans de l'application
│   │   ├── services/     # Services API
│   │   ├── models/       # Modèles de données
│   │   └── config/       # Configuration
│   └── pubspec.yaml     # Dépendances Flutter
├── start_app.bat         # Script de démarrage backend
├── start_flutter.bat     # Script de démarrage Flutter
└── README_COMPLET.md     # Ce fichier
```

## 🔍 Test de l'Application

### Vérifier que le backend fonctionne
```bash
curl http://localhost:5000/api/health
```

### Vérifier la documentation API
Ouvrez http://localhost:5000/api/docs dans votre navigateur

### Tester l'application Flutter
1. Connectez-vous avec un compte test
2. Passez le test d'orientation
3. Explorez les recommandations de métiers

## 🐛 Dépannage

### Problèmes courants

#### Backend ne démarre pas
- Vérifiez que MongoDB est démarré
- Vérifiez les variables d'environnement dans `config.env`
- Vérifiez que le port 5000 est libre

#### Flutter ne se connecte pas au backend
- Vérifiez que le backend est démarré sur http://localhost:5000
- Vérifiez la configuration CORS dans `backend/app.js`
- Vérifiez la configuration API dans `orien_track_app/lib/config/api_config.dart`

#### Erreurs de base de données
- Vérifiez la connexion MongoDB
- Vérifiez l'URI dans `config.env`
- Vérifiez que la base de données existe

### Logs utiles
```bash
# Backend logs
cd backend && npm run dev

# Flutter logs
cd orien_track_app && flutter run --verbose
```

## 📚 API Endpoints

### Authentification
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion
- `POST /api/auth/google` - Connexion Google
- `GET /api/auth/me` - Profil utilisateur

### Tests d'orientation
- `GET /api/test/questions` - Obtenir les questions
- `POST /api/test/submit` - Soumettre les réponses

### Métiers
- `GET /api/jobs` - Liste des métiers
- `GET /api/jobs/:id` - Détails d'un métier
- `GET /api/jobs/favorites` - Métiers favoris

## 🤝 Contribution

1. Fork le projet
2. Créez une branche pour votre fonctionnalité
3. Committez vos changements
4. Poussez vers la branche
5. Ouvrez une Pull Request

## 📄 Licence

Ce projet est sous licence MIT.

## 📞 Support

Pour toute question ou problème:
1. Vérifiez la documentation
2. Consultez les logs d'erreur
3. Ouvrez une issue sur GitHub

---

**OrienTrack** - Votre compagnon pour l'orientation professionnelle 🚀 