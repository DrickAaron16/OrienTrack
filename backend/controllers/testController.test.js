const request = require('supertest');
const app = require('../app');

describe('TestController', () => {
  let token;
  const testEmail = 'test@example.com';
  const testPassword = 'password';

  beforeAll(async () => {
    // Créer un utilisateur de test
    await request(app)
      .post('/api/auth/register')
      .send({ prenom: 'Test', nom: 'User', email: testEmail, password: testPassword });
    // Se connecter pour obtenir le token
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: testEmail, password: testPassword });
    token = res.body.token;
  });

  it('GET /api/test/questions doit retourner des questions', async () => {
    const res = await request(app)
      .get('/api/test/questions')
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.questions)).toBe(true);
  });

  it('POST /api/test/submit doit retourner un résultat', async () => {
    const answers = [
      { question: 'Quel domaine t\'intéresse le plus ?', answer: 'Informatique' },
      { question: 'Comment préfères-tu travailler ?', answer: 'En équipe' }
    ];
    const res = await request(app)
      .post('/api/test/submit')
      .set('Authorization', `Bearer ${token}`)
      .send({ answers });
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.results).toBeDefined();
  });
});