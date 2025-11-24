const http = require('http');

const baseUrl = 'http://localhost:5000';

function makeRequest(method, path, data = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => {
        body += chunk;
      });
      res.on('end', () => {
        try {
          const response = JSON.parse(body);
          resolve({ status: res.statusCode, data: response });
        } catch (error) {
          resolve({ status: res.statusCode, data: body });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

async function testAdminLogin() {
  try {
    console.log('🔐 Test de connexion administrateur...\n');

    // 1. Connexion avec les identifiants admin
    console.log('📧 Tentative de connexion...');
    const loginResponse = await makeRequest('POST', '/api/auth/login', {
      email: 'admin@orientrack.com',
      password: 'admin123'
    });

    if (loginResponse.status === 200 && loginResponse.data.success) {
      const { token, user } = loginResponse.data;
      console.log('✅ Connexion réussie !');
      console.log(`👤 Utilisateur: ${user.firstName} ${user.lastName}`);
      console.log(`👑 Rôle: ${user.role}`);
      console.log(`🔑 Token: ${token.substring(0, 20)}...`);

      // 2. Tester l'accès aux routes admin
      console.log('\n🔒 Test des routes administrateur...');
      
      const adminHeaders = {
        'Authorization': `Bearer ${token}`
      };

      // Test des statistiques système
      try {
        const statsResponse = await makeRequest('GET', '/api/admin/stats', null, adminHeaders);
        if (statsResponse.status === 200) {
          console.log('✅ Statistiques système accessibles');
          console.log(`📊 Total utilisateurs: ${statsResponse.data.data.totalUsers}`);
          console.log(`📊 Total carrières: ${statsResponse.data.data.totalCareers}`);
          console.log(`📊 Total tests: ${statsResponse.data.data.totalTests}`);
        } else {
          console.log('❌ Erreur accès statistiques:', statsResponse.data.message);
        }
      } catch (error) {
        console.log('❌ Erreur accès statistiques:', error.message);
      }

      // Test de la liste des utilisateurs
      try {
        const usersResponse = await makeRequest('GET', '/api/admin/users', null, adminHeaders);
        if (usersResponse.status === 200) {
          console.log('✅ Liste des utilisateurs accessible');
          console.log(`👥 Nombre d\'utilisateurs: ${usersResponse.data.data.users.length}`);
        } else {
          console.log('❌ Erreur accès utilisateurs:', usersResponse.data.message);
        }
      } catch (error) {
        console.log('❌ Erreur accès utilisateurs:', error.message);
      }

      // Test de la liste des carrières
      try {
        const careersResponse = await makeRequest('GET', '/api/admin/careers', null, adminHeaders);
        if (careersResponse.status === 200) {
          console.log('✅ Liste des carrières accessible');
          console.log(`💼 Nombre de carrières: ${careersResponse.data.data.careers.length}`);
        } else {
          console.log('❌ Erreur accès carrières:', careersResponse.data.message);
        }
      } catch (error) {
        console.log('❌ Erreur accès carrières:', error.message);
      }

    } else {
      console.log('❌ Échec de la connexion:', loginResponse.data.message);
    }

  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      console.log('❌ Impossible de se connecter au serveur');
      console.log('💡 Assurez-vous que le serveur backend est démarré (npm start)');
    } else {
      console.log('❌ Erreur:', error.message);
    }
  }
}

testAdminLogin();
