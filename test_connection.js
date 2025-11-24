const http = require('http');

console.log('🧪 Test de connexion OrienTrack');
console.log('================================');

// Test de la santé de l'API
function testHealth() {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/health',
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          const response = JSON.parse(data);
          console.log('✅ API Health Check:', response.status);
          console.log('📊 Database:', response.database);
          console.log('🌍 Environment:', response.environment);
          resolve(response);
        } catch (error) {
          console.log('❌ Erreur parsing response:', error.message);
          reject(error);
        }
      });
    });

    req.on('error', (error) => {
      console.log('❌ Erreur connexion API:', error.message);
      reject(error);
    });

    req.end();
  });
}

// Test d'inscription
function testRegister() {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      prenom: 'Test',
      nom: 'User',
      email: 'test@example.com',
      password: 'password123'
    });

    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/auth/register',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          const response = JSON.parse(data);
          if (response.success) {
            console.log('✅ Test d\'inscription réussi');
            resolve(response);
          } else {
            console.log('⚠️  Test d\'inscription:', response.error);
            resolve(response);
          }
        } catch (error) {
          console.log('❌ Erreur parsing response:', error.message);
          reject(error);
        }
      });
    });

    req.on('error', (error) => {
      console.log('❌ Erreur test inscription:', error.message);
      reject(error);
    });

    req.write(postData);
    req.end();
  });
}

// Test de connexion
function testLogin() {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      email: 'test@example.com',
      password: 'password123'
    });

    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/auth/login',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          const response = JSON.parse(data);
          if (response.success) {
            console.log('✅ Test de connexion réussi');
            resolve(response);
          } else {
            console.log('⚠️  Test de connexion:', response.error);
            resolve(response);
          }
        } catch (error) {
          console.log('❌ Erreur parsing response:', error.message);
          reject(error);
        }
      });
    });

    req.on('error', (error) => {
      console.log('❌ Erreur test connexion:', error.message);
      reject(error);
    });

    req.write(postData);
    req.end();
  });
}

// Test des métiers
function testJobs(token) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/jobs',
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          const response = JSON.parse(data);
          if (response.success) {
            console.log(`✅ Test des métiers réussi (${response.jobs.length} métiers trouvés)`);
            resolve(response);
          } else {
            console.log('⚠️  Test des métiers:', response.error);
            resolve(response);
          }
        } catch (error) {
          console.log('❌ Erreur parsing response:', error.message);
          reject(error);
        }
      });
    });

    req.on('error', (error) => {
      console.log('❌ Erreur test métiers:', error.message);
      reject(error);
    });

    req.end();
  });
}

// Exécution des tests
async function runTests() {
  try {
    console.log('\n1️⃣  Test de santé de l\'API...');
    await testHealth();
    
    console.log('\n2️⃣  Test d\'inscription...');
    await testRegister();
    
    console.log('\n3️⃣  Test de connexion...');
    const loginResponse = await testLogin();
    
    if (loginResponse.token) {
      console.log('\n4️⃣  Test des métiers...');
      await testJobs(loginResponse.token);
    }
    
    console.log('\n🎉 Tous les tests sont terminés !');
    console.log('\n💡 Pour démarrer l\'application Flutter:');
    console.log('   cd orien_track_app');
    console.log('   flutter run');
    
  } catch (error) {
    console.log('\n❌ Erreur lors des tests:', error.message);
    console.log('\n💡 Vérifiez que le backend est démarré sur le port 5000');
  }
}

// Démarrer les tests si le script est exécuté directement
if (require.main === module) {
  runTests();
}

module.exports = { runTests }; 