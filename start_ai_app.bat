@echo off
echo ========================================
echo    ORIENTRACK2 - DEMARRAGE COMPLET
echo ========================================
echo.

echo [1/4] Verification de la configuration...
if not exist "backend\config.env" (
    echo ❌ Fichier config.env manquant dans backend/
    echo    Veuillez configurer OpenAI et MongoDB
    pause
    exit /b 1
)

if not exist "orien_track_app\.env" (
    echo ❌ Fichier .env manquant dans orien_track_app/
    echo    Veuillez configurer les variables d'environnement
    pause
    exit /b 1
)

echo ✅ Configuration verifiee

echo.
echo [2/4] Test de la base de donnees...
cd backend
node test_db_connection.js
if %errorlevel% neq 0 (
    echo ❌ Erreur de connexion a la base de donnees
    echo    Verifiez que MongoDB est demarre
    pause
    exit /b 1
)
cd ..

echo.
echo [3/4] Test des modules AI...
cd backend
node test_integration.js
if %errorlevel% neq 0 (
    echo ❌ Erreur dans les modules AI
    pause
    exit /b 1
)
cd ..

echo.
echo [4/4] Demarrage du serveur backend...
cd backend
start "OrienTrack2 Backend" cmd /k "npm start"

echo.
echo ========================================
echo    🚀 APPLICATION PRETE !
echo ========================================
echo.
echo ✅ Backend demarre sur http://localhost:5000
echo ✅ Configuration OpenAI active
echo ✅ Modules AI integres
echo ✅ Base de donnees connectee
echo.
echo 📱 Pour tester Flutter:
echo    1. Ouvrez un nouveau terminal
echo    2. cd orien_track_app
echo    3. flutter run
echo.
echo 🌐 Pour tester l'API:
echo    http://localhost:5000/api/docs
echo.
echo 🧪 Pour tester l'integration AI:
echo    cd orien_track_app
echo    dart test_ai_integration.dart
echo.
pause
