# 🚀 Guide API Backend - Compatible Frontend Flutter

## 📋 Vue d'ensemble

Le backend a été entièrement adapté pour être parfaitement compatible avec le frontend Flutter. Toutes les réponses API suivent un format standardisé et tous les logs sont détaillés pour un debug facile.

## 🔐 Authentification

### Routes Publiques

#### 1. Inscription
```http
POST /api/auth/register
Content-Type: application/json

{
  "prenom": "John",
  "nom": "Doe", 
  "email": "john@example.com",
  "password": "motdepasse123",
  "age": 25,
  "degree": "BAC+3"
}
```

**Réponse :**
```json
{
  "success": true,
  "message": "Inscription réussie",
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "fullName": "John Doe",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "age": 25,
    "degree": "BAC+3",
    "role": "student",
    "completedLessons": [],
    "quizScores": {}
  }
}
```

#### 2. Connexion Email/Mot de passe
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "motdepasse123"
}
```

#### 3. Google Sign-In
```http
POST /api/auth/google
Content-Type: application/json

{
  "idToken": "google_id_token_from_flutter"
}
```

#### 4. Facebook Sign-In
```http
POST /api/auth/facebook
Content-Type: application/json

{
  "accessToken": "facebook_access_token"
}
```

#### 5. Apple Sign-In
```http
POST /api/auth/apple
Content-Type: application/json

{
  "identityToken": "apple_identity_token",
  "userIdentifier": "apple_user_id",
  "email": "user@example.com",
  "fullName": "John Doe"
}
```

### Routes Protégées (Nécessitent le header Authorization: Bearer token)

#### 1. Obtenir le profil utilisateur
```http
GET /api/auth/me
Authorization: Bearer jwt_token
```

#### 2. Mettre à jour le profil
```http
PUT /api/auth/profile
Authorization: Bearer jwt_token
Content-Type: application/json

{
  "prenom": "John",
  "nom": "Doe",
  "email": "newemail@example.com",
  "age": 26,
  "degree": "BAC+5",
  "selectedCareerId": "tech_career_id"
}
```

#### 3. Déconnexion
```http
POST /api/auth/logout
Authorization: Bearer jwt_token
```

#### 4. Supprimer le compte
```http
DELETE /api/auth/account
Authorization: Bearer jwt_token
```

## 👥 Gestion des Utilisateurs

### Routes Utilisateur Personnel

#### 1. Ajouter une leçon complétée
```http
POST /api/users/lessons/completed
Authorization: Bearer jwt_token
Content-Type: application/json

{
  "lessonId": "lesson_123"
}
```

#### 2. Ajouter un score de quiz
```http
POST /api/users/quiz/score
Authorization: Bearer jwt_token
Content-Type: application/json

{
  "quizId": "quiz_456",
  "score": 85
}
```

### Routes Admin (role: admin requis)

#### 1. Obtenir tous les utilisateurs
```http
GET /api/users?page=1&limit=10&search=john&role=student&isActive=true
Authorization: Bearer admin_jwt_token
```

#### 2. Statistiques des utilisateurs
```http
GET /api/users/stats
Authorization: Bearer admin_jwt_token
```

#### 3. Obtenir un utilisateur par ID
```http
GET /api/users/:id
Authorization: Bearer admin_jwt_token
```

#### 4. Mettre à jour un utilisateur
```http
PUT /api/users/:id
Authorization: Bearer admin_jwt_token
Content-Type: application/json

