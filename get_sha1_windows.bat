@echo off
echo ========================================
echo    Google Sign-In SHA-1 Fingerprint
echo ========================================
echo.

echo 🔍 Recherche de keytool...

:: Vérifier si keytool est dans le PATH
where keytool >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo ✅ keytool trouvé dans PATH
    goto :run_keytool
)

:: Chercher keytool dans les emplacements Java courants
set "JAVA_PATHS[0]=C:\Program Files\Java\jdk*\bin\keytool.exe"
set "JAVA_PATHS[1]=C:\Program Files\Java\jre*\bin\keytool.exe"
set "JAVA_PATHS[2]=C:\Program Files (x86)\Java\jdk*\bin\keytool.exe"
set "JAVA_PATHS[3]=C:\Program Files (x86)\Java\jre*\bin\keytool.exe"

for /L %%i in (0,1,3) do (
    for /f "delims=" %%j in ('dir /b "!JAVA_PATHS[%%i]!" 2^>nul') do (
        set "KEYTOOL_PATH=%%j"
        goto :found_keytool
    )
)

echo ❌ keytool non trouvé automatiquement
echo.
echo 💡 Solutions :
echo    1. Installer Android Studio (recommandé)
echo    2. Installer Java JDK
echo    3. Utiliser Android Studio : Gradle ^> Tasks ^> android ^> signingReport
echo.
pause
exit /b 1

:found_keytool
echo ✅ keytool trouvé : %KEYTOOL_PATH%

:run_keytool
echo.
echo 🔑 Génération du SHA-1 fingerprint...
echo ====================================
echo.

if defined KEYTOOL_PATH (
    "%KEYTOOL_PATH%" -list -v -keystore "%USERPROFILE%\.android\debug.keystore" -alias androiddebugkey -storepass android -keypass android
) else (
    keytool -list -v -keystore "%USERPROFILE%\.android\debug.keystore" -alias androiddebugkey -storepass android -keypass android
)

echo.
echo ========================================
echo           INSTRUCTIONS
echo ========================================
echo.
echo 1. Copier le SHA-1 ci-dessus (format: XX:XX:XX:...)
echo 2. Aller sur Google Cloud Console
echo 3. APIs ^& Services ^> Credentials
echo 4. Modifier votre OAuth 2.0 Client ID Android
echo 5. Ajouter le SHA-1 fingerprint
echo 6. Sauvegarder
echo.
echo 📱 Package name à utiliser : com.example.orien_track_app
echo.
pause
