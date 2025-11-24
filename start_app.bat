@echo off
echo ========================================
echo    ORIENTRACK - DEMARRAGE APPLICATION
echo ========================================
echo.

echo [1/3] Verification des prerequis...
echo - Node.js: 
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js n'est pas installe. Veuillez l'installer depuis https://nodejs.org/
    pause
    exit /b 1
) else (
    echo ✅ Node.js detecte
)

echo - Flutter:
flutter --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Flutter n'est pas installe. Veuillez l'installer depuis https://flutter.dev/
    pause
    exit /b 1
) else (
    echo ✅ Flutter detecte
)

echo.
echo [2/3] Installation des dependances backend...
cd backend
call npm install
if %errorlevel% neq 0 (
    echo ❌ Erreur lors de l'installation des dependances backend
    pause
    exit /b 1
)
echo ✅ Dependances backend installees

echo.
echo [3/3] Demarrage du backend...
echo 💡 Le backend sera accessible sur http://localhost:5000
echo 💡 Documentation API: http://localhost:5000/api/docs
echo 💡 Test de sante: http://localhost:5000/api/health
echo.
echo ⚠️  IMPORTANT: Assurez-vous que MongoDB est installe et demarre
echo    Ou configurez MongoDB Atlas dans backend/config.env
echo.
echo 🚀 Demarrage du serveur backend...
start "Backend Server" cmd /k "npm run dev"

echo.
echo ========================================
echo    BACKEND DEMARRE AVEC SUCCES!
echo ========================================
echo.
echo Pour demarrer l'application Flutter:
echo 1. Ouvrez un nouveau terminal
echo 2. Naviguez vers: cd orien_track_app
echo 3. Lancez: flutter run
echo.
echo Ou utilisez le script: start_flutter.bat
echo.
pause 