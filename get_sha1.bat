@echo off
echo Getting SHA-1 fingerprint for Google Sign-In...
echo.

keytool -list -v -keystore "%USERPROFILE%\.android\debug.keystore" -alias androiddebugkey -storepass android -keypass android

echo.
echo Copy the SHA-1 fingerprint above and add it to your Google Cloud Console OAuth 2.0 Client ID
pause
