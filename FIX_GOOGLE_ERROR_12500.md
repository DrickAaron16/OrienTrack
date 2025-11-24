# 🔧 Fix Google Sign-In Error 12500

## 🚨 Problème
```
Google Sign-In error details: PlatformException(sign_in_failed, com.google.android.gms.common.api.ApiException: 12500: , null, null)
```

L'erreur **12500** indique : **"DEVELOPER_ERROR"** - Problème de configuration côté développeur.

## 🎯 Causes Principales

### 1. **SHA-1 Fingerprint Manquant ou Incorrect**
**Cause la plus fréquente :** Le SHA-1 fingerprint n'est pas configuré dans Google Cloud Console.

### 2. **Mauvaise Configuration Package Name**
Le nom du package dans Google Cloud Console ne correspond pas à celui de l'app.

### 3. **Configuration Google Services Manquante**
Le fichier `google-services.json` est manquant ou mal configuré.

## 📋 Solution Étape par Étape

### 🔧 Étape 1: Obtenir le SHA-1 Fingerprint

#### Windows :
```bash
cd orien_track_app
keytool -list -v -keystore "%USERPROFILE%\.android\debug.keystore" -alias androiddebugkey -storepass android -keypass android
```

#### Si l'erreur "keytool not found" :
```bash
# Trouver Java
where java

# Utiliser le chemin complet (exemple)
"C:\Program Files\Java\jdk-11.0.x\bin\keytool.exe" -list -v -keystore "%USERPROFILE%\.android\debug.keystore" -alias androiddebugkey -storepass android -keypass android
```

#### Depuis Android Studio :
1. Ouvrir le projet Android dans Android Studio
2. Aller dans **Gradle** > **Tasks** > **android** > **signingReport**
3. Copier le SHA-1 qui s'affiche

### 🔧 Étape 2: Configurer Google Cloud Console

