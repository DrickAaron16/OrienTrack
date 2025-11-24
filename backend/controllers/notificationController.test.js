const request = require('supertest');
const app = require('../app');

describe('NotificationController', () => {
  const testEmail = 'notif_test@example.com';
  const testPassword = 'password';
  let token;

  beforeAll(async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ prenom: 'Notif', nom: 'Test', email: testEmail, password: testPassword });
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: testEmail, password: testPassword });
    token = res.body.token;
  });

  it('POST /api/notifications/send doit refuser sans tokens', async () => {
    const res = await request(app)
      .post('/api/notifications/send')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Test', body: 'Message' });
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  it('POST /api/notifications/send doit refuser sans titre/corps', async () => {
    const res = await request(app)
      .post('/api/notifications/send')
      .set('Authorization', `Bearer ${token}`)
      .send({ tokens: ['fakeToken'] });
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  // Pour un vrai test FCM, il faudrait un vrai token FCM valide
  // Ici, on vérifie juste la structure de la réponse d'erreur
});