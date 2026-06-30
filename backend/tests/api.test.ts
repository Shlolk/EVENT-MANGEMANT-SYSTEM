import request from 'supertest';
import app from '../src/app';

describe('Health Check', () => {
  it('should return 200 OK', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});

describe('Auth Routes', () => {
  it('should register a new user', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'test@test.com',
        password: 'TestPass123!',
        firstName: 'Test',
        lastName: 'User',
        role: 'ATTENDEE',
      });
    expect(res.status).toBe(201);
    expect(res.body.data).toHaveProperty('tokens');
  });

  it('should not register duplicate email', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'test@test.com',
        password: 'TestPass123!',
        firstName: 'Test',
        lastName: 'User',
      });
    expect(res.status).toBe(409);
  });

  it('should login with valid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'test@test.com',
        password: 'TestPass123!',
      });
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('tokens');
  });

  it('should reject invalid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'test@test.com',
        password: 'wrongpassword',
      });
    expect(res.status).toBe(401);
  });
});

describe('Event Routes', () => {
  let token: string;
  let eventId: string;

  beforeAll(async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@test.com', password: 'TestPass123!' });
    token = res.body.data.tokens.accessToken;
  });

  it('should list events', async () => {
    const res = await request(app).get('/api/events');
    expect(res.status).toBe(200);
    expect(res.body.data).toBeInstanceOf(Array);
  });
});
