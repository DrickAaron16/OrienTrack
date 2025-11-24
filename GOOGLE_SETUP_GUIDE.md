# 🔧 Guide de Configuration Google Sign-In

## 📋 Étapes pour configurer Google Sign-In

### 1. Créer un projet Google Cloud Console

1. Allez sur [Google Cloud Console](https://console.cloud.google.com/)
2. Créez un nouveau projet ou sélectionnez un projet existant
3. Activez l'API Google+ API

### 2. Configurer les identifiants OAuth 2.0

#### Pour le Web :
1. Allez dans "APIs & Services" > "Credentials"
2. Cliquez sur "Create Credentials" > "OAuth 2.0 Client IDs"
3. Sélectionnez "Web application"
4. Ajoutez les URIs autorisés :
   - `http://localhost:8080`
   - `http://localhost:3000`
   - `http://127.0.0.1:8080`
   - `http://127.0.0.1:3000`
5. Copiez le **Client ID** généré

#### Pour Android :
1. Créez un autre OAuth 2.0 Client ID
2. Sélectionnez "Android"
3. Entrez votre package name : `com.example.orien_track_app`
4. Générez un SHA-1 fingerprint
5. Copiez le **Client ID** généré

#### Pour iOS :
1. Créez un autre OAuth 2.0 Client ID
2. Sélectionnez "iOS"
3. Entrez votre Bundle ID : `com.example.orienTrackApp`
4. Copiez le **Client ID** généré

### 3. Mettre à jour la configuration Flutter

#### Étape 1 : Mettre à jour `lib/config/google_config.dart`
```dart
class GoogleConfig {
  static const String webClientId = 'VOTRE_WEB_CLIENT_ID.apps.googleusercontent.com';
  static const String iosClientId = 'VOTRE_IOS_CLIENT_ID.apps.googleusercontent.com';
  static const String androidClientId = 'VOTRE_ANDROID_CLIENT_ID.apps.googleusercontent.com';
  
  static const bool isDevelopment = true;
  
  static const List<String> scopes = [
    'email',
    'profile',
  ];
}
```

#### Étape 2 : Mettre à jour `web/index.html`
```html
<meta name="google-signin-client_id" content="VOTRE_WEB_CLIENT_ID.apps.googleusercontent.com">
```

#### Étape 3 : Configurer Android (android/app/build.gradle)
```gradle
android {
    defaultConfig {
        applicationId "com.example.orien_track_app"
        // ...
    }
}
```

#### Étape 4 : Configurer iOS (ios/Runner/Info.plist)
```xml
<key>CFBundleURLTypes</key>
<array>
    <dict>
        <key>CFBundleURLName</key>
        <string>com.example.orienTrackApp</string>
        <key>CFBundleURLSchemes</key>
        <array>
            <string>com.googleusercontent.apps.VOTRE_IOS_CLIENT_ID</string>
        </array>
    </dict>
</array>
```

### 4. Variables d'environnement Backend

#### Mettre à jour `backend/config.env` :
```env
GOOGLE_CLIENT_ID=VOTRE_WEB_CLIENT_ID.apps.googleusercontent.com
JWT_SECRET=votre_jwt_secret_tres_securise
MONGODB_URI=votre_mongodb_uri
```

### 5. Test de la configuration

1. **Backend** :
   ```bash
   cd backend
   npm run dev
   ```

2. **Frontend** :
   ```bash
   cd orien_track_app
   flutter run -d chrome
   ```

### 6. Vérification

- ✅ Google Sign-In apparaît dans l'interface
- ✅ Le bouton Google fonctionne sans erreur
- ✅ L'authentification redirige vers le dashboard
- ✅ Les tokens sont stockés correctement

### 🐛 Dépannage

#### Erreur "ClientID not set"
- Vérifiez que `webClientId` est configuré dans `GoogleConfig`
- Vérifiez que la meta tag est présente dans `index.html`

#### Erreur "Invalid client"
- Vérifiez que le Client ID correspond à votre projet
- Vérifiez que l'API Google+ est activée

#### Erreur "Redirect URI mismatch"
- Vérifiez les URIs autorisés dans Google Cloud Console
- Assurez-vous que `localhost:8080` est dans la liste

### 📞 Support

Si vous rencontrez des problèmes :
1. Vérifiez les logs de la console
2. Vérifiez la configuration dans Google Cloud Console
3. Testez avec un Client ID de test

---

**⚠️ Important :** Remplacez tous les `VOTRE_CLIENT_ID` par vos vrais Client IDs de Google Cloud Console. 