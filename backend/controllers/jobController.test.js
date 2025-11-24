const request = require('supertest');
const app = require('../app');

describe('JobController', () => {
  const testEmail = 'job_test@example.com';
  const testPassword = 'password';
  let token;

  beforeAll(async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ prenom: 'Job', nom: 'Test', email: testEmail, password: testPassword });
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: testEmail, password: testPassword });
    token = res.body.token;
  });

  it('GET /api/jobs doit retourner la liste des métiers', async () => {
    const res = await request(app)
      .get('/api/jobs')
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.jobs)).toBe(true);
  });

  it('GET /api/jobs/1 doit retourner le détail d\'un métier', async () => {
    const res = await request(app)
      .get('/api/jobs/1')
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.job).toBeDefined();
  });

  it('GET /api/jobs/favorites doit retourner les favoris', async () => {
    const res = await request(app)
      .get('/api/jobs/favorites')
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.favorites)).toBe(true);
  });

  it('POST /api/jobs/recommend doit retourner des recommandations', async () => {
    const res = await request(app)
      .post('/api/jobs/recommend')
      .set('Authorization', `Bearer ${token}`)
      .send({ profile: 'Informatique' });
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.jobs).toBeDefined();
  });
});