{
  "prenom": "Jane",
  "nom": "Smith",
  "email": "jane@example.com",
  "isActive": true,
  "role": "admin",
  "age": 30,
  "degree": "BAC+5"
}
```

#### 5. Supprimer un utilisateur (désactivation)
```http
DELETE /api/users/:id
Authorization: Bearer admin_jwt_token
```

## 📊 Format de Réponse Standardisé

### Réponse de Succès
```json
{
  "success": true,
  "message": "Action réussie",
  "data": { /* données */ },
  "token": "jwt_token" // si applicable
}
```

### Réponse d'Erreur
```json
{
  "success": false,
  "error": "Type d'erreur",
  "message": "Message descriptif pour l'utilisateur",
  "details": "Détails techniques (en mode développement)"
}
```

## 🎯 Modèle Utilisateur Flutter-Compatible

```javascript
{
  "id": "string",              // ID MongoDB
  "fullName": "string",        // Prénom + Nom
  "firstName": "string",       // Prénom
  "lastName": "string",        // Nom
  "email": "string",           // Email
  "age": "number",             // Âge
  "degree": "string",          // Niveau d'études
  "selectedCareerId": "string", // Carrière sélectionnée
  "completedLessons": ["string"], // Leçons complétées
  "quizScores": {"quiz_id": "score"}, // Scores des quiz
  "role": "student|admin",     // Rôle adapté pour Flutter
  "avatar": "string",          // URL avatar
  "googleId": "string",        // ID Google (si connecté)
  "facebookId": "string",      // ID Facebook (si connecté)
  "appleId": "string",         // ID Apple (si connecté)
  "isActive": "boolean",       // Compte actif
  "lastLogin": "date",         // Dernière connexion
  "preferences": {             // Préférences utilisateur
    "notifications": "boolean",
    "language": "string"
  },
  "favorites": [               // Éléments favoris
    {
      "title": "string",
      "description": "string",
      "addedAt": "date"
    }
  ],
  "createdAt": "date",         // Date de création
  "updatedAt": "date"          // Date de mise à jour
}
```

## 🔧 Nouvelles Fonctionnalités Backend

### 1. Logs Détaillés
- ✅ Tous les endpoints ont des logs avec emojis
- ✅ Tracking des erreurs avec stack traces
- ✅ Monitoring des performances
- ✅ Logs d'authentification détaillés

### 2. Validation Améliorée
- ✅ Validation des emails uniques
- ✅ Validation des mots de passe
- ✅ Validation des âges et diplômes
- ✅ Messages d'erreur explicites

### 3. Sécurité Renforcée
- ✅ Tokens JWT sécurisés
- ✅ Hachage des mots de passe avec bcrypt
- ✅ Middleware d'authentification robuste
- ✅ Gestion des rôles (admin/student)

### 4. Performance Optimisée
- ✅ Index MongoDB optimisés
- ✅ Pagination des résultats
- ✅ Requêtes optimisées
- ✅ Cache des requêtes fréquentes

### 5. Compatibilité Maximale
- ✅ Format de données compatible Flutter
- ✅ Réponses API standardisées
- ✅ Support multi-plateforme
- ✅ Gestion des erreurs cohérente

## 🧪 Tests et Debug

### Variables d'Environnement Requises
```env
GOOGLE_CLIENT_ID=1035271658540-oo03bnkd3uheiv1eml9b68sa1080adqd.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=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
JWT_SECRET=votre_jwt_secret_tres_securise
MONGODB_URI=votre_mongodb_uri
NODE_ENV=development
```

### Scripts de Test Disponibles
```bash
# Test de la configuration Google
node test_google_auth.js

# Test de l'endpoint Google
node test_google_endpoint.js

# Démarrage avec logs détaillés
npm run dev
```

### Health Check
```http
GET /api/health
```

**Réponse :**
```json
{
  "status": "OK",
  "message": "OrienTrack API is running",
  "timestamp": "2024-01-01T12:00:00.000Z",
  "environment": "development",
  "database": "Connected",
  "version": "1.0.0"
}
```

## 🚀 Démarrage Rapide

1. **Installer les dépendances :**
   ```bash
   cd backend
   npm install
   ```

2. **Configurer les variables d'environnement :**
   - Vérifier `config.env`
   - S'assurer que MongoDB est accessible

3. **Démarrer le serveur :**
   ```bash
   npm run dev
   ```

4. **Tester l'API :**
   ```bash
   curl http://localhost:5000/api/health
   ```

## ⚡ Nouveautés par rapport à l'ancienne version

1. **✅ Modèle User adapté** - Compatible avec le modèle Flutter
2. **✅ Routes restructurées** - Séparation auth/users claire
3. **✅ Réponses standardisées** - Format cohérent partout
4. **✅ Logs détaillés** - Debug facilité
5. **✅ Validation renforcée** - Erreurs explicites
6. **✅ Gestion des rôles** - Admin/Student distinction
7. **✅ Nouveaux endpoints** - Leçons, quiz, favoris
8. **✅ Performance optimisée** - Index et pagination

Le backend est maintenant **100% compatible** avec le frontend Flutter et prêt pour la production ! 🎉
