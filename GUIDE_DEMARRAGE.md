# 🚀 Guide de Démarrage Rapide - OrienTrack

## 📋 Prérequis

Avant de commencer, assurez-vous d'avoir installé :
- ✅ **Node.js** (version 16+) : https://nodejs.org/
- ✅ **Flutter** (version 3.0+) : https://flutter.dev/
- ✅ **MongoDB** (local ou Atlas) : https://www.mongodb.com/

## 🎯 Configuration de la Base de Données

### Option 1: MongoDB Local (Recommandé pour le développement)

1. **Installer MongoDB Community Server**
   - Téléchargez depuis : https://www.mongodb.com/try/download/community
   - Installez avec les paramètres par défaut
   - Démarrez le service MongoDB

2. **Vérifier l'installation**
   ```bash
   mongod --version
   ```

### Option 2: MongoDB Atlas (Recommandé pour la production)

1. **Créer un compte Atlas**
   - Allez sur : https://www.mongodb.com/atlas
   - Créez un compte gratuit
   - Créez un nouveau cluster (gratuit)

2. **Obtenir l'URI de connexion**
   - Dans votre cluster, cliquez sur "Connect"
   - Choisissez "Connect your application"
   - Copiez l'URI de connexion

3. **Configurer l'URI**
   - Modifiez `backend/config.env` :
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/orientrack
   ```

## 🚀 Démarrage de l'Application

### Méthode 1: Scripts automatiques (Windows)

1. **Démarrer le backend** :
   ```bash
   start_app.bat
   ```

2. **Démarrer Flutter** (dans un nouveau terminal) :
   ```bash
   start_flutter.bat
   ```

### Méthode 2: Commandes manuelles

1. **Installer les dépendances backend** :
   ```bash
   cd backend
   npm install
   ```

2. **Démarrer le backend** :
   ```bash
   npm run dev
   ```

3. **Installer les dépendances Flutter** :
   ```bash
   cd orien_track_app
   flutter pub get
   ```

4. **Démarrer Flutter** :
   ```bash
   flutter run
   ```

## 🧪 Test de l'Application

### Vérifier que le backend fonctionne

1. **Test de santé** :
   ```bash
   node test_connection.js
   ```

2. **Documentation API** :
   - Ouvrez : http://localhost:5000/api/docs

3. **Test manuel** :
   ```bash
   curl http://localhost:5000/api/health
   ```

### Tester l'application Flutter

1. **Lancer l'application** :
   ```bash
   cd orien_track_app
   flutter run
   ```

2. **Fonctionnalités à tester** :
   - ✅ Inscription/Connexion
   - ✅ Test d'orientation
   - ✅ Recommandations de métiers
   - ✅ Profil utilisateur

## 🔧 Configuration des Services

### OpenAI API (Optionnel)

1. **Créer un compte OpenAI** :
   - Allez sur : https://platform.openai.com/
   - Créez un compte
   - Générez une clé API

2. **Configurer la clé** :
   - Modifiez `backend/config.env` :
   ```env
   OPENAI_API_KEY=sk-votre_cle_api_ici
   ```

### Google OAuth (Optionnel)

1. **Créer un projet Google Cloud** :
   - Allez sur : https://console.cloud.google.com/
   - Créez un nouveau projet
   - Activez l'API Google+

2. **Créer des identifiants OAuth** :
   - Créez des identifiants OAuth 2.0
   - Ajoutez les URIs de redirection

3. **Configurer les identifiants** :
   - Modifiez `backend/config.env` :
   ```env
   GOOGLE_CLIENT_ID=votre_client_id
   GOOGLE_CLIENT_SECRET=votre_client_secret
   ```

## 🐛 Dépannage

### Problèmes courants

#### Backend ne démarre pas
```bash
# Vérifier que MongoDB est démarré
mongod --version

# Vérifier les variables d'environnement
cat backend/config.env

# Vérifier que le port 5000 est libre
netstat -an | findstr :5000
```

#### Flutter ne se connecte pas
```bash
# Vérifier que le backend est démarré
curl http://localhost:5000/api/health

# Vérifier la configuration API
cat orien_track_app/lib/config/api_config.dart
```

#### Erreurs de base de données
```bash
# Vérifier la connexion MongoDB
mongo
# ou
mongosh

# Vérifier l'URI dans config.env
cat backend/config.env | grep MONGODB_URI
```

### Logs utiles

```bash
# Backend logs
cd backend && npm run dev

# Flutter logs
cd orien_track_app && flutter run --verbose

# Test de connexion
node test_connection.js
```

## 📱 Fonctionnalités de l'Application

### ✅ Fonctionnalités Implémentées
- ✅ **Authentification** : Inscription, connexion, profil
- ✅ **Tests d'orientation** : Questions personnalisées, analyse des réponses
- ✅ **Recommandations** : Métiers basés sur le profil utilisateur
- ✅ **Interface moderne** : Design responsive et intuitif
- ✅ **Gestion des favoris** : Sauvegarde des métiers préférés

### 🔄 Fonctionnalités en Cours
- 🔄 **Intégration OpenAI** : Recommandations avancées avec IA
- 🔄 **Notifications push** : Alertes et rappels
- 🔄 **Export des résultats** : PDF, email, etc.

## 🎯 Structure de l'Application

```
OrienTrack2/
├── backend/                 # API Node.js
│   ├── controllers/        # Contrôleurs API
│   ├── models/            # Modèles MongoDB
│   ├── middleware/        # Middleware d'authentification
│   ├── config/           # Configuration base de données
│   └── app.js           # Configuration Express
├── orien_track_app/       # Application Flutter
│   ├── lib/
│   │   ├── screens/      # Écrans de l'application
│   │   ├── services/     # Services API
│   │   └── config/       # Configuration
│   └── pubspec.yaml     # Dépendances Flutter
├── start_app.bat         # Script de démarrage backend
├── start_flutter.bat     # Script de démarrage Flutter
├── test_connection.js    # Script de test
└── README_COMPLET.md     # Documentation complète
```

## 🎉 Félicitations !

Votre application OrienTrack est maintenant prête à être utilisée ! 

### Prochaines étapes :
1. **Testez toutes les fonctionnalités**
2. **Configurez OpenAI pour les recommandations avancées**
3. **Personnalisez l'interface selon vos besoins**
4. **Déployez en production**

---

**OrienTrack** - Votre compagnon pour l'orientation professionnelle 🚀

*Pour toute question, consultez le README_COMPLET.md* 