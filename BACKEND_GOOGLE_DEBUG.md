# 🔧 Diagnostic Backend Google Sign-In

## 🚨 Problèmes Backend Potentiels

L'erreur `ApiException: 10` côté Flutter peut être causée par des problèmes backend. Voici le diagnostic complet :

## 📋 Tests de Diagnostic

### 1. ✅ Configuration Backend (Déjà Vérifié)
- ✅ `google-auth-library` installé (v9.15.1)
- ✅ Variables d'environnement configurées
- ✅ Client OAuth2 créé avec succès
- ✅ Connexion à l'API Google réussie

### 2. 🔍 Problèmes Potentiels Identifiés

#### A. Mismatch Client ID
**Problème :** Le CLIENT_ID du backend ne correspond pas à celui du frontend

**Solution :**
```javascript
// Dans backend/config.env
GOOGLE_CLIENT_ID=1035271658540-oo03bnkd3uheiv1eml9b68sa1080adqd.apps.googleusercontent.com

// Dans Flutter (.env)
GOOGLE_WEB_CLIENT_ID=1035271658540-oo03bnkd3uheiv1eml9b68sa1080adqd.apps.googleusercontent.com
```

#### B. Problème de CORS
**Problème :** Le frontend ne peut pas accéder au backend

**Test :**
```bash
curl -X POST http://localhost:5000/api/auth/google \
  -H "Content-Type: application/json" \
  -d '{"idToken":"test_token"}'
```

#### C. Problème de Validation Token
**Problème :** Le backend ne peut pas valider le token Google

**Solution :** Ajouter des logs détaillés

## 🔧 Corrections Backend

### 1. Améliorer les Logs d'Erreur

Modifiez `backend/controllers/authController.js` :

```javascript
exports.googleSignIn = async (req, res) => {
  try {
    const { idToken } = req.body;
    console.log('🔍 Google Sign-In - Token reçu:', idToken ? 'Oui' : 'Non');
    
    if (!idToken) {
      console.log('❌ Google Sign-In - Token manquant');
      return res.status(400).json({ error: 'Token Google requis' });
    }

    console.log('🔍 Google Sign-In - Vérification du token...');
    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID
    });
    
    console.log('✅ Google Sign-In - Token validé');
    const payload = ticket.getPayload();
    console.log('📋 Google Sign-In - Payload:', {
      email: payload.email,
      googleId: payload.sub,
      name: `${payload.given_name} ${payload.family_name}`
    });

    // ... reste du code
  } catch (error) {
    console.error('❌ Google auth error:', error);
    console.error('❌ Error details:', {
      name: error.name,
      message: error.message,
      code: error.code
    });
    res.status(500).json({ 
      error: 'Erreur lors de l\'authentification Google', 
      message: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};
```

### 2. Test de l'Endpoint Google

Créez `backend/test_google_endpoint.js` :

```javascript
const fetch = require('node-fetch');

const testGoogleEndpoint = async () => {
  try {
    console.log('🧪 Test de l\'endpoint Google Sign-In...');
    
    const response = await fetch('http://localhost:5000/api/auth/google', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        idToken: 'invalid_test_token'
      })
    });
    
    const data = await response.json();
    console.log('📊 Réponse:', {
      status: response.status,
      data: data
    });
    
  } catch (error) {
    console.error('❌ Erreur de test:', error.message);
  }
};

testGoogleEndpoint();
```

### 3. Vérifier la Configuration CORS

Le backend a une configuration CORS très permissive. Vérifiez que votre frontend peut accéder au backend :

```javascript
// Dans app.js, ajoutez ces logs
app.use((req, res, next) => {
  console.log('🌐 Requête reçue:', {
    method: req.method,
    url: req.url,
    origin: req.headers.origin,
    userAgent: req.headers['user-agent']
  });
  next();
});
```

## 🐛 Solutions Spécifiques

### Solution 1: Vérifier la Correspondance Client ID

1. **Backend :** `1035271658540-oo03bnkd3uheiv1eml9b68sa1080adqd.apps.googleusercontent.com`
2. **Frontend :** Même ID dans `.env`
3. **Google Cloud Console :** Vérifier que c'est le bon projet

### Solution 2: Test avec Token Valide

```javascript
// Test avec un vrai token (à obtenir depuis Flutter)
const testWithRealToken = async (realToken) => {
  const response = await fetch('http://localhost:5000/api/auth/google', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken: realToken })
  });
  return response.json();
};
```

### Solution 3: Debug Flutter → Backend

Dans Flutter, ajoutez ces logs :

```dart
print('🔍 Envoi du token au backend...');
print('Token length: ${idToken.length}');
print('Backend URL: $backendUrl/auth/google');

final response = await http.post(
  Uri.parse('$backendUrl/auth/google'),
  headers: {'Content-Type': 'application/json'},
  body: jsonEncode({'idToken': idToken}),
);

print('📊 Réponse backend: ${response.statusCode}');
print('📋 Body: ${response.body}');
```

## ✅ Checklist de Vérification

- [ ] Backend démarré sur le bon port (5000)
- [ ] Variables d'environnement correctes
- [ ] CORS configuré pour Flutter
- [ ] Google Cloud Console configuré
- [ ] Client ID identique partout
- [ ] Logs d'erreur détaillés activés
- [ ] Test avec token valide

## 🚀 Prochaines Étapes

1. **Ajoutez les logs améliorés** dans le backend
2. **Testez l'endpoint** avec le script de test
3. **Vérifiez les logs** côté Flutter et backend
4. **Comparez les Client IDs** entre frontend et backend
5. **Testez avec un vrai token** Google

Le problème vient probablement d'une **mismatch entre les Client IDs** ou d'un **problème de CORS**. Les logs améliorés nous aideront à identifier le problème exact.
