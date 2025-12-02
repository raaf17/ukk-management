const request = require('supertest');
const app = require('../src/app');
const db = require('../src/config/database');
const path = require('path');

describe('File Upload API', () => {
  let token, registrationId;

  beforeEach(async () => {
    // Register and login
    const registerRes = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'filetest@test.com',
        password: 'password123',
        name: 'File Test',
        phone: '08123456789',
        nisn: '1234567892',
        school_name: 'SMK Test',
        major: 'RPL',
        birth_date: '2005-01-01',
        address: 'Jl. Test',
        applied_program: 'Web Development',
      });

    registrationId = registerRes.body.data.registrationId;

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'filetest@test.com',
        password: 'password123',
      });

    token = loginRes.body.data.accessToken;
  });

  it('should upload a file successfully', async () => {
    const response = await request(app)
      .post('/api/uploads')
      .set('Authorization', `Bearer ${token}`)
      .field('registrationId', registrationId)
      .attach('file', Buffer.from('test file content'), 'test.pdf')
      .expect(201);

    expect(response.body.success).toBe(true);
    expect(response.body.data).toHaveProperty('id');
    expect(response.body.data.original_name).toBe('test.pdf');
  });

  it('should fail without file', async () => {
    await request(app)
      .post('/api/uploads')
      .set('Authorization', `Bearer ${token}`)
      .field('registrationId', registrationId)
      .expect(400);
  });

  it('should fail with invalid file type', async () => {
    await request(app)
      .post('/api/uploads')
      .set('Authorization', `Bearer ${token}`)
      .field('registrationId', registrationId)
      .attach('file', Buffer.from('test'), 'test.exe')
      .expect(500);
  });
});