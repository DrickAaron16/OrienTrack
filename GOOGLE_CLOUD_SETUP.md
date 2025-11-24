# 🔧 Configuration Google Cloud Console pour OrienTrack

## 🚨 Problème actuel : "OAuth client was not found"

Cette erreur indique que le Client ID Google n'est pas correctement configuré. Voici comment le résoudre :

## 📋 Étapes détaillées

### 1. Créer un projet Google Cloud Console

1. **Allez sur [Google Cloud Console](https://console.cloud.google.com/)**
2. **Connectez-vous avec votre compte Google**
3. **Créez un nouveau projet :**
   - Cliquez sur "Sélectionner un projet" en haut
   - Cliquez sur "Nouveau projet"
   - Nom : `OrienTrack`
   - Cliquez sur "Créer"

### 2. Activer les APIs nécessaires

1. **Dans le menu, allez dans "APIs & Services" > "Library"**
2. **Recherchez et activez ces APIs :**
   - `Google+ API` (ou `Google Identity API`)
   - `Google Sign-In API`
   - `OAuth 2.0 API`

### 3. Configurer l'écran de consentement OAuth

1. **Allez dans "APIs & Services" > "OAuth consent screen"**
2. **Sélectionnez "External" et cliquez sur "Create"**
3. **Remplissez les informations :**
   - App name : `OrienTrack`
   - User support email : votre email
   - Developer contact information : votre email
4. **Cliquez sur "Save and Continue"**
5. **Dans "Scopes", cliquez sur "Save and Continue"**
6. **Dans "Test users", ajoutez votre email et cliquez sur "Save and Continue"**

### 4. Créer les identifiants OAuth 2.0

#### Pour le Web :
1. **Allez dans "APIs & Services" > "Credentials"**
2. **Cliquez sur "Create Credentials" > "OAuth 2.0 Client IDs"**
3. **Sélectionnez "Web application"**
4. **Nom :** `OrienTrack Web Client`
5. **Authorized JavaScript origins :**
   ```
   http://localhost:8080
   http://localhost:3000
   http://127.0.0.1:8080
   http://127.0.0.1:3000
   ```
6. **Authorized redirect URIs :**
   ```
   http://localhost:8080/
   http://localhost:3000/
   http://127.0.0.1:8080/
   http://127.0.0.1:3000/
   ```
7. **Cliquez sur "Create"**
8. **Copiez le Client ID** (format : `123456789-abcdef.apps.googleusercontent.com`)

### 5. Mettre à jour la configuration Flutter

#### Étape 1 : Mettre à jour `lib/config/google_config.dart`
```dart
class GoogleConfig {
  static const String webClientId = 'VOTRE_CLIENT_ID_COPIÉ.apps.googleusercontent.com';
  static const String iosClientId = '';
  static const String androidClientId = '';
  
  static const bool isDevelopment = true;
  
  static const List<String> scopes = [
    'email',
    'profile',
  ];
}
```

#### Étape 2 : Mettre à jour `web/index.html`
```html
<meta name="google-signin-client_id" content="VOTRE_CLIENT_ID_COPIÉ.apps.googleusercontent.com">
```

### 6. Configuration Backend

#### Mettre à jour `backend/config.env` :
```env
GOOGLE_CLIENT_ID=VOTRE_CLIENT_ID_COPIÉ.apps.googleusercontent.com
JWT_SECRET=votre_jwt_secret_tres_securise
MONGODB_URI=votre_mongodb_uri
```

### 7. Test de la configuration

1. **Redémarrez le backend :**
   ```bash
   cd backend
   npm run dev
   ```

2. **Redémarrez le frontend :**
   ```bash
   cd orien_track_app
   flutter run -d chrome
   ```

### 8. Vérification

- ✅ Google Sign-In apparaît dans l'interface
- ✅ Le bouton Google ouvre la popup de connexion
- ✅ L'authentification fonctionne sans erreur
- ✅ L'utilisateur est redirigé vers le dashboard

## 🐛 Dépannage

### Erreur "OAuth client was not found"
- Vérifiez que le Client ID est correctement copié
- Vérifiez que le projet Google Cloud est bien sélectionné
- Vérifiez que les APIs sont activées

### Erreur "Invalid client"
- Vérifiez que le Client ID correspond au bon projet
- Vérifiez que l'écran de consentement est configuré
- Vérifiez que votre email est dans les test users

### Erreur "Redirect URI mismatch"
- Vérifiez que les URIs autorisés incluent `localhost:8080`
- Vérifiez que le port correspond à votre serveur de développement

## 📞 Support

Si vous rencontrez encore des problèmes :
1. Vérifiez les logs dans la console du navigateur
2. Vérifiez que le projet Google Cloud est bien sélectionné
3. Testez avec un autre navigateur
4. Vérifiez que les cookies ne sont pas bloqués

---

**⚠️ Important :** Assurez-vous de remplacer `VOTRE_CLIENT_ID_COPIÉ` par le vrai Client ID copié depuis Google Cloud Console. 