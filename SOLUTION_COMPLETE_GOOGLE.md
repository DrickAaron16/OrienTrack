# 🔧 Solution Complète Google Sign-In ApiException: 10

## 🚨 Diagnostic Complet

L'erreur `ApiException: 10` peut venir de **3 sources principales** :

1. **Frontend (Flutter)** - Configuration Google OAuth
2. **Backend (Node.js)** - Validation des tokens
3. **Google Cloud Console** - Configuration des identifiants

## 📋 Solution Étape par Étape

### 🔧 Étape 1: Vérifier la Configuration Frontend

#### A. Créer le fichier `.env` dans `orien_track_app/`

```env
# Google OAuth Configuration
GOOGLE_WEB_CLIENT_ID=1035271658540-oo03bnkd3uheiv1eml9b68sa1080adqd.apps.googleusercontent.com
GOOGLE_ANDROID_CLIENT_ID=1035271658540-oo03bnkd3uheiv1eml9b68sa1080adqd.apps.googleusercontent.com
GOOGLE_IOS_CLIENT_ID=1035271658540-oo03bnkd3uheiv1eml9b68sa1080adqd.apps.googleusercontent.com

# API Configuration
API_BASE_URL=http://localhost:5000
```

#### B. Obtenir le SHA-1 Fingerprint

**Windows :**
```bash
keytool -list -v -keystore "%USERPROFILE%\.android\debug.keystore" -alias androiddebugkey -storepass android -keypass android
```

**Linux/Mac :**
```bash
keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android -keypass android
```

#### C. Ajouter le SHA-1 à Google Cloud Console

1. Allez sur [Google Cloud Console](https://console.cloud.google.com/)
2. Sélectionnez votre projet
3. APIs & Services > Credentials
4. Trouvez votre OAuth 2.0 Client ID pour Android
5. Cliquez "Edit"
6. Ajoutez votre SHA-1 fingerprint
7. Sauvegardez

### 🔧 Étape 2: Vérifier la Configuration Backend

#### A. Vérifier `backend/config.env`

```env
GOOGLE_CLIENT_ID=1035271658540-oo03bnkd3uheiv1eml9b68sa1080adqd.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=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
```

#### B. Tester le backend

```bash
cd backend
node test_google_auth.js
```

#### C. Démarrer le backend avec logs

```bash
cd backend
npm run dev
```

### 🔧 Étape 3: Test Complet

#### A. Test Frontend → Backend

1. **Démarrez le backend :**
   ```bash
   cd backend
   npm run dev
   ```

2. **Démarrez Flutter :**
   ```bash
   cd orien_track_app
   flutter clean
   flutter pub get
   flutter run
   ```

3. **Testez Google Sign-In** et regardez les logs

#### B. Vérifier les Logs

**Backend logs attendus :**
```
🌐 Requête reçue: { method: 'POST', url: '/api/auth/google', ... }
🔍 Google Sign-In - Token reçu: Oui
🔍 Google Sign-In - Token length: 1234
🔍 Google Sign-In - Vérification du token...
✅ Google Sign-In - Token validé
```

**Si erreur :**
```
❌ Google auth error: [details]
❌ Error details: { name: '...', message: '...', code: '...' }
```

## 🐛 Problèmes Courants et Solutions

### Problème 1: "OAuth client was not found"
**Cause :** SHA-1 fingerprint manquant
**Solution :** Ajouter le SHA-1 à Google Cloud Console

### Problème 2: "Invalid client"
**Cause :** Client ID incorrect
**Solution :** Vérifier que le même Client ID est utilisé partout

### Problème 3: "Network error"
**Cause :** Problème de CORS ou backend inaccessible
**Solution :** Vérifier que le backend tourne sur le bon port

### Problème 4: "Token validation failed"
**Cause :** Problème de validation côté backend
**Solution :** Vérifier les logs backend détaillés

## 🔍 Debug Avancé

### 1. Test avec Token Valide

Dans Flutter, ajoutez ces logs :

```dart
print('🔍 Token Google obtenu: ${idToken?.substring(0, 50)}...');
print('🔍 Longueur token: ${idToken?.length}');
print('🔍 URL backend: $backendUrl/auth/google');

final response = await http.post(
  Uri.parse('$backendUrl/auth/google'),
  headers: {'Content-Type': 'application/json'},
  body: jsonEncode({'idToken': idToken}),
);

print('📊 Status code: ${response.statusCode}');
print('📊 Réponse: ${response.body}');
```

### 2. Test Backend Direct

```bash
curl -X POST http://localhost:5000/api/auth/google \
  -H "Content-Type: application/json" \
  -d '{"idToken":"VOTRE_TOKEN_ICI"}'
```

### 3. Vérifier Google Cloud Console

1. **APIs activées :**
   - Google+ API
   - Google Identity API
   - OAuth 2.0 API

2. **OAuth consent screen :**
   - Configuré
   - Test users ajoutés

3. **Credentials :**
   - Web client ID correct
   - Android client ID avec SHA-1
   - iOS client ID (si nécessaire)

## ✅ Checklist Finale

- [ ] `.env` créé dans `orien_track_app/`
- [ ] SHA-1 ajouté à Google Cloud Console
- [ ] Backend démarré avec logs
- [ ] Client IDs identiques partout
- [ ] Test avec token valide
- [ ] Logs détaillés activés
- [ ] CORS configuré correctement

## 🚀 Prochaines Actions

1. **Appliquez toutes les étapes** ci-dessus
2. **Testez avec les logs détaillés**
3. **Vérifiez les erreurs spécifiques** dans les logs
4. **Ajustez la configuration** selon les erreurs

Le problème sera résolu une fois que tous les éléments seront correctement configurés et synchronisés.
