# ⚡ Action Immédiate - Erreur 12500

## 🚨 Problème Actuel
```
ApiException: 12500 = DEVELOPER_ERROR
```

**Cause principale :** SHA-1 fingerprint manquant dans Google Cloud Console

## 🎯 Action Immédiate (5 minutes)

### 1. ⚡ Obtenir SHA-1 (Méthode Rapide)

#### Option A - Script automatique :
```bash
# Exécuter dans le dossier racine
get_sha1_windows.bat
```

#### Option B - Commande manuelle :
```bash
cd orien_track_app
keytool -list -v -keystore "%USERPROFILE%\.android\debug.keystore" -alias androiddebugkey -storepass android -keypass android
```

### 2. 🌐 Configurer Google Cloud Console

1. **Ouvrir :** https://console.cloud.google.com/
2. **Aller dans :** APIs & Services > Credentials  
3. **Chercher :** OAuth 2.0 Client IDs
4. **Si aucun Android Client ID n'existe :**
   - Cliquer "Create Credentials" > "OAuth 2.0 Client IDs"
   - Type : Android
   - Package name : `com.example.orien_track_app`
   - SHA-1 : Coller votre SHA-1 du step 1
5. **Si un Android Client ID existe déjà :**
   - Cliquer sur l'ID existant
   - Ajouter/vérifier le SHA-1 fingerprint
   - Vérifier package name : `com.example.orien_track_app`

### 3. 📱 Télécharger google-services.json

1. **Dans Google Cloud Console :**
   - Aller dans Project Settings (icône engrenage)
   - Section "Your apps"
   - Cliquer sur l'app Android
   - Télécharger `google-services.json`

2. **Placer le fichier :**
   - `orien_track_app/android/app/google-services.json`

### 4. 🔧 Vérifier Configuration

```bash
cd orien_track_app
dart check_google_config.dart
```

### 5. 🧹 Clean et Test

```bash
cd orien_track_app
flutter clean
flutter pub get
flutter run
```

## 🔍 Vérification Rapide

Votre configuration doit avoir :

✅ **SHA-1** dans Google Cloud Console  
✅ **Package name** : `com.example.orien_track_app`  
✅ **google-services.json** dans `android/app/`  
✅ **Plugin google-services** dans `build.gradle`  

## 🎯 Points Critiques

### ❌ Erreurs Communes :
- SHA-1 non configuré dans Google Cloud Console (90% des cas)
- Mauvais package name
- google-services.json manquant
- Test sur émulateur sans Google Play Services

### ✅ Solutions :
- SHA-1 correctement ajouté
- Package name cohérent : `com.example.orien_track_app`
- google-services.json présent et correct
- Test sur appareil réel

## 🚀 Test Final

Après configuration :
1. Redémarrer l'appareil/émulateur
2. Lancer l'app : `flutter run`
3. Tester Google Sign-In
4. Vérifier les logs backend si connexion réussie

## 📞 Si ça ne fonctionne toujours pas

1. **Vérifier les logs :**
   ```bash
   flutter logs
   ```

2. **Vérifier la configuration :**
   ```bash
   dart check_google_config.dart
   ```

3. **Essayer sur un autre appareil** avec Google Play Services

L'erreur 12500 sera résolue une fois le SHA-1 correctement configuré ! 🎉
