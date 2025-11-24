@echo off
echo ========================================
echo    ORIENTRACK - DEMARRAGE FLUTTER
echo ========================================
echo.

echo [1/2] Verification de Flutter...
flutter --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Flutter n'est pas installe. Veuillez l'installer depuis https://flutter.dev/
    pause
    exit /b 1
) else (
    echo ✅ Flutter detecte
)

echo.
echo [2/2] Demarrage de l'application Flutter...
echo 💡 Assurez-vous que le backend est demarre sur http://localhost:5000
echo 💡 L'application sera accessible sur votre appareil/emulateur
echo.
cd orien_track_app
echo 🚀 Lancement de l'application...
flutter run

echo.
echo ========================================
echo    APPLICATION FLUTTER TERMINEE
echo ========================================
pause 