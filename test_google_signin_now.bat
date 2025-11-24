@echo off
echo ========================================
echo    Test Google Sign-In après config
echo ========================================
echo.

echo 🔧 Clean et rebuild du projet Flutter...
cd orien_track_app

echo.
echo 🧹 Flutter clean...
flutter clean

echo.
echo 📦 Flutter pub get...
flutter pub get

echo.
echo ✅ Projet nettoyé et dépendances installées
echo.

echo 📱 Instructions pour le test:
echo ================================
echo.
echo 1. Connectez un appareil Android réel
echo 2. Assurez-vous que Google Play Services est installé
echo 3. Lancez: flutter run
echo 4. Testez Google Sign-In dans l'app
echo.
echo 🔍 Si erreur 12500 persiste:
echo - Vérifiez que le SHA-1 est bien dans Google Cloud Console
echo - Vérifiez que le package name est: com.example.orien_track_app
echo - Redémarrez l'appareil
echo.

pause