1. **Aller sur [Google Cloud Console](https://console.cloud.google.com/)**

2. **Sélectionner le bon projet**

3. **Aller dans APIs & Services > Credentials**

4. **Trouver/Créer OAuth 2.0 Client ID pour Android :**
   - Cliquer sur "Create Credentials" > "OAuth 2.0 Client IDs"
   - Sélectionner "Android"
   - **Package name :** `com.example.orien_track_app`
   - **SHA-1 certificate fingerprint :** Coller votre SHA-1

5. **Sauvegarder et noter le Client ID généré**

### 🔧 Étape 3: Vérifier le Package Name

Dans `orien_track_app/android/app/build.gradle` :
```gradle
android {
    namespace = "com.example.orien_track_app"
    // ...
    defaultConfig {
        applicationId = "com.example.orien_track_app"  // ← Doit correspondre
        // ...
    }
}
```

### 🔧 Étape 4: Créer google-services.json

1. **Dans Google Cloud Console, aller dans Project Settings**

2. **Ajouter une app Android :**
   - Package name : `com.example.orien_track_app`
   - SHA-1 : Votre fingerprint

3. **Télécharger `google-services.json`**

4. **Placer le fichier dans :** `orien_track_app/android/app/google-services.json`

### 🔧 Étape 5: Configurer les Plugins Android

Dans `orien_track_app/android/app/build.gradle` :
```gradle
plugins {
    id "com.android.application"
    id "kotlin-android"
    id "dev.flutter.flutter-gradle-plugin"
    id "com.google.gms.google-services" // ← Ajouter cette ligne
}

dependencies {
    implementation 'com.google.android.gms:play-services-auth:20.7.0'
    // Autres dépendances...
}
```

Dans `orien_track_app/android/build.gradle` :
```gradle
buildscript {
    dependencies {
        classpath 'com.android.tools.build:gradle:7.3.0'
        classpath "org.jetbrains.kotlin:kotlin-gradle-plugin:$kotlin_version"
        classpath 'com.google.gms:google-services:4.3.15' // ← Ajouter cette ligne
    }
}
```

### 🔧 Étape 6: Mettre à jour pubspec.yaml

Dans `orien_track_app/pubspec.yaml` :
```yaml
dependencies:
  flutter:
    sdk: flutter
  google_sign_in: ^6.2.1
  # Autres dépendances...

flutter:
  assets:
    - .env
    - assets/images/
```

### 🔧 Étape 7: Configurer GoogleSignIn dans Flutter

Dans `orien_track_app/lib/config/google_config.dart` :
```dart
import 'package:flutter_dotenv/flutter_dotenv.dart';

class GoogleConfig {
  static String get webClientId {
    final envValue = dotenv.env['GOOGLE_WEB_CLIENT_ID'];
    if (envValue != null && envValue.isNotEmpty) {
      return envValue;
    }
    // Client ID du OAuth 2.0 Web (pas Android)
    return '1035271658540-oo03bnkd3uheiv1eml9b68sa1080adqd.apps.googleusercontent.com';
  }
  
  // Pour Android, ne pas spécifier androidClientId 
  // Google Sign-In utilisera automatiquement google-services.json
  static String get androidClientId => '';
  
  static String get iosClientId {
    final envValue = dotenv.env['GOOGLE_IOS_CLIENT_ID'];
    if (envValue != null && envValue.isNotEmpty) {
      return envValue;
    }
    return '1035271658540-oo03bnkd3uheiv1eml9b68sa1080adqd.apps.googleusercontent.com';
  }

  static const List<String> scopes = ['email', 'profile'];
}
```

### 🔧 Étape 8: Configurer AuthService

Dans `orien_track_app/lib/services/auth_service.dart` :
```dart
// Configure GoogleSignIn SANS clientId pour Android
final GoogleSignIn _googleSignIn = GoogleSignIn(
  scopes: GoogleConfig.scopes,
  // Ne pas spécifier clientId sur Android - utilise google-services.json
);
```

### 🔧 Étape 9: Clean et Rebuild

```bash
cd orien_track_app
flutter clean
flutter pub get
flutter run
```

## 🐛 Diagnostic Avancé

### Vérifier la Configuration

Créer `orien_track_app/check_config.dart` :
```dart
import 'dart:io';

void main() {
  print('🔍 Vérification Configuration Google Sign-In');
  print('===========================================');
  
  // Vérifier google-services.json
  final googleServices = File('android/app/google-services.json');
  if (googleServices.existsSync()) {
    print('✅ google-services.json existe');
  } else {
    print('❌ google-services.json MANQUANT');
  }
  
  // Vérifier .env
  final envFile = File('.env');
  if (envFile.existsSync()) {
    print('✅ .env existe');
    print('📋 Contenu:');
    print(envFile.readAsStringSync());
  } else {
    print('❌ .env MANQUANT');
  }
}
```

Exécuter :
```bash
cd orien_track_app
dart check_config.dart
```

## ✅ Checklist de Vérification

- [ ] SHA-1 fingerprint obtenu et configuré dans Google Cloud Console
- [ ] Package name `com.example.orien_track_app` cohérent partout
- [ ] OAuth 2.0 Client ID Android créé avec SHA-1
- [ ] `google-services.json` téléchargé et placé correctement
- [ ] Plugin `com.google.gms.google-services` ajouté
- [ ] Dépendance `play-services-auth` ajoutée
- [ ] `.env` file créé avec les bonnes clés
- [ ] `flutter clean && flutter pub get` exécuté
- [ ] Test sur device réel avec Google Play Services

## 🎯 Notes Importantes

1. **L'erreur 12500 = SHA-1 manquant** dans 90% des cas
2. **Tester sur un appareil réel** avec Google Play Services
3. **Éviter l'émulateur** pour Google Sign-In (peut causer des problèmes)
4. **Client ID Web ≠ Client ID Android** - Bien utiliser le bon
5. **Google Play Services** doit être à jour sur l'appareil

## 🚀 Test Final

Une fois tout configuré :
```bash
cd orien_track_app
flutter run --release
```

Puis tester Google Sign-In sur l'appareil.

Cette erreur 12500 sera résolue une fois le SHA-1 correctement configuré ! 🎉
