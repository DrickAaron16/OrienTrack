# 🔧 Fix Google Sign-In ApiException: 10 Error

## 🚨 Problem Analysis
The error `ApiException: 10` indicates a configuration issue with Google Sign-In. Here's how to fix it:

## 📋 Step-by-Step Solution

### 1. Create .env file for Flutter app

Create a file named `.env` in the `orien_track_app/` directory:

```env
# Google OAuth Configuration
GOOGLE_WEB_CLIENT_ID=1035271658540-oo03bnkd3uheiv1eml9b68sa1080adqd.apps.googleusercontent.com
GOOGLE_ANDROID_CLIENT_ID=1035271658540-oo03bnkd3uheiv1eml9b68sa1080adqd.apps.googleusercontent.com
GOOGLE_IOS_CLIENT_ID=1035271658540-oo03bnkd3uheiv1eml9b68sa1080adqd.apps.googleusercontent.com

# API Configuration
API_BASE_URL=http://localhost:5000
```

### 2. Get Android SHA-1 Fingerprint

Run this command in your terminal:

```bash
cd orien_track_app
keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android -keypass android
```

**For Windows:**
```bash
keytool -list -v -keystore "%USERPROFILE%\.android\debug.keystore" -alias androiddebugkey -storepass android -keypass android
```

Copy the SHA-1 fingerprint (looks like: `AA:BB:CC:DD:EE:FF:00:11:22:33:44:55:66:77:88:99:AA:BB:CC`)

### 3. Update Google Cloud Console

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project
3. Go to "APIs & Services" > "Credentials"
4. Find your OAuth 2.0 Client ID for Android
5. Click "Edit"
6. Add your SHA-1 fingerprint
7. Save changes

### 4. Update Android Configuration

Add this to your `android/app/src/main/AndroidManifest.xml` inside the `<application>` tag:

```xml
<meta-data
    android:name="com.google.android.gms.version"
    android:value="@integer/google_play_services_version" />
```

### 5. Update build.gradle

Add this to your `android/app/build.gradle` in the `dependencies` section:

```gradle
implementation 'com.google.android.gms:play-services-auth:20.7.0'
```

### 6. Test the Configuration

1. **Clean and rebuild:**
   ```bash
   cd orien_track_app
   flutter clean
   flutter pub get
   flutter run
   ```

2. **Test on device/emulator:**
   - Make sure you're testing on a real device or emulator with Google Play Services
   - Try the Google Sign-In button

### 7. Alternative: Use Web Client ID for Android

If the above doesn't work, modify `lib/config/google_config.dart`:

```dart
static String get androidClientId {
  // Use web client ID for Android as fallback
  return '1035271658540-oo03bnkd3uheiv1eml9b68sa1080adqd.apps.googleusercontent.com';
}
```

## 🐛 Common Issues & Solutions

### Issue: "OAuth client was not found"
- **Solution:** Verify the Client ID is correct in Google Cloud Console
- **Solution:** Make sure the SHA-1 fingerprint is added

### Issue: "Invalid client"
- **Solution:** Check that you're using the right project in Google Cloud Console
- **Solution:** Verify the OAuth consent screen is configured

### Issue: "Network error"
- **Solution:** Check your internet connection
- **Solution:** Verify the device has Google Play Services

## ✅ Verification Steps

1. ✅ `.env` file exists in `orien_track_app/`
2. ✅ SHA-1 fingerprint added to Google Cloud Console
3. ✅ Android manifest updated
4. ✅ App rebuilt and tested
5. ✅ Google Sign-In works without errors

## 📞 If Still Not Working

1. **Check logs:** Look for more detailed error messages
2. **Test on different device:** Try on a physical device vs emulator
3. **Verify Google Play Services:** Make sure the device has Google Play Services installed
4. **Check network:** Ensure the device has internet access

## 🔗 Useful Links

- [Google Sign-In Flutter Plugin](https://pub.dev/packages/google_sign_in)
- [Google Cloud Console](https://console.cloud.google.com/)
- [Android Debug Keystore](https://developer.android.com/studio/publish/app-signing#debug-mode)
