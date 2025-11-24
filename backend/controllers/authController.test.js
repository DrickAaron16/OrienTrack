const request = require('supertest');
const app = require('../app');

describe('AuthController', () => {
  const testEmail = 'auth_test@example.com';
  const testPassword = 'password';
  let token;

  it('POST /api/auth/register doit inscrire un nouvel utilisateur', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ prenom: 'Auth', nom: 'Test', email: testEmail, password: testPassword });
    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.user).toBeDefined();
  });

  it('POST /api/auth/login doit connecter un utilisateur', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: testEmail, password: testPassword });
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
    token = res.body.token;
  });

  it('GET /api/auth/me doit retourner le profil utilisateur', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.user).toBeDefined();
    expect(res.body.user.email).toBe(testEmail);
  });
});